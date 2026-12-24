#!/usr/bin/env python3
"""Makes docs/index.html from docs/page.html, docs/page.js, the README and the files in web.
Needs blood. The page loads nothing but the font beside it, and tymbal if sound is turned on."""
import html, json, os, re, subprocess, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BLOOD = os.environ.get("BLOOD", str(Path.home() / ".local/blood/blood"))
ORDER = ["With an agent", "Install", "React", "Size", "Colour", "Variants", "Accessibility", "Without React", "In a terminal", "What they stand for", "What it takes care of", "Your own icons", "Thanks", "License"]
NAV = {"icons": "Icons", "install": "Install", "react": "React", "in-a-terminal": "In a terminal", "with-an-agent": "With an agent"}


def modules():
    """Every icon's three pictures in both variants, by name."""
    out = {}
    for variant, end in {"shaded": "", "line": "-line"}.items():
        for file in (f"icons{end}", f"icons{end}-large"):
            for name, dots in re.findall(r"^export const (\w+) = \[(.*)\];$", (ROOT / f"web/{file}.js").read_text(), re.M):
                out.setdefault(name.lower(), {}).setdefault(variant, []).extend(re.findall(r"'([^']+)'", dots))
    return out


def code_of(path):
    return re.sub(r"^export ", "", (ROOT / path).read_text(), flags=re.M)


def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r"`([^`]+)`", r"<code>\1</code>", t)
    t = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", t)
    return re.sub(r"\[([^\]]+)\]\(([^)]+)\)", lambda m: f'<a href="{m[2]}">{m[1]}</a>' if m[2].startswith("http") else m[1], t)


def table(lines, title, icons):
    rows = [[c.strip() for c in l.strip().strip("|").split("|")] for l in lines]
    head, body = rows[0], rows[2:]
    out = [f'<div class="table" role="region" tabindex="0" aria-label="{html.escape(title)}"><table><thead><tr>' + "".join(f'<th scope="col">{inline(h)}</th>' for h in head) + "</tr></thead><tbody>"]
    for r in body:
        first = inline(r[0])
        if title == "What they stand for":
            first = '<span class="named">' + "".join(icons[n.lower()] for n in re.findall(r"`(\w+)`", r[0])) + f"<span>{first}</span></span>"
        cells = [f'<th scope="row">{first}</th>'] + [f'<td data-label="{html.escape(head[k])}">{inline(c)}</td>' if c else '<td class="empty"></td>' for k, c in enumerate(r[1:], 1)]
        out.append("<tr>" + "".join(cells) + "</tr>")
    return "".join(out) + "</tbody></table></div>"


def coloured(text, lang):
    """Blood Mono colours Blood by itself. Shell comments are ours to mark."""
    text = html.escape(text, quote=False)
    if lang == "blood":
        return text
    if lang == "sh":
        text = re.sub(r"(#(?!v\d).*)", r'<span class="c">\1</span>', text)
    if lang == "text":
        text = re.sub(r"(https://\S+)", r"<b>\1</b>", text)
    return f'<span class="sh">{text}</span>'


def code(lines, lang, n):
    label = "command" if lang == "sh" else "code"
    return (f'<div class="code"><pre tabindex="0"><code id="code-{n}">{coloured(chr(10).join(lines), lang)}</code></pre>'
            f'<span class="copy"><button type="button" class="copy-button" data-copy="code-{n}" aria-label="Copy {label} {n}">copy</button><span class="tip" role="status"></span></span></div>')


def sections(icons):
    """The README's sections as HTML, by title."""
    out, title, buf, lines, k, n = {}, None, [], (ROOT / "README.md").read_text().splitlines(), 0, 0
    while k < len(lines):
        l = lines[k]
        if l.startswith("## "):
            if title: out[title] = "\n".join(buf)
            title, buf = l[3:], []
        elif l.startswith("```"):
            end = lines.index("```", k + 1); n += 1
            buf.append(code(lines[k + 1:end], l[3:], n)); k = end
        elif l.startswith("|"):
            end = k
            while end < len(lines) and lines[end].startswith("|"): end += 1
            buf.append(table(lines[k:end], title, icons)); k = end - 1
        elif l.startswith("- "):
            end = k
            while end < len(lines) and lines[end].startswith("- "): end += 1
            buf.append("<ul>" + "".join(f"<li>{inline(x[2:])}</li>" for x in lines[k:end]) + "</ul>"); k = end - 1
        elif l.strip() and title:
            buf.append(f"<p>{inline(l)}</p>")
        k += 1
    out[title] = "\n".join(buf)
    return out


def terminal(cli):
    """What a terminal shows. A browser's space is not as wide as its dots, so gaps are braille with no dots."""
    def art(*how):
        return subprocess.run([cli, *how], capture_output=True, text=True, check=True).stdout[:-1].replace(" ", "\u2800").split("\n")
    def beside(names, *how):
        return "\n".join("\u2800\u2800".join(row) for row in zip(*(art(n, *how) for n in names)))
    said = ["", "<u>midge</u>  3 bots", "<i>2 working, 1 waiting for you</i>", ""]
    return "\n".join([
        "\n".join(f"{a}   {b}" for a, b in zip(art("bot", "small"), said)), "",
        "<i>small</i>", beside(["trash", "skull", "ghost", "lock", "bone", "moon"], "small"), "",
        "<i>medium, line</i>", beside(["terminal", "candle", "home", "key", "lantern"], "medium", "line"), "",
        "<i>large</i>", beside(["skull", "crown"], "large")])


def main():
    pictures = modules()
    words = dict(l.split(": ", 1) for l in (ROOT / "docs/words.txt").read_text().splitlines())
    assert set(words) == set(pictures), set(words) ^ set(pictures)
    with tempfile.TemporaryDirectory() as t:
        cli = Path(t) / "cli"
        subprocess.run([BLOOD, "build", "venation_cli.main", "--release", "-o", cli], check=True, cwd=ROOT, stdout=subprocess.DEVNULL)
        for l in subprocess.run([cli, "list"], capture_output=True, text=True, check=True).stdout.splitlines():
            name, job, glyph = l.split("\t")
            pictures[name] |= {"job": job, "glyph": glyph, "words": words[name]}
        shown = terminal(cli)
    small = {n: re.sub(r' xmlns="[^"]*"', ' class="dots" aria-hidden="true"', (ROOT / f"svg/24/{n}.svg").read_text().strip()) for n in pictures}
    parts = sections(small)
    parts["In a terminal"] = parts["In a terminal"].replace("</p>", f'</p><pre class="term" tabindex="0" aria-label="Icons in a terminal">{shown}</pre>', 1)
    slug = lambda s: re.sub(r"[^a-z]+", "-", s.lower()).strip("-")
    body = ""
    for s in ORDER:
        # The first words go beside the rest, under the heading.
        first = re.search(r"<p>.*?</p>", parts[s]) if "<div" in parts[s] or "<ul" in parts[s] else None
        side = first[0] if first else ""
        rest = parts[s].replace(side, "", 1) if side else parts[s]
        body += f'<section id="{slug(s)}"><div class="side"><h2>{html.escape(s)}</h2>{side}</div><div class="main">{rest}</div></section>\n'
    ask = re.search(r'<div class="code">.*?</div>', parts["With an agent"], re.S)[0].replace('"code-', '"ask-').replace('class="code"', 'class="code ask"')
    script = f"const ICONS = {json.dumps(pictures, ensure_ascii=False, separators=(',', ':'))};\nconst svg = (() => {{\n{code_of('web/dots.js')}return svg;\n}})();\n{(ROOT / 'docs/page.js').read_text()}"
    assert "</script" not in script
    page = (ROOT / "docs/page.html").read_text()
    for mark, value in {"NAV": "".join(f'<li><a href="#{k}">{v}</a></li>' for k, v in NAV.items()), "ASK": ask, "BODY": body, "CODE": script}.items():
        assert f"<!--{mark}-->" in page
        page = page.replace(f"<!--{mark}-->", value)
    (ROOT / "docs/index.html").write_text(page)
    drop = re.search(r' d="([^"]*)"', (ROOT / "svg/16/drop.svg").read_text())[1]
    (ROOT / "docs/icon.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#090909"/><path fill="#da223c" transform="translate(8 8) scale(3)" shape-rendering="crispEdges" d="{drop}"/></svg>\n')
    print(f"docs/index.html, {len(page) // 1024} KB")


main()
