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
    if (!session.serviceAccount && !session.oauthToken) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const db = getFirestore(session);

    // Sample up to 50 documents to infer schema and null rates
    const snapshot = await db.collection(collectionId).limit(50).get();

    const fieldMap: Record<string, { count: number; type: string }> = {};
    const totalDocs = snapshot.size;

    snapshot.forEach((doc) => {
      const data = doc.data();
      for (const [key, val] of Object.entries(data)) {
        if (!fieldMap[key]) {
          fieldMap[key] = { count: 0, type: "string" };
        }
        fieldMap[key].count += 1;
        // Infer type from first non-null occurrence
        if (val !== null && val !== undefined) {
          if (typeof val === "boolean") fieldMap[key].type = "boolean";
          else if (typeof val === "number") fieldMap[key].type = "number";
          else if (typeof val === "object") fieldMap[key].type = "object";
          else fieldMap[key].type = "string";
        }
      }
    });

    const fields = Object.entries(fieldMap).map(([name, info]) => ({
      name,
      type: info.type,
      populatedRate: totalDocs > 0 ? Math.round((info.count / totalDocs) * 100) : 0,
    }));

    // ARCH-3: Persist schema to cache in the background so the next visit gets
    // instant accurate column names without needing to re-sample documents.
    const schemaKeys = fields.map((f) => f.name);
    import("@/lib/metadata-cache").then(({ persistCollectionSchema }) =>
      persistCollectionSchema(db, collectionId, schemaKeys)
    ).catch(() => {});

    return NextResponse.json({ fields, totalSampled: totalDocs });
  } catch (error) {
    console.error("Schema GET Error:", error);
    return NextResponse.json({ error: "Failed to generate schema", details: (error as any).message }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ collectionId: string }> }
) {
  try {
    const session = await getIronSession<SessionData>(await cookies(), sessionOptions);
    const { collectionId } = await params;
    if (!session.serviceAccount && !session.oauthToken) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { oldField, newField } = await request.json();
    if (!oldField || !newField || oldField === newField) {
      return NextResponse.json({ error: "Invalid field names" }, { status: 400 });
    }

    const db = getFirestore(session);
    const snapshot = await db.collection(collectionId).get();

    if (snapshot.size > 500) {
      return NextResponse.json(
        { error: "Field rename is limited to collections with ≤500 documents" },
        { status: 400 }
      );
    }

    const batch = db.batch();
    const admin = await import("firebase-admin");

    snapshot.forEach((doc) => {
      const data = doc.data();
      if (oldField in data) {
        batch.update(doc.ref, {
          [newField]: data[oldField],
          [oldField]: admin.firestore.FieldValue.delete(),
        });
      }
    });

    await batch.commit();

    const { invalidateMetadataCache } = await import("@/lib/metadata-cache");
    await invalidateMetadataCache(db);

    return NextResponse.json({ success: true, renamed: snapshot.size });
  } catch (error) {
    console.error("Schema PATCH Error:", error);
    return NextResponse.json({ error: "Failed to rename field" }, { status: 500 });
  }
}
