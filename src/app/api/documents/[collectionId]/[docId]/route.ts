import { NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { sessionOptions, SessionData } from "@/lib/session";
import { getFirestore } from "@/lib/firebase-admin";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ collectionId: string; docId: string }> }
) {
  try {
    const session = await getIronSession<SessionData>(await cookies(), sessionOptions);
    const { collectionId, docId } = await params;
    const body = await request.json();

    if (!session.serviceAccount && !session.oauthToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = getFirestore(session);
    
    const { deserializeFirestoreData } = await import("@/lib/firestore-utils");
    const deserializedBody = deserializeFirestoreData(db, body);

    await db.collection(collectionId).doc(docId).update(deserializedBody);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Update Document Error:", error);
    return NextResponse.json({ error: "Failed to update document" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ collectionId: string; docId: string }> }
) {
  try {
    const session = await getIronSession<SessionData>(await cookies(), sessionOptions);
    const serviceAccount = session.serviceAccount;
    const { collectionId, docId } = await params;

    if (!serviceAccount) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = getFirestore(serviceAccount);
    await db.collection(collectionId).doc(docId).delete();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete Document Error:", error);
    return NextResponse.json({ error: "Failed to delete document" }, { status: 500 });
  }
}
