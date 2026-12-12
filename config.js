// Vote store settings for the Firebase project "ejust-cs-hoodie".
//
// HOW TO CONNECT (one time):
// 1. In the Firebase console, open the project, click "Add app", then the </> web icon.
// 2. Copy ONLY the block that starts with "const firebaseConfig = {" and ends with "};".
// 3. Paste it on the empty line between the two PASTE markers below, then commit.
//
// While no config is pasted, the page runs in preview mode (votes stay in one browser).
// The Firebase web config is meant to be public: the Firestore rules protect the votes.

// ---- PASTE BELOW THIS LINE ----
const firebaseConfig = {
  apiKey: "AIzaSyC3aeD4ot8XYafgKhLB6ZOtIHvegy9AR3U",
  authDomain: "ejust-cs-hoodie.firebaseapp.com",
  projectId: "ejust-cs-hoodie",
  storageBucket: "ejust-cs-hoodie.firebasestorage.app",
  messagingSenderId: "524034371979",
  appId: "1:524034371979:web:bd80aad5a1e947af7d7f8e"
};
// ---- PASTE ABOVE THIS LINE ----

window.FIREBASE_CONFIG = (typeof firebaseConfig !== "undefined") ? firebaseConfig : null;
