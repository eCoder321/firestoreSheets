import { NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { sessionOptions, SessionData } from "@/lib/session";
import { getFirestore } from "@/lib/firebase-admin";
import { listCollectionIds } from "@/lib/firestore-rest";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ collectionId: string; docId: string }> }
) {
  try {
    const session = await getIronSession<SessionData>(await cookies(), sessionOptions);
    if (!session.serviceAccount && !session.oauthToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { collectionId, docId } = await params;
    const decodedCollectionPath = decodeURIComponent(collectionId);
    const decodedDocId = decodeURIComponent(docId);
    const parentPath = `${decodedCollectionPath}/${decodedDocId}`;

    let subcollectionIds: string[];

    try {
      const db = getFirestore(session);
      const refs = await db.collection(decodedCollectionPath).doc(decodedDocId).listCollections();
      subcollectionIds = refs.map((r) => r.id);
    } catch {
      // OAuth tokens cannot use gRPC listCollections — fall back to REST
      subcollectionIds = await listCollectionIds(session.oauthToken!, session.projectId!, parentPath);
    }

    return NextResponse.json({ subcollections: subcollectionIds });
  } catch (error: any) {
    console.error("List Subcollections Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
