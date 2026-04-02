import { NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { sessionOptions, SessionData } from "@/lib/session";
import { getFirestore } from "@/lib/firebase-admin";

export async function GET(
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

    const db = getFirestore(serviceAccount);
    const snapshot = await db.collection(collectionId).limit(50).get();

    const documents: any[] = [];
    const schema = new Set<string>();

    snapshot.forEach((doc) => {
      const data = doc.data();
      documents.push({ id: doc.id, ...data });

      // Build schema set from all keys present in all docs
      Object.keys(data).forEach((key) => schema.add(key));
    });

    return NextResponse.json({
      documents,
      schema: Array.from(schema),
      collectionId
    });
  } catch (error) {
    console.error("Fetch Documents Error:", error);
    return NextResponse.json({ error: "Failed to fetch documents" }, { status: 500 });
  }
}

export async function POST(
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

    const db = getFirestore(serviceAccount);
    const docRef = await db.collection(collectionId).add({});

    return NextResponse.json({ success: true, id: docRef.id });
  } catch (error) {
    console.error("Create Document Error:", error);
    return NextResponse.json({ error: "Failed to create document" }, { status: 500 });
  }
}
