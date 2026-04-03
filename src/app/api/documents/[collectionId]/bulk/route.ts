import { NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { sessionOptions, SessionData } from "@/lib/session";
import { getFirestore } from "@/lib/firebase-admin";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ collectionId: string }> }
) {
  try {
    const session = await getIronSession<SessionData>(await cookies(), sessionOptions);
    const serviceAccount = session.serviceAccount;
    const { collectionId } = await params;

    if (!serviceAccount) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const ids: string[] = body.ids;

    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ error: "No document IDs provided" }, { status: 400 });
    }

    if (ids.length > 500) {
      return NextResponse.json({ error: "Cannot delete more than 500 documents at once" }, { status: 400 });
    }

    const db = getFirestore(serviceAccount);
    const batch = db.batch();

    for (const id of ids) {
      const ref = db.collection(collectionId).doc(id);
      batch.delete(ref);
    }

    await batch.commit();

    return NextResponse.json({ success: true, deleted: ids.length });
  } catch (error) {
    console.error("Bulk Delete Error:", error);
    return NextResponse.json({ error: "Failed to bulk delete documents" }, { status: 500 });
  }
}
