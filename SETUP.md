# Connect the vote store (Firebase, free)

> Status (2026-12-12): the Firebase project `ejust-cs-hoodie` exists. Anonymous sign-in is on, `adhamhaithameid.github.io` is an authorized domain, Firestore runs in `europe-west1`, and the rules from `firestore.rules` are published. Only the web app config is left: register a web app and paste its `firebaseConfig` block into `config.js` between the PASTE markers.

The page runs in preview mode until you connect a vote store. In preview mode, votes stay on each device.

These steps use the free Firebase Spark plan. It needs a Google account and no payment card. Menu names can change a little in the Firebase console.

## 1. Make the project

1. Open https://console.firebase.google.com and sign in.
2. Create a project, for example `ejust-cs-hoodie`. You can turn off Google Analytics.

## 2. Turn on anonymous sign-in

1. Open **Build → Authentication** and press **Get started**.
2. Open **Sign-in method**, select **Anonymous**, turn it on and save.
3. Open **Settings → Authorized domains** and add `adhamhaithameid.github.io`.

## 3. Make the database

1. Open **Build → Firestore Database** and press **Create database**.
2. Select a location near Egypt, for example `europe-west1`.
3. Start in **production mode**.
4. Open the **Rules** tab. Replace all the text with the contents of `firestore.rules` from this repo, then press **Publish**.

## 4. Connect the page

1. Open **Project settings** (the gear icon) → **Your apps** → the web icon `</>`.
2. Give the app a name. Do not turn on Firebase Hosting.
3. Copy the `firebaseConfig` object that Firebase shows.
4. In this repo on GitHub, open `config.js` and press the pencil icon.
5. Replace `window.FIREBASE_CONFIG = null;` with `window.FIREBASE_CONFIG = { ...the object you copied... };`
6. Commit the change. GitHub Pages updates the site in about one minute.

The Firebase web config is meant to be public. The rules in `firestore.rules` protect the votes, not the config.

## What the rules do

- Each visitor gets a random anonymous id. The page stores no names and no emails.
- Each id can send one vote. Nobody can change or delete a vote from the page.
- A vote must hold only the hoodie ids from `data.js` (49 now).

## Limits

One vote per person is one vote per browser. A person can vote again from another browser, a private window or after clearing site data. For a class vote this is usually enough. A stronger check needs sign-in with a name, and then the vote is not anonymous.

## See or reset the votes

- See all votes: **Firestore Database → Data → votes**.
- Start again: delete the `votes` collection there.

## Add or remove a hoodie

1. Add it to `window.HOODIES` and `window.LABELS` in `data.js`. Never change an id that already has votes.
2. Put the new id in the `hasOnly([...])` list in `firestore.rules`, and raise the `size() <=` number to the new total.
3. Publish the same rules in the Firebase console (Firestore, Rules tab) first. Then push the site. If you push first, votes that include the new id fail.
