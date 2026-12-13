# E-JUST CS hoodie: vote for a base design

A one-page site where Computer Science students at E-JUST vote for the hoodie designs they like.

- Pick as many of the 49 designs as you like, in 6 groups: E-JUST CS ideas, hoodie styles, CS department hoodies, USA, Egypt and around the world.
- Send one vote. Votes are anonymous.
- After you vote, the **Results** tab shows live totals.

Step 1 is to choose one base design. Step 2 is to make our own version in E-JUST colours (red `#EA232B`, black `#050708`).

## Files

| File | What it does |
| --- | --- |
| `index.html` | The page: Vote and Results tabs, review sheet |
| `style.css` | The look and the motion |
| `data.js` | The 49 hoodies and the 6 groups: short name, note, picture, source link |
| `config.js` | Firebase web config (empty = preview mode) |
| `store.js` | Saves votes and reads totals (Firebase or preview) |
| `app.js` | Picks, review, send, results, navigation |
| `firestore.rules` | Database rules: one vote per anonymous id, no edits |
| `SETUP.md` | How to connect the free vote store |
| `img/` | Reference photos, and the AI photo mockups for the E-JUST ideas and styles (`c-*.jpg`, `s-*.jpg`) |

No build step. GitHub Pages serves the files as they are.

## Preview mode

With `window.FIREBASE_CONFIG = null` in `config.js`, the page works, but votes stay in each browser. Follow `SETUP.md` to collect real votes.

## Photo credit

The photos belong to the stores and sellers named in the "Photo sources" list on the page. They are here only as design reference for a student project. The E-JUST ideas and hoodie styles are mockups made with Figma's AI image tool, not real products.
