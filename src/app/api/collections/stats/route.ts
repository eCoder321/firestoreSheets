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
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const db = getFirestore(serviceAccount);
    const collectionRefs = await db.listCollections();

    // For each collection, fetch up to 20 docs to infer field count cheaply.
    // We do this in parallel with a concurrency cap of 5 to avoid hammering Firestore.
    const results: Record<string, { fieldCount: number }> = {};

    const chunks: (typeof collectionRefs)[] = [];
    for (let i = 0; i < collectionRefs.length; i += 5) {
      chunks.push(collectionRefs.slice(i, i + 5));
    }

    for (const chunk of chunks) {
      await Promise.all(
        chunk.map(async (ref) => {
          try {
            const snapshot = await ref.limit(20).get();
            const fieldSet = new Set<string>();
            snapshot.docs.forEach((doc) => {
              Object.keys(doc.data()).forEach((k) => fieldSet.add(k));
            });
            results[ref.id] = { fieldCount: fieldSet.size };
          } catch {
            results[ref.id] = { fieldCount: 0 };
          }
        })
      );
    }

    return NextResponse.json({ stats: results });
  } catch (error) {
    console.error("Stats API Error:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
