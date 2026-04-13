/**
 * firestore-rest.ts
 *
 * Shared helpers for Firestore REST API operations that require user OAuth tokens.
 *
 * Background: Google's gRPC layer (used by firebase-admin and @google-cloud/firestore)
 * blocks the `listCollectionIds` RPC when authenticated with a user OAuth token instead
 * of a service account. The REST API does NOT have this restriction, so we fall back to
 * it whenever an OAuth token is present.
 *
 * This module centralises that logic so it isn't copy-pasted across every API route.
 */

const FIRESTORE_REST_BASE = "https://firestore.googleapis.com/v1";

/**
 * Lists the immediate child collection IDs of a Firestore path via the REST API.
 *
 * @param oauthToken  - A valid Google OAuth access token with the `datastore` scope.
 * @param projectId   - The Firebase project ID.
 * @param parentPath  - Optional document path whose sub-collections to list. If omitted,
 *                      root collections are listed.
 *                      Example: "users/alice123" → lists sub-collections of that doc.
 * @returns           Array of collection ID strings.
 */
export async function listCollectionIds(
  oauthToken: string,
  projectId: string,
  parentPath?: string
): Promise<string[]> {
  const base = `${FIRESTORE_REST_BASE}/projects/${projectId}/databases/(default)/documents`;
  const url = parentPath ? `${base}/${parentPath}:listCollectionIds` : `${base}:listCollectionIds`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${oauthToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({}),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Firestore REST listCollectionIds failed (${res.status}): ${text}`);
  }

  const data = await res.json();
  return (data.collectionIds as string[]) || [];
}
