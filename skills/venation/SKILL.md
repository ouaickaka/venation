---
name: venation
description: Add icons to a Blood terminal app or to a website with venation. Use when asked for icons in a Blood project, when a design should look like Blood's (gothic, dotted, one colour), or when a project already uses venation and an icon has to be chosen, added or changed.
---

# venation

Sixty-two icons, shaded or in line. The same dots are SVG on a website and text in a terminal. No dependencies.

First find out which kind of project this is: `package.blood` means a terminal app, a web page or `package.json` means the web. Then follow that part, and "Choosing icons" for both.

## A website

1. Install it with the project's own package manager. It is not on npm, so install from GitHub:

   ```sh
   npm install --allow-git=root github:ouaickaka/venation#v0.1.0
   ```

   npm refuses packages from GitHub by default. Tell the user, and with their yes add `allow-git=root` to the project's `.npmrc`, or the next `npm install` or `npm ci` fails. pnpm and Bun need neither: `pnpm add github:ouaickaka/venation#v0.1.0`.

2. React 19 or newer: every icon is a component, named as in the table below.

   ```jsx
   import { Trash } from '@ouaickaka/venation/react';             // shaded, 16 and 24
   import { Trash as LineTrash } from '@ouaickaka/venation/react/line'; // line, 16 and 24
   import { Trash as BigTrash } from '@ouaickaka/venation/react/large'; // shaded, 48. Line: react/line/large

   <button aria-label="Delete"><Trash size={16} /></button>
   ```

3. Anything else: `svg(icon, { size, label })` gives SVG text.

   ```js
   import { Trash, svg } from '@ouaickaka/venation'; // also /line, /large, /line/large for the icons; svg is only here
   element.innerHTML = svg(Trash, { size: 16 });
   ```

   With no build step, import from `https://cdn.jsdelivr.net/gh/ouaickaka/venation@v0.1.0/web/index.js`.

4. Colour comes from the text: set `color` on the icon or around it. There is no stroke width to set.

## A Blood terminal app

1. Install it, in the folder of the app's `package.blood`. It needs no caps:

   ```sh
   blood pkg add github:ouaickaka/venation@v0.1.0 --path venation
   ```

2. Draw one. Keep the text: it is the same every time.

   ```blood
   let art = venation.Icon.Ghost.picture(.Small).text()          // 4 rows of 8 characters
   let line = venation.Icon.Ghost.picture(.Medium, .Line).text() // 6 rows of 12. .Large is 12 rows of 24
   let one = venation.Icon.Ghost.glyph()                         // one ordinary character, for a line of text
   ```

   The text has a line break after every row and no colour. Colour it as the app colours other text.

3. Check it: `blood check`, then run the app and look. Commit `package.lock` with the rest.

It needs Blood 0.0.21 or newer.

## Choosing icons

Names are `Trash` in Blood and in JavaScript.

| Job | Icon |
| --- | --- |
| Done, cancel, add | `Check`, `Close`, `Plus` |
| Look for, only some | `Search`, `Filter` |
| Change, write a note, delete, undo, copy | `Edit`, `Quill`, `Trash`, `Undo`, `Copy` |
| Send, upload, download, refresh, a link | `Send`, `Upload`, `Download`, `Refresh`, `Link` |
| Start, pause, stop | `Play`, `Pause`, `Stop` |
| File, folder, picture, saved data | `File`, `Folder`, `Image`, `Disk` |
| Home, settings, how it works, help | `Home`, `Settings`, `Book`, `Lantern` |
| A person, in charge, a bot, talk, a letter | `User`, `Crown`, `Bot`, `Chat`, `Mail` |
| Needs you, warning, bug, crash | `Bell`, `Warning`, `Bug`, `Skull` |
| Waiting or a time, a day, asleep or dark | `Clock`, `Calendar`, `Moon` |
| Shown and not, locked and not, sound and none | `Eye` and `Hide`, `Lock` and `Unlock`, `Sound` and `Mute` |
| A secret, safe, private | `Key`, `Shield`, `Ghost` |
| A command, test, build, install | `Terminal`, `Vial`, `Build`, `Syringe` |
| A package, library, branch, memory, running, fast | `Bag`, `Bone`, `Vein`, `Cell`, `Pulse`, `Bolt` |
| Alive and well, a favourite, an idea, the internet, Blood | `Heart`, `Rose`, `Candle`, `Web`, `Drop` |

## Rules

- **Use 16, 24 or 48, or twice those.** Other sizes make the dots uneven. 16 beside text, 24 in menus, 48 (from `large`) for empty pages and headings.
- **Line at rest, shaded when chosen.** Do not mix the two for things of the same kind.
- **Keep a word beside it.** A coffin for delete is not obvious to everyone. In an icon-only button, name the button with `aria-label`. Beside text that says the same, add no label.
- **One colour.** Never colour part of an icon.
- **In a terminal, save the pictures for where there is room,** such as a welcome screen. In a list or a status line, use `glyph()`.
- If no icon fits, say so. Do not use one that means something else, and do not draw a new one in the app.

When done, tell the user which icon went where, and what any unusual one stands for.
