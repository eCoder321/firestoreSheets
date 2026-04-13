import { NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { sessionOptions, SessionData } from "@/lib/session";
import { getFirestore } from "@/lib/firebase-admin";

export async function GET() {
  try {
    const session = await getIronSession<SessionData>(await cookies(), sessionOptions);
    if (!session.serviceAccount && !session.oauthToken) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const db = getFirestore(session);
    
    const { getCollectionStats } = await import("@/lib/metadata-cache");
    const stats = await getCollectionStats(db, session);

    return NextResponse.json({ stats });
  } catch (error) {
    console.error("Collections Stats Error:", error);
    return NextResponse.json({ error: "Failed to fetch stats", details: (error as any).message, stack: (error as any).stack }, { status: 500 });
  }
}
