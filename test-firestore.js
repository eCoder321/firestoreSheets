const admin = require('firebase-admin');

async function test() {
  try {
    const app = admin.initializeApp({
      projectId: "test",
      credential: {
        getAccessToken: async () => ({
          access_token: "dummy",
          expires_in: 3600
        })
      }
    }, "test");
    const db = app.firestore();
    console.log("Firestore initialized successfully");
  } catch (e) {
    console.error("Failed:", e.message);
  }
}
test();
