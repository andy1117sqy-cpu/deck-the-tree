# Deck the tree

A cosy, interactive 3D Christmas tree you decorate in the browser.

**Play it here:** https://andy1117sqy-cpu.github.io/deck-the-tree/

## What you can do

- Hang ornaments on the tree — baubles, glass drops, stars, hearts, bells, candy canes, snowflakes, gingerbread, icicles, lanterns, photos and presents — in your choice of colours.
- Change how the lights glow, pick a colour palette, choose the topper, and add a bead garland.
- Set the scene: time of day, falling snow, a toy train, Santa's sleigh, a snowman, a village, the northern lights, moon and stars, and shooting stars.
- Play music while you decorate, or bring your own song.
- Write wishes and hang them on the tree, then turn your finished tree into a postcard.
- Short on ideas? "Decorate it for me" does the whole tree in one click. You can also shake the tree, undo, or clear everything and start again.
- Cosy mode hides the controls so you can just enjoy the tree.

Your decorations are saved in your browser, so the tree is still dressed when you come back.

## Running it locally

No build step and no dependencies to install. Open `index.html` in a browser, or serve the folder with any static file server:

```sh
python3 -m http.server
```

then visit http://localhost:8000.

## Files

- `index.html` — page structure and styles
- `app.js` — decorating logic, controls, wishes and postcards
- `scene.js` — the 3D tree scene and rendering
- `sound.js` — music and sound effects

Merry Christmas!
