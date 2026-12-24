# venation

Icons for the web and the terminal, made of the same dots by the same [Blood](https://blood-lang.org) code. Solid things in one colour, lit from the upper left. A venation is the pattern of veins in an insect's wing.

An early version: 62 icons, not published yet.

```jsx
import { Check } from '@ouaickaka/venation/react';
import { Disk } from '@ouaickaka/venation/react/large';

<Check size={16} aria-label="Done" />
<Disk size={48} />
```

They take the colour of the text. They are sharpest at 16 and 24, at 48 from `react/large`, and at twice those.

```blood
let p = venation.Icon.Check.picture(.Small)
p.text()
```

There are two variants. Shaded is the usual one. For the other, import from `react/line` and `react/line/large`, or ask for `.picture(.Small, .Line)`.

![Every icon, shaded and in line, at each size](variants.png)

In a terminal, small is 4 rows, medium 6 and large 12. `Icon.job()` says what an icon stands for, since some are pictures of their own: a knife edits and a coffin deletes. `venation list` shows them all. `Icon.glyph()` is one character, for a line of text.

The icons are in `venation/icons.blood`. After changing one:

```sh
blood check && blood test
blood build venation_cli.main --release -o venation-bin && ./venation-bin write .
```

To see them in use, open `draft/index.html`. `draft/sheet.html` has every icon at every size, with what is new or changed marked (see `draft/status.mjs`).
