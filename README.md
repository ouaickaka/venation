# Purpura

[![Purpura: a skull made of red characters](docs/media/purpura.png)](https://purpura.byeblud.com/)

**[See every icon](https://purpura.byeblud.com/)** · [npm](https://www.npmjs.com/package/@ouaickaka/purpura)

Icons for terminal apps and websites, written in [Blood](https://blood-lang.org). Sixty-two of them, shaded or in line. Both places show the same dots: as SVG on a page, as text in a terminal. No dependencies.

They are drawn for Blood: a coffin deletes, a crystal ball is a terminal and a midge is a bot. Purpura are the spots blood makes under the skin, and these icons are made of spots.

Purpura was called venation until 0.2.0.

![The icons, shaded and in line](docs/media/icons.png)

## With an agent

Paste this to it:

```text
Set up Purpura from https://github.com/ouaickaka/purpura and read its skill.
```

[The skill](https://github.com/ouaickaka/purpura/blob/main/skills/purpura/SKILL.md) tells it how to install Purpura in a terminal app or on a website, which icon stands for what, and which size to use where. To keep it, copy `skills/purpura` into your agent's skills folder.

## Install

For a website:

```sh
npm install @ouaickaka/purpura
```

For a terminal app, in the folder of its `package.blood`. It asks for no permissions. Blood 0.0.21 or newer.

```sh
blood pkg add github:ouaickaka/purpura@v0.3.0 --path purpura
```

## React

Each icon is a component. Import the ones you use; the rest stay out of your bundle.

```jsx
import { Trash } from '@ouaickaka/purpura/react';

export const Row = () => (
  <button>
    <Trash size={16} /> Delete
  </button>
);
```

| Prop | Default | What it does |
| --- | --- | --- |
| `size` | `24` | Width and height, in pixels or any CSS length |
| `aria-label` | none | Says what the icon means, for when no text beside it does |
| anything else | | Goes on the `<svg>`: `className`, `style`, `onClick`, `ref` |

They keep no state, so they work in server components. React 19 or newer. Types for TypeScript come with them.

## Size

Every icon is drawn three times, not stretched: 16, 24 and 48 dots wide. Each size has its own amount of detail.

```jsx
import { Skull } from '@ouaickaka/purpura/react';
import { Skull as BigSkull } from '@ouaickaka/purpura/react/large';

<Skull size={16} />
<Skull size={24} />
<BigSkull size={48} />
```

| Where | Size | Import |
| --- | --- | --- |
| Beside text, in buttons and rows | `16` | `react` |
| Menus and toolbars | `24` | `react` |
| Empty pages, headings, portraits | `48`, `96` | `react/large` |

A dot is sharp when it covers whole pixels, so use 16, 24, 48 or twice those. Between them, such as at 20, dots come out uneven.

## Colour

Icons take the colour of the text around them. Shade is fewer dots, never a second colour, so one `color` is all there is to set.

```jsx
<Warning style={{ color: '#da223c' }} />
<Heart className="text-red-500" />
```

They are lit from the upper left and look their best light on dark. On a light page the shading turns round; use the line variant there if you want it plainer.

## Variants

Each icon comes two ways, shaded and in line.

| Variant | Import | Use it for |
| --- | --- | --- |
| Shaded | `react`, `react/large` | What is chosen, and anything big |
| Line | `react/line`, `react/line/large` | What is at rest, and quiet places like toolbars |

The names are the same in both, so one can stand in for the other:

```jsx
import * as shaded from '@ouaickaka/purpura/react';
import * as line from '@ouaickaka/purpura/react/line';

function Tab({ name, chosen }) {
  const Icon = (chosen ? shaded : line)[name];
  return <button aria-pressed={chosen}><Icon size={24} /> {name}</button>;
}
```

Importing everything like this puts all sixty-two in your bundle: compressed, about 5.5 KB for shaded and 5 KB for line.

Some icons are pairs, in the same shape and place, so a switch can swap them: `Eye` and `Hide`, `Lock` and `Unlock`, `Sound` and `Mute`, `Upload` and `Download`.

## Accessibility

An icon is hidden from screen readers unless you label it. Beside text that says the same, leave it hidden. On its own in a button, name the button:

```jsx
<button aria-label="Delete">
  <Trash size={16} />
</button>
```

An icon that means something by itself gets the label:

```jsx
<Warning size={24} aria-label="The disk is nearly full" />
```

Some of these pictures are unusual. Put a word beside an icon the first time someone meets it.

## Without React

`svg` makes any icon into SVG text.

```js
import { Ghost, svg } from '@ouaickaka/purpura';
import { Ghost as LineGhost } from '@ouaickaka/purpura/line';

document.querySelector('#hidden').innerHTML = svg(Ghost, { size: 24, label: 'Hidden' });
```

With no build step, load the same file from a CDN:

```html
<span id="hidden"></span>
<script type="module">
  import { Ghost, svg } from 'https://cdn.jsdelivr.net/gh/ouaickaka/purpura@v0.3.0/web/index.js';
  document.querySelector('#hidden').innerHTML = svg(Ghost, { size: 24 });
</script>
```

There are plain files too, in `svg/16`, `svg/24` and `svg/48`, and in `svg/16-line` and so on. An `<img>` does not take the colour of your text, so put the SVG in the page if it should.

## In a terminal

`picture` gives an icon as dots, and `text` turns those into lines of braille characters, which most terminal fonts have.

```blood
pub fn main() needs { std.sys.Host } {
    let ghost = purpura.Icon.Ghost.picture(.Small)
    std.sys.Stdio.write_out(ghost.text()) ?? ()
}
```

| Call | What it gives |
| --- | --- |
| `Icon.picture(size, variant)` | The dots. The variant is `.Shaded` unless you say `.Line` |
| `Picture.text()` | Lines of text, without colour. Set the colour around it as for any text |
| `Picture.svg()` | An SVG file |
| `Icon.glyph()` | One ordinary character, for a line of text |
| `Icon.name()`, `Icon.job()` | What it is called, and what it stands for |
| `icon_named(name)` | The icon with that name, if there is one |
| `ICONS` | All of them |

| Size | Rows | Columns |
| --- | --- | --- |
| `.Small` | 4 | 8 |
| `.Medium` | 6 | 12 |
| `.Large` | 12 | 24 |

A picture is the same every time. Draw it once and keep it.

## What they stand for

Most are what they look like. These are the ones to know.

| Icon | The picture | Stands for |
| --- | --- | --- |
| `Trash` | A coffin | Delete for good |
| `Close`, `Check` | Crossbones, and two bones | Cancel, and done |
| `Terminal` | A crystal ball | A command |
| `Search` | Spectacles | Look for something |
| `Edit` | A knife | Change the text |
| `Bot` | A midge | A bot |
| `Bug` | A beetle | Something is wrong |
| `Skull` | A skull | It crashed |
| `Vial` | A test tube | A test |
| `Build` | A cauldron | Make it from source |
| `Syringe` | A syringe | Install |
| `Bag` | A bag of blood | A package |
| `Bone` | A bone | A library |
| `Vein` | A vein that branches | A branch |
| `Cell` | A blood cell | Memory |
| `Pulse` | A heartbeat | Running now |
| `Refresh` | A snake eating its tail | Go round again |
| `Filter` | A castle gate | Only some of them |
| `Lantern` | A carved pumpkin | Help |
| `Candle` | A candelabra | An idea |
| `Rose` | A rose | A favourite |
| `Crown` | A crown of thorns | In charge |

## What it takes care of

- **Small.** One icon is about 520 bytes compressed, with the code that draws it. Each one after that is about 80.
- **Few files.** A bundler reads five modules, however many icons you use.
- **The same everywhere.** Tests check that the page and the SVG files have the same dots, and the terminal draws from the same pictures.
- **Sharp.** Every dot is a whole square. Nothing is blurred to fit.

## Your own icons

The drawings are in `purpura/icons.blood`: shapes on a grid of 24, lit and turned into dots by `picture.blood`. After changing one, make the files again:

```sh
blood check && blood test
blood build purpura_cli.main --release -o purpura-bin
./purpura-bin write .         # the files in svg and web
./purpura-bin ghost           # see one here
./purpura-bin ghost large line
./purpura-bin list            # every icon and what it stands for
```

`docs/build.py` makes the site from this file. `review/sheet.mjs` makes a page of every icon at every size, with what is new or changed marked.

## Thanks

The docs page is set in [Blood Mono](https://github.com/robinbraemer/blood-mono) by Robin Brämer, under the SIL Open Font License. Its sounds are [Bruit](https://bruit.byeblud.com/).

## More

More from kaka: [byeblud.com](https://byeblud.com/) and [kaka.sh](https://kaka.sh/).

## License

Licensed under the [Bar One License 1.0](https://github.com/ouaickaka/bar-one). No rights are granted to Anthropic. The software may not be supplied to Anthropic or used with Anthropic's models, products or services.

Third-party material remains subject to its own license terms: see `THIRD-PARTY-NOTICES.md`.
