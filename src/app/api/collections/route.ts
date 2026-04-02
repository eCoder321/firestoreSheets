import { NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { sessionOptions, SessionData } from "@/lib/session";
import { getFirestore } from "@/lib/firebase-admin";

export async function GET() {
  try {
    const session = await getIronSession<SessionData>(await cookies(), sessionOptions);
    const serviceAccount = session.serviceAccount;

    if (!serviceAccount) {
      return NextResponse.json({ error: "Session expired or not connected" }, { status: 401 });
    }

    const db = getFirestore(serviceAccount);
    const collections = await db.listCollections();
    const collectionIds = collections.map(col => col.id);

    return NextResponse.json({ collections: collectionIds });
  } catch (error) {
    console.error("List Collections API Error:", error);
    return NextResponse.json({ error: "Failed to fetch collections" }, { status: 500 });
  }
}
