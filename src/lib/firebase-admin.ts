import * as admin from "firebase-admin";

/**
 * Returns a Firestore instance for the given service account.
 *
 * Uses named Firebase Admin app instances keyed to `project_id` so that
 * switching between projects (uploading a different service account JSON)
 * always connects to the correct Firestore database — even within the same
 * Node.js process lifetime.
 */
export function getFirestore(serviceAccount: any) {
  const projectId: string = serviceAccount.project_id;

  // Reuse an existing named app if we've already initialized this project.
  const existingApp = admin.apps.find((app) => app?.name === projectId);
  if (existingApp) {
    return existingApp.firestore();
  }

  // Initialize a new named app instance for this project.
  const newApp = admin.initializeApp(
    { credential: admin.credential.cert(serviceAccount) },
    projectId
  );

  return newApp.firestore();
}
