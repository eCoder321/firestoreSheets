import * as admin from "firebase-admin";
import { Firestore } from "@google-cloud/firestore";
import { SessionData } from "./session";
import { listCollectionIds } from "./firestore-rest";

// ARCH-3: This collection stores per-collection metadata so the dashboard
// does not need to scan every collection on every load.
// Note: collection names starting/ending with __ are reserved by Firestore.
const CACHE_COLLECTION = "firestoreSheets_metadata";
const STATS_DOC = "stats_v1";

// Cache TTL: 24 hours in milliseconds
const TTL_MS = 24 * 60 * 60 * 1000;

export interface CollectionMeta {
  fieldCount: number;
  /** Persisted column names discovered so far. Loaded by CollectionExplorer on open. */
  schema: string[];
}

/**
 * Reads the metadata cache from Firestore. Returns the cached stats if fresh,
 * otherwise regenerates by scanning all collections.
 */
export async function getCollectionStats(
  db: Firestore,
  session: SessionData
): Promise<Record<string, CollectionMeta>> {
  const cacheRef = db.collection(CACHE_COLLECTION).doc(STATS_DOC);

  // ── Try reading from cache ──
  try {
    const snap = await cacheRef.get();
    if (snap.exists) {
      const data = snap.data()!;
      if (data.updatedAt) {
        const cacheTime = typeof data.updatedAt === "number" ? data.updatedAt : 0;
        if (Date.now() - cacheTime < TTL_MS) {
          return (data.stats as Record<string, CollectionMeta>) || {};
        }
      }
    }
  } catch (err: any) {
    console.warn("Metadata cache read error (will regenerate):", err.message);
  }

  // ── Regenerate ──
  console.log(`[metadata-cache] Regenerating for project: ${session.projectId}`);

  const collectionIds = await resolveCollectionIds(db, session);
  const targetIds = collectionIds.filter((id) => id !== CACHE_COLLECTION);

  const results: Record<string, CollectionMeta> = {};

  // Process in chunks of 5 to avoid overwhelming the DB
  for (let i = 0; i < targetIds.length; i += 5) {
    const chunk = targetIds.slice(i, i + 5);
    await Promise.all(
      chunk.map(async (id) => {
        try {
          const snapshot = await db.collection(id).limit(20).get();
          const fieldSet = new Set<string>();
          snapshot.docs.forEach((doc) =>
            Object.keys(doc.data()).forEach((k) => fieldSet.add(k))
          );
          results[id] = { fieldCount: fieldSet.size, schema: Array.from(fieldSet) };
        } catch {
          results[id] = { fieldCount: 0, schema: [] };
        }
      })
    );
  }

  // Background write — do not block the response
  cacheRef
    .set({ stats: results, updatedAt: Date.now() })
    .catch((err) => console.error("[metadata-cache] Write failed:", err.message));

  return results;
}

/**
 * Writes the schema for a specific collection into the persisted metadata cache.
 * Called by the schema API after it has sampled documents, so opening a collection
 * a second time can get the accurate column list instantly from cache.
 */
export async function persistCollectionSchema(
  db: Firestore,
  collectionId: string,
  schema: string[]
): Promise<void> {
  const cacheRef = db.collection(CACHE_COLLECTION).doc(STATS_DOC);
  try {
    const fieldPath = `stats.${collectionId}.schema`;
    const countPath = `stats.${collectionId}.fieldCount`;
    await cacheRef.update({
      [fieldPath]: schema,
      [countPath]: schema.length,
    });
  } catch {
    // Non-fatal — cache doc may not exist yet on first load
  }
}

/**
 * Forces a full metadata regeneration on next dashboard load.
 */
export async function invalidateMetadataCache(db: Firestore): Promise<void> {
  const cacheRef = db.collection(CACHE_COLLECTION).doc(STATS_DOC);
  await cacheRef.delete().catch(() => {});
}

// ── Internal ──────────────────────────────────────────────────────────────────

async function resolveCollectionIds(db: Firestore, session: SessionData): Promise<string[]> {
  try {
    const refs = await db.listCollections();
    return refs.map((r) => r.id);
  } catch {
    if (session.oauthToken && session.projectId) {
      return listCollectionIds(session.oauthToken, session.projectId);
    }
    throw new Error("Cannot list collections: no valid credential.");
  }
}
