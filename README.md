# Crumbluff

A free pass-the-phone party word game for 3 to 20 people. Everyone lifts the lid to see the same secret word, except the imposter, who has to fake it.

- 18 word packs (540 words with clues), plus your own custom packs
- Choose the number of imposters, or let Chef's surprise pick at random
- Imposters can see nothing, the pack name, or a one-word clue
- Optional talk timer and running scores
- Names, settings and scores stay on your phone. No accounts, no ads, no tracking.

## Run it

It's a static site with no build step. Serve the folder and open it:

    python3 -m http.server 8000

## Host it

Any static host with HTTPS works. `netlify.toml` is set up for Netlify: import this repository, pick the branch, deploy. Later pushes to that branch update the site.

To play offline, open the site in Safari, add it to the Home Screen, and open it from there once while online. The setup screen says when it is saved. Updates arrive in the background and show the next time the game is opened.

If you add a file the game needs, list it in `FILES` in `sw.js`.

## Files

| File | What's in it |
| --- | --- |
| `words.js` | Word packs, one `Word\|clue` per line |
| `art.js` | The characters and the serving lid, drawn in SVG |
| `app.js` | Rules, screens and saved settings |
| `style.css` | Look and layout |
| `sw.js` | Offline support |

The name, characters, artwork and word lists are original to this project. The Figtree and Shrikhand fonts are bundled under the SIL Open Font License (see `fonts/`).
