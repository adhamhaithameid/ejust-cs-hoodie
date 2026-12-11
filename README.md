# E-JUST CS hoodie: pick a base design

A one-page site where Computer Science students at E-JUST look at 21 university hoodies and pick the ones they like.

Step 1 is to choose one base design. Step 2 is to make our own version in E-JUST colours (red `#EA232B`, black `#050708`).

## How to vote

1. Open the site.
2. Press the heart on each hoodie you like.
3. Tap what you like about it: layout, colours, lettering or print style.
4. Type your name and press **Copy my picks**.
5. Paste the text in the group chat.

Your picks stay in your browser (localStorage). Nothing goes to a server.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The page |
| `style.css` | The look |
| `data.js` | The 21 hoodies: school, notes, tags, colours, source link |
| `app.js` | Filters, picks, copy to clipboard |
| `img/` | Reference photos |

No build step and no libraries. To run it on your computer, open `index.html` in a browser.

## Add a hoodie

1. Put a square photo in `img/`.
2. Add one entry to `window.HOODIES` in `data.js`.

## GitHub Pages

Settings → Pages → Source: "Deploy from a branch" → Branch: `main`, folder `/ (root)`.

## Photo credit

The photos belong to the stores and sellers named on each card. They are here only as design reference for a student project. They are not for sale and are not part of the final design.
