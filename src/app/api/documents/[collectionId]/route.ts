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
    const { collectionId } = await params;
    if (!session.serviceAccount && !session.oauthToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const cursorId = searchParams.get("cursor");
    const limitParam = searchParams.get("limit");
    const batchSize = Math.min(parseInt(limitParam ?? "50", 10) || 50, 500);

    const db = getFirestore(session);
    let query = db.collection(collectionId).limit(batchSize);

    // Apply cursor for pagination
    if (cursorId) {
      const cursorDoc = await db.collection(collectionId).doc(cursorId).get();
      if (cursorDoc.exists) {
        query = query.startAfter(cursorDoc);
      }
    }

    const snapshot = await query.get();

    const documents: any[] = [];
    const schema = new Set<string>();
    let lastDocId: string | null = null;

    const { sanitizeFirestoreData } = await import("@/lib/firestore-utils");

    snapshot.forEach((doc) => {
      const data = sanitizeFirestoreData(doc.data());
      documents.push({ id: doc.id, ...data });
      Object.keys(data).forEach((key) => schema.add(key));
      lastDocId = doc.id;
    });

    // If we got fewer docs than the batch size, there are no more pages
    const hasMore = documents.length === batchSize;

    let cachedSchema: string[] = [];
    try {
      const { getCollectionStats } = await import("@/lib/metadata-cache");
      const stats = await getCollectionStats(db, session);
      if (stats[collectionId] && stats[collectionId].schema) {
        cachedSchema = stats[collectionId].schema;
      }
    } catch {
      // Non-fatal if cache read fails
    }

    // Merge cached comprehensive schema with the fields found in this specific batch
    const mergedSchema = new Set([...cachedSchema, ...Array.from(schema)]);

    return NextResponse.json({
      documents,
      schema: Array.from(mergedSchema),
      collectionId,
      nextCursor: hasMore ? lastDocId : null,
      hasMore,
    });
  } catch (error) {
    console.error("Fetch Documents Error:", error);
    return NextResponse.json({ error: "Failed to fetch documents", details: (error as any).message, stack: (error as any).stack }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ collectionId: string }> }
) {
  try {
    const session = await getIronSession<SessionData>(await cookies(), sessionOptions);
    const { collectionId } = await params;

    if (!session.serviceAccount && !session.oauthToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = getFirestore(session);
    const docRef = await db.collection(collectionId).add({});

    const { invalidateMetadataCache } = await import("@/lib/metadata-cache");
    await invalidateMetadataCache(db);

    return NextResponse.json({ success: true, id: docRef.id });
  } catch (error) {
    console.error("Create Document Error:", error);
    return NextResponse.json({ error: "Failed to create document" }, { status: 500 });
  }
}
