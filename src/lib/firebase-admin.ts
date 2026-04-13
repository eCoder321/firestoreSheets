import * as admin from "firebase-admin";
import { Firestore } from "@google-cloud/firestore";
import { OAuth2Client } from "google-auth-library";
import { SessionData } from "./session";

// Cache for native Firestore instances keyed by "projectId:tokenPrefix".
// Including a slice of the token in the key ensures a new instance is created
// when the user signs out and back in with a fresh OAuth token, preventing
// stale-token bugs where the old expired instance is returned from the cache.
const oauthInstanceCache = new Map<string, Firestore>();

/**
 * Returns a Firestore instance for the given session authentication material.
 *
 * Auth Strategy:
 *  - Service Account JSON → firebase-admin (full SDK, all gRPC operations)
 *  - Google OAuth Token   → native @google-cloud/firestore with OAuth2Client
 *    (gRPC read/write works; listCollectionIds must use firestore-rest.ts fallback)
 */
export function getFirestore(session: SessionData): Firestore {
  const projectId = session.projectId || session.serviceAccount?.project_id;
  if (!projectId) {
    throw new Error("Project ID is required to initialize Firestore.");
  }

  // ── Service Account flow ──────────────────────────────────────────────────
  if (session.serviceAccount) {
    const existing = admin.apps.find((app) => app?.name === projectId);
    if (existing) {
      return existing.firestore() as unknown as Firestore;
    }
    const app = admin.initializeApp(
      { credential: admin.credential.cert(session.serviceAccount as admin.ServiceAccount), projectId },
      projectId
    );
    return app.firestore() as unknown as Firestore;
  }

  // ── OAuth Token flow ──────────────────────────────────────────────────────
  if (session.oauthToken) {
    // Key includes the first 16 chars of the token so a new login gets a fresh instance.
    const cacheKey = `${projectId}:${session.oauthToken.slice(0, 16)}`;
    if (oauthInstanceCache.has(cacheKey)) {
      return oauthInstanceCache.get(cacheKey)!;
    }

    const authClient = new OAuth2Client();
    authClient.setCredentials({ access_token: session.oauthToken });

    const db = new Firestore({ projectId, authClient });
    oauthInstanceCache.set(cacheKey, db);
    return db;
  }

  throw new Error("No valid authentication material in session.");
}
