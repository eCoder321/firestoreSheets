import { NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { sessionOptions, SessionData } from "@/lib/session";
import { getFirestore } from "@/lib/firebase-admin";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ collectionId: string }> }
) {
  const session = await getIronSession<SessionData>(await cookies(), sessionOptions);
  const { collectionId } = await params;
  const decodedCollectionId = decodeURIComponent(collectionId);

  if (!session.serviceAccount && !session.oauthToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getFirestore(session);
  const { searchParams } = new URL(request.url);
  const limitParam = searchParams.get("limit");
  const batchSize = Math.min(parseInt(limitParam ?? "500", 10) || 500, 1000);

  // We set up a ReadableStream for SSE
  const stream = new ReadableStream({
    start(controller) {
      // Send an initial ping so the client knows we've connected
      controller.enqueue(new TextEncoder().encode(`event: connected\ndata: ok\n\n`));

      let isFirstSnapshot = true;

      const unsubscribe = db
        .collection(decodedCollectionId)
        .limit(batchSize)
        .onSnapshot(
          (snapshot) => {
            if (isFirstSnapshot) {
              isFirstSnapshot = false;
              // We optionally skip sending the first massive payload of 'added' events 
              // because the client does a standard GET request for the initial load.
              return;
            }

            const changes = snapshot.docChanges().map((change) => {
              const { sanitizeFirestoreData } = require("@/lib/firestore-utils");
              return {
                type: change.type,
                id: change.doc.id,
                data: sanitizeFirestoreData(change.doc.data()),
              };
            });

            if (changes.length > 0) {
              const payload = JSON.stringify(changes);
              controller.enqueue(new TextEncoder().encode(`data: ${payload}\n\n`));
            }
          },
          (error) => {
            console.error("SSE Snapshot Error:", error);
            controller.enqueue(new TextEncoder().encode(`event: error\ndata: ${error.message}\n\n`));
            controller.close();
          }
        );

      // Listen for client disconnect
      request.signal.addEventListener("abort", () => {
        unsubscribe();
        controller.close();
      });
    },
  });

  return new NextResponse(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
