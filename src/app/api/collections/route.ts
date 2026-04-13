import { NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { sessionOptions, SessionData } from "@/lib/session";
import { getFirestore } from "@/lib/firebase-admin";
import { listCollectionIds } from "@/lib/firestore-rest";

export async function GET() {
  try {
    const session = await getIronSession<SessionData>(await cookies(), sessionOptions);
    if (!session.serviceAccount && !session.oauthToken) {
      return NextResponse.json({ error: "Session expired or not connected" }, { status: 401 });
    }

    const db = getFirestore(session);
    let ids: string[];

    try {
      const refs = await db.listCollections();
      ids = refs.map((r) => r.id);
    } catch {
      // OAuth tokens cannot use gRPC listCollections — fall back to REST
      ids = await listCollectionIds(session.oauthToken!, session.projectId!);
    }

    const collectionIds = ids.filter((id) => id !== "firestoreSheets_metadata");
    return NextResponse.json({ collections: collectionIds });
  } catch (error) {
    console.error("List Collections Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch collections", details: (error as any).message },
      { status: 500 }
    );
  }
}
