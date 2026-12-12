// Vote store: one place that saves votes and reads totals.
// Two modes:
//   firebase : real votes in Cloud Firestore, one per anonymous sign-in.
//   preview  : votes stay in this browser (used when config.js has no Firebase config).
//
// Interface used by app.js:
//   VoteStore.mode                      "firebase" | "preview"
//   VoteStore.init()        -> Promise   sign in and find this person's earlier vote
//   VoteStore.myVote        -> array of ids or null
//   VoteStore.submit(ids)   -> Promise<{ ok: true } | { ok: false, reason: "already" | "error", message }>
//   VoteStore.watch(cb)     -> starts live totals; cb({ total, counts: { id: n } })

(function () {
  "use strict";

  var SDK = "https://www.gstatic.com/firebasejs/11.10.0/";
  var LOCAL_KEY = "ejust-hoodie-vote-v3";
  var validIds = window.HOODIES.map(function (h) { return h.id; });

  function clean(ids) {
    var seen = {};
    return ids.filter(function (id) {
      if (seen[id] || validIds.indexOf(id) === -1) return false;
      seen[id] = true;
      return true;
    });
  }

  function readLocal() {
    try { return JSON.parse(localStorage.getItem(LOCAL_KEY)); } catch (e) { return null; }
  }
  function writeLocal(ids) {
    try { localStorage.setItem(LOCAL_KEY, JSON.stringify(ids)); } catch (e) { /* private mode */ }
  }

  function tally(lists) {
    var counts = {};
    validIds.forEach(function (id) { counts[id] = 0; });
    lists.forEach(function (picks) {
      (picks || []).forEach(function (id) { if (id in counts) counts[id] += 1; });
    });
    return { total: lists.length, counts: counts };
  }

  // Preview mode
  var preview = {
    mode: "preview",
    myVote: null,
    init: function () {
      preview.myVote = readLocal();
      return Promise.resolve();
    },
    submit: function (ids) {
      if (preview.myVote) return Promise.resolve({ ok: false, reason: "already" });
      preview.myVote = clean(ids);
      writeLocal(preview.myVote);
      preview._emit();
      return Promise.resolve({ ok: true });
    },
    watch: function (cb) {
      preview._cb = cb;
      preview._emit();
    },
    _emit: function () {
      if (preview._cb) preview._cb(tally(preview.myVote ? [preview.myVote] : []));
    }
  };

  // Firebase mode
  var fb = {
    mode: "firebase",
    myVote: null,
    init: function () {
      return Promise.all([
        import(SDK + "firebase-app.js"),
        import(SDK + "firebase-auth.js"),
        import(SDK + "firebase-firestore.js")
      ]).then(function (mods) {
        var appMod = mods[0], authMod = mods[1], fs = mods[2];
        fb._fs = fs;
        var app = appMod.initializeApp(window.FIREBASE_CONFIG);
        fb._db = fs.getFirestore(app);
        var auth = authMod.getAuth(app);
        return authMod.signInAnonymously(auth).then(function (cred) {
          fb._uid = cred.user.uid;
          return fs.getDoc(fs.doc(fb._db, "votes", fb._uid));
        });
      }).then(function (snap) {
        if (snap.exists()) {
          fb.myVote = snap.data().picks || [];
          writeLocal(fb.myVote);
        } else {
          fb.myVote = null;
        }
      });
    },
    submit: function (ids) {
      var fs = fb._fs;
      var picks = clean(ids);
      return fs.setDoc(fs.doc(fb._db, "votes", fb._uid), { picks: picks, at: fs.serverTimestamp() })
        .then(function () {
          fb.myVote = picks;
          writeLocal(picks);
          return { ok: true };
        }, function (err) {
          // The rules allow one create per sign-in and no update: a second vote is refused.
          if (err && err.code === "permission-denied") return { ok: false, reason: "already" };
          return { ok: false, reason: "error", message: err && err.message };
        });
    },
    watch: function (cb) {
      var fs = fb._fs;
      fs.onSnapshot(fs.collection(fb._db, "votes"), function (qs) {
        var lists = qs.docs.map(function (d) { return d.data().picks; });
        cb(tally(lists));
      }, function () {
        cb(null);
      });
    }
  };

  window.VoteStore = window.FIREBASE_CONFIG ? fb : preview;
})();
