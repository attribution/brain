"""Render a brain's page data (JSON) into one self-contained HTML page and its markdown twin.

Standard library only. It does not ship in the plugin: Attribution's MCP server runs it, in its --api mode, behind the
Brain tools (get_brain_windows, get_brain_status_words, check_brain_page, render_brain_page), and this repository's
tests run its command-line modes. The brain builds the page data; this script draws
it. It never computes a number that appears on the page: every figure is shown exactly as the data
file gives it. Bar lengths, line positions and sort orders are geometry, computed here from each
figure's value; no axis numbers are drawn, and every bar is labeled with its own figure.

Usage (the one preview file):
  python3 renderer/render.py exports/.preview/<page>.json --check
  python3 renderer/render.py exports/.preview/<page>.json --preview   (in a folder)
  python3 renderer/render.py exports/.preview/<page>.json --finalize exports/<kind>s/<name>
  python3 renderer/render.py exports/.preview/<page>.json --discard
  python3 renderer/render.py exports/<kind>s/<name>.json --out exports/<kind>s/<name>
  python3 renderer/render.py exports/.preview/<page>.json --finalize <name> --outdir <folder>   (in Claude chat)
  python3 renderer/render.py exports/.preview/<page>.json --finalize <name> --outdir <folder> --pdf
  python3 renderer/render.py --pdf-probe   (names the PDF tool this machine has, or none; writes nothing)
  python3 renderer/render.py - --status   (the page's status words for a briefing's rows, read from standard input; writes nothing)
  python3 renderer/render.py --window <as-of> --brain <brain> --horizon <days>   (the session's window dates; writes nothing)
  python3 renderer/render.py --api   (for a server holding the data in memory: one JSON request on standard input, one JSON answer on standard output; reads and writes no file)

--check validates and prints the markdown twin; it writes nothing. --preview (in a folder)
validates and draws the page beside the preview file, exports/.preview/<page>.html: that rendered page
is the preview the customer opens. --finalize (on the customer's yes) writes <name>.html, <name>.md and <name>.json from
the preview file and removes the preview file and its drawn preview page. --discard (on a no) removes
them too, and the
exports/.preview and exports/ folders when that leaves them empty (the preview made them). Both
take only a file in exports/.preview/; the brain never deletes files itself. --out redraws a page from
a data file already under exports/. --outdir <folder> (in Claude chat: the sandbox's output folder)
writes the pages under that folder instead of exports/; the name must stay inside it, and only the page and
its markdown twin go there (the data file is working scratch, never handed over). With --outdir the
name is <account-slug>-<kind>-<as-of date><letter> (for example acme-dashboard-2026-10-08a), and a name already
handed over is refused with the next letter named, never overwritten; --replace writes over a draft of
that name that no reply has named yet (a correction before the reply keeps its letter), removing the
draft's PDF first so only a PDF of the new page can stand beside it. --pdf
also prints <name>.pdf from the page through its print stylesheet, with the first PDF tool found (a headless
Chromium or Chrome on the PATH, then the WeasyPrint library; never wkhtmltopdf; nothing is installed and
nothing is fetched); with none it says so in one line and the page is still written. The renderer never
writes outside exports/ or the given --outdir. Exit 0 on success; exit 2 with a plain list of what is wrong when
the data is not fit to render (nothing is written).
"""
import sys

sys.dont_write_bytecode = True  # a check run leaves the folder exactly as it was (no cache folder)

import html  # noqa: E402
import json
import math
from decimal import Decimal, ROUND_HALF_UP
import os
import re

WARRANTY = (
    "Attribution is not responsible for recommendations made by the brain with AI. You can tune, test and validate "
    "the brain by saving preferences to a Claude Project or forking it from the "
    "[GitHub repo](https://github.com/attribution/brain)."
)
_MD_LINK = re.compile(r"\[([^\]]+)\]\((https://[^)\s]+)\)")


def warr_html(t):
    """The warranty for a page: escaped, its Markdown link made a link."""
    return _MD_LINK.sub(r'<a href="\2">\1</a>', esc(t))
KINDS = ("board", "dashboard", "trend")
PREVIEW_DIR = "exports/.preview"  # the one place a file may exist before the customer's yes (the ask-then-write rule)
BOARD_CAPS = (("tiles", 5), ("charts", 3), ("wins", 3), ("actions", 4), ("watching", 4), ("unknowns", 4))
CHART_KINDS = ("bars", "split", "paired", "share")
REF = re.compile(r"\{F:([A-Za-z0-9_.-]+)(?::(abs))?\}")  # {F:id}, or {F:id:abs} for its size without the sign


def refs(text):
    return [m.group(1) for m in REF.finditer(text or "")]


def sign_problems(where, text, figs):
    """Signs in prose: no negative figure with its minus, no sign after a direction word."""
    errs = []
    for m in REF.finditer(text):
        fid, absval = m.group(1), m.group(2)
        f = figs.get(fid)
        if not isinstance(f, dict) or not isinstance(f.get("value"), (int, float)):
            continue
        before = text[:m.start()]
        sentence = re.split(r"[.;:!?\n]\s", before)[-1]
        if f["value"] < 0 and not absval:
            errs.append(f"{where}: a double negative ({{F:{fid}}} shows a minus sign in prose); write it as its size after a loss word, \"a loss of {{F:{fid}:abs}}\" or \"lost {{F:{fid}:abs}}\"")
        elif f["value"] < 0 and not LOSS_BEFORE.search(before):
            errs.append(f"{where}: {{F:{fid}:abs}} is a loss shown as a positive amount; put a loss word right before it (\"a loss of\", \"lost\")")
        elif not absval and str(f.get("display", "")).strip()[:1] in ("+", "-", "−", "(") and DIRECTION.search(sentence):
            errs.append(f"{where}: {{F:{fid}}} shows its sign after a direction word; write {{F:{fid}:abs}} so it reads \"up $75.1K\"")
    return errs


# A loss word already says the direction: "lost $276", never "lost -$276".
# A negative figure in prose is always its size after a loss word ("a loss of $399", "lost $399"),
# never "made -$399"; and a figure after a direction word is shown unsigned ("up $75.1K", never "up +$75.1K").
LOSS_BEFORE = re.compile(r"\b(?:lost|loses|losing|(?:a |net )?loss(?:es)? of|down|fell|fall of|dropped|drop of|declined|decline of|decreased|decrease of|shrank|cut)\s+(?:by\s+)?(?:about\s+)?$", re.I)
DIRECTION = re.compile(r"\b(?:up|down|rose|rise of|grew|growth of|gained|gain of|increased|increase of|climbed|jumped|lost|loss of|fell|fall of|dropped|drop of|declined|decline of|decreased|decrease of|shrank|higher|lower)\b", re.I)
# Numbers a person may type in text: dates, years, quarters and month-day. Anything else is a figure.
DATE_LIKE = re.compile(
    r"\b\d{4}-\d{2}-\d{2}\b|\bQ[1-4]\b|\b(?:19|20)\d{2}\b|"
    r"\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.? \d{1,2}(?:\s?(?:to|-|–)\s?\d{1,2})?\b"
)
LABEL_PREFIXES = ("Prepared from Attribution data read on ", "Analysis prepared from Attribution data read on ")
# Board and trend pages go to outside readers: no guesses and no chat phrasing.
GUESS = re.compile(r"\b(most likely|likely|probably|presumably|perhaps|possibly|apparently|seems?|appears? to|we think|we believe|suggests?)\b", re.I)
CHAT = re.compile(r"\b(your yes|on your yes|you said yes|your boss|ask me|I can|I'll|I've|I'm|I will|I would|I'd)\b", re.I)
QUOTED = re.compile(r"\"[^\"]*\"|“[^”]*”")
SOURCE_KEY = re.compile(r"^(R|D|S)\d+$")


# ----------------------------------------------------------------------------- validation

def parse_display(s):
    """The number a display string shows, and the size of its last shown digit (for rounding)."""
    t = s.strip()
    neg = t.startswith("-") or t.startswith("−") or (t.startswith("(") and t.endswith(")"))
    m = re.search(r"(\d[\d,]*)(?:\.(\d+))?\s*([kKmM]?)", t)
    if not m:
        return None
    whole = m.group(1).replace(",", "")
    dec = m.group(2) or ""
    mult = {"k": 1e3, "K": 1e3, "m": 1e6, "M": 1e6}.get(m.group(3), 1)
    n = float(whole + ("." + dec if dec else "")) * mult
    return (-n if neg else n), 0.5 * (10 ** -len(dec)) * mult


def _round(x, places):
    return Decimal(repr(x)).quantize(Decimal(1).scaleb(-places), rounding=ROUND_HALF_UP)


def is_count(f):
    return f.get("unit") not in ("USD", "%", "ratio", "", None)


def compact(f):
    """The board page's form of a figure: $412.9K, $1.84M, 4.28x, +17.3%, about 38. Rounding is this
    code's, never the model's; the appendix lists the full figure beside it."""
    v, disp, unit = float(f["value"]), f["display"].strip(), f.get("unit")
    sign = "-" if v < 0 else ("+" if disp.startswith("+") else "")
    a = abs(v)
    if unit == "USD":
        if _round(a, 0) >= 999_950:
            return f"{sign}${_round(a / 1e6, 2)}M"
        if a >= 1000:
            return f"{sign}${_round(a / 1e3, 1)}K"
        return f"{sign}${_round(a, 0):,}"
    if unit == "%":
        return f"{sign}{_round(a, 1)}%"
    if unit == "ratio":
        return f"{sign}{_round(a, 2)}x"
    if is_count(f):
        if float(a).is_integer():
            return f"{sign}{int(a):,}"
        return f"about {sign}{_round(a, 0):,}"
    return disp


def text_numbers_problem(text):
    """A typed number in free text (outside figure refs, quotes and dates) is not allowed."""
    rest = DATE_LIKE.sub("", QUOTED.sub("", REF.sub("", text)))
    m = re.search(r"\d", rest)
    return None if not m else rest[max(0, m.start() - 20): m.start() + 20].strip()


def free_texts(d):
    """Every free-text field the model writes, with where it sits."""
    out = [("headline", d.get("meta", {}).get("headline", "")), ("ask", d.get("ask", ""))]
    out += [("wins", w) for w in d.get("wins", [])]
    out += [("unknowns", u) for u in d.get("unknowns", [])]
    for a in d.get("actions", []):
        out += [("actions", a.get("problem", "")), ("actions", a.get("action", "")), ("actions", a.get("owner", ""))]
    for x in d.get("watching", []):
        out += [("watching", x.get("what", "")), ("watching", x.get("owner", ""))]
    for t in d.get("tiles", []):
        out.append(("tiles", t.get("label", "")))
        out += [("tiles", s.get("text", "")) for s in t.get("sub", [])]
    for c in d.get("charts", []) + ([d["trend"]] if d.get("trend") else []):
        out += [("charts", c.get("title", "")), ("charts", c.get("note", ""))]
    return out


def chart_refs(c):
    k = c.get("kind")
    if k == "bars":
        # A return-against-target band: the account's target as a marker, a line's own target on its row.
        return ([b.get("figure") for b in c.get("bars", [])] + [b["target"] for b in c.get("bars", []) if b.get("target")]
                + ([c["marker"].get("figure")] if c.get("marker") else []))
    if k == "split":
        return [b.get("figure") for b in c.get("parts", [])]
    if k == "paired":
        return [b.get("figure") for g in c.get("groups", []) for b in g.get("bars", [])]
    if k == "share":
        return [c.get("figure"), c.get("marker", {}).get("figure")]
    return []


def validate(d):
    if d.get("kind") == "dashboard":  # the operator board, its own data file (schema 2)
        return dash_validate(d) if d.get("schema") == 2 else ["the dashboard's data file is schema 2; see the README's dashboard data file"]
    errs = []
    if d.get("schema") != 1:
        errs.append("schema must be 1")
    kind = d.get("kind")
    if kind not in KINDS:
        errs.append(f"kind must be one of {', '.join(KINDS)}")
    meta = d.get("meta", {})
    for f in ("title", "period", "as_of", "label"):
        if not meta.get(f):
            errs.append(f"meta.{f} is missing")
    acct = meta.get("account", {})
    if not acct.get("name") or not str(acct.get("id", "")).strip():
        errs.append("meta.account needs a name and an id")
    if d.get("warranty") != WARRANTY:
        errs.append("the warranty text is not the canonical boundary, word for word")

    sources = {}
    for group, prefix in (("reads", "R"), ("calcs", "D"), ("settings", "S")):
        items = d.get(group, [])
        for i, s in enumerate(items, 1):
            key = s.get("key", "")
            if key != f"{prefix}{i}":
                errs.append(f"{group}: keys must run {prefix}1, {prefix}2 ... in order with no gaps (found {key or 'none'} at {i})")
            if not s.get("what"):
                errs.append(f"{group} {key}: says nothing about what it is")
            sources[key] = s
        if group == "reads":
            for s in items:
                if not s.get("call"):
                    errs.append(f"reads {s.get('key')}: no report call (tool, view, model, event, dates)")
                errs += link_problems(f"reads {s.get('key')}", s)
        if group == "calcs":
            for s in items:
                if not s.get("inputs") or not s.get("method"):
                    errs.append(f"calcs {s.get('key')}: inputs and method are both required")

    figs = d.get("figures", {})
    for fid, f in figs.items():
        src = f.get("source", "")
        if not SOURCE_KEY.match(src) or src not in sources:
            errs.append(f"figure {fid}: its source {src or '(none)'} is not a listed read, calculation or setting")
        disp = f.get("display")
        if not isinstance(disp, str) or not isinstance(f.get("value"), (int, float)):
            errs.append(f"figure {fid}: needs a display string and a numeric value")
            continue
        p = parse_display(disp)
        if disp != compact(f) and (p is None or abs(p[0] - f["value"]) > p[1] + 1e-9):
            errs.append(f"figure {fid}: shows {disp} but its value is {f['value']}")
    used = set()

    def need(fid, where):
        if fid not in figs:
            errs.append(f"{where}: refers to figure {fid}, which is not in the figures list")
        else:
            used.add(fid)

    for where, text in free_texts(d):
        for fid in refs(text):
            need(fid, where)
        errs.extend(sign_problems(where, text or "", figs))
        bad = text_numbers_problem(text or "")
        if bad:
            errs.append(f"{where}: a number typed into text must be a figure ({{F:id}}): \"...{bad}...\"")
    for t in d.get("tiles", []):
        need(t.get("figure"), f"tile {t.get('label')}")
        for s in t.get("sub", []):
            need(s.get("figure"), f"tile {t.get('label')}")
    for c in d.get("charts", []):
        if c.get("kind") not in CHART_KINDS:
            errs.append(f"chart {c.get('title')}: kind must be one of {', '.join(CHART_KINDS)}")
        for fid in chart_refs(c):
            if fid is not None:
                need(fid, f"chart {c.get('title')}")
        if c.get("kind") == "split" and any(figs.get(p.get("figure"), {}).get("value", 0) < 0 for p in c.get("parts", [])):
            errs.append(f"chart {c.get('title')}: a split cannot show a negative part")
    tr = d.get("trend")
    if tr:
        for p in tr.get("points", []):
            need(p.get("this"), "trend")
            need(p.get("last"), "trend")
        if not 2 <= len(tr.get("points", [])) <= 12:
            errs.append("trend: between 2 and 12 points")
    for x in d.get("watching", []):
        if not (x.get("what") or "").strip() or not (x.get("owner") or "").strip():
            errs.append("watching: each line needs what is watched and who owns it")
        if not re.match(r"^\d{4}-\d{2}-\d{2}$", x.get("date", "")):
            errs.append(f"watching: {x.get('date')} is not a YYYY-MM-DD date; every watched line is dated")
    if kind == "board":
        for field, cap in BOARD_CAPS:
            if len(d.get(field, [])) > cap:
                errs.append(f"board: at most {cap} {field} (one printed page)")
        if not errs and all(k in d for k in ("tiles", "ask")) and not board_fits(d):
            errs.append("board: too much text for one printed page even with the detail moved after it; shorten the headline, tile labels, the first problem or the ask")
        for fid, f in figs.items():
            if not f.get("label"):
                errs.append(f"figure {fid}: a board figure needs a label (the appendix lists each one)")
            elif text_numbers_problem(f["label"]):
                errs.append(f"figure {fid}: a number typed into its label")
        head = set(refs(meta.get("headline", "")))
        for w in d.get("wins", []):
            again = head & set(refs(w))
            if again:
                errs.append(f"board: a win repeats the headline's figure {sorted(again)[0]}; list other wins, or drop the section")
        for u in d.get("unknowns", []):
            if re.search(r"fractional", u, re.I):
                errs.append("board: the fractional-count line belongs in chat and the appendix, not under Still unknown")
        label = meta.get("label", "")
        if not label.startswith(LABEL_PREFIXES) or meta.get("as_of", "") not in label:
            errs.append("board: the footer label reads \"Prepared from Attribution data read on <as_of> ...\"")
        if not isinstance(d.get("ask"), str) or not d.get("ask", "").strip():
            errs.append("board: exactly one ask")
    for where, text in free_texts(d) + [("meta", meta.get(k, "")) for k in ("audience", "eyebrow", "label", "title")]:
        g = GUESS.search(QUOTED.sub("", text or ""))
        if g:
            errs.append(f"{where}: \"{g.group(0)}\" is a guess; the page says only what is served or calculated, or names the gap")
        c = CHAT.search(QUOTED.sub("", text or "")) if kind in ("board", "trend") else None
        if c:
            errs.append(f"{where}: \"{c.group(0)}\" is chat wording; the page is for an outside reader")
    if kind == "trend" and not tr:
        errs.append("trend page: the trend block is missing")
    for key, s in sources.items():
        if not any(f.get("source") == key for fid, f in figs.items() if fid in used):
            errs.append(f"{key}: listed but no figure on the page uses it")
    for fid in figs:
        if fid not in used:
            errs.append(f"figure {fid}: listed but never shown")
    return errs


# ----------------------------------------------------------------------------- shared helpers

def esc(s):
    return html.escape(str(s), quote=True)


# Served names (channels, campaigns, keywords, views, events) come from UTM parameters anyone can set by sending a
# crafted link to the customer's site. The HTML escapes them (esc); the markdown twin
# neutralizes them (md, code); a report link is drawn only when it is an Attribution report address (REPORT_URL).
REPORT_URL = re.compile(r"^https://(?:dashboard|app)\.attributionapp\.com/[^\s<>\"'`\\]*$")
MD_SPECIAL = re.compile(r"([\\`*_\[\]<>|!~])")


def md(s):
    """A served string in the markdown twin: one line, every markdown control character escaped, so a name like
    "[x](javascript:...)", "<script>" or "a|b" prints as itself and never as a link, an image, HTML or a table cell."""
    return MD_SPECIAL.sub(r"\\\1", re.sub(r"[\x00-\x1f\x7f]+", " ", str(s)))


def code(s):
    """A served string inside a markdown code span: one line, and no backtick to close the span early."""
    return re.sub(r"[\x00-\x1f\x7f]+", " ", str(s)).replace("`", "'")


def link_problems(where, r):
    """A read's report links (url, url2): Attribution report addresses only, never another host or scheme."""
    return [f"{where}: {k} is not an Attribution report link (https://dashboard.attributionapp.com/...); nothing else is linked"
            for k in ("url", "url2") if r.get(k) and not REPORT_URL.match(str(r[k]))]


class Notes:
    """Footnote numbers for sources, in the order the appendix lists them (reads, calcs, settings)."""

    def __init__(self, d):
        self.order = [s["key"] for g in ("reads", "calcs", "settings") for s in d.get(g, [])]
        self.n = {k: i + 1 for i, k in enumerate(self.order)}
        self.board = False  # the board summary: compact figures, no footnote markers


    def of(self, fig):
        return self.n[fig["source"]]


def shown(notes, f):
    return compact(f) if notes.board else f["display"]


def magnitude(f):
    """A figure's size without its sign, for text that already says the direction ("lost $276")."""
    disp = f["display"].strip()
    if disp.startswith("(") and disp.endswith(")"):
        disp = disp[1:-1]
    return dict(f, value=abs(float(f["value"])), display=disp.lstrip("+-−"))


def fig_html(d, notes, fid, mark=True, absval=False):
    f = d["figures"][fid]
    f = magnitude(f) if absval else f
    n = notes.of(f)
    sup = f'<sup class="fn"><a href="#src-{n}">{n}</a></sup>' if mark and not notes.board else ""
    return f'<span class="fig">{esc(shown(notes, f))}</span>{sup}'


def fig_md(d, notes, fid, absval=False):
    f = d["figures"][fid]
    f = magnitude(f) if absval else f
    return md(shown(notes, f)) if notes.board else f'{md(f["display"])} [{notes.of(f)}]'


def text_html(d, notes, text):
    parts, last = [], 0
    for m in REF.finditer(text):
        parts.append(esc(text[last:m.start()]))
        parts.append(fig_html(d, notes, m.group(1), absval=bool(m.group(2))))
        last = m.end()
    parts.append(esc(text[last:]))
    return "".join(parts)


def text_md(d, notes, text):
    parts, last = [], 0
    for m in REF.finditer(text):
        parts.append(md(text[last:m.start()]))
        parts.append(fig_md(d, notes, m.group(1), absval=bool(m.group(2))))
        last = m.end()
        if text.startswith("(", last):  # a footnote's [n] never runs into "(" and becomes a link
            parts.append("\\")
    parts.append(md(text[last:]))
    return "".join(parts)


def val(d, fid):
    return float(d["figures"][fid]["value"])


# ----------------------------------------------------------------------------- SVG charts

FULL, HALF = 796, 384  # the page's text column and half of it, in CSS pixels: chart text draws at true size


MONTHS = ("January", "February", "March", "April", "June", "July", "August", "September", "October", "November", "December")


def short_label(t):
    """Chart labels abbreviate full month names ("September 2026" -> "Sep 2026") so they never clip."""
    return re.sub(r"\b(" + "|".join(MONTHS) + r")\b", lambda m: m.group(1)[:3], t)


def text_w(t, size=12.5):
    """A generous estimate of a label's drawn width (system fonts run about 0.58 em per character)."""
    return len(t) * size * 0.58


def label_col(labels, W, size=12.5):
    """The label column: wide enough for the longest label, never more than two fifths of the chart."""
    return min(W * 0.4, max(48.0, max((text_w(t, size) for t in labels), default=0) + 16))


def svg_bars(d, notes, c, W=HALF):
    bars = c["bars"]
    vals = [val(d, b["figure"]) for b in bars]
    marks = [val(d, b["target"]) for b in bars if b.get("target")] + ([val(d, c["marker"]["figure"])] if c.get("marker") else [])
    lo, hi = min(0.0, min(vals + marks)), max(0.0, max(vals + marks))
    span = (hi - lo) or 1.0
    labels = [short_label(b["label"]) for b in bars]
    lab_w, val_w, row = label_col(labels, W), 118, 28
    plot = W - lab_w - val_w
    zero = lab_w + plot * (0 - lo) / span
    h = row * len(bars) + 8
    out = [f'<svg viewBox="0 0 {W} {h}" width="100%" style="max-width:{W}px" role="img" aria-label="{esc(c["title"])}">']
    for i, (b, v) in enumerate(zip(bars, vals)):
        y = 4 + i * row
        x0 = zero if v >= 0 else zero - plot * (-v) / span
        w = max(1.5, plot * abs(v) / span)
        cls = "bar-now" if b.get("current") else ("bar-ly" if b.get("muted") else "bar")
        f = d["figures"][b["figure"]]
        out.append(f'<text x="{lab_w - 10:.1f}" y="{y + 17}" text-anchor="end" class="lab">{esc(labels[i])}</text>')
        out.append(f'<rect x="{x0:.1f}" y="{y + 4}" width="{w:.1f}" height="18" rx="2" class="{cls}"/>')
        tx = (x0 + w + 8) if v >= 0 else (x0 - 8)
        anchor = "start" if v >= 0 else "end"
        out.append(f'<text x="{tx:.1f}" y="{y + 17}" text-anchor="{anchor}" class="val">{esc(shown(notes, f))}</text>')
    out.append(f'<line x1="{zero:.1f}" y1="2" x2="{zero:.1f}" y2="{h - 2}" class="axis"/>')
    for i, b in enumerate(bars):
        if b.get("target"):
            tx = zero + plot * (val(d, b["target"]) - 0) / span
            y = 4 + i * row
            out.append(f'<line x1="{tx:.1f}" y1="{y + 1}" x2="{tx:.1f}" y2="{y + 25}" class="marker"/>')
    mk = c.get("marker")
    if mk:
        mx = zero + plot * (val(d, mk["figure"]) - 0) / span
        out.append(f'<line x1="{mx:.1f}" y1="2" x2="{mx:.1f}" y2="{h - 2}" class="marker"/>')
        anchor = "end" if mx > W - 160 else "start"
        tx = mx - 6 if anchor == "end" else mx + 6
        out.append(f'<text x="{tx:.1f}" y="{h + 12}" text-anchor="{anchor}" class="lab">{esc(mk["label"])}</text>')
    out.append("</svg>")
    svg = "".join(out)
    if mk:
        svg = svg.replace(f'viewBox="0 0 {W} {h}"', f'viewBox="0 0 {W} {h + 18}"', 1)
    return svg


SEG = ("seg0", "seg1", "seg2", "seg3")  # the accent, then three distinct greys; the legend uses the same shades


def svg_split(d, notes, c, W=HALF):
    """One whole in parts. Each part its own shade; a part too thin for its name inside gets its name and
    value beneath the bar, placed left to right so labels never overlap."""
    parts = c["parts"]
    vals = [val(d, p["figure"]) for p in parts]
    total = sum(vals) or 1.0
    bars, outside, x = [], [], 0.0
    for i, (p, v) in enumerate(zip(parts, vals)):
        w = W * v / total
        bars.append(f'<rect x="{x:.1f}" y="6" width="{max(3.0, w - 2):.1f}" height="26" class="{SEG[i % 4]}"/>')
        name = short_label(p["label"])
        if w - 16 >= text_w(name, 12):
            bars.append(f'<text x="{x + 8:.1f}" y="24" class="inbar{" inbar-now" if i % 4 in (0, 3) else ""}">{esc(name)}</text>')
        else:
            outside.append((x, f'{name} {shown(notes, d["figures"][p["figure"]])}'))
        x += w
    rows, h = [], 40
    for x0, t in outside:
        tw = text_w(t, 11.5)
        for r in rows:
            xs = max(x0, r["end"] + 12)
            if xs + tw <= W:
                r["items"].append((xs, t))
                r["end"] = xs + tw
                break
        else:
            xs = min(x0, max(0.0, W - tw))
            rows.append({"end": xs + tw, "items": [(xs, t)]})
    for ri, r in enumerate(rows):
        y = 50 + ri * 16
        for xs, t in r["items"]:
            bars.append(f'<text x="{xs:.1f}" y="{y}" class="lab sm">{esc(t)}</text>')
        h = y + 6
    return (f'<svg viewBox="0 0 {W} {h}" width="100%" style="max-width:{W}px" role="img" aria-label="{esc(c["title"])}">'
            + "".join(bars) + "</svg>")


def svg_share(d, notes, c, W=HALF):
    v = max(0.0, min(100.0, val(d, c["figure"])))
    out = [f'<svg viewBox="0 0 {W} 52" width="100%" style="max-width:{W}px" role="img" aria-label="{esc(c["title"])}">',
           f'<rect x="0" y="8" width="{W}" height="22" class="track"/>',
           f'<rect x="0" y="8" width="{W * v / 100:.1f}" height="22" class="bar-now"/>']
    mk = c.get("marker")
    if mk:
        mv = max(0.0, min(100.0, val(d, mk["figure"])))
        mx = W * mv / 100
        out.append(f'<line x1="{mx:.1f}" y1="2" x2="{mx:.1f}" y2="36" class="marker"/>')
        anchor = "end" if mx > W - 160 else "start"
        tx = mx - 6 if anchor == "end" else mx + 6
        out.append(f'<text x="{tx:.1f}" y="48" text-anchor="{anchor}" class="lab">{esc(mk["label"])}</text>')
    out.append("</svg>")
    return "".join(out)


def svg_paired(d, notes, c, W=HALF):
    groups = c["groups"]
    vals = [val(d, b["figure"]) for g in groups for b in g["bars"]]
    hi = max([0.0] + vals) or 1.0
    lab_w, val_w, bar_h, gap = label_col([short_label(g["label"]) for g in groups], W), 150, 11, 9
    plot = W - lab_w - val_w
    per = len(groups[0]["bars"]) * (bar_h + 3) + gap if groups else 0
    h = per * len(groups) + 4
    out = [f'<svg viewBox="0 0 {W} {h}" width="100%" style="max-width:{W}px" role="img" aria-label="{esc(c["title"])}">']
    for gi, g in enumerate(groups):
        y0 = 2 + gi * per
        out.append(f'<text x="{lab_w - 10:.1f}" y="{y0 + bar_h + 4}" text-anchor="end" class="lab">{esc(short_label(g["label"]))}</text>')
        for bi, b in enumerate(g["bars"]):
            y = y0 + bi * (bar_h + 3)
            v = max(0.0, val(d, b["figure"]))
            w = max(1.5, plot * v / hi)
            cls = "bar-now" if bi == len(g["bars"]) - 1 else "bar"
            f = d["figures"][b["figure"]]
            out.append(f'<rect x="{lab_w}" y="{y}" width="{w:.1f}" height="{bar_h}" rx="2" class="{cls}"/>')
            out.append(f'<text x="{lab_w + w + 6:.1f}" y="{y + bar_h - 2}" class="val sm">{esc(b["label"])} {esc(shown(notes, f))}</text>')
    out.append("</svg>")
    return "".join(out)


def svg_trend(d, notes, t, W=FULL):
    pts = t["points"]
    this = [val(d, p["this"]) for p in pts]
    last = [val(d, p["last"]) for p in pts]
    # Fit the scale to the data (a trend is about change); the page says the scale starts above zero.
    lo_v, hi_v = min(this + last), max(this + last)
    pad = (hi_v - lo_v) * 0.15 or abs(hi_v) * 0.1 or 1.0
    lo, hi = lo_v - pad, hi_v + pad
    left, right, top, bottom, h = 16, 96, 14, 30, 210
    pw, ph = W - left - right, h - top - bottom
    xs = [left + (pw * i / (len(pts) - 1) if len(pts) > 1 else pw / 2) for i in range(len(pts))]
    y = lambda v: top + ph * (1 - (v - lo) / (hi - lo))
    out = [f'<svg viewBox="0 0 {W} {h}" width="100%" style="max-width:{W}px" role="img" aria-label="{esc(t["title"])}">',
           f'<line x1="{left}" y1="{top + ph}" x2="{left + pw}" y2="{top + ph}" class="axis"/>']
    for series, cls in ((last, "line-ly"), (this, "line-now")):
        pts_s = " ".join(f"{x:.1f},{y(v):.1f}" for x, v in zip(xs, series))
        out.append(f'<polyline points="{pts_s}" class="{cls}" fill="none"/>')
    for i, p in enumerate(pts):
        out.append(f'<circle cx="{xs[i]:.1f}" cy="{y(last[i]):.1f}" r="3" class="dot-ly"/>')
        cls = "dot-open" if p.get("maturing") else "dot-now"
        out.append(f'<circle cx="{xs[i]:.1f}" cy="{y(this[i]):.1f}" r="4" class="{cls}"/>')
        out.append(f'<text x="{xs[i]:.1f}" y="{h - 10}" text-anchor="middle" class="lab sm">{esc(p["label"])}</text>')
    ty, ly = y(this[-1]) + 4, y(last[-1]) + 4
    if abs(ty - ly) < 14:  # the last points are close: push the two names apart, the higher one up
        mid, up = (ty + ly) / 2, this[-1] >= last[-1]
        ty, ly = (mid - 7, mid + 7) if up else (mid + 7, mid - 7)
    out.append(f'<text x="{xs[-1] + 10:.1f}" y="{ty:.1f}" class="lab sm now">This year</text>')
    out.append(f'<text x="{xs[-1] + 10:.1f}" y="{ly:.1f}" class="lab sm">Last year</text>')
    out.append("</svg>")
    return "".join(out)


SVG = {"bars": svg_bars, "split": svg_split, "share": svg_share, "paired": svg_paired}


def legend_html(d, notes, c):
    k = c["kind"]
    if k == "split":
        items = [f'<li><span class="key key-{SEG[i % 4]}"></span>{esc(p["label"])}: {fig_html(d, notes, p["figure"])}</li>'
                 for i, p in enumerate(c["parts"])]
        return f'<ul class="legend">{"".join(items)}</ul>'
    if k == "share":
        items = [f'<li>{esc(c.get("figure_label", "Share"))}: {fig_html(d, notes, c["figure"])}</li>']
        if c.get("marker"):
            items.append(f'<li>{esc(c["marker"]["label"])}: {fig_html(d, notes, c["marker"]["figure"])}</li>')
        return f'<ul class="legend">{"".join(items)}</ul>'
    if k == "bars" and (c.get("marker") or any(b.get("target") for b in c["bars"])):
        items = ([f'<li>{esc(c["marker"]["label"])}: {fig_html(d, notes, c["marker"]["figure"])}</li>'] if c.get("marker") else [])
        items += [f'<li>{esc(b["label"])}, its own target: {fig_html(d, notes, b["target"])}</li>' for b in c["bars"] if b.get("target")]
        return f'<ul class="legend">{"".join(items)}</ul>'
    if notes.board:
        return ""
    srcs = sorted({notes.of(d["figures"][f]) for f in chart_refs(c) if f})
    links = ", ".join(f'<a href="#src-{n}">{n}</a>' for n in srcs)
    return f'<p class="src">Sources: {links}</p>'


def chart_html(d, notes, c, wide=False):
    note = f'<p class="note">{text_html(d, notes, c["note"])}</p>' if c.get("note") else ""
    return (f'<figure class="chart{" wide" if wide else ""}"><figcaption>{esc(c["title"])}</figcaption>'
            f'{SVG[c["kind"]](d, notes, c, FULL if wide else HALF)}{legend_html(d, notes, c)}{note}</figure>')


def trend_html(d, notes):
    t = d["trend"]
    rows = "".join(
        f'<tr><td>{esc(p["label"])}{" <em>(still maturing)</em>" if p.get("maturing") else ""}</td>'
        f'<td class="num">{fig_html(d, notes, p["this"])}</td><td class="num">{fig_html(d, notes, p["last"])}</td></tr>'
        for p in t["points"])
    note = f'<p class="note">{text_html(d, notes, t["note"])}</p>' if t.get("note") else ""
    return (f'<section class="trend"><h2>{esc(t["title"])}</h2>'
            f'<p class="legendline"><span class="key key-now"></span>This year, solid line'
            f'<span class="key key-ly"></span>Last year, dashed line'
            # The hollow point is named only when one is drawn.
            f'{"; a hollow point is a month still maturing" if any(p.get("maturing") for p in t["points"]) else ""}. '
            f'The scale starts above zero to show the change; the table below gives every figure.</p>'
            f'{svg_trend(d, notes, t)}'
            f'<table class="tt"><thead><tr><th>Month</th><th class="num">{esc(t.get("this_label", "This year"))}</th>'
            f'<th class="num">{esc(t.get("last_label", "Last year"))}</th></tr></thead><tbody>{rows}</tbody></table>{note}</section>')


# ----------------------------------------------------------------------------- page assembly

# A PDF printed by Chrome gives no text mapping to a glyph the font swapped in (Inter's, in Claude chat): the figure
# prints right and copies out missing or wrong. So in both sheets tabular figures are a screen rule, and print turns
# off contextual alternates (the minus, plus and brackets beside a digit) and a list number's own tabular figures.
# The print rule is on every element and important: a `font` shorthand resets the property on its own element.
CSS = """
:root{--ink:#1f2933;--muted:#5f6b7a;--rule:#e3e7ec;--paper:#ffffff;--soft:#f5f7f9;--bar:#a8b3bf;--ly:#cfd6de;--accent:#1d4ed8;--dark:#6b7785}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font:15px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased}
main{max-width:860px;margin:0 auto;padding:40px 32px 56px}
header{border-bottom:1px solid var(--rule);padding-bottom:16px;margin-bottom:22px}
.eyebrow{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:0 0 6px}
h1{font-size:26px;line-height:1.2;margin:0 0 6px;font-weight:650;letter-spacing:-.01em}
.meta{color:var(--muted);font-size:13.5px;margin:0}
.headline{font-size:18px;line-height:1.45;margin:0 0 22px;font-weight:500}
h2{font-size:13px;letter-spacing:.07em;text-transform:uppercase;color:var(--muted);margin:26px 0 10px;font-weight:600}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin:0 0 8px}
.tile{border:1px solid var(--rule);border-radius:8px;padding:12px 14px;background:var(--paper)}
.tile .tl{font-size:12.5px;color:var(--muted);margin:0 0 4px}
.tile .tv{font-size:21px;font-weight:650;letter-spacing:-.01em;margin:0}
.tile .ts{font-size:12.5px;color:var(--muted);margin:4px 0 0}
.charts{display:grid;grid-template-columns:1fr 1fr;gap:18px 28px}
.chart{margin:0}.chart.wide{grid-column:1/-1}
figcaption{font-size:14px;font-weight:600;margin:0 0 6px}
svg{display:block;overflow:visible}
svg text{font-family:inherit;fill:var(--ink)}
.lab{font-size:12.5px}.val{font-size:12.5px;fill:var(--ink)}.sm{font-size:11.5px}
.now{fill:var(--accent);font-weight:600}
.bar{fill:var(--bar)}.bar-ly{fill:var(--ly)}.bar-now{fill:var(--accent)}.track{fill:var(--soft)}
.axis{stroke:var(--rule);stroke-width:1}.marker{stroke:var(--ink);stroke-width:2;stroke-dasharray:3 2}
.inbar{font-size:12px;fill:var(--ink)}.inbar-now{fill:#fff}
.seg0{fill:var(--accent)}.seg1{fill:var(--bar)}.seg2{fill:var(--ly)}.seg3{fill:var(--dark)}
.key.key-seg0{background:var(--accent)}.key.key-seg1{background:var(--bar)}.key.key-seg2{background:var(--ly)}.key.key-seg3{background:var(--dark)}
.line-now{stroke:var(--accent);stroke-width:2.5}.line-ly{stroke:var(--bar);stroke-width:2;stroke-dasharray:5 4}
.dot-now{fill:var(--accent)}.dot-open{fill:#fff;stroke:var(--accent);stroke-width:2}.dot-ly{fill:var(--bar)}
.legend{list-style:none;padding:0;margin:6px 0 0;font-size:13px;display:flex;flex-wrap:wrap;gap:4px 18px}
.key{display:inline-block;width:10px;height:10px;border-radius:2px;background:var(--bar);margin:0 6px 0 0;vertical-align:-1px}
.key-now{background:var(--accent)}.key-ly{background:var(--ly);margin-left:16px}
.legendline{font-size:13px;color:var(--muted);margin:0 0 8px}
.src,.note{font-size:12px;color:var(--muted);margin:4px 0 0}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:0 28px}
ul.list{margin:0;padding:0 0 0 18px}ul.list li{margin:0 0 6px}
.actions li .act{display:block;color:var(--ink)}.actions li .who{display:block;font-size:12.5px;color:var(--muted)}
.actions li .prob{font-weight:600}
.ask{border-left:3px solid var(--accent);background:var(--soft);padding:12px 16px;margin:20px 0 0;font-size:15.5px;border-radius:0 6px 6px 0}
.ask strong{display:block;font-size:12px;letter-spacing:.07em;text-transform:uppercase;color:var(--muted);font-weight:600;margin:0 0 2px}
.unknowns{font-size:13.5px;color:var(--muted)}
footer.board-foot{margin-top:26px;padding-top:10px;border-top:1px solid var(--rule);font-size:11px;color:var(--muted)}
footer.board-foot p{margin:0 0 3px}
sup.fn{font-size:9.5px;line-height:0;margin-left:1px}sup.fn a{color:var(--muted);text-decoration:none}
a{color:var(--accent)}
table{border-collapse:collapse;width:100%;font-size:13.5px}
th,td{text-align:left;padding:6px 8px;border-bottom:1px solid var(--rule);vertical-align:top}
th{font-size:12px;color:var(--muted);font-weight:600}
.num{text-align:right;white-space:nowrap}
.tbl .rows{display:flex;flex-direction:column;font-size:13.5px}
.tbl .row{display:grid;gap:8px;padding:7px 8px;border-bottom:1px solid var(--rule);align-items:baseline}
.tbl .row.head{order:-1;font-size:12px;color:var(--muted);font-weight:600;background:var(--soft)}
.tbl .grp{display:block;font-size:11.5px;color:var(--muted)}
.sortbar{display:flex;gap:6px;align-items:center;margin:0 0 8px;font-size:12.5px;color:var(--muted)}
.sortbar label{border:1px solid var(--rule);border-radius:999px;padding:3px 11px;cursor:pointer;color:var(--ink)}
.vh{position:absolute;opacity:0;width:1px;height:1px}
.vh:focus-visible~.sortbar{outline:2px solid var(--accent);outline-offset:3px}
.appendix{break-before:page;page-break-before:always;margin-top:48px;padding-top:24px;border-top:2px solid var(--rule);font-size:12.5px}
.appendix h2{margin-top:0}.appendix h3{font-size:13px;margin:16px 0 6px}.figlist{font-size:12px;margin:0 0 12px}
.sourced{font-size:12px;color:var(--muted);margin:-14px 0 16px}.dir{font-size:.85em;color:var(--muted)}
.appendix ol{padding-left:22px}.appendix li{margin:0 0 9px}
.appendix code{font-size:11.5px;color:var(--muted);word-break:break-word}
.appendix .k{font-weight:600}
.trend{break-before:page;page-break-before:always;margin-top:40px}
.more{margin-top:40px}.more h2.more-h{font-size:15px;color:var(--ink);letter-spacing:0;text-transform:none;margin-top:0}
.moreline{font-size:12px;color:var(--muted);margin:12px 0 0}
.dated td:first-child{white-space:nowrap}
@media screen{.tile .tv,.tile .ts,.val,.fig,.num,.dated td:first-child{font-variant-numeric:tabular-nums}}
@page{margin:14mm}
@media print{
 *{font-variant-ligatures:no-contextual !important}li::marker{font-variant-numeric:normal}
 body{font-size:10.5px;line-height:1.4}main{max-width:none;padding:0}
 header{padding-bottom:8px;margin-bottom:10px}.sourced{font-size:9.5px;margin:-6px 0 8px}h1{font-size:19px}.meta{font-size:10.5px}
 .headline{font-size:13px;margin-bottom:10px}h2{margin:10px 0 4px;font-size:10px}
 .tiles{gap:8px}.tile{padding:6px 9px}.tile .tl,.tile .ts{font-size:10px}.tile .tv{font-size:15px}
 .board .charts{gap:6px 22px}figcaption{font-size:11.5px;margin-bottom:2px}
 .chart.wide svg{max-width:78%}.legend{font-size:10.5px;margin-top:2px}.src,.note{font-size:9.5px;margin-top:2px}
 ul.list li{margin:0 0 3px}.actions li .who{font-size:9.5px}
 .ask{padding:7px 12px;margin:10px 0 0;font-size:11.5px}.unknowns{font-size:10px}
 footer.board-foot{margin-top:10px;padding-top:6px;font-size:8.5px}
 .board{break-after:page;page-break-after:always}.more{margin-top:0}.moreline{font-size:9.5px;margin:8px 0 0}
 .chart,.tile,.ask,li,.row{break-inside:avoid}
 .sortbar{display:none}
 .appendix{margin-top:0;padding-top:0;border-top:0;font-size:9.5px}.appendix h3{font-size:10.5px;margin:10px 0 4px}
 .figlist{font-size:9.5px}.figlist td,.figlist th{padding:2px 6px}.appendix li{margin:0 0 5px}.appendix code{font-size:8.5px}
 a{color:inherit;text-decoration:none}
}
"""


def header_html(d):
    m = d["meta"]
    acct = m["account"]
    aud = f' · {esc(m["audience"])}' if m.get("audience") else ""
    return (f'<header><p class="eyebrow">{esc(m.get("eyebrow", "Marketing summary"))}</p><h1>{esc(m["title"])}</h1>'
            f'<p class="meta">{esc(acct["name"])} (project {esc(acct["id"])}) · {esc(m["period"])} · as of {esc(m["as_of"])}{aud}</p></header>')


def direction(d, fid):
    """A neutral direction mark before a change on a tile: the sign and the arrow carry it, never colour."""
    f = d["figures"][fid]
    if f["display"].strip()[:1] not in "+-−" or f["value"] == 0:
        return ""
    return "▲" if f["value"] > 0 else "▼"


def arrow(d, fid):
    a = direction(d, fid)
    return f'<span class="dir">{a}</span> ' if a else ""


def tiles_html(d, notes):
    out = []
    for t in d.get("tiles", []):
        subs = "".join(f'<p class="ts">{arrow(d, s["figure"])}{fig_html(d, notes, s["figure"])} {esc(s["text"])}</p>' for s in t.get("sub", []))
        out.append(f'<div class="tile"><p class="tl">{esc(t["label"])}</p><p class="tv">{fig_html(d, notes, t["figure"])}</p>{subs}</div>')
    return f'<div class="tiles">{"".join(out)}</div>' if out else ""


def charts_html(d, notes, cs=None):
    cs = d.get("charts", []) if cs is None else cs
    if not cs:
        return ""
    items = []
    for i, c in enumerate(cs):
        wide = c.get("wide") or (len(cs) % 2 == 1 and i == len(cs) - 1)
        items.append(chart_html(d, notes, c, bool(wide)))
    return f'<div class="charts">{"".join(items)}</div>'


def wins_actions_html(d, notes, wins=None, actions=None, more=False):
    wins = "".join(f"<li>{text_html(d, notes, w)}</li>" for w in (d.get("wins", []) if wins is None else wins))
    acts = "".join(
        f'<li><span class="prob">{text_html(d, notes, a["problem"])}</span>'
        f'<span class="act">{text_html(d, notes, a["action"])}</span>'
        f'<span class="who">{esc(a.get("owner", ""))}{", by " + esc(a["date"]) if a.get("date") else ""}</span></li>'
        for a in (d.get("actions", []) if actions is None else actions))
    left = f'<div><h2>What went well</h2><ul class="list">{wins}</ul></div>' if wins else ""
    title = "More problems, and what we are doing" if more else "Problems, and what we are doing"
    right = f'<div><h2>{title}</h2><ul class="list actions">{acts}</ul></div>' if acts else ""
    return f'<div class="{"cols" if left and right else "one"}">{left}{right}</div>' if (left or right) else ""


def watching_html(d, notes, rows):
    """What we are watching: watching-not-acting lines, each dated, its owner named."""
    if not rows:
        return ""
    items = "".join(f'<li>{text_html(d, notes, x["what"])} <span class="who">{esc(x["owner"])}, re-check {esc(x["date"])}</span></li>'
                    for x in sorted(rows, key=lambda x: x["date"]))
    return f'<h2>What we are watching</h2><ul class="list watching">{items}</ul>'


def watching_md(d, notes, rows):
    if not rows:
        return []
    return (["## What we are watching", ""]
            + [f'- {text_md(d, notes, x["what"])} ({md(x["owner"])}, re-check {md(x["date"])})' for x in sorted(rows, key=lambda x: x["date"])] + [""])


def appendix_html(d, notes):
    items = []
    for g, title in (("reads", "Report"), ("calcs", "The brain's calculation"), ("settings", "Setting from your setup")):
        for s in d.get(g, []):
            n = notes.n[s["key"]]
            if g == "reads":
                link = f' <a href="{esc(s["url"])}">open the report</a>' if s.get("url") else ""
                # A comparison read serves two reports; the board's appendix carries both links.
                link += f' <a href="{esc(s["url2"])}">open part 2</a>' if s.get("url2") else ""
                scope = f' · {s["scope"]}' if s.get("scope") else ""
                detail = f'<br><code>{esc(s["call"] + scope)}</code>{link}'
            elif g == "calcs":
                detail = f'<br>Inputs: {esc(s["inputs"])}<br>Method: {esc(s["method"])}'
            else:
                detail = f'<br>{esc(s.get("value", ""))}'
            items.append(f'<li id="src-{n}"><span class="k">{esc(s["key"])}</span> · {title}: {esc(s["what"])}{detail}</li>')
    if d["kind"] == "board":
        rows = "".join(
            f'<tr><td>{esc(f["label"])}</td><td class="num">{esc(compact(f))}</td><td class="num">{esc(f["display"])}</td>'
            f'<td><a href="#src-{notes.of(f)}">{esc(f["source"])}</a></td></tr>' for f in d["figures"].values())
        frac = ('<p>Channels share credit for each conversion, so counts can be fractional; the summary page rounds them '
                'to the nearest whole number with "about", and this list gives each exact figure.</p>'
                if any(is_count(f) and not float(f["value"]).is_integer() for f in d["figures"].values()) else "")
        figs = (f'<h3>Every figure on the summary page</h3><p>Rounded on the page; the full figure is the one the report '
                f'or calculation gave.</p>{frac}<table class="figlist"><thead><tr><th>Figure</th><th class="num">On the page</th>'
                f'<th class="num">Full figure</th><th>Source</th></tr></thead><tbody>{rows}</tbody></table>'
                f'<h3>Reports, calculations and settings</h3>')
        intro = ""
    else:
        figs = ""
        intro = '<p>Each small number on the page points to an entry here. Reports open in Attribution; calculations show their inputs.</p>'
    return (f'<section class="appendix"><h2>Appendix: where every figure comes from</h2>{intro}{figs}'
            f'<ol>{"".join(items)}</ol></section>')


def footer_html(d):
    return (f'<footer class="board-foot"><p>{esc(d["meta"]["label"])}</p><p>{warr_html(d["warranty"])}</p></footer>')


# ----------------------------------------------------------------------------- the one-page board

# A printed board summary must fit one page (Letter or A4, 14mm margins). The renderer estimates the
# printed height of the summary from its content and, when it would spill, keeps the headline, the
# tiles, what went well, the first two charts, the top three actions and the ask, and moves the rest to
# "More detail" after the summary. Measured in Chrome's print layout, Letter binds (a 710px
# column, about 950px tall; A4's narrower column is never taller than its 1017px page), so the estimate
# is in Letter's column: text is wrapped word by word, and each chart's height is its own drawing's.
PAGE_W, PAGE_H = 710.0, 935.0  # one body line under the page; no spill across the 274 printed variants
LINE = 14.7  # the print body line: 10.5px type at 1.4


def _lines(text, size, width, bold=False):
    """Header and tiles (within 2px of the print): a character count."""
    plain = REF.sub("$000.0K", text or "")
    per = max(1, int(width // (size * (0.58 if bold else 0.54))))
    return max(1, -(-len(plain) // per))


def _wrap(d, text, size, width, bold=False):
    """Lines a paragraph takes, wrapped word by word with each figure at its printed width."""
    figs = d.get("figures", {})
    plain = REF.sub(lambda m: compact(magnitude(figs[m.group(1)]) if m.group(2) else figs[m.group(1)]) if m.group(1) in figs else "$000.0K", text or "")
    per, n, cur = width / (size * (0.50 if bold else 0.48)), 1, 0
    for w in plain.split():
        need = len(w) if cur == 0 else cur + 1 + len(w)
        if need > per and cur:
            n, cur = n + 1, len(w)
        else:
            cur = need
    return n


def _chart_h(d, c, wide):
    w = PAGE_W if wide else (PAGE_W - 22) / 2
    notes = Notes(d)
    notes.board = True
    vw, vh = (float(x) for x in re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', SVG[c["kind"]](d, notes, c, FULL if wide else HALF)).groups())
    shown_w = min(vw, w)  # the drawing's inline max-width wins over the print sheet's 78%
    h = 16.1 * _wrap(d, c["title"], 11.5, w, True) + 2 + vh * shown_w / vw
    items = [re.sub(r"<[^>]+>", "", x) for x in re.findall(r"<li>(.*?)</li>", legend_html(d, notes, c))]
    if items:
        rows, cur = 1, 0.0
        for t in items:
            iw = len(t) * 10.5 * 0.5 + 34  # the key, its gap, the text
            rows, cur = (rows + 1, iw) if cur and cur + iw > w else (rows, cur + iw)
        h += 2 + LINE * rows + 4 * (rows - 1)
    if c.get("note"):
        h += 2 + 13.3 * _wrap(d, c["note"], 9.5, w)
    return h


def _charts_h(d, cs):
    h, i = 0.0, 0
    while i < len(cs):
        wide = cs[i].get("wide") or (len(cs) % 2 == 1 and i == len(cs) - 1)
        if wide:
            h += _chart_h(d, cs[i], True) + 6
            i += 1
        else:
            h += max(_chart_h(d, c, False) for c in cs[i:i + 2]) + 6
            i += 2
    return h + 4 if cs else 0.0


def summary_h(d, cs, wins, actions, unknowns, more_line, watching=()):
    m = d["meta"]
    W = 688.0  # the header and tiles keep their own measure
    col = (PAGE_W - 22) / 2 - 18
    h = 17 + 6 + 23 * _lines(m["title"], 19, W, True) + 6 + 15 * _lines(m["period"] + m.get("audience", "") + m["account"]["name"] + "      ", 10.5, W) + 19
    h += 16  # the sourcing line
    h += 18.2 * _wrap(d, m.get("headline", ""), 13, PAGE_W) + 10 if m.get("headline") else 0
    tiles = d.get("tiles", [])
    for r in range(0, len(tiles), 4):
        row = tiles[r:r + 4]
        h += max(14 + 14.5 * _lines(t["label"], 10, (W - 24) / 4 - 20) + 25 + sum(14.5 * _lines(s["text"] + " +$000.0K", 10, (W - 24) / 4 - 20) + 4 for s in t.get("sub", []))
                 for t in row) + 8
    h += _charts_h(d, cs)
    left = sum(LINE * _wrap(d, w, 10.5, col) + 3 for w in wins)
    right = sum(LINE * (_wrap(d, a["problem"], 10.5, col, True) + _wrap(d, a["action"], 10.5, col)) + 13.3 + 3 for a in actions)
    h += (28 + max(left, right)) if (wins or actions) else 0
    h += (28 + sum(LINE * _wrap(d, x["what"] + " " + x["owner"] + ", re-check 0000-00-00", 10.5, PAGE_W - 18) + 3 for x in watching)) if watching else 0
    h += 10 + 14 + 19 + 16.5 * _lines(d.get("ask", ""), 11.5, W - 30)
    h += (28 + sum(LINE * _wrap(d, u, 10, PAGE_W - 18) + 3 for u in unknowns)) if unknowns else 0
    h += 16 if more_line else 0
    h += 16 + 12.5 * (_lines(m["label"], 8.5, W) + _lines(d["warranty"], 8.5, W)) + 6
    return h


def board_layout(d):
    """What the summary page carries, and what moves to More detail so the summary prints on one page."""
    cs, wins, acts, unk = d.get("charts", []), d.get("wins", []), d.get("actions", []), d.get("unknowns", [])
    wat = d.get("watching", [])
    full = {"charts": cs, "wins": wins, "actions": acts, "watching": wat, "unknowns": unk, "more": None}
    if summary_h(d, cs, wins, acts, unk, False, wat) <= PAGE_H:
        return full
    # Wins always stay on page 1; the kept set is the headline, tiles, what went well, the
    # first two charts, the top three actions and the ask. Tighter still: fewer charts, then fewer actions.
    keep, na = min(2, len(cs)), min(3, len(acts))
    while keep > 0 and summary_h(d, cs[:keep], wins, acts[:na], [], True) > PAGE_H:
        keep -= 1
    while na > 1 and summary_h(d, [], wins, acts[:na], [], True) > PAGE_H:
        na -= 1
    more = {"charts": cs[keep:], "wins": [], "actions": acts[na:], "watching": wat, "unknowns": unk}
    return {"charts": cs[:keep], "wins": wins, "actions": acts[:na], "watching": [], "unknowns": [], "more": more}


def board_fits(d):
    """The floor: the header, headline, tiles, the wins, one action, the ask and the footer fit one page."""
    return summary_h(d, [], d.get("wins", []), d.get("actions", [])[:1], [], True) <= PAGE_H


MORE_LINE = "So the summary fits one page, more detail follows it on the next page."


def more_html(d, notes, more):
    if not more:
        return ""
    unknowns = "".join(f"<li>{text_html(d, notes, u)}</li>" for u in more["unknowns"])
    return (f'<section class="more"><h2 class="more-h">More detail</h2>{charts_html(d, notes, more["charts"])}'
            + wins_actions_html(d, notes, more["wins"], more["actions"], more=True)
            + watching_html(d, notes, more.get("watching", []))
            + (f'<h2>Still unknown</h2><ul class="list unknowns">{unknowns}</ul>' if unknowns else "") + "</section>")


def page_html(d):
    if d["kind"] == "dashboard":
        return dash_html(d)
    notes = Notes(d)
    kind = d["kind"]
    m = d["meta"]
    head = header_html(d)
    headline = f'<p class="headline">{text_html(d, notes, m["headline"])}</p>' if m.get("headline") else ""
    parts = []
    if kind == "board":
        notes.board = True
        lay = board_layout(d)
        unknowns = "".join(f"<li>{text_html(d, notes, u)}</li>" for u in lay["unknowns"])
        headline = f'<p class="headline">{text_html(d, notes, m["headline"])}</p>' if m.get("headline") else ""
        board = (head + '<p class="sourced">Every figure is sourced in the appendix.</p>' + headline + tiles_html(d, notes)
                 + charts_html(d, notes, lay["charts"]) + wins_actions_html(d, notes, lay["wins"], lay["actions"])
                 + watching_html(d, notes, lay["watching"])
                 + f'<p class="ask"><strong>The one ask</strong>{text_html(d, notes, d["ask"])}</p>'
                 + (f'<h2>Still unknown</h2><ul class="list unknowns">{unknowns}</ul>' if unknowns else "")
                 + (f'<p class="moreline">{MORE_LINE}</p>' if lay["more"] else "")
                 + footer_html(d))
        parts.append(f'<section class="board">{board}</section>')
        parts.append(more_html(d, notes, lay["more"]))
        notes.board = False
        if d.get("trend"):
            parts.append(trend_html(d, notes))
    else:
        parts.append(head + headline + trend_html(d, notes).replace('class="trend"', 'class="trend first"', 1) + footer_html(d))
    body = "".join(parts) + appendix_html(d, notes)
    extra = ".trend.first{break-before:auto;page-break-before:auto;margin-top:0}"
    return ('<!doctype html><html lang="en"><head><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<title>{esc(m["title"])}</title><style>{CSS}{extra}</style></head>'
            f'<body><main>{body}</main></body></html>\n')


# ----------------------------------------------------------------------------- markdown twin

def body_md(d, notes, charts, wins, actions, more=False):
    L = []
    for c in charts:
        L += [f'## {md(c["title"])}', ""]
        if c["kind"] in ("bars", "split"):
            for b in c.get("bars", c.get("parts", [])):
                own = f' (its own target {fig_md(d, notes, b["target"])})' if b.get("target") else ""
                L.append(f'- {md(b["label"])}: {fig_md(d, notes, b["figure"])}{own}')
            if c["kind"] == "bars" and c.get("marker"):
                L.append(f'- {md(c["marker"]["label"])}: {fig_md(d, notes, c["marker"]["figure"])}')
        elif c["kind"] == "paired":
            for g in c["groups"]:
                L.append(f'- {md(g["label"])}: ' + "; ".join(f'{md(b["label"])} {fig_md(d, notes, b["figure"])}' for b in g["bars"]))
        elif c["kind"] == "share":
            L.append(f'- {md(c.get("figure_label", "Share"))}: {fig_md(d, notes, c["figure"])}')
            if c.get("marker"):
                L.append(f'- {md(c["marker"]["label"])}: {fig_md(d, notes, c["marker"]["figure"])}')
        if c.get("note"):
            L += ["", text_md(d, notes, c["note"])]
        L.append("")
    if wins:
        L += ["## What went well", ""] + [f"- {text_md(d, notes, w)}" for w in wins] + [""]
    if actions:
        L += ["## More problems, and what we are doing" if more else "## Problems, and what we are doing", ""]
        for a in actions:
            who = md(a.get("owner", "")) + (f', by {md(a["date"])}' if a.get("date") else "")
            L.append(f'- **{text_md(d, notes, a["problem"])}** {text_md(d, notes, a["action"])} ({who})')
        L.append("")
    return L


def page_md(d):
    if d["kind"] == "dashboard":
        return dash_md(d)
    notes = Notes(d)
    m = d["meta"]
    acct = m["account"]
    L = [f'# {md(m["title"])}', "", f'{md(acct["name"])} (project {md(acct["id"])}) · {md(m["period"])} · as of {md(m["as_of"])}'
         + (f' · {md(m["audience"])}' if m.get("audience") else ""), ""]
    if d["kind"] == "board":
        notes.board = True
        L += ["Every figure is sourced in the appendix.", ""]
    if m.get("headline"):
        L += [f'> {text_md(d, notes, m["headline"])}', ""]
    if d.get("tiles"):
        L += ["## At a glance", ""]
        for t in d["tiles"]:
            subs = "".join(f'; {(direction(d, s["figure"]) + " ") if direction(d, s["figure"]) else ""}{fig_md(d, notes, s["figure"])} {md(s["text"])}' for s in t.get("sub", []))
            L.append(f'- **{md(t["label"])}:** {fig_md(d, notes, t["figure"])}{subs}')
        L.append("")
    lay = board_layout(d) if d["kind"] == "board" else {
        "charts": d.get("charts", []), "wins": d.get("wins", []), "actions": d.get("actions", []),
        "watching": d.get("watching", []), "unknowns": d.get("unknowns", []), "more": None}
    L += body_md(d, notes, lay["charts"], lay["wins"], lay["actions"])
    L += watching_md(d, notes, lay.get("watching", []))
    if d.get("ask"):
        L += ["## The one ask", "", text_md(d, notes, d["ask"]), ""]
    if lay["unknowns"]:
        L += ["## Still unknown", ""] + [f"- {text_md(d, notes, u)}" for u in lay["unknowns"]] + [""]
    if lay["more"]:
        mo = lay["more"]
        L += [MORE_LINE, "", "## More detail", ""] + body_md(d, notes, mo["charts"], mo["wins"], mo["actions"], more=True)
        L += watching_md(d, notes, mo.get("watching", []))
        if mo["unknowns"]:
            L += ["## Still unknown", ""] + [f"- {text_md(d, notes, u)}" for u in mo["unknowns"]] + [""]
    notes.board = False
    if d.get("trend"):
        t = d["trend"]
        L += [f'## {md(t["title"])}', "", f'| Month | {md(t.get("this_label", "This year"))} | {md(t.get("last_label", "Last year"))} |', "|---|---:|---:|"]
        for p in t["points"]:
            L.append(f'| {md(p["label"])}{" (still maturing)" if p.get("maturing") else ""} | {fig_md(d, notes, p["this"])} | {fig_md(d, notes, p["last"])} |')
        if t.get("note"):
            L += ["", text_md(d, notes, t["note"])]
        L.append("")
    L += ["---", "", md(m["label"]), "", d["warranty"], "", "## Appendix: where every figure comes from", ""]
    if d["kind"] == "board":
        L += ["### Every figure on the summary page", "", "Rounded on the page; the full figure is the one the report or calculation gave.", ""]
        if any(is_count(f) and not float(f["value"]).is_integer() for f in d["figures"].values()):
            L += ["Channels share credit for each conversion, so counts can be fractional; the summary page rounds them to the "
                  "nearest whole number with \"about\", and this list gives each exact figure.", ""]
        L += ["| Figure | On the page | Full figure | Source |", "|---|---:|---:|---|"]
        L += [f'| {md(f["label"])} | {md(compact(f))} | {md(f["display"])} | {notes.of(f)} ({md(f["source"])}) |' for f in d["figures"].values()]
        L += ["", "### Reports, calculations and settings", ""]
    for g in ("reads", "calcs", "settings"):
        for s in d.get(g, []):
            n = notes.n[s["key"]]
            if g == "reads":
                call = s["call"] + (f' · {s["scope"]}' if s.get("scope") else "")
                link = (f'{s["url"]}' + (f' · part 2: {s["url2"]}' if s.get("url2") else "") + f' - `{code(call)}`') if s.get("url") else f'`{code(call)}`'
                L.append(f'{n}. {md(s["key"])} · Report: {md(s["what"])}.\n   {link}')
            elif g == "calcs":
                L.append(f'{n}. {md(s["key"])} · The brain\'s calculation: {md(s["what"])}. Inputs: {md(s["inputs"])}. Method: {md(s["method"])}.')
            else:
                L.append(f'{n}. {md(s["key"])} · Setting from your setup: {md(s["what"])}. {md(s.get("value", ""))}')
    return "\n".join(L).rstrip() + "\n"


# ----------------------------------------------------------------------------- the dashboard (schema 2)
#
# The operator board. The brain writes the served figures
# from its reads; this code formats them, applies the status rules and does the page's few calculations, each
# listed in the appendix with its inputs and method (D1 ...), so no figure is the model's own arithmetic
# (the no-math rule). Static: no scripts, no controls; the only links are the appendix's report links.

DASH_NOUN = {"dtc-ecommerce": ("order", "orders"), "b2b-enterprise-slg": ("won deal", "won deals")}
DASH_SOURCES = ("from this Project", "from the attached file", "from the task prompt", "said in this chat", "generic (none saved)")
# The settings the page reads (the brain's settings): key, plain label, generic value per brain, allowed range, form.
DASH_SETTINGS = (
    ("paid_return_target", "paid return target", {"dtc-ecommerce": 2.5}, (0.1, 20.0), "x"),
    ("review_line", "review line", {"dtc-ecommerce": 100.0}, (1.0, 1_000_000.0), "loss"),
    ("verdict_min_spend", "verdict minimum spend", {"dtc-ecommerce": 25.0, "b2b-enterprise-slg": 5000.0}, (0.0, None), "usd"),
    # B2B says "your sales cycle" wherever ecommerce says "settling horizon".
    ("settling_horizon_days", "settling horizon", {"dtc-ecommerce": 7}, (1, 365), "days"),
    ("sales_cycle_days", "sales cycle", {"b2b-enterprise-slg": 90}, (1, 365), "days"),
    ("recent_spend_change_share", "spend-change flag line", {"dtc-ecommerce": 50.0, "b2b-enterprise-slg": 50.0}, (1.0, 100.0), "pct"),
    # The untraced-share alert line (generic 25% in both brains); above it, What stands out opens with tracking.
    ("tracking_alert_line", "tracking alert line", {"dtc-ecommerce": 25.0, "b2b-enterprise-slg": 25.0}, (1.0, 100.0), "pct"),
    # The band a ramped line's latest week is read in (held inside it, improved above, fell below), a
    # setting the customer can change (the brain's settings, the objective block's "ramp band").
    ("ramp_band", "ramp band", {"dtc-ecommerce": 10.0}, (1.0, 100.0), "pct"),
)
# The setting that bounds what is still maturing: the settling horizon (ecommerce) or the sales cycle (B2B).
HORIZON_KEY = {"dtc-ecommerce": "settling_horizon_days", "b2b-enterprise-slg": "sales_cycle_days"}
# A scoped read's id came from a result this session (the output-formatting rule: scope ids are mechanical).
SCOPE_FROM = re.compile(r"\bfrom (?:the filter tree|the views list|\[?R\d+\]?)\b")
# The row that holds what has no channel attached, when the data file names none: Attribution's own name for it.
UNTRACED_ROW = "Unknown Source"
VERDICT_MIN_HIGH = {"dtc-ecommerce": 100_000.0, "b2b-enterprise-slg": 1_000_000.0}
# The goal (the brain's settings; ecommerce): which measures lead the headline boxes. Blended is the
# generic value and the default order; the rest of the boxes follow in that order, and what the four boxes
# don't take goes to the second row.
GOALS = ("efficiency", "growth", "new customers", "repeat profit", "blended")
GOAL_LEAD = {"blended": (), "efficiency": ("roas",), "growth": ("revenue", "orders"),
             "new customers": ("new_cac", "first_share"), "repeat profit": ("repeat_revenue",)}
DASH_ORDER = {"dtc-ecommerce": ("revenue", "profit", "roas", "spend", "orders", "cost_per_order", "new_cac", "conversion_rate"),
              "b2b-enterprise-slg": ("revenue", "profit", "roas", "spend", "orders", "cost_per_order", "conversion_rate")}
# The file the brain hands over: <account-slug>-<kind>-<as-of date><letter>, the letter advancing
# for each file of that kind made on the same date in the session.
FILE_NAME = re.compile(r"^(?P<slug>[a-z0-9]+(?:-[a-z0-9]+)*)-(?P<kind>dashboard|board|trend)-(?P<date>\d{4}-\d{2}-\d{2})(?P<letter>[a-z])$")
UNPAID_FOLD = 500.0  # a page rule (the approved design): unpaid rows under this revenue fold into one row
ROW_KEYS = ("spend", "revenue", "roas", "profit", "cost_per_order", "orders")
TOTAL_KEYS = ROW_KEYS + ("conversion_rate",)
MONTH_KEYS = ("spend", "revenue", "profit", "roas")
PCT_KEYS = ("revenue", "profit", "roas", "spend", "orders", "cost_per_order", "conversion_rate")
STATUS_WORD = dict(held="held", hold="tracking hold", stopped="stopped", settling="settling", ramping="ramping", zero="zero", losing="losing",
                   growing="growing", falling="orders falling", above="above target", below="below target", small="too small")
MON = ("Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec")
MON_FULL = ("January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December")
BANNED_PAGE = re.compile(r"\b(MCP|pipeline|attribution model|conversion event)\b", re.I)


def _num(x):
    return isinstance(x, (int, float)) and not isinstance(x, bool)


def _usd(x):
    return ("-$" if x < 0 else "$") + f"{abs(x):,.2f}"


def _usd0(x):
    return ("-$" if x < 0 else "$") + f"{abs(x):,.0f}"


def _k(x):
    """A bar's rounded label ($114.4k): the page's display form; the bar's title carries the full figure."""
    a, s = abs(x), "-" if x < 0 else ""
    if _round(a, 0) >= 999_950:
        return f"{s}${_round(a / 1e6, 2)}M"
    if a >= 1000:
        return f"{s}${_round(a / 1e3, 1)}k"
    return f"{s}${_round(a, 0)}"


def _kn(x):
    """A count bar's rounded label: no dollar sign, thousands as k."""
    a, s = abs(x), "-" if x < 0 else ""
    if a >= 1000:
        return f"{s}{_round(a / 1e3, 1)}k"
    return f"{s}{_round(a, 0)}"


def _x(x):
    return f"{x:.2f}x"


def _tx(x):
    return f"{x:g}x"


def _cnt(x):
    """A count as served: a fractional count (channels share credit) keeps its served decimals (the
    exact count in tables), never rounded here."""
    return f"{x:,.0f}" if float(x).is_integer() else f"{x:,.3f}".rstrip("0")


def _cnt1(x):
    """A count in the channel tables: a fractional count to one decimal (52.9), the page's display form;
    the appendix keeps it exact."""
    return f"{x:,.0f}" if float(x).is_integer() else f"{x:,.1f}"


def _date(s):
    import datetime
    return datetime.date.fromisoformat(s)


def _plus(d, days):
    import datetime
    return d + datetime.timedelta(days=days)


def _day(d, year=True):
    return f"{MON[d.month - 1]} {d.day}" + (f", {d.year}" if year else "")


def _span(a, b, year=True):
    if a.year == b.year:
        return f"{_day(a, False)} to {_day(b, False)}" + (f", {b.year}" if year else "")
    return f"{_day(a)} to {_day(b)}"


def _quarter(y, q):
    """A calendar quarter's first and last day (q 1-4; earlier or later years by carry)."""
    y, q = y + (q - 1) // 4, (q - 1) % 4 + 1
    start = _date(f"{y:04d}-{3 * q - 2:02d}-01")
    nxt = _date(f"{y + 1:04d}-01-01") if q == 4 else _date(f"{y:04d}-{3 * q + 1:02d}-01")
    return start, _plus(nxt, -1)


def dash_windows(as_of, horizon, brain="dtc-ecommerce"):
    """The window and the one before it: ecommerce, the settled window (30 days ending the settling horizon before
    the as-of date) and the 30 before it; B2B, the last full calendar quarter and the quarter before, the
    briefing's window. Then the recent-change read's two periods (the last 14 complete days and the 14 before) and
    the last six full calendar months."""
    if brain == "b2b-enterprise-slg":
        q = (as_of.month - 1) // 3 + 1
        win, prior = _quarter(as_of.year, q - 1), _quarter(as_of.year, q - 2)
    else:
        end = _plus(as_of, -horizon)
        start = _plus(end, -29)
        p_end = _plus(start, -1)
        win, prior = (start, end), (_plus(p_end, -29), p_end)
    months, y, m = [], as_of.year, as_of.month
    for _ in range(6):
        y, m = (y - 1, 12) if m == 1 else (y, m - 1)
        months.append(f"{y:04d}-{m:02d}")
    # The year-ago side of the seasonality comparison. Ecommerce, the window's dates 364 days back, so a
    # Monday lines up with a Monday (weekly-pacing-review's rule); B2B, the same quarter a year back.
    if brain == "b2b-enterprise-slg":
        year_ago = _quarter(as_of.year - 1, q - 1)
    else:
        year_ago = (_plus(win[0], -364), _plus(win[1], -364))
    return {"window": win, "prior": prior, "maturing": win[1] > _plus(as_of, -horizon),
            "recent_a": (_plus(as_of, -14), _plus(as_of, -1)), "recent_b": (_plus(as_of, -28), _plus(as_of, -15)),
            "year_ago": year_ago, "months": months[::-1]}


def _iso(p):
    return f"{p[0].isoformat()} to {p[1].isoformat()}"


# "ramping" names its series and its week pair. Under growth the series is orders (the weekly comparison's
# served orders) and the pair is the latest complete Monday-to-Sunday week before the as-of date against the week before.
# The word comes from the two served figures, never from the brain: inside the ramp band (a setting, 10% generic) it
# held, above it improved, below it fell. The briefing (through the status mode) and the page run this one rule.
def ramp_weeks(as_of):
    """The latest complete Monday-to-Sunday week before as_of, and the week before it."""
    sun = _plus(as_of, -(as_of.weekday() + 1))
    latest = (_plus(sun, -6), sun)
    return latest, (_plus(latest[0], -7), _plus(latest[0], -1))


def ramp_word(prior, latest, band):
    if prior == 0:
        return "held" if latest == 0 else "improved"
    change = (latest - prior) / prior * 100
    return "held" if abs(change) <= band else ("improved" if change > 0 else "fell")


RAMP_HOW = {"held": "within {b}%", "improved": "up more than {b}%", "fell": "down more than {b}%"}


def ramp_problem(rp, as_of, where):
    """The ramp block on a campaign row: {"orders": [the week before, the latest week], "week": "<the latest week's
    Monday>"} from a served weekly comparison (the dating reads or the ramp read), or {"orders": null} when no weekly read
    covered the line."""
    if rp is None:
        return None
    if not isinstance(rp, dict) or "orders" not in rp:
        return (f"{where}: ramp is the customer's own move (their \"yes, me\" or the plan's Changes you made), with orders "
                "[the week before, the latest week] served by a weekly comparison (the dating reads or the ramp read), and week the "
                "latest week's Monday; or orders null when no weekly read covered it (the word is the renderer's, from "
                "the two figures)")
    o = rp["orders"]
    if o is None:
        return None
    if not (isinstance(o, list) and len(o) == 2 and all(_num(v) and v >= 0 for v in o)):
        return f"{where}: ramp.orders is [the week before, the latest week], the two served order counts"
    latest, _prior = ramp_weeks(as_of)
    if rp.get("week") != latest[0].isoformat():
        return (f"{where}: ramp.week is {latest[0].isoformat()}, the Monday of the latest complete Monday-to-Sunday week "
                f"before {as_of.isoformat()} ({_span(*latest)}), read against the week before")
    return None


def window_line(as_of, horizon, brain="dtc-ecommerce"):
    """The session's window line: the briefing's study audit and the page's appendix carry it word for word,
    and the renderer refuses a page whose line differs. B2B names the sales cycle where ecommerce names the horizon."""
    W = dash_windows(as_of, horizon, brain)
    bound = f"sales cycle {horizon} days" if brain == "b2b-enterprise-slg" else f"horizon {horizon} days"
    return f"window: {_iso(W['window'])}, calculated by Attribution (as of {as_of.isoformat()}, {bound})"


def window_text(as_of, brain="dtc-ecommerce", horizon=None):
    """The window mode's answer from its three words (the as-of date, the brain, the horizon in days or None for
    the generic one): (the one line saying why nothing was calculated, or None; the lines it prints). The command
    line and the --api mode both give these lines, so the two never differ."""
    try:
        as_of = _date(as_of)
    except (TypeError, ValueError):
        return "render.py: --window takes the session's as-of date, YYYY-MM-DD; nothing calculated.", []
    if brain not in DASH_NOUN:
        return f"render.py: --brain is one of {', '.join(DASH_NOUN)}; nothing calculated.", []
    key = HORIZON_KEY[brain]
    label, generic, (lo, hi) = next((s[1], s[2][brain], s[3]) for s in DASH_SETTINGS if s[0] == key)
    h = str(generic) if horizon is None else horizon
    if not h.isdigit() or not lo <= int(h) <= hi:
        return f"render.py: the {label} is whole days, {lo} to {hi}; nothing calculated.", []
    h = int(h)
    W = dash_windows(as_of, h, brain)
    b2b = brain == "b2b-enterprise-slg"
    return None, [
        f"Study window (calculated by Attribution from the session's as-of date and the {label}"
        "). Every read this session uses these dates:",
        f"- as of: {as_of.isoformat()}",
        f"- {label}: {h} days",
        f"- window: {_iso(W['window'])} ({'the last full calendar quarter' if b2b else 'the settled 30 days'})"
        + (" · still maturing" if b2b and W["maturing"] else ""),
        f"- prior window: {_iso(W['prior'])} ({'the quarter before' if b2b else 'the 30 days before'})",
        f"- recent change: A {_iso(W['recent_a'])} vs B {_iso(W['recent_b'])} (the last 14 complete days against the 14 before)",
        f"- year ago: A {_iso(W['window'])} vs B {_iso(W['year_ago'])} ("
        + ("the same quarter last year" if b2b else "the window's dates 364 days back, Monday against Monday") + ")",
        f"- calendar months: {', '.join(W['months'])}",
        window_line(as_of, h, brain),
    ]


def window_mode(argv):
    """--window <as-of> [--brain <brain>] [--horizon <days>]: the session's dates, computed once at the start of
    its first analysis and in a scheduled run; every read uses them. Writes nothing."""
    def opt(name, default):
        return argv[argv.index(name) + 1] if name in argv and argv.index(name) + 1 < len(argv) else default
    i = argv.index("--window")
    why, lines = window_text(argv[i + 1] if i + 1 < len(argv) else "", opt("--brain", "dtc-ecommerce"), opt("--horizon", None))
    if why:
        print(why, file=sys.stderr)
        return 2
    print("\n".join(lines))
    return 0


def dash_settings(d):
    brain = d["meta"]["brain"]
    vals = d.get("settings", {}).get("values", {})
    out = {}
    for key, label, gen, _rng, form in DASH_SETTINGS:
        if brain in gen:
            v = vals.get(key)
            out[key] = (gen[brain], False) if v is None else (v.get("value"), bool(v.get("yours")))
    if brain == "dtc-ecommerce":
        g = vals.get("primary_goal")
        out["goal"] = ("blended", False) if g is None else (g.get("value"), bool(g.get("yours")))
    return out


def _period_months(p):
    """The months a period covers (the objective): from and to are month numbers, inclusive, wrapping past December."""
    a, b = int(p["from"]), int(p["to"])
    return set(range(a, b + 1)) if a <= b else set(range(a, 13)) | set(range(1, b + 1))


def objective_of(d):
    """The objective block (the settings' objective block): blended floor, periods, ranges; ecommerce only."""
    return d.get("settings", {}).get("objective") or {}


def objective_problems(ob, brain):
    """The objective block's validation (the settings' objective block): the ecommerce brain only; every return
    0.1x to 20x, a range's low end at or under its high end; months 1 to 12, no month in two periods; step cap 1% to 100%;
    a spend ceiling a dollar amount a month or a period."""
    if ob is None:
        return []
    if brain != "dtc-ecommerce":
        return ["settings.objective: the objective block is the ecommerce brain's"]
    errs, seen = [], {}
    x_ok = lambda v: _num(v) and 0.1 <= v <= 20.0
    bf = ob.get("blended_floor")
    if bf is not None and not (isinstance(bf, dict) and x_ok(bf.get("value"))):
        errs.append("settings.objective.blended_floor: a value from 0.1x to 20x, and whether it is yours")
    for p in ob.get("periods", []):
        name = p.get("name") or "(unnamed)"
        if not all(isinstance(p.get(k), int) and 1 <= p[k] <= 12 for k in ("from", "to")):
            errs.append(f"settings.objective.periods {name}: from and to are month numbers, 1 to 12")
            continue
        for m in sorted(_period_months(p)):
            if m in seen:
                errs.append(f"settings.objective.periods {name}: {MON[m - 1]} is already in {seen[m]}; a month belongs to one period")
            seen[m] = name
        for k in ("blended_floor", "paid_floor"):
            if p.get(k) is not None and not x_ok(p[k]):
                errs.append(f"settings.objective.periods {name}: {k.replace('_', ' ')} is {p[k]}; allowed 0.1x to 20x")
        if p.get("step_cap") is not None and not (_num(p["step_cap"]) and 1 <= p["step_cap"] <= 100):
            errs.append(f"settings.objective.periods {name}: step cap is {p['step_cap']}; allowed 1% to 100%")
        if p.get("peak") is not None and not isinstance(p["peak"], bool):
            errs.append(f"settings.objective.periods {name}: peak is true when the customer (or the confirmed proposal) calls it the peak, else left out")
        sc = p.get("spend_ceiling")
        if sc is not None and not (isinstance(sc, dict) and _num(sc.get("amount")) and sc["amount"] > 0 and sc.get("per") in ("month", "period")):
            errs.append(f"settings.objective.periods {name}: a spend ceiling is a dollar amount per month or per period")
        for ln in p.get("lines", []):
            if not (ln.get("channel") and x_ok(ln.get("low")) and (ln.get("high") is None or (x_ok(ln["high"]) and ln["high"] >= ln["low"]))):
                errs.append(f"settings.objective.periods {name}: a line target needs its channel and a low end (and any high end) from 0.1x to 20x, low at or under high")
    return errs


def is_peak(p):
    """The 1.1.0 migration: a period is the peak when it carries the flag, or when it has no flag and its name is
    "peak" (case-insensitive), as every 1.1.0 period line the proposal road wrote was named; a flag of false stands."""
    if not p:
        return False
    if p.get("peak") is not None:
        return p["peak"] is True
    return str(p.get("name") or "").strip().lower() == "peak"


def apply_objective(P, as_of):
    """Which return each comparison uses: all-channel ROAS against the blended floor of each month's period
    (else the all-year blended floor, else none); a paid line against its own target, else the period's paid floor, else the
    paid return target. Every period value is the customer's."""
    P.obj = objective_of(P.d) if P.dtc else {}
    periods = P.obj.get("periods", [])
    find = lambda month: next((p for p in periods if month in _period_months(p)), None)
    P.period = find(as_of.month)
    # Under the growth goal in a peak period, a move the customer claimed is read weekly, not held.
    P.ramping_on = P.dtc and P.growth and is_peak(P.period)
    P.target, P.target_yours = P.S.get("paid_return_target", (None, False))
    P.target_whose = "the paid return target"
    if P.period and _num(P.period.get("paid_floor")):
        P.target, P.target_yours = P.period["paid_floor"], True
        P.target_whose = f"the {P.period['name']} paid floor"
    bf = P.obj.get("blended_floor") or {}
    allyear = bf.get("value") if _num(bf.get("value")) else None
    def blended(month):
        p = find(month)
        if p and _num(p.get("blended_floor")):
            return p["blended_floor"], p["name"]
        return (allyear, "all year") if allyear is not None else (None, None)
    P.bfloors = [blended(int(m[2]["month"][5:])) for m in getattr(P, "months", [])]
    P.bfloor, bname = blended(as_of.month)
    P.bfloor_yours = bool(P.bfloor is not None and (bname != "all year" or bf.get("yours")))
    vals = {v for v, _n in P.bfloors if v is not None}
    if not vals:
        P.blabel = ""
    elif len(vals) == 1 and all(v is not None for v, _n in P.bfloors):
        P.blabel = f"blended floor {_tx(next(iter(vals)))}" + ("" if P.bfloor_yours or bname != "all year" else " (default)")
    else:
        P.blabel = "blended floor by period"


def account_slug(name):
    """The account's name in a file name: lower case, letters and digits, words joined by hyphens."""
    return re.sub(r"[^a-z0-9]+", "-", str(name).lower()).strip("-") or "account"


def _setting_text(key, v, form):
    if form == "x":
        return _tx(v)
    if form == "loss":
        return f"a {_usd(v)} loss"
    if form == "usd":
        return _usd(v)
    if form == "days":
        return f"{v} days"
    return f"{v:g}%"


def _range_ok(d, key, v):
    brain = d["meta"]["brain"]
    _k_, _l, _g, (lo, hi), form = next(s for s in DASH_SETTINGS if s[0] == key)
    hi = VERDICT_MIN_HIGH[brain] if key == "verdict_min_spend" else hi
    if key in ("settling_horizon_days", "sales_cycle_days") and not (isinstance(v, int) and not isinstance(v, bool)):
        return f"whole days, {lo} to {hi}"
    if not _num(v) or v < lo or v > hi:
        return f"{_setting_text(key, lo, form)} to {_setting_text(key, hi, form)}"
    return None



def settings_problems(d, brain):
    """The settings values the page and the status mode read: each a known setting, in its range (the status mode
    checks them too, so the briefing's ramp band is held to the same 1% to 100% as the page's)."""
    errs = []
    known = {s[0] for s in DASH_SETTINGS if brain in s[2]} | ({"primary_goal"} if brain == "dtc-ecommerce" else set())
    for key, v in d.get("settings", {}).get("values", {}).items():
        if key not in known:
            errs.append(f"settings: {key} is not a setting this page reads for {brain}")
        elif not isinstance(v, dict) or "value" not in v:
            errs.append(f"settings: {key} needs a value and whether it is yours")
        elif key == "primary_goal":
            if v["value"] not in GOALS:
                errs.append(f"settings: goal is {v['value']}; allowed {', '.join(GOALS)}")
        else:
            bad = _range_ok(d, key, v["value"])
            if bad:
                errs.append(f"settings: {key} is {v['value']}; allowed {bad}")
    return errs


def dash_validate(d):
    errs = []
    meta = d.get("meta", {})
    acct = meta.get("account", {})
    if not acct.get("name") or not str(acct.get("id", "")).strip():
        errs.append("meta.account needs a name and an id")
    brain = meta.get("brain")
    if brain not in DASH_NOUN:
        return errs + [f"meta.brain must be one of {', '.join(DASH_NOUN)}"]
    try:
        as_of = _date(meta.get("as_of", ""))
    except (TypeError, ValueError):
        return errs + ["meta.as_of is not a YYYY-MM-DD date"]
    if d.get("warranty") != WARRANTY:
        errs.append("the warranty text is not the canonical boundary, word for word")
    st = d.get("settings", {})
    if st.get("source") not in DASH_SOURCES:
        errs.append(f"settings.source is one of: {'; '.join(DASH_SOURCES)}")
    errs += settings_problems(d, brain)
    errs += objective_problems(st.get("objective"), brain)
    if errs:
        return errs
    S = dash_settings(d)
    W = dash_windows(as_of, S[HORIZON_KEY[brain]][0], brain)
    noun = DASH_NOUN[brain][1]

    reads = d.get("reads", [])
    for i, r in enumerate(reads, 1):
        if r.get("key") != f"R{i}":
            errs.append(f"reads: keys must run R1, R2 ... in order with no gaps (found {r.get('key') or 'none'} at {i})")
        if not r.get("what") or not r.get("call"):
            errs.append(f"reads {r.get('key')}: needs what it is and its report call")
        elif "http" in r["call"] or "http" in r.get("scope", ""):
            errs.append(f"reads {r.get('key')}: a report link goes in url (a second report's in url2), never in the call line")
        errs += link_problems(f"reads {r.get('key')}", r)
    listed, used = {r.get("key") for r in reads}, set()

    def use(k, where):
        if k not in listed:
            errs.append(f"{where}: its read {k or '(none)'} is not listed in reads")
        used.add(k)

    def nums(obj, keys, where, may_be_none=()):
        for k in keys:
            v = obj.get(k) if isinstance(obj, dict) else None
            if not (_num(v) or (v is None and k in may_be_none and isinstance(obj, dict) and k in obj)):
                errs.append(f"{where}: {k} must be the served number")

    def window(x, want, where):
        got = (x.get("start"), x.get("end")) if isinstance(x, dict) else (None, None)
        exp = (want[0].isoformat(), want[1].isoformat())
        if got != exp:
            errs.append(f"{where}: must be {exp[0]} to {exp[1]} for as of {as_of.isoformat()} (found {got[0]} to {got[1]})")

    if brain == "dtc-ecommerce":
        window(d.get("window"), W["window"], "window (the settled window: 30 days ending the settling horizon before the as-of date)")
        window(d.get("prior"), W["prior"], "prior (the 30 days before the window)")
    else:  # the B2B window is the briefing's, the last full calendar quarter
        window(d.get("window"), W["window"], "window (the last full calendar quarter before the as-of date, the briefing's window)")
        window(d.get("prior"), W["prior"], "prior (the quarter before the window)")
    # The window is the session's, computed once by the window mode; the page carries that line word for word.
    want_line = window_line(as_of, S[HORIZON_KEY[brain]][0], brain)
    if meta.get("window_line") != want_line:
        errs.append(f"meta.window_line: the session's window line, as the window mode printed it; this page's as-of date and "
                    f"{'sales cycle' if brain == 'b2b-enterprise-slg' else 'settling horizon'} give \"{want_line}\" "
                    f"(found \"{meta.get('window_line') or 'none'}\"); a page whose window differs from the session's is not built")
    # A scope id is mechanical: it names the result it was read from this session.
    for r in reads:
        if r.get("scope") and not SCOPE_FROM.search(r["scope"]):
            errs.append(f"reads {r.get('key')}: a scoped read names where its id came from this session "
                        "(\"..., from the filter tree\", \"from the views list\" or \"from [Rn]\")")
    # A month read scoped to one small line only to keep it short says so, and never names the line in its
    # caption (the month's figure is the all-channel Total row; the line's name stays in the read's audit code).
    month_reads = {m.get("read") for m in d.get("months", []) if isinstance(m, dict)}
    for r in reads:
        if r.get("key") in month_reads and r.get("scope"):
            ln = re.match(r"rows scoped to (.+?)(?: \(?\d+\)?)?(?:,|$)", r["scope"])
            if "scoped to one small line to keep the read short" not in str(r.get("what", "")):
                errs.append(f"reads {r.get('key')}: a month read scoped to keep it short says \"scoped to one small line to keep the read short\"")
            elif ln and ln.group(1).strip() and ln.group(1).strip() in str(r.get("what", "")):
                errs.append(f"reads {r.get('key')}: a month read's caption never names the line it was scoped to ({ln.group(1).strip()}); "
                            "the name stays in the read's audit code")
    for name in ("total", "prior_total"):
        t = d.get(name)
        if not isinstance(t, dict):
            errs.append(f"{name}: the Total row of its read is missing")
            continue
        use(t.get("read"), name)
        nums(t, TOTAL_KEYS, name, ("roas", "cost_per_order"))
    cmp_ = d.get("comparison", {})
    use(cmp_.get("read"), "comparison")
    for k, v in cmp_.get("pct", {}).items():
        if k not in PCT_KEYS or not _num(v):
            errs.append(f"comparison.pct: {k} must be one of {', '.join(PCT_KEYS)} with the served percent")
    rc = d.get("recent", {})
    use(rc.get("read"), "recent")
    window(rc.get("a"), W["recent_a"], "recent.a (the last 14 complete days)")
    window(rc.get("b"), W["recent_b"], "recent.b (the 14 days before those)")
    months = d.get("months", [])
    goal = S.get("goal", ("blended", False))[0]
    if [m.get("month") for m in months] != W["months"]:
        errs.append(f"months: the last six full calendar months, {', '.join(W['months'])}, in order")
    for m in months:
        use(m.get("read"), f"months {m.get('month')}")
        nums(m, MONTH_KEYS + (("orders",) if goal == "growth" else ()), f"months {m.get('month')}", ("roas",))
    eb = d.get("earned_back")
    if eb is not None:
        use(eb.get("read"), "earned_back")
        if eb.get("direction") != "look-forward":
            errs.append("earned_back: the cohort report reads only on a look-forward view; on a backward view it is refused, not drawn (leave earned_back out)")
        ev = eb.get("view")
        if ev is not None:
            nb = ev.get("narrowed_by") if isinstance(ev, dict) else None
            if not (isinstance(ev, dict) and str(ev.get("name") or "").strip() and nb in EB_NARROWED):
                errs.append("earned_back.view: the forward view the cohort read ran on, its name and narrowed_by (none, event, event filter, "
                            "event and event filter, or revenue group)")
            elif nb == "revenue group" and ev.get("asked") is not True:
                errs.append("earned_back.view: a forward view narrowed by its revenue group is a different basis; ask first, and draw it only "
                            "on the customer's yes (asked: true)")
        for k, v in eb.get("by_month", {}).items():
            if k not in W["months"] or not _num(v):
                errs.append(f"earned_back.by_month: {k} must be one of the six chart months with its served ROAS")
    ft = d.get("first_time")
    if ft is None and brain == "dtc-ecommerce" and not d.get("first_time_note"):
        errs.append("first_time: the page runs its own first-time read; left out only when it failed or was refused, "
                    "with the reason in first_time_note")
    if ft is not None:
        if brain != "dtc-ecommerce":
            errs.append("first_time: the cost to win a new customer is an ecommerce figure; a B2B page has no such tile")
        else:
            use(ft.get("read"), "first_time")
            # The report runs with the view's attribution type; the type is the
            # one the report says it ran with ("Attribution Type" under its title), or the views list's when that line is absent.
            if ft.get("direction") not in ("backward", "forward"):
                errs.append("first_time: direction is the attribution type the report ran with, backward or forward")
            if ft.get("type_source", "report") not in ("report", "views list"):
                errs.append("first_time: type_source is report (its Attribution Type line) or views list (the line was absent)")
            if ft.get("direction") == "forward":
                try:
                    _date(ft.get("end", ""))
                except (TypeError, ValueError):
                    errs.append("first_time: a forward read needs end, its last day, for the provisional mark")
            if not ft.get("view"):
                errs.append("first_time: name the view it was read on")
            nums(ft, ("cac", "first_orders", "first_share_of_revenue") + (("repeat_revenue",) if goal == "repeat profit" else ()), "first_time")
            floor = ft.get("floor", 1.0)
            if _num(ft.get("first_orders")) and ft["first_orders"] < floor:
                errs.append("first_time: below the first-time credit floor; leave it out (the not-read state) and say why in first_time_note")
    pr = d.get("presence")
    if not isinstance(pr, dict) or ("read" not in pr):
        errs.append("presence: the presence check's read, or read null with the reason (no backward view on this revenue setting)")
        pr = {"read": None, "reason": "x"}
    elif pr.get("read") is None:
        if not pr.get("reason"):
            errs.append("presence: with no presence read, give the reason")
    else:
        use(pr.get("read"), "presence")
        if not pr.get("view"):
            errs.append("presence: name the backward view it was read on")

    chans = d.get("channels", [])
    if not chans:
        errs.append("channels: the window read's top-level channel rows")
    names = [c.get("name") for c in chans]
    if len(set(names)) != len(names):
        errs.append("channels: each top-level channel once")
    vmin = S["verdict_min_spend"][0]
    for ch in chans:
        where = f"channel {ch.get('name')}"
        nums(ch, ROW_KEYS, where, ("roas", "cost_per_order"))
        if errs and not all(_num(ch.get(k)) for k in ("spend", "orders")):
            continue
        cnames = [c.get("name") for c in ch.get("campaigns", [])]
        if len(set(cnames)) != len(cnames):
            errs.append(f"{where}: each campaign once")
        for c in ch.get("campaigns", []):
            cw = f"{where}, campaign {c.get('name')}"
            nums(c, ROW_KEYS, cw, ("roas", "cost_per_order"))
            if not all(_num(c.get(k)) for k in ("spend", "orders")):
                continue
            rpe = ramp_problem(c.get("ramp"), as_of, cw)
            if rpe:
                errs.append(rpe)
            if c["spend"] > 0:
                rs = c.get("recent_spend")
                if not (isinstance(rs, list) and len(rs) == 2 and all(v is None or _num(v) for v in rs)):
                    errs.append(f"{cw}: recent_spend is [the last 14 days, the 14 before] from the recent-change read (null where the line had no row)")
            if (goal == "growth" and ch.get("spend", 0) > 0 and c["spend"] >= vmin and _num(c.get("profit")) and c["profit"] > 0
                    and not _num(c.get("prior_orders"))):
                errs.append(f"{cw}: the goal is growth, so prior_orders (the comparison's prior window) is needed to judge it on its {noun}")
            if c["spend"] >= vmin and c["orders"] == 0:
                if not _num(c.get("prior_orders")):
                    errs.append(f"{cw}: no {noun} with spend at the verdict minimum, so prior_orders (the comparison's prior window) is needed")
                if pr.get("read") and not _num(c.get("presence_orders")):
                    errs.append(f"{cw}: no {noun} with spend at the verdict minimum, so presence_orders (the presence check) is needed")
            # The tracking hold's line shape: a campaign at the verdict minimum
            # with orders is held when its spending lines show none and a no-spend line beside them holds them.
            # Without its lines the hold can't be tested and the next rule (settling) wins, so they are required:
            # the served lines one level under the campaign, or [] when the read shows none.
            if ch.get("spend", 0) > 0 and c["spend"] >= vmin and c["orders"] > 0 and not isinstance(c.get("lines"), list):
                errs.append(f"{cw}: lines is needed (the served lines one level under the campaign, or [] when the read shows "
                            f"none): the tracking hold is tested on them")
            for ln in c.get("lines") or []:
                nums(ln, ("spend", "orders"), f"{cw}, line {ln.get('name')}")
    for h in d.get("held_for_purpose", []):
        ch = next((c for c in chans if c.get("name") == h.get("channel")), None)
        # A line the briefing held for tracking on the customer's word may be a whole channel (no line given).
        whole = h.get("why") == "tracking" and not h.get("line")
        if ch is None or (not whole and h.get("line") not in [c.get("name") for c in ch.get("campaigns", [])]):
            errs.append(f"held_for_purpose: {h.get('channel')} / {h.get('line')} is not a served line on this page")
        elif h.get("why") not in ("pending", "yours", "tracking"):
            errs.append(f"held_for_purpose: {h.get('line')}: why is pending (the briefing held it until the customer says), yours (the setting "
                        "lists it) or tracking (the briefing held it for tracking on the customer's word)")
        elif "measure" in h and (h["why"] != "yours" or not str(h["measure"]).strip()):
            errs.append(f"held_for_purpose: {h.get('line')}: measure is the stored setup of a line the setting lists (why: yours), "
                        "as the settings store it (\"corporate gift forms, Attribution setup 9001, forms on the corporate gifts page\")")
        elif h["why"] == "tracking" and not str(h.get("reason", "")).strip():
            errs.append(f"held_for_purpose: {h.get('line') or h.get('channel')}: a tracking hold carries the briefing's reason, in the customer's words")
    ut = d.get("untraced")
    if ut is not None and ut not in names:
        errs.append(f"untraced: {ut} is not a served top-level channel (name the row that holds what has no channel attached, or leave it out)")
    for lt in st.get("line_targets", []):
        ch = next((c for c in chans if c.get("name") == lt.get("channel")), None)
        if brain != "dtc-ecommerce":
            errs.append("settings.line_targets: line targets are an ecommerce setting")
        elif ch is None or (lt.get("line") and lt["line"] not in [c.get("name") for c in ch.get("campaigns", [])]):
            errs.append(f"settings.line_targets: {lt.get('channel')} / {lt.get('line') or '(channel)'} is not a served line on this page")
        elif not _num(lt.get("value")) or not 0.1 <= lt["value"] <= 20:
            errs.append(f"settings.line_targets: {lt.get('line') or lt.get('channel')} is {lt.get('value')}; allowed 0.1x to 20x")
    for sc in st.get("summary_channels", []):
        if sc.get("name") not in names or not sc.get("test"):
            errs.append(f"settings.summary_channels: {sc.get('name')} must be a served top-level channel with the test that found it (or \"declared\")")
    if not errs:
        summ = {sc["name"] for sc in st.get("summary_channels", [])}
        rows = [c for c in chans if c["name"] not in summ]
        got = sum(c["revenue"] for c in rows)
        if abs(got - d["total"]["revenue"]) > max(0.02, 0.01 * len(rows)):
            errs.append(f"channels: the top-level rows (summary channels left out) add to {_usd(got)}, the Total row says "
                        f"{_usd(d['total']['revenue'])}; a row is missing, or a summary channel is not declared")
    for r in reads:
        if r.get("key") not in used:
            errs.append(f"{r.get('key')}: listed but nothing on the page uses it")
    for r in reads:
        bad = BANNED_PAGE.search(r.get("what", "")) or GUESS.search(r.get("what", ""))
        if bad:
            errs.append(f"reads {r.get('key')}: \"{bad.group(0)}\" is not page wording")
    return errs


class Dash:
    """Everything the page shows, worked out once for the HTML and its markdown twin."""

    def __init__(self, d):
        self.d, m = d, d["meta"]
        self.brain = m["brain"]
        self.dtc = self.brain == "dtc-ecommerce"
        self.noun1, self.noun = DASH_NOUN[self.brain]
        self.acct, self.pid = m["account"]["name"], str(m["account"]["id"])
        as_of = _date(m["as_of"])
        self.as_of = _day(as_of)
        self.S = dash_settings(d)
        self.growth = self.S.get("goal", ("blended", False))[0] == "growth"
        self.horizon = self.S[HORIZON_KEY[self.brain]][0]
        W = dash_windows(as_of, self.horizon, self.brain)
        self.win = _span(*W["window"])
        # On B2B, a window that ends inside the sales cycle holds deals still closing: its tiles say so,
        # never pushed out of the window.
        self.maturing = not self.dtc and W["maturing"]
        self.win_end = W["window"][1]
        self.win_line = self.win + (" · still maturing" if self.maturing else "")
        self.prior_name = "the prior 30 days" if self.dtc else "the prior quarter"
        self.pri = _span(*W["prior"], year=W["prior"][0].year != W["window"][1].year)
        self.recent_a, self.recent_b = _span(*W["recent_a"]), _span(*W["recent_b"])
        self.months = [(MON[int(x["month"][5:]) - 1], f'{MON_FULL[int(x["month"][5:]) - 1]} {x["month"][:4]}', x) for x in d["months"]]
        apply_objective(self, as_of)
        self.calcs = []
        summ = {sc["name"]: sc["test"] for sc in d.get("settings", {}).get("summary_channels", [])}
        self.summary = summ
        rows = [c for c in d["channels"] if c["name"] not in summ]
        self.paid = sorted([c for c in rows if c["spend"] > 0], key=lambda c: (-c["spend"], c["name"]))
        self.unpaid = sorted([c for c in rows if c["spend"] <= 0], key=lambda c: (-c["revenue"], c["name"]))
        self._paid_unpaid()
        self._changes()
        self._fold()
        self._statuses()
        self._summary_channels()
        self._paid_return()
        self._untraced()

    def calc(self, label, method, inputs, result):
        """A calculation for the appendix; inputs is one line or a list of lines."""
        key = f"D{len(self.calcs) + 1}"
        self.calcs.append((key, label, method, [inputs] if isinstance(inputs, str) else inputs, result))
        return key

    def first_time_provisional(self):
        """A forward first-time read whose last day falls inside the settling horizon is still accruing."""
        ft = self.d.get("first_time")
        if not ft or ft.get("direction") != "forward":
            return False
        return _date(ft["end"]) > _plus(_date(self.d["meta"]["as_of"]), -self.S[HORIZON_KEY[self.brain]][0])

    @staticmethod
    def empty(c):
        """A line with no spend, no revenue and no orders in the window: counted, not drawn."""
        return c["spend"] == 0 and c["revenue"] == 0 and c["orders"] == 0

    def drawn(self, ch):
        return [c for c in ch.get("campaigns", []) if not self.empty(c)]

    def hidden(self, ch):
        return [c for c in ch.get("campaigns", []) if self.empty(c)]

    def _paid_unpaid(self):
        t = self.d["total"]
        self.paid_rev = pr = sum(c["revenue"] for c in self.paid)
        self.paid_spend = ps = sum(c["spend"] for c in self.paid)
        ur = sum(c["revenue"] for c in self.unpaid)
        self.unpaid_total = dict(spend=0.0, revenue=ur, roas=None, profit=sum(c["profit"] for c in self.unpaid),
                                 cost_per_order=0.0, orders=sum(c["orders"] for c in self.unpaid))
        self.paid_share = pr / t["revenue"] * 100 if t["revenue"] else None
        self.unpaid_share = ur / t["revenue"] * 100 if t["revenue"] else None
        self.paid_roas = pr / ps if ps else None
        res = [f"paid {self.paid_share:.1f}% of revenue ({_usd(pr)}), unpaid {self.unpaid_share:.1f}% ({_usd(ur)})"] if self.paid_share is not None else []
        res.append(f"the unpaid total row: revenue {_usd(ur)}, profit {_usd(self.unpaid_total['profit'])}, {_cnt(self.unpaid_total['orders'])} {self.noun}")
        self.d_paid = self.calc(
            "Paid and unpaid revenue",
            "top-level rows with spend above $0.00 are paid, the rest unpaid (by spend, never by a row's name); each group's revenue "
            f"summed and divided by the Total row's revenue; the unpaid total row sums the unpaid rows' revenue, profit and {self.noun}",
            ["paid rows: " + ("; ".join(f"{c['name']} {_usd(c['revenue'])}" for c in self.paid) or "none"),
             "unpaid rows: " + ("; ".join(f"{c['name']} {_usd(c['revenue'])}" for c in self.unpaid) or "none")
             + f"; Total row {_usd(t['revenue'])}"],
            "; ".join(res))

    def _changes(self):
        t, p = self.d["total"], self.d["prior_total"]
        served = self.d.get("comparison", {}).get("pct", {})
        self.change, done = {}, []
        # The page's own conversion-rate change is in percentage points (new - old), the form the
        # comparison's Summary serves it in, so the page never mixes the two.
        self.pts = {"conversion_rate"} - set(served)
        for k in PCT_KEYS:
            if k in served:
                self.change[k] = served[k]
            elif k in self.pts and _num(t.get(k)) and _num(p.get(k)):
                self.change[k] = t[k] - p[k]
                done.append(k)
            elif _num(t.get(k)) and _num(p.get(k)) and p[k] != 0:
                self.change[k] = (t[k] - p[k]) / p[k] * 100
                done.append(k)
            else:
                self.change[k] = None
        word = dict(revenue="revenue", profit="profit", roas="ROAS", spend="ad spend", orders=self.noun,
                    cost_per_order=f"cost per {self.noun1}", conversion_rate="conversion rate")
        fmt = dict(revenue=_usd, profit=_usd, spend=_usd, cost_per_order=_usd, roas=_x, orders=_cnt, conversion_rate=lambda v: f"{v:.2f}%")
        if done:
            kept = ", ".join(word[k] for k in PCT_KEYS if k in served)
            self.d_pct = self.calc(
                "Percent change on the headline boxes and the second row",
                "(new - old) / old, the window's Total row against the prior window's Total row"
                + ("; conversion rate as new - old, in percentage points" if "conversion_rate" in done else "")
                + (f"; the comparison serves the percent for {kept}, used as served and not recalculated" if kept else ""),
                "; ".join(f"{word[k]} {fmt[k](t[k])} against {fmt[k](p[k])}" for k in done),
                "; ".join(f"{word[k]} {self.change[k]:+.2f} pts" if k in self.pts else f"{word[k]} {self.change[k]:+.1f}%" for k in done))

    def _fold(self):
        self.shown_unpaid = [c for c in self.unpaid if c["revenue"] >= UNPAID_FOLD]
        self.folded = [c for c in self.unpaid if c["revenue"] < UNPAID_FOLD]
        self.fold_row = None
        if self.folded:
            self.fold_row = dict(spend=0.0, revenue=sum(c["revenue"] for c in self.folded), roas=None,
                                 profit=sum(c["profit"] for c in self.folded), cost_per_order=0.0,
                                 orders=sum(c["orders"] for c in self.folded))
            n = len(self.folded)
            self.d_fold = self.calc(
                "Smaller unpaid sources folded into one row",
                f"unpaid rows of the window read with revenue under {_usd(UNPAID_FOLD)} summed into one row (a page rule); every folded row is listed here",
                "; ".join(f"{c['name']} {_usd(c['revenue'])} ({self.count(c['orders'], False)})" for c in self.folded),
                f"{n} source{'s' if n != 1 else ''}, {_usd(self.fold_row['revenue'])} and {self.count(self.fold_row['orders'], False)} together")

    def target_for(self, ch, c):
        """The target a paid line is judged against: its own (a range's low end, the high end named only), then
        the period's line range, then the period's paid floor, then the paid return target."""
        own = lambda lt, name: (lt["value"], f"{name}'s own target" + (f" (expected {_tx(lt['value'])} to {_tx(lt['high'])})" if _num(lt.get("high")) else ""))
        lts = self.d.get("settings", {}).get("line_targets", [])
        lts = lts + ([dict(channel=x["channel"], line=x.get("line"), value=x["low"], high=x.get("high")) for x in self.period.get("lines", [])]
                     if getattr(self, "period", None) else [])
        for lt in lts:
            if lt["channel"] == ch["name"] and lt.get("line") == c["name"]:
                return own(lt, c["name"])
        for lt in lts:
            if lt["channel"] == ch["name"] and not lt.get("line"):
                return own(lt, ch["name"])
        return self.target, self.target_whose

    def floor_set(self, whose):
        """A floor the customer set: a line's own target, a period's paid floor, or their paid
        return target. Under the growth goal it replaces break-even as the floor a growing line must clear."""
        return "own target" in whose or (whose != "the paid return target") or self.target_yours

    def count(self, x, prose):
        """An order count: exact as served in the appendix; "about N" for a fractional count in the page's prose."""
        word = self.noun1 if x == 1 else self.noun
        if prose and not float(x).is_integer():
            return f"about {_round(x, 0):,} {self.noun}"
        return f"{_cnt(x)} {word}"

    def _hold(self, ch, c, vmin, prose):
        """The tracking hold by rule: on the campaign under its
        channel, or on the campaign's own lines under the campaign. Served values compared, nothing summed."""
        if c["spend"] >= vmin and c["orders"] == 0 and ch["orders"] > 0:
            catch = [s for s in ch.get("campaigns", []) if s is not c and s["spend"] == 0 and s["orders"] > 0]
            if catch:
                k = max(catch, key=lambda s: s["orders"])
                return (f"{k['name']}, a no-spend line under {ch['name']}, holds {self.count(k['orders'], prose)}; "
                        f"this campaign spent {_usd(c['spend'])} with none")
        lines = c.get("lines") or []
        held = [ln for ln in lines if ln["spend"] >= vmin and ln["orders"] == 0]
        catch = [ln for ln in lines if ln["spend"] == 0 and ln["orders"] > 0]
        if c["orders"] > 0 and held and catch:
            k = max(catch, key=lambda s: s["orders"])
            return (f"{k['name']}, a no-spend line under this campaign, holds {self.count(k['orders'], prose)}; "
                    f"the lines with spend ({', '.join(ln['name'] for ln in held)}) show none")
        return None

    def purpose_hold(self, ch, c):
        """Held for purpose: the session's briefing held the line until the customer says what it is for, or the
        leads-or-awareness setting lists it; it is never judged on sales here. Or the briefing held it for tracking
        on the customer's word (a line, or every line of a channel), with the reason."""
        for h in self.d.get("held_for_purpose", []):
            if h["channel"] == ch["name"] and (h.get("line") == c["name"] or (h["why"] == "tracking" and not h.get("line"))):
                return h
        return None

    def _under_target(self, key):
        ch = next(x for x in self.paid if x["name"] == key[0])
        c = next(x for x in ch.get("campaigns", []) if x["name"] == key[1])
        return c["roas"] < self.target_for(ch, c)[0]

    def hold_catch(self, ch, c):
        """The no-spend sibling campaign that holds a campaign-level tracking hold's orders, for grouping; None for a
        hold on the campaign's own lines."""
        catch = [s for s in ch.get("campaigns", []) if s is not c and s["spend"] == 0 and s["orders"] > 0]
        if c["spend"] >= self.S["verdict_min_spend"][0] and c["orders"] == 0 and ch["orders"] > 0 and catch:
            return max(catch, key=lambda s: s["orders"])
        return None

    def status(self, ch, c, prose=False):
        vmin = self.S["verdict_min_spend"][0]
        flag = self.S["recent_spend_change_share"][0]
        purpose = self.purpose_hold(ch, c)
        if purpose:
            if purpose["why"] == "tracking":
                return "held", f"held by the briefing: {purpose['reason']}"
            if purpose["why"] == "yours":
                # The measure is the stored setup, as the settings store it, never a bare event name alone.
                m = str(purpose.get("measure") or "").strip()
                return "held", ("the customer listed it as a leads or awareness line, judged on its own measure"
                                + (f", {m}" if m else "") + ", not sales")
            return "held", "held until the customer says what it is for (its name suggests leads or awareness)"
        held = self._hold(ch, c, vmin, prose)
        if held:
            return "hold", held
        rs = c.get("recent_spend")
        a, b = (rs[0] or 0.0, rs[1]) if c["spend"] > 0 and rs else (None, None)
        if b and b > 0 and a == 0:  # spend in the earlier 14 days and none in the last 14 is a stop, not a move
            return "stopped", f"{_usd(b)} spent {self.recent_b}, $0.00 {self.recent_a}"
        # Zero outranks settling. A spend move cannot change a zero on the window, the prior window and the
        # presence check (a year of history).
        pr = self.d["presence"]
        if (c["spend"] >= vmin and c["orders"] == 0 and c.get("prior_orders") == 0
                and (pr.get("read") is None or c.get("presence_orders") == 0)):
            where = f"this read, {self.prior_name} or the presence check" if pr.get("read") else f"this read or {self.prior_name}"
            return "zero", f"{_usd(c['spend'])} spent, no {self.noun} on {where}"
        if a is not None:
            moved = (not b and a > 0) or bool(b and abs((a - b) / b * 100) > flag)
            if moved and self.ramping_on and c.get("ramp") is not None:
                return self.ramping(ch, c)
            if not b and a > 0:
                return "settling", f"started in the recent 14 days ({_usd(a)} spent {self.recent_a}, none {self.recent_b})"
            if b:
                move = (a - b) / b * 100
                if abs(move) > flag:
                    return "settling", f"spend moved {move:+.0f}% between {self.recent_b} and {self.recent_a} ({_usd(b)} to {_usd(a)})"
        if self.dtc and c["spend"] >= vmin:
            if c["profit"] <= -self.S["review_line"][0]:
                return "losing", f"{_usd(c['spend'])} spent, {_usd(c['revenue'])} back, a loss of {_usd(-c['profit'])}"
            if c["profit"] > 0 and c["roas"] is not None and c["spend"] > 0:
                t, whose = self.target_for(ch, c)
                if self.growth and self.floor_set(whose) and c["roas"] < t:
                    return "below", f"served ROAS {_x(c['roas'])} under {whose} {_tx(t)}, the floor your growth goal judges this line against"
                if self.growth and _num(c.get("prior_orders")) and c["orders"] != c["prior_orders"]:
                    # Under the growth goal, a profitable line is judged on its orders against the prior window,
                    # as the briefing's working / probably not working sort is; the target is named, not the verdict.
                    side = "at or above" if c["roas"] >= t else "under"
                    if c["orders"] > c["prior_orders"]:
                        return "growing", (f"profit above zero and {self.count(c['orders'], prose)} against {self.count(c['prior_orders'], prose)} in the "
                                           f"prior 30 days; served ROAS {_x(c['roas'])} {side} {whose} {_tx(t)}")
                    return "falling", (f"profit above zero but {self.count(c['orders'], prose)} against {self.count(c['prior_orders'], prose)} in the "
                                       f"prior 30 days; served ROAS {_x(c['roas'])} {side} {whose} {_tx(t)}")
                if c["roas"] >= t:
                    return "above", f"served ROAS {_x(c['roas'])} at or above {whose} {_tx(t)}"
                return "below", f"served ROAS {_x(c['roas'])} under {whose} {_tx(t)}"
        if self.dtc and 0 < c["spend"] < vmin:
            return "small", f"{_usd(c['spend'])} spent, under the {_usd(vmin)} verdict minimum, too small to call"
        return "", ""

    def ramping(self, ch, c):
        """Settling is a read length, not a hold. Under the growth goal in a peak period, a spend move the
        customer claimed is judged on its latest complete week against the week before (a served weekly comparison):
        held or improved, and above its floor, it is eligible for one more step inside the cap; fell, it holds. A move
        the customer has not claimed stays "settling". The line names its series and its two figures, and
        the word is ramp_word's, so the briefing and the page say the same thing."""
        o = c["ramp"].get("orders")
        if o is None:
            return "ramping", "ramped by you, no weekly read yet: eligible on its next weekly re-read"
        band, yours = self.S["ramp_band"]
        wk = ramp_word(*o, band)
        how = RAMP_HOW[wk].format(b=f"{band:g}")
        read = f"latest week {self.noun} {self.count_n(o[0])} to {self.count_n(o[1])} ({wk}, {how}, {'yours' if yours else 'generic'})"
        if wk == "fell":
            return "ramping", f"{read}: hold"
        t, whose = self.target_for(ch, c)
        if not (_num(c.get("profit")) and c["profit"] > 0 and c.get("roas") is not None):
            return "ramping", f"{read}, not above break-even: hold"
        if self.floor_set(whose) and c["roas"] < t:
            return "ramping", f"{read}, under {whose} {_tx(t)}: hold"
        return "ramping", f"{read}; eligible for one more step inside the cap"

    @staticmethod
    def count_n(x):
        return f"{x:g}" if isinstance(x, (int, float)) else str(x)

    def _statuses(self):
        self.st = {}
        for ch in self.paid:
            for c in self.drawn(ch):
                self.st[(ch["name"], c["name"])] = self.status(ch, c)
        self.below = sum(1 for s, _ in self.st.values() if s == "below")
        self.growing_under = [k for k, (s, _w) in self.st.items() if s == "growing" and self._under_target(k)]
        self.falling = [k for k, (s, _w) in self.st.items() if s == "falling"]
        self.stopped = [k for k, (s, _w) in self.st.items() if s == "stopped"]
        self.any_line_target = bool(self.d.get("settings", {}).get("line_targets"))
        vmin = _usd(self.S["verdict_min_spend"][0])
        flag = f"{self.S['recent_spend_change_share'][0]:g}%"
        pr = self.d["presence"]
        zero_reads = ("the window read, the prior window (the comparison) and the presence check on the widest backward view"
                      if pr.get("read") else "the window read and the prior window (the comparison); there is no backward view on this revenue "
                      "setting, so there is no presence check and zero means those two forward reads" if self.dtc
                      else f"the window read and the prior window (the comparison); no presence check: {pr.get('reason')}")
        rules = ["held (lines held for purpose: the session's briefing held them until the customer says what they are for, or the leads-or-awareness "
                 "setting lists them; or lines the session's briefing held for tracking on the customer's word, with its reason; never judged on "
                 f"{self.noun} here)",
                 f"tracking hold (spend of {vmin} or more and no {self.noun} on a line whose parent has {self.noun} and whose $0.00-spend sibling holds them, "
                 "on the campaign under its channel or on the campaign's own lines)",
                 f"stopped (spend above $0.00 between {self.recent_b} and $0.00 between {self.recent_a})",
                 f"zero (spend of {vmin} or more and no {self.noun} on {zero_reads}; a spend move does not change a zero)",
                 f"settling (spend moved more than {flag} between {self.recent_b} and {self.recent_a}, or the line started in those 14 days)"]
        if self.ramping_on:
            lw, pw = ramp_weeks(_date(self.d["meta"]["as_of"]))
            rules += [f"ramping (the goal is growth in the {self.period['name']} period, a peak: a move of that size you made yourself is read on "
                      f"its {self.noun} in the latest complete week, {_span(*lw)}, against the week before, {_span(*pw)}, not held; within "
                      f"{self.S['ramp_band'][0]:g}% either way (the ramp band, {'yours' if self.S['ramp_band'][1] else 'generic'}) it held, above that it improved, below it fell; held or improved and above its floor, it is "
                      "eligible for one more step inside the cap; fell, it holds; with no weekly read yet, it is eligible on its next weekly "
                      "re-read)"]
        if self.dtc:
            rules += [f"losing (spend of {vmin} or more and a loss past the {_usd(self.S['review_line'][0])} review line)",
                      *([f"growing (the goal is growth ({'yours' if self.S['goal'][1] else 'generic'}), so a profitable line is judged on its {self.noun}: "
                         f"spend of {vmin} or more, profit above zero, {self.noun} up on the prior 30 days; the line's target is named, not the verdict)",
                         f"orders falling (the same, {self.noun} down on the prior 30 days)"] if self.growth else []),
                      f"above target (spend of {vmin} or more, profit above zero, served ROAS at or above the line's target)",
                      f"below target (spend of {vmin} or more, profit above zero, served ROAS under the line's target)",
                      f"too small (spend above $0.00 and under the {vmin} verdict minimum)"]
        worded = [f"{n} ({ch}): {STATUS_WORD[s]}, {why}" for (ch, n), (s, why) in self.st.items() if s]
        if self.dtc and len(worded) > WORDED_GROUP:
            # Print density: on a page with many worded rows, the above- and below-target rows are listed once
            # per target, each with its served ROAS, instead of one sentence a row; every other word keeps its own reason.
            groups, worded = {}, []
            for ch in self.paid:
                for c in self.drawn(ch):
                    s_, why = self.st[(ch["name"], c["name"])]
                    if s_ in ("above", "below"):
                        t, whose = self.target_for(ch, c)
                        groups.setdefault((s_, whose, t), []).append(f"{c['name']} ({ch['name']}) {_x(c['roas'])}")
                    elif s_:
                        worded.append(f"{c['name']} ({ch['name']}): {STATUS_WORD[s_]}, {why}")
            for (s_, whose, t), names in groups.items():
                rel = "at or above" if s_ == "above" else "under"
                worded.append(f"{STATUS_WORD[s_]}, served ROAS {rel} {whose} {_tx(t)} ({len(names)}): " + ", ".join(names))
        quiet = []
        for ch in self.paid:
            rows = [c for c in self.drawn(ch) if not self.st[(ch["name"], c["name"])][0]]
            hid = self.hidden(ch)
            if rows or hid:
                n = len(rows) + len(hid)
                quiet.append(f"{ch['name']}: {n} row{'s' if n != 1 else ''} with no word, {_usd(sum(c['spend'] for c in rows))} spend"
                             + (f" ({len(hid)} with no spend and no revenue, not drawn: {', '.join(c['name'] for c in hid)})" if hid else ""))
        self.d_status = self.calc(
            "Status words on campaign rows",
            "rules applied in this order to each paid campaign row, the first that matches wins: " + "; ".join(rules)
            + (". A loss inside the review line and a row with no spend get no word" if self.dtc else ". A row with no spend gets no word")
            + "; served ROAS is compared, never recalculated. Rows with no word are counted per channel",
            "campaign rows of the window read; spend in the two recent 14-day periods (the recent-change read); "
            f"prior-window {self.noun} (the comparison)" + ("; the presence check" if pr.get("read") else ""),
            "; ".join(worded + quiet) or "no campaign rows")

    def _summary_channels(self):
        """Summary channels left out (orientation step 4's fixed test, or declared): each one's arithmetic shown."""
        if not self.summary:
            return
        rows = [c for c in self.d["channels"] if c["name"] in self.summary]
        self.d_summary = self.calc(
            "Summary channels left out",
            "a top-level row that re-counts other rows is left out of both groups so nothing is counted twice; the test that found "
            "each one is named, and its spend and revenue are set beside the paid rows' summed",
            [f"{c['name']}: spend {_usd(c['spend'])}, revenue {_usd(c['revenue'])}" for c in rows]
            + [f"the paid rows summed: spend {_usd(self.paid_spend)}, revenue {_usd(self.paid_rev)}"],
            "; ".join(f"{c['name']} left out ({self.summary[c['name']]})" for c in rows))

    def _paid_return(self):
        if self.paid_roas is None:
            return
        self.d_return = self.calc(
            "Return on paid alone",
            "the paid rows' revenue summed (the paid figure in the paid and unpaid revenue entry) divided by their spend summed",
            "paid spend: " + "; ".join(f"{c['name']} {_usd(c['spend'])}" for c in self.paid),
            f"{_x(self.paid_roas)} ({_usd(self.paid_rev)} on {_usd(self.paid_spend)} spend)")

    def _untraced(self):
        """The untraced share: the row with no channel attached against the window's Total row, on orders
        (ecommerce) or on won deals and revenue (B2B); above the alert line, What stands out opens with it."""
        name = self.d.get("untraced") or UNTRACED_ROW
        row = next((c for c in self.d["channels"] if c["name"] == name), None)
        self.untraced = None
        if row is None:
            return
        t, line = self.d["total"], self.S["tracking_alert_line"][0]
        o = row["orders"] / t["orders"] * 100 if t["orders"] else None
        r = row["revenue"] / t["revenue"] * 100 if t["revenue"] else None
        if self.dtc:
            measure = ("orders", o)
        else:
            measure = ("revenue", r) if r is not None and (r > line or o is None or o <= line) else (self.noun, o)
        above = measure[1] is not None and measure[1] > line
        res = [f"{self.noun} {o:.1f}%" if o is not None else f"{self.noun}: none in the window",
               f"revenue {r:.1f}%" if r is not None else "revenue: none in the window"]
        key = self.calc(
            "Untraced share",
            f"the {name} row against the window's Total row, " + ("on orders" if self.dtc else "on won deals and on revenue")
            + f"; compared with the tracking alert line, {line:g}%",
            [f"{name}: {self.count(row['orders'], False)}, revenue {_usd(row['revenue'])}",
             f"Total row: {self.count(t['orders'], False)}, revenue {_usd(t['revenue'])}"],
            "; ".join(res) + ("; above" if above else "; at or under") + f" the {line:g}% alert line")
        self.untraced = dict(name=name, row=row, measure=measure, above=above, key=key, line=line)

    def settings_line(self):
        src = self.d.get("settings", {}).get("source")
        items = []
        for key, label, _g, _r, form in DASH_SETTINGS:
            if key in self.S:
                v, yours = self.S[key]
                items.append(f"{label} {_setting_text(key, v, form)} ({'yours' if yours else 'generic'})")
        if "goal" in self.S:
            g, yours = self.S["goal"]
            items.append(f"goal {g} ({'yours' if yours else 'generic'})")
        for lt in self.d.get("settings", {}).get("line_targets", []):
            items.append(f"{lt.get('line') or lt['channel']} target {_tx(lt['value'])} (yours)")
        if self.summary:
            items.append("summary channels left out: " + ", ".join(self.summary))
        return f"Settings in force, {src}: " + "; ".join(items) + "."


DASH_CSS = """:root{color-scheme:light}
body{margin:0;background:#f6f9fc}
a{color:#027585;text-decoration:none}a:hover{color:#03a0b7}
.app{container:app / inline-size;position:relative;background:#f6f9fc;font:400 14px/20px Inter,system-ui,-apple-system,"Segoe UI",sans-serif;color:#425466;-webkit-font-smoothing:antialiased;overflow:hidden}
@media screen{.app{font-variant-numeric:tabular-nums}}
.hero{position:absolute;left:0;right:0;top:0;height:200px;background:radial-gradient(50% 120% at 90% 0%,rgba(38,238,118,.75) 0%,rgba(38,238,118,0) 60%),radial-gradient(45% 110% at 62% 0%,rgba(1,194,209,.85) 0%,rgba(1,194,209,0) 70%),linear-gradient(115deg,#05515c 0%,#027585 40%,#03a0b7 75%,#01c2d1 100%)}
.main{position:relative;max-width:1440px;margin:0 auto;box-sizing:border-box;padding:28px 40px 56px;display:flex;flex-direction:column;gap:36px}
.top{display:flex;justify-content:space-between;align-items:baseline;gap:4px 24px;flex-wrap:wrap;margin-bottom:-12px}
.tl{display:flex;align-items:baseline;gap:4px 16px;flex-wrap:wrap}
.h1{margin:0;font:700 28px/36px Poppins,sans-serif;color:#fff;letter-spacing:-.02em}
.meta{margin:0;font-size:14px;line-height:20px;color:rgba(255,255,255,.9)}
.meta b{color:#fff;font-weight:600}
.pb{font-size:13px;line-height:20px;color:rgba(255,255,255,.85)}
.pb b{font:600 16px/20px Poppins,sans-serif;color:#fff;margin-left:4px}
.sec{display:flex;flex-direction:column;gap:16px}
.sh{display:flex;justify-content:space-between;align-items:baseline;gap:4px 16px;flex-wrap:wrap}
.h2{margin:0;font:600 22px/30px Poppins,sans-serif;color:#0a2540;letter-spacing:-.015em}
.sn{font-size:14px;line-height:20px;color:#697386}
.card{background:#fff;border-radius:16px;box-shadow:0 0 0 1px rgba(10,37,64,.05),0 2px 4px rgba(10,37,64,.04),0 12px 32px -12px rgba(50,50,93,.18);min-width:0}
.kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:20px}
.kpi{padding:22px 24px;display:flex;flex-direction:column;gap:8px;box-shadow:0 0 0 1px rgba(10,37,64,.04),0 30px 60px -18px rgba(50,50,93,.28),0 18px 36px -18px rgba(0,0,0,.22)}
.kl{font-size:14px;line-height:20px;color:#425466;margin:0;font-weight:500}
.kv{font:600 34px/40px Inter,sans-serif;color:#0a2540;letter-spacing:-.03em;margin:0;white-space:nowrap}
.kp{font-size:12.5px;line-height:16px;color:#8792a2;margin:-6px 0 0}
.kc{font-size:13.5px;line-height:20px;color:#697386;margin:0;min-height:20px}
.kn{font-size:12px;line-height:16px;color:#8792a2;margin:-2px 0 0}
.up{color:#067647;font-weight:600}
.dn{color:#c0392b;font-weight:600}
.neu{color:#344054;font-weight:600}
.mini{margin-top:10px;padding-top:14px;border-top:1px solid #edf1f6;display:flex;flex-direction:column;gap:6px}
.mh{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:12.5px;line-height:16px;color:#697386}
.mh b{color:#0a2540;font-weight:600;white-space:nowrap}
.mb{--bh:48px;position:relative;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;align-items:end;height:72px;border-bottom:1px solid #dfe5ec}
.mc{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px;height:100%;cursor:default}
.bl{font-size:11px;line-height:14px;font-weight:600;color:#697386;white-space:nowrap;font-variant-numeric:normal;letter-spacing:-.01em}
.bl.on{color:#0a2540}
.mb i{display:block;width:100%;max-width:48px;height:calc(var(--f) * var(--bh));border-radius:3px 3px 0 0;background:#cfe3e8}
.mb i.on{background:#03a0b7}
.mb i.on.sp{background:#5b6b80}
.mb i.sp{background:#dde3ea}
.mb u{position:absolute;left:0;right:0;bottom:calc(var(--f) * var(--bh));border-top:1.5px dashed #eb6834}
.mx{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;font-size:12px;line-height:16px;color:#8792a2;text-align:center}
.mx span.on{color:#0a2540;font-weight:600}
.strip{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}
.strip > div{padding:20px 24px;display:flex;flex-direction:column;gap:6px;border-left:1px solid #edf1f6}
.strip > div:first-child{border-left:0}
.strip.s3{grid-template-columns:repeat(3,minmax(0,1fr))}
.strip.s5{grid-template-columns:repeat(5,minmax(0,1fr))}
.sv{font:600 24px/32px Inter,sans-serif;color:#0a2540;letter-spacing:-.02em;margin:0;white-space:nowrap}
.sv .mu{color:#a3acb9;font-weight:500}
.kv .mu{color:#a3acb9;font-weight:500}
.duo{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:20px}
.pan{padding:24px;display:flex;flex-direction:column;gap:18px}
.ph{display:flex;justify-content:space-between;align-items:center;gap:8px 16px;flex-wrap:wrap}
.h3{margin:0;font:600 17px/24px Poppins,sans-serif;color:#0a2540;letter-spacing:-.01em}
.legend{display:flex;gap:16px;flex-wrap:wrap;font-size:13px;line-height:20px;color:#425466}
.legend span{display:inline-flex;align-items:center;gap:6px}
.sw{display:inline-block;width:14px;height:3px;border-radius:2px}
.sw.bx{width:10px;height:10px;border-radius:2px}
.scroll{overflow-x:auto}
.cw{min-width:480px}
.sub{font-size:14px;line-height:22px;color:#425466;margin:0}
.sub b{color:#0a2540;font-weight:600}
.neg{color:#c0392b}
.stack{display:flex;flex-direction:column;gap:20px}
.cbox{overflow-x:auto}
.ct{min-width:980px}
.gr8{display:grid;grid-template-columns:minmax(260px,1fr) 124px 132px 80px 132px 120px 76px 128px;column-gap:16px;align-items:center;padding:0 28px}
.gr8 > span{text-align:right;white-space:nowrap}
.gr8 > span:first-child{text-align:left;white-space:normal}
.gr8 > span:last-child{text-align:left}
.chd{padding-top:22px;padding-bottom:14px}
.chd > span{font-size:12px;line-height:16px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:#8792a2}
.chd > span:first-child{text-transform:none;letter-spacing:-.01em;font:600 18px/26px Poppins,sans-serif;color:#0a2540}
.ctot{background:#f6f9fc;min-height:48px;font-size:14px;line-height:20px;box-shadow:inset 0 1px 0 #edf1f6,inset 0 -1px 0 #edf1f6}
.ctot > span{font-weight:600;color:#0a2540;padding:14px 0}
.crow{min-height:46px;font-size:14px;line-height:20px;border-top:1px solid #f2f5f9}
.crow:first-of-type{border-top:0}
.crow > span{padding:13px 0;color:#425466}
.crow > span:first-child{color:#0a2540;font-weight:500}
.crow.fold > span{color:#697386}.crow.fold > span:first-child{font-weight:400;font-style:italic}
.crow > span.neg,.ctot > span.neg{color:#c0392b}
.crow > span.mu{color:#a3acb9}
.ctail{height:10px}
.cnil{margin:0;padding:10px 28px 0;font-size:13px;line-height:18px;color:#697386}
.scap{font-size:12px;color:#697386;margin-left:2px}
.prt{display:none}
.ccont{margin:0;padding:6px 28px 0;font-size:12px;line-height:16px;font-style:italic;color:#697386}
.tag{font-size:13px;font-weight:600;white-space:nowrap}
.t-above,.t-growing{color:#067647}
.t-below,.t-falling{color:#8a4b00}
.t-stopped{color:#697386}
.t-losing,.t-zero{color:#b42318}
.t-settling,.t-hold{color:#697386}
.t-held,.t-small{color:#697386}
.bars{--gh:240px;display:grid;grid-template-columns:72px repeat(6,minmax(0,1fr));column-gap:12px}
.ya{grid-row:1;grid-column:1;position:relative;height:var(--gh)}
.ya span{position:absolute;right:0;bottom:calc(var(--f) * var(--gh));font-size:12px;line-height:16px;color:#8792a2;transform:translateY(50%);white-space:nowrap}
.grl{grid-row:1;grid-column:2 / -1;position:relative;height:var(--gh)}
.grl i{position:absolute;left:0;right:0;bottom:calc(var(--f) * var(--gh));border-top:1px solid #f2f5f9}
.grl i.z{border-top:1px solid #dfe5ec}
.g{grid-row:1;height:var(--gh);display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:6px;position:relative;z-index:1}
.gv{font-size:12.5px;line-height:16px;color:#0a2540;font-weight:600;white-space:nowrap}
.gp{display:flex;align-items:flex-end;gap:5px}
.gp i{display:block;width:24px;border-radius:4px 4px 0 0;height:calc(var(--f) * var(--gh))}
.gp i.s{background:#c9d3e0}
.gp i.r{background:#03a0b7}
.gx{grid-row:2;text-align:center;font-size:13px;line-height:16px;color:#8792a2;padding-top:10px}
.bars.dual{grid-template-columns:72px repeat(6,minmax(0,1fr)) 72px}
.ya2{grid-row:1;grid-column:8;position:relative;height:var(--gh)}
.ya2 span{position:absolute;left:0;bottom:calc(var(--f) * var(--gh));font-size:12px;line-height:16px;color:#8792a2;transform:translateY(50%);white-space:nowrap}
.ya2 .yt{position:absolute;left:0;top:-22px;font-size:11px;line-height:14px;font-weight:600;color:#697386}
.feed{display:flex;flex-direction:column}
.fi{display:grid;grid-template-columns:36px minmax(0,1fr);gap:14px;padding:14px 0;border-top:1px solid #f2f5f9}
.fi:first-child{border-top:0;padding-top:0}
.fic{width:36px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center}
.ft{margin:0;font-size:14px;line-height:20px;color:#0a2540;font-weight:600}
.fs{margin:2px 0 0;font-size:13.5px;line-height:20px;color:#425466}
.foot{display:flex;justify-content:space-between;align-items:baseline;gap:8px 24px;flex-wrap:wrap;padding-top:12px;border-top:1px solid #e3e8ee;font-size:13px;line-height:20px;color:#697386}
.foot b{color:#0a2540;font:600 14px/20px Poppins,sans-serif}
.warr{flex-basis:100%;margin:0;font-size:12px;line-height:18px;color:#8792a2}
.pdf-note{flex-basis:100%;margin:0;font-size:12px;line-height:18px;color:#697386}
.foot-print{display:none}
.src-list{margin:0;display:flex;flex-direction:column}
.ar{display:grid;grid-template-columns:56px minmax(0,1fr);gap:8px 16px;padding:12px 0;border-top:1px solid #f2f5f9}
.ar:first-child{border-top:0;padding-top:0}
.ar dt{font:600 14px/20px Poppins,sans-serif;color:#0a2540;margin:0}
.ar dd{margin:0;display:flex;flex-direction:column;gap:4px;min-width:0}
.ar p{margin:0;font-size:14px;line-height:20px;color:#0a2540}.ar p b{font-weight:600}
.ar code{font:12px/18px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#697386;white-space:normal;overflow-wrap:anywhere}
.ar a{font-size:13px;line-height:20px;font-weight:600}
@container app (max-width: 1180px){
.hero{height:220px}
.kpis{grid-template-columns:repeat(2,minmax(0,1fr))}
.strip,.strip.s3{grid-template-columns:repeat(2,minmax(0,1fr))}
.strip.s5{grid-template-columns:repeat(2,minmax(0,1fr))}
.strip > div:nth-child(5){border-left:0}
.strip > div:nth-child(3){border-left:0}
.strip > div:nth-child(n+3){border-top:1px solid #edf1f6}
.duo{grid-template-columns:minmax(0,1fr)}
}
/* A wide window buys larger type, not more columns: the content caps at 1440px and type scales
   between a 1180px and a 1440px window. Screen only; print has its own sizes. */
@media screen and (min-width:1180px){
.crow,.ctot{font-size:clamp(14px,calc(14px + (100vw - 1180px) * 0.00769),16px)}
.chd > span{font-size:clamp(12px,calc(12px + (100vw - 1180px) * 0.00577),13.5px)}
.tag{font-size:clamp(13px,calc(13px + (100vw - 1180px) * 0.00769),15px)}
.cnil,.ccont{font-size:clamp(13px,calc(13px + (100vw - 1180px) * 0.00577),14.5px)}
.kl{font-size:clamp(14px,calc(14px + (100vw - 1180px) * 0.00769),16px)}
.kp{font-size:clamp(12.5px,calc(12.5px + (100vw - 1180px) * 0.00577),14px)}
.kc{font-size:clamp(13.5px,calc(13.5px + (100vw - 1180px) * 0.00769),15.5px)}
.kn{font-size:clamp(12px,calc(12px + (100vw - 1180px) * 0.00577),13.5px)}
.mh{font-size:clamp(12.5px,calc(12.5px + (100vw - 1180px) * 0.00577),14px)}
.mx{font-size:clamp(12px,calc(12px + (100vw - 1180px) * 0.00577),13.5px)}
.legend{font-size:clamp(13px,calc(13px + (100vw - 1180px) * 0.00769),15px)}
.sub,.sn{font-size:clamp(14px,calc(14px + (100vw - 1180px) * 0.00577),15.5px)}
.gv{font-size:clamp(12.5px,calc(12.5px + (100vw - 1180px) * 0.00577),14px)}
.gx{font-size:clamp(13px,calc(13px + (100vw - 1180px) * 0.00577),14.5px)}
.ya span,.ya2 span{font-size:clamp(12px,calc(12px + (100vw - 1180px) * 0.00577),13.5px)}
.ft{font-size:clamp(14px,calc(14px + (100vw - 1180px) * 0.00769),16px)}
.fs{font-size:clamp(13.5px,calc(13.5px + (100vw - 1180px) * 0.00769),15.5px)}
.ar p{font-size:clamp(14px,calc(14px + (100vw - 1180px) * 0.00577),15.5px)}
.kv{font-size:clamp(34px,calc(34px + (100vw - 1180px) * 0.02308),40px);line-height:1.18}
.sv{font-size:clamp(24px,calc(24px + (100vw - 1180px) * 0.01538),28px);line-height:1.3}
.crow,.ctot{line-height:1.45}
}
@container app (max-width: 760px){
.hero{height:230px}
.main{padding:20px 16px 40px;gap:28px}
.h1{font-size:24px;line-height:32px}
.top{margin-bottom:-8px}
.kpis{gap:12px}
.kpi{padding:16px;gap:6px}
.kv{font-size:22px;line-height:30px}
.kc{font-size:12.5px;line-height:18px}
.mh{flex-direction:column;gap:2px}
.kpis{grid-template-columns:minmax(0,1fr)}
.strip > div{padding:14px 16px}
.sv{font-size:20px;line-height:28px}
.pan{padding:18px}
.ct{min-width:0;width:max-content;min-width:100%}
.gr8{padding:0 18px;grid-template-columns:96px 72px 104px 110px 110px 72px 120px;column-gap:12px;row-gap:2px}
.gr8 > span:first-child{grid-column:1 / -1;position:sticky;left:18px;width:300px;max-width:calc(100cqw - 36px);order:-1}
.gr8 > span:nth-child(2){order:1}.gr8 > span:nth-child(4){order:2}.gr8 > span:nth-child(5){order:3}
.gr8 > span:nth-child(3){order:4}.gr8 > span:nth-child(6){order:5}.gr8 > span:nth-child(7){order:6}.gr8 > span:nth-child(8){order:7}
.gr8 > span{text-align:left}
.crow > span,.ctot > span{padding:4px 0}
.crow > span:first-child,.ctot > span:first-child{padding-top:12px}
.crow > span:last-child,.ctot > span:last-child{padding-bottom:12px}
.chd > span:first-child{font-size:16px;line-height:24px}
.cnil{padding:8px 18px 0;position:sticky;left:18px;max-width:calc(100cqw - 36px)}
.bars{grid-template-columns:60px repeat(6,minmax(0,1fr));column-gap:6px}
.bars.dual{grid-template-columns:60px repeat(6,minmax(0,1fr)) 56px}
.gp i{width:13px}
.gp{gap:3px}
.gv{font-size:11.5px}
.ar{grid-template-columns:44px minmax(0,1fr)}
}
@media print{
@page{size:letter portrait;margin:14mm}
.app{container-type:normal}
*{font-variant-ligatures:no-contextual !important}
body,.app{background:#fff}
.hero{display:none}
.top{border-top:4px solid #03a0b7;padding-top:10px;margin-bottom:-6px}
.h1,.meta,.meta b,.pb,.pb b{color:#0a2540}
.h1{font-size:22px;line-height:28px}
.main{padding:0;max-width:none;display:block}
.main > * + *{margin-top:18px}
.appendix{break-after:avoid}
.sec{gap:8px;break-inside:auto}
.h2{font-size:17px;line-height:24px}.h3{font-size:14px;line-height:20px}.sn{font-size:11px;line-height:16px}
.kpis{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.kpi{padding:10px 12px;gap:4px}
.kl{font-size:12px;line-height:16px}.kp{font-size:10.5px;line-height:14px;margin:-3px 0 0}
.kv{font-size:20px;line-height:24px}.kc{font-size:11px;line-height:15px;min-height:15px}.kn{font-size:10px;line-height:14px}
.mini{margin-top:4px;padding-top:8px;gap:4px}.mh{font-size:10.5px;line-height:14px}
.mb{--bh:29px;height:43px}
.bl{font-size:9.5px;line-height:12px}.mx{font-size:10px;line-height:14px}
.strip,.strip.s3{grid-template-columns:repeat(2,minmax(0,1fr))}
.strip.s5{grid-template-columns:repeat(2,minmax(0,1fr))}
.strip > div:nth-child(5){border-left:0}
.strip > div{padding:8px 12px;gap:3px}
.strip > div:nth-child(3){border-left:0}
.strip > div:nth-child(n+3){border-top:1px solid #edf1f6}
.sv{font-size:16px;line-height:20px}
.duo{grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:12px}
.pan{padding:12px;gap:8px}
.ph{gap:2px 10px}.legend{gap:2px 10px}
.cw svg{height:112px}
.sub{font-size:11.5px;line-height:17px}
.legend{font-size:10.5px;gap:10px;line-height:16px}
.card,.kpi{box-shadow:none;border:1px solid #dfe5ec;border-radius:8px;break-inside:avoid}
.cbox,.scroll{overflow:visible}.ct{min-width:0}.cw{min-width:0}
.stack{gap:10px}
.gr8{grid-template-columns:minmax(120px,1fr) 70px 80px 50px 80px 70px 50px 90px;column-gap:8px;padding:0 12px;font-size:11px;line-height:15px}
.gr8 > span:first-child{white-space:normal;overflow-wrap:anywhere}
.chd{padding-top:10px;padding-bottom:6px}
.chd > span{font-size:9px;line-height:12px;letter-spacing:.03em}
.chd > span:first-child{font-size:13px;line-height:18px}
.ctot,.crow{min-height:0;font-size:11px;line-height:15px}
.ctot > span{padding:6px 0}.crow > span{padding:5px 0}
.chd,.ctot,.crow{break-inside:avoid}
.scr{display:none}.prt{display:block}
.ccont{padding:4px 12px 0;font-size:10px;line-height:13px}
.duo-feed{grid-template-columns:minmax(0,1fr)}
.duo-feed > .card:last-child{break-inside:auto}.fi{break-inside:avoid}
.calcs .ar{break-inside:auto}.calcs .ar dt,.calcs .ar p{break-after:avoid}
.ctail{height:4px}
.cnil{padding:6px 12px 0;font-size:10.5px;line-height:14px}
.tag{font-size:10px}
.bars{--gh:150px;grid-template-columns:52px repeat(6,minmax(0,1fr));column-gap:6px}
.bars.dual{grid-template-columns:52px repeat(6,minmax(0,1fr)) 48px}
.ya span,.ya2 span,.gv{font-size:9.5px;line-height:12px}.gx{font-size:10px;padding-top:6px}
.gp{gap:3px}.gp i{width:13px}
.fi{padding:8px 0;gap:10px;grid-template-columns:28px minmax(0,1fr)}
.fic{width:28px;height:28px;border:1px solid #697386}
.ft{font-size:11.5px;line-height:16px}.fs{font-size:11px;line-height:16px}
.appx-lead{break-inside:avoid;padding-bottom:60mm;margin-bottom:-60mm}
.appx-lead + .card{margin-top:8px}
.appendix .card{break-inside:auto}.ar{break-inside:avoid}
.src-list{display:block;columns:2;column-gap:20px}
.ar{grid-template-columns:30px minmax(0,1fr);gap:2px 8px;padding:6px 0}
.ar dt{font-size:11px;line-height:14px}
.ar p{font-size:10px;line-height:14px}.ar code{font-size:8.5px;line-height:12px}.ar a{font-size:10px;line-height:14px;margin-right:10px}
.foot{display:none}
.src-list.calcs{columns:auto}
.keep{break-inside:avoid}
.foot-print{display:block;margin-top:10px;padding-top:8px;border-top:1px solid #e3e8ee;font-size:10.5px;line-height:15px;color:#697386}
.foot-print b{color:#0a2540;font:600 12px/16px Poppins,sans-serif}.foot-print p{margin:2px 0 0}
.pdf-note{display:none}
}"""

ICON = dict(losing=("#ffe4e0", "#b42318", '<circle cx="12" cy="12" r="9"></circle><path d="M8 12h8"></path>'),
            zero=("#ffe4e0", "#b42318", '<circle cx="12" cy="12" r="9"></circle><path d="M6 6l12 12"></path>'),
            hold=("#eef1f5", "#697386", '<path d="M4 6h16M4 12h16M4 18h10"></path>'),
            held=("#eef1f5", "#697386", '<path d="M4 6h16M4 12h16M4 18h10"></path>'),
            stopped=("#eef1f5", "#697386", '<rect x="6" y="6" width="12" height="12" rx="2"></rect>'),
            falling=("#fff4e5", "#8a4b00", '<path d="M6 8l6 8 6-8"></path>'),
            growing=("#e7f6ec", "#067647", '<path d="M6 16l6-8 6 8"></path>'),
            below=("#fff1d6", "#8a4b00", '<path d="M12 8v5M12 17h.01M12 3l10 18H2z"></path>'),
            untraced=("#ffe4e0", "#b42318", '<path d="M12 8v5M12 17h.01M12 3l10 18H2z"></path>'))
STATUS_CLS = dict(above="t-above", below="t-below", losing="t-losing", zero="t-zero", settling="t-settling", ramping="t-settling", hold="t-hold", held="t-held",
                  small="t-small", stopped="t-stopped", growing="t-growing", falling="t-falling")


ON, BOLD, ZERO = ' class="on"', ' font-weight="600"', ' class="z"'  # attributes, kept out of f-string expressions (Python before 3.12)


def _top(vals, step_min=2):
    """The ROAS axis top: an even step above the largest value."""
    hi = max([v for v in vals if v is not None] + [0.0])
    step = step_min if hi <= 4 * step_min else step_min * -(-int(hi) // (4 * step_min))
    return max(step, step * -(-hi // step)), step


def _nice(x):
    """A round step at or above x (1, 1.5, 2, 2.5, 3, 4, 5, 6, 8 times a power of ten)."""
    if x <= 0:
        return 1.0
    p = 10 ** int(math.floor(math.log10(x)))
    for m in (1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10):
        if m * p >= x - 1e-9:
            return m * p
    return 10 * p


def dash_mini(P, label, key, fmt, ratio=False, target=None, aria=""):
    vals = [m[2][key] for m in P.months]
    if ratio:
        vmax = _top(vals + ([target] if target else []))[0]
    else:
        vmax = max([v for v in vals if v is not None] + [0.0]) or 1.0
    cells = []
    for i, (ab, full, m) in enumerate(P.months):
        v = m[key]
        last = i == len(P.months) - 1
        on = " on" if last else ""
        if v is None:
            cells.append(f'<div class="mc" title="{full}: no spend"><span class="bl{on}">no spend</span><i class="{on.strip()}" style="--f: 0"></i></div>')
            continue
        h = max(0.0, v / vmax)
        lab = _x(v) if ratio else (_kn(v) if fmt in (_cnt, _cnt1) else _k(v))
        cells.append(f'<div class="mc" title="{full}: {fmt(v)}"><span class="bl{on}">{lab}</span><i class="{on.strip()}" style="--f: {h:.4f}"></i></div>')
    tline = f'<u style="--f: {target / vmax:.4f}"></u>' if target else ""
    desc = ", ".join(f"{full} {fmt(m[key]) if m[key] is not None else 'no spend'}" for ab, full, m in P.months)
    axis = "".join(f'<span{ON if i == len(P.months) - 1 else ""}>{ab}</span>' for i, (ab, *_r) in enumerate(P.months))
    return (f'<div class="mini" role="img" aria-label="{esc(aria or label)}: {esc(desc)}">'
            f'<div class="mh"><span>{esc(label)}</span></div><div class="mb">{"".join(cells)}{tline}</div>'
            f'<div class="mx" aria-hidden="true">{axis}</div></div>')


def dash_change(P, key, new, old, fmt, cost=False):
    """One change line: arrow and percent (served, or the brain's calculation), the comparison dates, the old value."""
    p = P.change.get(key)
    tail = f" vs {P.pri} ({fmt(old)})"
    if p is None:
        return tail.strip(), tail.strip()
    up = p >= 0
    pts = key in P.pts
    cls = "neu" if abs(p) < (0.005 if pts else 0.05) else (("dn" if up else "up") if cost else ("up" if up else "dn"))
    arrow = "▲" if up else "▼"
    size = f"{abs(p):.2f} pts" if pts else f"{abs(p):.1f}%"
    return f'<span class="{cls}">{arrow} {size}</span>{esc(tail)}', f"{arrow} {size}{tail}"


def dash_pool(P):
    """Every headline measure: label, value (None: not read yet), change line, note, and the mini chart's
    (title, month key, format, options), or None where the months carry no such figure."""
    t, p = P.d["total"], P.d["prior_total"]
    N1, N = P.noun1, P.noun
    tl = P.blabel and f"ROAS by month, dashed line is the {P.blabel}"
    if t["cost_per_order"] is not None and p["cost_per_order"] is not None:
        cpo = (_usd(t["cost_per_order"]), dash_change(P, "cost_per_order", t["cost_per_order"], p["cost_per_order"], _usd, cost=True))
    else:
        cpo = (_usd(t["cost_per_order"]) if t["cost_per_order"] is not None else f"no {N}", ("", ""))
    pool = {
        "revenue": ("Total revenue", _usd(t["revenue"]), dash_change(P, "revenue", t["revenue"], p["revenue"], _usd), "",
                    ("Revenue by calendar month", "revenue", _usd, {})),
        "profit": ("Profit after ad spend", _usd(t["profit"]), dash_change(P, "profit", t["profit"], p["profit"], _usd), "",
                   ("Profit by calendar month", "profit", _usd, {})),
        "roas": ("ROAS, all channels", _x(t["roas"]) if t["roas"] is not None else "no spend",
                 dash_change(P, "roas", t["roas"], p["roas"], _x) if t["roas"] is not None and p["roas"] is not None else ("", ""), "",
                 (tl or "ROAS by calendar month", "roas", _x, dict(ratio=True, target=P.bfloor, aria="ROAS by calendar month"))),
        "spend": ("Ad spend", _usd(t["spend"]), dash_change(P, "spend", t["spend"], p["spend"], _usd, cost=True), "",
                  ("Spend by calendar month", "spend", _usd, {})),
        "orders": (N.capitalize(), _cnt(t["orders"]), dash_change(P, "orders", t["orders"], p["orders"], _cnt),
                   f"channels share credit for each {N1}, so counts can be fractional",
                   (f"{N.capitalize()} by calendar month", "orders", _cnt, {}) if all(_num(m[2].get("orders")) for m in P.months) else None),
        "cost_per_order": (f"Cost per {N1}", cpo[0], cpo[1], "", None),
        "conversion_rate": ("Conversion rate", f'{t["conversion_rate"]:.2f}%',
                            dash_change(P, "conversion_rate", t["conversion_rate"], p["conversion_rate"], lambda v: f"{v:.2f}%"), "", None),
    }
    if P.dtc:
        ft = P.d.get("first_time")
        prov = " · not final yet, still coming in" if ft and P.first_time_provisional() else ""
        line = f'{_cnt(ft["first_orders"])} first {N}, {ft["first_share_of_revenue"]:.1f}% of revenue{prov}' if ft else ""
        first = f'{_cnt(ft["first_orders"])} first {N}' if ft else ""
        pool["new_cac"] = ("Cost to win a new customer", _usd(ft["cac"]) if ft else None, (esc(line), line), "", None)
        pool["first_share"] = ("First-time share of revenue", f'{ft["first_share_of_revenue"]:.1f}%' if ft else None, (esc(first), first), "", None)
        rr = ft.get("repeat_revenue") if ft else None
        pool["repeat_revenue"] = ("Repeat revenue", _usd(rr) if _num(rr) else None, ("", ""), "", None)
    return pool


def dash_layout(P):
    """The goal's lead measures first, then the default order: four headline boxes, the rest in the second row."""
    order = DASH_ORDER[P.brain]
    lead = GOAL_LEAD[P.S["goal"][0]] if "goal" in P.S else ()
    hero = list(lead) + [k for k in order if k not in lead][:4 - len(lead)]
    return hero, [k for k in order if k not in hero]


def dash_headline(P):
    pool, (hero, _strip) = dash_pool(P), dash_layout(P)
    boxes = []
    for k in hero:
        lab, val, line, _note, spec = pool[k]
        mini = dash_mini(P, spec[0], spec[1], spec[2], **spec[3]) if spec else ""
        boxes.append((lab, val, line, mini, k))
    unread = '<span class="mu">not read yet</span>'
    html_ = "".join(f'<div class="card kpi"><p class="kl">{lab}</p><p class="kp">{P.win_line}</p><p class="kv">{unread if val is None else val}</p>'
                    f'<p class="kc">{line[0]}</p>{mini}</div>' for lab, val, line, mini, _k in boxes)
    return html_, boxes


def dash_strip(P):
    pool, (_hero, keys) = dash_pool(P), dash_layout(P)
    cells = [(lab, val, note, line) for lab, val, line, note, _spec in (pool[k] for k in keys)]
    out = []
    for lab, val, note, line in cells:
        v = '<span class="mu">not read yet</span>' if val is None else val
        n = f'<p class="kn">{esc(note)}</p>' if note else ""
        out.append(f'<div><p class="kl">{esc(lab)}</p><p class="kp">{P.win_line}</p><p class="sv">{v}</p>{n}<p class="kc">{line[0]}</p></div>')
    cls = {4: "", 3: " s3", 5: " s5"}[len(cells)]
    return f'<div class="card strip{cls}">{"".join(out)}</div>', cells


def dash_roas_chart(P):
    xs = [56 + i * 108.8 for i in range(len(P.months))]
    allv = [m[2]["roas"] for m in P.months]
    eb = (P.d.get("earned_back") or {}).get("by_month", {})
    earned = [eb.get(m[2]["month"]) for m in P.months]
    floors = [v for v, _n in P.bfloors]
    top, step = _top(allv + earned + [v for v in floors if v is not None])
    y = lambda v: 200 - v / top * 184
    desc = "ROAS by month, all channels: " + ", ".join(f"{m[0]} {_x(v) if v is not None else 'no spend'}" for m, v in zip(P.months, allv))
    if eb:
        desc += ". Earned back so far by spend month: " + ", ".join(f"{m[0]} {_x(v)}" for m, v in zip(P.months, earned) if v is not None)
    if P.blabel:
        desc += ". Blended floor: " + ", ".join(f"{m[0]} {_tx(v)}" for m, v in zip(P.months, floors) if v is not None) + "."
    out = [f'<svg width="100%" viewBox="0 0 660 230" role="img" aria-label="{esc(desc)}" style="display: block">']
    t = 0
    while t <= top + 1e-9:
        col = "#dfe5ec" if t == 0 else "#f2f5f9"
        out.append(f'<line x1="56" y1="{y(t):.2f}" x2="600" y2="{y(t):.2f}" stroke="{col}"></line><text x="44" y="{y(t) + 4:.0f}" font-size="12" text-anchor="end" fill="#8792a2" font-family="Inter, sans-serif">{t:g}x</text>')
        t += step
    # The dashed line is the blended floor of each month's period, a step where the period changes, drawn
    # against all-channel ROAS; never the paid floor.
    for i, v in enumerate(floors):
        if v is not None:
            x1 = 56 if i == 0 else xs[i] - 54.4
            x2 = 600 if i == len(xs) - 1 else xs[i] + 54.4
            out.append(f'<line x1="{x1:.2f}" y1="{y(v):.2f}" x2="{x2:.2f}" y2="{y(v):.2f}" stroke="#eb6834" stroke-width="1.5" stroke-dasharray="5 4"></line>')
    pts = lambda vals: " ".join(f"{x:.2f},{y(v):.2f}" for x, v in zip(xs, vals) if v is not None)
    if eb:
        out.append(f'<polyline points="{pts(earned)}" fill="none" stroke="#6250d6" stroke-width="2" stroke-linejoin="round"></polyline>')
    out.append(f'<polyline points="{pts(allv)}" fill="none" stroke="#03a0b7" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"></polyline>')
    last = len(xs) - 1
    for i, (x, v) in enumerate(zip(xs, allv)):
        if v is not None:
            out.append(f'<circle cx="{x:.2f}" cy="{y(v):.2f}" r="{4.5 if i == last else 3.5}" fill="#03a0b7"></circle>')
    for i, (x, v) in enumerate(zip(xs, earned)):
        if v is not None:
            out.append(f'<circle cx="{x:.2f}" cy="{y(v):.2f}" r="3.5" fill="#6250d6"></circle>')
    lab = '<text x="{x:.2f}" y="{y:.0f}" font-size="12" text-anchor="middle" fill="{c}" font-weight="{w}" font-family="Inter, sans-serif">{t}</text>'
    for i in range(last):
        a, e = allv[i], earned[i]
        if a is not None:
            above = e is None or a >= e
            out.append(lab.format(x=xs[i], y=y(a) - 11 if above else y(a) + 17, c="#027585", w=600, t=_x(a)))
        if e is not None:
            above = a is None or e > a
            out.append(lab.format(x=xs[i], y=y(e) - 11 if above else y(e) + 17, c="#6250d6", w=600, t=_x(e)))
    right = []  # the last month's labels and the target's, at the right edge, pushed apart when close
    if allv[last] is not None:
        right.append([y(allv[last]), "#027585", 700, _x(allv[last])])
    if earned[last] is not None:
        right.append([y(earned[last]) + 8, "#6250d6", 600, _x(earned[last])])
    if floors[last] is not None:
        right.append([y(floors[last]) + 4, "#c2410c", 600, _tx(floors[last])])
    right.sort(key=lambda r: r[0])
    for j in range(1, len(right)):
        right[j][0] = max(right[j][0], right[j - 1][0] + 14)
    for ry, c, w, t_ in right:
        out.append(f'<text x="612" y="{ry:.0f}" font-size="12" fill="{c}" font-weight="{w}" font-family="Inter, sans-serif">{t_}</text>')
    for i, (x, m) in enumerate(zip(xs, P.months)):
        on = i == last
        out.append(f'<text x="{x:.2f}" y="222" font-size="12" text-anchor="middle" fill="{"#0a2540" if on else "#8792a2"}"{BOLD if on else ""} font-family="Inter, sans-serif">{m[0]}</text>')
    return "".join(out) + "</svg>"


EB_NARROWED = ("none", "event", "event filter", "event and event filter", "revenue group")


def eb_caption(eb):
    """The earned-back caption names the forward view the cohort read ran on. One narrowed only by its event or
    an event property filter serves the read, since the cohort report ignores both; one narrowed by its revenue group is a
    different basis, drawn on the customer's yes, and says the revenue is that view's. One sentence."""
    v = (eb or {}).get("view")
    if not v:
        return ""
    if v["narrowed_by"] == "revenue group":
        return f" From the {v['name']} spend-forward numbers, on your yes; its revenue covers only what that setup counts."
    return f" From the {v['name']} spend-forward numbers; the cohort read uses its revenue setting only."

def dash_duo1(P):
    t = P.d["total"]
    eb = P.d.get("earned_back")
    legend = '<span><span class="sw" style="background: #03a0b7; height: 4px"></span>All channels</span>'
    if eb:
        legend += '<span><span class="sw" style="background: #6250d6"></span>earned back so far by spend month</span>'
    if P.blabel:
        legend += f'<span><span class="sw" style="background: repeating-linear-gradient(90deg,#eb6834 0 4px,transparent 4px 7px)"></span>{P.blabel}</span>'
    note = ("Earned back: revenue each month&#39;s ad spend has brought in so far, divided by that month&#39;s spend." + esc(eb_caption(eb)) if eb else
            "Earned back by spend month needs a report setting that follows each month&#39;s spend forward; this account has none, so the line is not drawn.")
    paid = dash_paid_note(P)
    return (f'<div class="duo"><div class="card pan"><div class="ph"><h2 class="h3">ROAS by calendar month</h2>'
            f'<div class="legend">{legend}</div></div>'
            f'<div class="scroll"><div class="cw">{dash_roas_chart(P)}</div></div>'
            f'<p class="sub">{note}</p></div>'
            f'<div class="card pan"><div class="ph"><h2 class="h3">Paid channels</h2><span class="sn">{P.win}</span></div>'
            f'<p class="sub">{paid[0]}</p></div></div>')


def dash_paid_note(P):
    t = P.d["total"]
    if not P.paid:
        s = "No channel had ad spend in this window, so every order came from unpaid sources."
        return esc(s), s
    names = [c["name"] for c in P.unpaid if c["revenue"] > 0]
    if P.unpaid_share and names:
        more = len(names) - 3
        listed = ", ".join(names[:3]) + (f" and {more} more" if more > 0 else "")
        why = ""
        if t["roas"] is not None and P.paid_roas is not None:
            cmp_ = "above" if t["roas"] > round(P.paid_roas, 2) else ("below" if t["roas"] < round(P.paid_roas, 2) else "level with")
            why = (f", which is why ROAS across all channels ({_x(t['roas'])}) is {cmp_} paid alone ({_x(P.paid_roas)})" if cmp_ == "above"
                   else f"; ROAS across all channels ({_x(t['roas'])}) is {cmp_} paid alone ({_x(P.paid_roas)})")
        h = (f"Paid ads drive <b>{P.paid_share:.1f}%</b> of revenue. Unpaid sources ({esc(listed)}) bring the other "
             f"<b>{P.unpaid_share:.1f}%</b> with no ad spend{why}. The two shares and the paid return are the brain&#39;s calculation from the channel rows.")
    else:
        h = (f"Paid ads drive <b>{P.paid_share:.1f}%</b> of revenue; unpaid sources brought none in this window, and paid alone returned "
             f"{_x(P.paid_roas)}. The share and the paid return are the brain&#39;s calculation from the channel rows.")
    if P.target and P.paid_roas is not None:  # the paid return is compared with the paid floor, never all-channel ROAS
        h += (f" Paid alone is the return judged against {esc(P.target_whose)}, {_tx(P.target)} "
              f"({'yours' if P.target_yours else 'generic'}).")
    return h, md(decode_html(re.sub(r"</?b>", "\ue000", h))).replace("\ue000", "**")


def decode_html(s):
    return html.unescape(s)


def _cell(v, kind, P):
    if kind == "roas":
        return '<span class="mu" role="cell">no spend</span>' if v is None else f'<span role="cell">{_x(v)}</span>'
    if kind == "cpo":
        return f'<span class="mu" role="cell">no {P.noun}</span>' if v is None else f'<span role="cell">{_usd(v)}</span>'
    if kind == "profit":
        return f'<span class="{"neg" if v < 0 else ""}" role="cell">{_usd(v)}</span>'
    if kind == "orders":
        return f'<span role="cell">{_cnt1(v)}</span>'
    return f'<span role="cell">{_usd(v)}</span>'


def _md_cell(v, kind, P):
    if kind == "roas":
        return "no spend" if v is None else _x(v)
    if kind == "cpo":
        return f"no {P.noun}" if v is None else _usd(v)
    if kind == "orders":
        return _cnt1(v)
    return _usd(v)


CELLS = (("spend", "money"), ("revenue", "money"), ("roas", "roas"), ("profit", "profit"), ("cost_per_order", "cpo"), ("orders", "orders"))


def dash_row(P, name, c, cls, st=""):
    tag = f'<span class="tag {STATUS_CLS[st]}">{STATUS_WORD[st]}</span>' if st else ""
    return (f'<div class="gr8 {cls}" role="row"><span role="cell">{esc(name)}</span>'
            + "".join(_cell(c[k], kind, P) for k, kind in CELLS) + f'<span role="cell">{tag}</span></div>')


def dash_head(P, title):
    cols = ("Spend", "Revenue", "ROAS", "Profit", f"Cost / {P.noun1}", P.noun.capitalize(), "Status")
    return (f'<div class="gr8 chd" role="row"><span role="columnheader">{esc(title)}</span>'
            + "".join(f'<span role="columnheader">{c}</span>' for c in cols) + "</div>")


def dash_boxes(P):
    """Each box: (title, [(name, cells, kind, status)], the line counting rows not drawn)."""
    boxes = []
    for ch in P.paid:
        rows = [("Channel total", ch, "ctot", "")]
        for c in sorted(P.drawn(ch), key=lambda c: (-c["spend"], c["name"])):
            rows.append((c["name"], c, "crow", P.st[(ch["name"], c["name"])][0]))
        n = len(P.hidden(ch))
        nil = f"{n} line{'s' if n != 1 else ''} with no spend and no revenue in the window" if n else ""
        boxes.append((ch["name"], rows, nil))
    if P.unpaid:
        rows = [("Unpaid total", P.unpaid_total, "ctot", "")] + [(c["name"], c, "crow", "") for c in P.shown_unpaid]
        if P.fold_row:
            n = len(P.folded)
            rows.append((f"{n} more source{'s' if n != 1 else ''}, {_usd(P.fold_row['revenue'])} together", P.fold_row, "crow fold", ""))
        boxes.append(("Unpaid sources", rows, ""))
    return boxes


PRINT_CHUNK = 12  # rows in about a third of a printed page; a taller box prints in pieces, each after the first "continued"


def dash_channels(P):
    out = []
    for title, rows, nil in dash_boxes(P):
        body = "".join(dash_row(P, n, c, cls, st) for n, c, cls, st in rows)
        nil = f'<p class="cnil">{esc(nil)}</p>' if nil else ""
        if len(rows) <= PRINT_CHUNK:
            out.append(f'<div class="card cbox"><div class="ct" role="table" aria-label="{esc(title)}">{dash_head(P, title)}{body}{nil}<div class="ctail"></div></div></div>')
            continue
        # A box taller than about half a page: on screen one box; in print, pieces of PRINT_CHUNK rows that may fall on
        # different pages, each after the first under the repeated heading and a "continued" line.
        out.append(f'<div class="card cbox scr"><div class="ct" role="table" aria-label="{esc(title)}">{dash_head(P, title)}{body}{nil}<div class="ctail"></div></div></div>')
        for i in range(0, len(rows), PRINT_CHUNK):
            part = "".join(dash_row(P, n, c, cls, st) for n, c, cls, st in rows[i:i + PRINT_CHUNK])
            cont = '<p class="ccont">continued</p>' if i else ""
            last = nil if i + PRINT_CHUNK >= len(rows) else ""
            out.append(f'<div class="card cbox prt" aria-hidden="true"><div class="ct">{dash_head(P, title)}{cont}{part}{last}<div class="ctail"></div></div></div>')
    fold = f" Unpaid rows under {_usd(UNPAID_FOLD)} are folded into one row (the brain&#39;s sum)." if P.fold_row else ""
    return (f'<section class="sec" aria-labelledby="h-ch"><div class="sh"><h2 class="h2" id="h-ch">Channel performance</h2>'
            f'<span class="sn">{P.win}. Campaigns sorted by spend.{fold}</span></div><div class="stack">{"".join(out)}</div></section>')


def dash_dual(P):
    """Spend gets its own right-hand axis when its largest month is under a twentieth of the largest revenue month, so the
    bars stay readable. Geometry only."""
    hs = max([m[2]["spend"] for m in P.months] + [0.0])
    hr = max([m[2]["revenue"] for m in P.months] + [0.0])
    return 0 < hs and hs * 20 < hr


def dash_bars(P):
    dual = dash_dual(P)
    if dual:
        hr = max([m[2]["revenue"] for m in P.months] + [0.0])
        hs = max([m[2]["spend"] for m in P.months] + [0.0])
        rstep, sstep = _nice(hr / 3), _nice(hs / 3)
        rmax, smax = rstep * 3, sstep * 3
    else:
        hi = max([max(m[2]["spend"], m[2]["revenue"]) for m in P.months] + [0.0])
        rstep = sstep = _nice(hi / 3)
        rmax = smax = rstep * 3
    ticks = [rstep * i for i in range(4)]
    out = [f'<div class="bars{" dual" if dual else ""}"><div class="ya">' + "".join(f'<span style="--f: {v / rmax:.4f}">{_usd0(v)}</span>' for v in ticks) + "</div>"
           '<div class="grl">' + "".join(f'<i{ZERO if v == 0 else ""} style="--f: {v / rmax:.4f}"></i>' for v in ticks) + "</div>"]
    if dual:
        out.append('<div class="ya2" aria-label="Spend axis">' + "".join(f'<span style="--f: {sstep * i / smax:.4f}">{_usd0(sstep * i)}</span>' for i in range(4))
                   + '<b class="yt">Spend</b></div>')
    for i, (ab, full, m) in enumerate(P.months):
        r = _x(m["roas"]) if m["roas"] is not None else "no spend"
        out.append(f'<div class="g" style="grid-column: {i + 2}" aria-label="{full}: spend {_usd(m["spend"])}, revenue {_usd(m["revenue"])}, ROAS {r}">'
                   f'<span class="gv">{r}</span><div class="gp"><i class="s" title="{full} spend: {_usd(m["spend"])}" style="--f: {max(0.0, m["spend"]) / smax:.4f}"></i>'
                   f'<i class="r" title="{full} revenue: {_usd(m["revenue"])}" style="--f: {max(0.0, m["revenue"]) / rmax:.4f}"></i></div></div>'
                   f'<span class="gx" style="grid-column: {i + 2}">{ab}</span>')
    return "".join(out) + "</div>"


WORDED_GROUP = 12  # above this many worded rows, D4 lists above- and below-target rows once per target
FEED_CAP = 8  # What stands out shows at most eight items; the rest is one line pointing to the channel boxes


def dash_feed(P):
    """What stands out: the untraced share first when it is above the alert line (the register rule's positional
    rule), then each losing, zero or tracking-hold campaign with its figures (holds that share a channel and the same
    no-spend sibling grouped into one item), the lines held for purpose once, then the below-target count."""
    items, groups = [], {}
    u = P.untraced
    if u and u["above"]:
        word, pct = u["measure"]
        verb = "has" if word == "revenue" else "have"
        t = P.d["total"]
        items.append(("untraced", f"Untraced: {pct:.0f}% of {word} {verb} no channel attached; fixing tracking comes first",
                      f"{u['name']} holds {_usd(u['row']['revenue'])} of {_usd(t['revenue'])} revenue and {P.count(u['row']['orders'], True)} of the "
                      f"window's {_cnt(t['orders'])}, above the {u['line']:g}% alert line (the brain's calculation, {u['key']}). "
                      "Every channel figure on this page is read with that gap."))
    for ch in P.paid:
        for c in sorted(P.drawn(ch), key=lambda c: (-c["spend"], c["name"])):
            s, why = P.status(ch, c, prose=True)
            if s == "hold":
                k = P.hold_catch(ch, c)
                if k is not None:
                    key = (ch["name"], k["name"])
                    if key not in groups:
                        groups[key] = [len(items), ch, k, []]
                        items.append(None)
                    groups[key][3].append(c)
                    continue
            if s in ("losing", "zero", "hold"):
                items.append((s, f"{STATUS_WORD[s].capitalize()}: {c['name']} ({ch['name']})", why[0].upper() + why[1:] + "."))
    for i, ch, k, cs in groups.values():
        if len(cs) == 1:
            _s, why = P.status(ch, cs[0], prose=True)
            items[i] = ("hold", f"Tracking hold: {cs[0]['name']} ({ch['name']})", why[0].upper() + why[1:] + ".")
        else:
            lo, hi = min(c["spend"] for c in cs), max(c["spend"] for c in cs)
            items[i] = ("hold", f"Tracking hold: {len(cs)} campaigns under {ch['name']}",
                        f"{_usd(lo)} to {_usd(hi)} spent each with no {P.noun}; {k['name']}, a no-spend line under {ch['name']}, "
                        f"holds {P.count(k['orders'], True)}. In the channel box: {', '.join(c['name'] for c in cs)}.")
    for h in P.d.get("held_for_purpose", []):  # lines the briefing held for tracking, each with the briefing's reason
        if h["why"] != "tracking":
            continue
        ch = next((x for x in P.paid if x["name"] == h["channel"]), None)
        lines = [c["name"] for c in (P.drawn(ch) if ch else []) if not h.get("line") or c["name"] == h["line"]]
        if lines:
            what = h.get("line") or f"{h['channel']} ({len(lines)} line{'s' if len(lines) != 1 else ''})"
            items.append(("held", f"Held by the briefing for tracking: {what}",
                          f"Held by the briefing: {h['reason'].rstrip('.')}. Not judged on {P.noun} here until the tracking is checked."))
    for why, title in (("pending", "Held until you say what they are for"), ("yours", "Run for leads or awareness, judged on their own measure")):
        held = [h["line"] for h in P.d.get("held_for_purpose", []) if h["why"] == why
                and any(ch["name"] == h["channel"] and any(c["name"] == h["line"] for c in P.drawn(ch)) for ch in P.paid)]
        if held:
            items.append(("held", f"{title}: {len(held)} line{'s' if len(held) != 1 else ''}",
                          ", ".join(held) + (". Not judged on sales until you tell me." if why == "pending" else ". Not judged on sales.")))
    if P.stopped:
        n = len(P.stopped)
        items.append(("stopped", f"{n} campaign{'s' if n != 1 else ''} stopped in the last 14 days",
                      ", ".join(f"{c} ({ch})" for ch, c in P.stopped) + f". Spend between {P.recent_b}, none since; not judged as settling."))
    if P.growing_under:
        n = len(P.growing_under)
        your = "their line's target" if P.any_line_target else (f"your {_tx(P.target)}" if P.target_yours else f"the {_tx(P.target)} target (default)")
        items.append(("growing", f"{n} campaign{'s' if n != 1 else ''} growing under {your}",
                      f"Profitable, with more {P.noun} than the prior 30 days; your goal is growth, so the target is named, not the verdict."))
    if P.falling:
        n = len(P.falling)
        items.append(("falling", f"{n} campaign{'s' if n != 1 else ''} with {P.noun} falling",
                      f"Profitable, with fewer {P.noun} than the prior 30 days: " + ", ".join(f"{c} ({ch})" for ch, c in P.falling) + "."))
    if P.below:
        under = "under their line's target" if P.any_line_target else f"under {_tx(P.target)}"
        items.append(("below", f"{P.below} campaign{'s' if P.below != 1 else ''} below target",
                      f"Profitable, {under}. Marked below target in the channel boxes."))
    if not items:
        items.append(("", "No campaign is losing, at zero or held for tracking",
                      "Every paid campaign row in this window is above target, below target, settling or without a word."
                      if P.dtc else "No paid campaign row in this window is at zero or held for tracking."))
    if len(items) > FEED_CAP:
        n = len(items) - FEED_CAP
        items = items[:FEED_CAP] + [("", f"{n} more in the channel boxes", "Each is marked with its status word in its channel's box.")]
    return items


def dash_duo2(P):
    feed = []
    for kind, title, text in dash_feed(P):
        if kind:
            bg, fg, path = ICON[kind]
            icon = (f'<span class="fic" style="background: {bg}; color: {fg}" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" '
                    f'stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">{path}</svg></span>')
        else:
            icon = '<span aria-hidden="true"></span>'
        feed.append(f'<div class="fi">{icon}<div><p class="ft">{esc(title)}</p><p class="fs">{esc(text)}</p></div></div>')
    return (f'<div class="duo duo-feed"><div class="card pan"><div class="ph"><h2 class="h3">Spend and revenue by calendar month</h2>'
            f'<div class="legend"><span><span class="sw bx" style="background: #c9d3e0"></span>Spend{" (right-hand axis)" if dash_dual(P) else ""}</span>'
            f'<span><span class="sw bx" style="background: #03a0b7"></span>Revenue{" (left-hand axis)" if dash_dual(P) else ""}</span>'
            f'<span>ROAS above each month</span></div></div>{dash_bars(P)}</div>'
            f'<div class="card pan"><div class="ph"><h2 class="h3">What stands out</h2><span class="sn">{P.win}</span></div><div class="feed">{"".join(feed)}</div></div></div>')


def dash_read_notes(P, r):
    """What the page adds to a read's appendix entry: the first-time basis and the presence gap."""
    ft, pr = P.d.get("first_time"), P.d["presence"]
    notes = []
    if ft and r["key"] == ft["read"]:
        src = "from the report" if ft.get("type_source", "report") == "report" else "from the views list: no Attribution Type line in the output"
        if ft["direction"] == "forward":
            basis = (f"Cost to win a new customer, on {ft['view']}: Attribution Type: Forward ({src}). Each period holds what its visits went on "
                     "to produce, so recent first-time purchases are undercounted and the cost reads high; forward accrual has no cap, so it "
                     "can still change.")
            if P.first_time_provisional():
                basis += (f" Not final yet, still coming in: the read ends {_day(_date(ft['end']))}, inside the "
                          f"{P.S['settling_horizon_days'][0]}-day settling horizon.")
        else:
            basis = (f"Cost to win a new customer, on {ft['view']}: a traced-back basis (a backward view), separate from the forward figures "
                     f"beside it. Attribution Type: Backward ({src}).")
        notes.append(basis + " First-time CAC is computed by Attribution's reporting connection, not by the brain; not shown in the Attribution dashboard.")
    if pr.get("read") and r["key"] == pr["read"]:
        notes.append(f"The presence check for the zero rule, on {pr['view']}, the widest backward view on the same revenue setting.")
    return notes


def dash_extra_notes(P):
    """Appendix lines that belong to no read: a tile not read, a missing presence check."""
    out = []
    if P.maturing:
        out.append(f"Still maturing: the window ends {_day(P.win_end)}, inside your {P.horizon}-day sales cycle as of {P.as_of}, so deals "
                   f"from it are still closing and its {P.noun} and revenue can still rise. Its figures are shown, labeled, never left out.")
    if P.dtc and not P.d.get("first_time"):
        out.append("Cost to win a new customer: not read yet. " + (P.d.get("first_time_note") or
                   "It comes only from the first-time purchasers report, which this page has not run."))
    if not P.d["presence"].get("read"):
        out.append(f"No presence check: {P.d['presence']['reason']}. Zero on this page means no {P.noun} on the window read and the prior-window read.")
    if not P.d.get("earned_back"):
        out.append("Earned back by spend month: not drawn. The cohort report reads only on a look-forward view.")
    return out


def dash_appendix(P):
    reads = []
    for r in P.d["reads"]:
        extra = "".join(f"<p>{esc(n)}</p>" for n in dash_read_notes(P, r))
        if r.get("reused"):  # the same window, so the briefing's read is reused, not run again
            extra += f"<p>Reused from the {esc(r['reused'])} (the same window; not run again).</p>"
        link = f'<a href="{esc(r["url"])}">open the report</a>' if r.get("url") else ""
        link += f'<a href="{esc(r["url2"])}">open part 2</a>' if r.get("url2") else ""
        # A scoped read's link opens the full, unscoped report (the server returns one report for the read's
        # unscoped parameters; output-formatting, A scoped read's link opens the full report), so it says so.
        link += f'<span class="scap">(opens the full report; this read was scoped)</span>' if r.get("scope") and r.get("url") else ""
        scope = f' · {r["scope"]}' if r.get("scope") else ""
        reads.append(f'<div class="ar"><dt>{esc(r["key"])}</dt><dd><p>{esc(r["what"])}</p>{extra}<code>{esc(r["call"] + scope)}</code>{link}</dd></div>')
    calcs = [f'<div class="ar"><dt>{k}</dt><dd><p><b>{esc(l)}.</b> Method: {esc(m)}.</p>'
             + "".join(f"<code>{'inputs: ' if n == 0 else ''}{esc(x)}</code>" for n, x in enumerate(i))
             + f'<code>result: {esc(r)}</code></dd></div>' for k, l, m, i, r in P.calcs]
    # Print: the last calculation and a copy of the footer, warranty included, print as one block, so the
    # footer never lands alone on a page (the screen footer below the appendix is hidden in print).
    tail = (f'<div class="keep"><dl class="src-list calcs">{calcs[-1]}</dl><div class="foot-print" aria-hidden="true">'
            f'<b>Powered by Attribution</b><p>{esc(dash_footer_note(P))}</p><p>{warr_html(P.d["warranty"])}</p></div></div>')
    extra = "".join(f'<p class="sub">{esc(n)}</p>' for n in dash_extra_notes(P))
    # Print: the heading and the settings paragraph are one block that carries a quarter page of empty
    # padding pulled back by a negative margin, so the appendix moves to a new page only when less than that remains.
    return (f'<section class="sec appendix" aria-labelledby="h-src"><div class="appx-lead"><div class="sh"><h2 class="h2" id="h-src">Where every figure comes from</h2>'
            f'<span class="sn">Reads are served by Attribution. Calculations are the brain&#39;s own, shown with their inputs.</span></div>'
            f'<div class="card pan"><p class="sub">{esc(P.d["meta"]["window_line"])}</p><p class="sub">{esc(P.settings_line())}</p>{extra}</div></div><div class="card pan"><h3 class="h3">Reads</h3><dl class="src-list">{"".join(reads)}</dl>'
            f'<h3 class="h3" style="margin-top:8px">Calculations</h3><dl class="src-list calcs">{"".join(calcs[:-1])}</dl>{tail}</div></section>')


PDF_NOTE = "To save as PDF: open this page in a browser and print."  # on screen only; the print sheet hides it


def _css_text(t):
    """A CSS string's content: quotes and backslashes escaped, no way out of the style element."""
    return re.sub(r"[\x00-\x1f\x7f]", " ", t.replace("\\", "\\\\").replace('"', '\\"').replace("<", "\\3C "))


def dash_page_css(P):
    """The print margin: the as-of date at the bottom left, "page n of N" at the bottom right (CSS page-margin
    boxes; a browser without them prints the page without the line)."""
    box = "font:9px/1.2 Inter,system-ui,-apple-system,\"Segoe UI\",sans-serif;color:#8792a2"
    return ("@media print{@page{"
            f'@bottom-left{{content:"{_css_text(P.acct)} (project {_css_text(P.pid)}) \\00B7  As of {P.as_of}";{box}}}'
            f'@bottom-right{{content:"page " counter(page) " of " counter(pages);{box}}}'
            "}}")


def dash_footer_note(P):
    return (f"Figures served for {P.acct} as of {P.as_of}. Each section names its own dates."
            + (f" The paid return target {_tx(P.target)} is a default until you set one." if P.target and not P.target_yours else ""))


def dash_html(d):
    P = Dash(d)
    kpis, _ = dash_headline(P)
    strip, _ = dash_strip(P)
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>{esc(P.acct)} marketing dashboard</title>
<style>
{DASH_CSS}
{dash_page_css(P)}
</style>
</head>
<body>
<div class="app">
<div class="hero" aria-hidden="true"></div>
<main class="main">

<header class="top">
<div class="tl">
<h1 class="h1">{esc(P.acct)}</h1>
<p class="meta">(project {esc(P.pid)}) &middot; As of {P.as_of}</p>
</div>
<span class="pb">Powered by<b>Attribution</b></span>
</header>

<section class="sec" aria-label="Overview performance">
<div class="kpis">{kpis}</div>
{strip}
</section>

{dash_duo1(P)}

{dash_channels(P)}

{dash_duo2(P)}

{dash_appendix(P)}

<footer class="foot">
<b>Powered by Attribution</b>
<span>{esc(dash_footer_note(P))}</span>
<p class="warr">{warr_html(d["warranty"])}</p>
<p class="pdf-note">{PDF_NOTE}</p>
</footer>
</main>
</div>
</body>
</html>
"""


def dash_md(d):
    P = Dash(d)
    L = [f"# {md(P.acct)} (project {md(P.pid)}) · As of {P.as_of}", "", "Powered by Attribution", ""]
    _, boxes = dash_headline(P)
    pool = dash_pool(P)
    for lab, val, line, _mini, k in boxes:
        L += [f"## {md(lab)}", "", P.win_line, "", f"**{val if val is not None else 'not read yet'}**" + (f" {md(line[1])}" if line[1] else ""), ""]
        spec = pool[k][4]
        if spec:
            key, fmt = spec[1], spec[2]
            L += ["By calendar month: " + "; ".join(f"{full} {fmt(m[key]) if m[key] is not None else 'no spend'}" for _ab, full, m in P.months)
                  + (f" (dashed line: {P.blabel})" if key == "roas" and P.blabel else ""), ""]
    _, cells = dash_strip(P)
    for lab, val, note, line in cells:
        L += [f"## {md(lab)}", "", P.win_line, "", f"**{val if val is not None else 'not read yet'}**" + (f" {md(line[1])}" if line[1] else ""), ""]
        if note:
            L += [md(note), ""]
    L += ["## ROAS by calendar month", "", "| Month | All channels |" + (" Earned back so far |" if P.d.get("earned_back") else ""),
          "|---|---:|" + ("---:|" if P.d.get("earned_back") else "")]
    eb = (P.d.get("earned_back") or {}).get("by_month", {})
    for _ab, full, m in P.months:
        L.append(f"| {full} | {_x(m['roas']) if m['roas'] is not None else 'no spend'} |"
                 + (f" {_x(eb[m['month']]) if m['month'] in eb else '-'} |" if P.d.get("earned_back") else ""))
    note = ("Earned back: revenue each month's ad spend has brought in so far, divided by that month's spend." + md(eb_caption(P.d.get("earned_back"))) if P.d.get("earned_back") else
            "Earned back by spend month needs a report setting that follows each month's spend forward; this account has none, so the line is not drawn.")
    L += ["", (f"Dashed line: {P.blabel}. " if P.blabel else "") + note, "", "## Paid channels", "", P.win, "", dash_paid_note(P)[1], "",
          "## Channel performance", "", f"{P.win}. Campaigns sorted by spend." + (f" Unpaid rows under {_usd(UNPAID_FOLD)} are folded into one row (the brain's sum)." if P.fold_row else ""), ""]
    cols = ("Spend", "Revenue", "ROAS", "Profit", f"Cost / {P.noun1}", P.noun.capitalize(), "Status")
    for title, rows, nil in dash_boxes(P):
        L += [f"### {md(title)}", "", "| " + " | ".join(("Line",) + cols) + " |", "|---|" + "---:|" * 6 + "---|"]
        for n, c, _cls, st in rows:
            L.append(f"| {md(n)} | " + " | ".join(_md_cell(c[k], kind, P) for k, kind in CELLS) + f" | {STATUS_WORD.get(st, '')} |")
        L += ["", md(nil), ""] if nil else [""]
    L += ["## Spend and revenue by calendar month", "", "| Month | Spend | Revenue | ROAS |", "|---|---:|---:|---:|"]
    for _ab, full, m in P.months:
        L.append(f"| {full} | {_usd(m['spend'])} | {_usd(m['revenue'])} | {_x(m['roas']) if m['roas'] is not None else 'no spend'} |")
    L += ["", "## What stands out", "", P.win, ""] + [f"- **{md(t)}.** {md(x)}" for _k_, t, x in dash_feed(P)] + [""]
    L += ["---", "", md(dash_footer_note(P)), "", d["warranty"], "", "## Where every figure comes from", "",
          "Reads are served by Attribution. Calculations are the brain's own, shown with their inputs.", "",
          md(d["meta"]["window_line"]), "", md(P.settings_line()), ""]
    L += dash_extra_notes(P) and ([md(x) for x in dash_extra_notes(P)] + [""]) or []
    L += ["### Reads", ""]
    for r in d["reads"]:
        call = r["call"] + (f' · {r["scope"]}' if r.get("scope") else "")
        reused = f" Reused from the {md(r['reused'])} (the same window; not run again)." if r.get("reused") else ""
        L.append(f'- **{md(r["key"])}** {md(r["what"])}' + "".join(f" {md(n)}" for n in dash_read_notes(P, r)) + reused + f"\n  `{code(call)}`"
                 + (f"\n  [open the report]({r['url']})" if r.get("url") else "")  # links, as on the page
                 + (" (opens the full report; this read was scoped)" if r.get("scope") and r.get("url") else "")
                 + (f" · [open part 2]({r['url2']})" if r.get("url2") else ""))
    L += ["", "### Calculations", ""]
    for k, lab, m, i, r in P.calcs:
        L.append(f"- **{md(k)}** {md(lab)}. Method: {md(m)}. Inputs: {md('; '.join(i))}. Result: {md(r)}.")
    return "\n".join(L).rstrip() + "\n"


# ----------------------------------------------------------------------------- entry point

def under(path, folder):
    root = os.path.realpath(os.path.join(os.getcwd(), folder))
    return os.path.realpath(os.path.join(os.getcwd(), path)).startswith(root + os.sep)


def remove_preview(path):
    """Remove the preview file, then exports/.preview and exports/ when the preview left them empty.

    Tidying an empty folder is best effort: a synced folder (OneDrive on Windows) can
    refuse to remove one while it syncs. The pages and the preview file's removal are what matter, so a refused
    folder removal prints one line and the command still succeeds.
    """
    os.remove(path)
    drawn = os.path.splitext(path)[0] + ".html"  # the rendered preview page, when one was drawn
    if os.path.isfile(drawn):
        os.remove(drawn)
    folder = os.path.dirname(os.path.realpath(path))
    for _ in range(2):  # exports/.preview, then exports/
        if os.listdir(folder):
            break
        try:
            os.rmdir(folder)
        except OSError:
            print(f"render.py: left the empty folder {os.path.basename(folder)} in place; nothing else is affected.")
            break
        folder = os.path.dirname(folder)


PDF_BROWSERS = ("chromium", "chromium-browser", "google-chrome", "google-chrome-stable", "chrome", "headless_shell")


PDF_NONE = "print from the browser (no fit tool in this session)"  # the audit line's words with no tool
PDF_BROWSER_LINE = "To save a PDF, open the page in your browser, print it, and choose Save as PDF (Letter, background graphics on)."


def pdf_tool():
    """The first PDF tool this machine already has, as (kind, name, path), or None. Looks only: no install,
    no network. A headless Chromium draws the page exactly as the print sheet says; WeasyPrint follows it closely
    enough. wkhtmltopdf is never used: its output is not acceptable for this page, and the Claude chat
    container carries it alone, so there the browser is the renderer."""
    import importlib.util
    import shutil
    for b in PDF_BROWSERS:
        found = shutil.which(b)
        if found:
            return "chromium", b, found
    if importlib.util.find_spec("weasyprint"):
        return "weasyprint", "weasyprint (Python)", None
    return None


def make_pdf(html_path, pdf_path):
    """Print the page to <name>.pdf through its print stylesheet. Returns the one line to report."""
    import subprocess
    import tempfile
    tool = pdf_tool()
    if tool is None:
        return f"render.py: no PDF made (pdf: {PDF_NONE}). {PDF_BROWSER_LINE}"
    kind, name, path = tool
    src = os.path.realpath(html_path)
    try:
        if kind == "chromium":
            with tempfile.TemporaryDirectory() as profile:
                subprocess.run([path, "--headless", "--no-sandbox", "--disable-gpu", "--no-pdf-header-footer", "--print-to-pdf-no-header",
                                f"--user-data-dir={profile}", f"--print-to-pdf={os.path.realpath(pdf_path)}", "file://" + src],
                               capture_output=True, timeout=120, check=False)
        else:
            import weasyprint
            weasyprint.HTML(filename=src).write_pdf(pdf_path)
    except Exception as e:  # a tool that fails is reported, never retried with another
        return f"render.py: the PDF tool {name} failed ({type(e).__name__}); no PDF was made (pdf: {name})"
    with open(pdf_path, "rb") if os.path.isfile(pdf_path) else open(os.devnull, "rb") as fh:
        ok = fh.read(5) == b"%PDF-"
    if not ok:
        if os.path.isfile(pdf_path):
            os.remove(pdf_path)  # the renderer's own unfinished output
        return f"render.py: the PDF tool {name} made no PDF; no PDF was made (pdf: {name})"
    return f"render.py: printed {os.path.basename(pdf_path)} with {name} (pdf: {name})"


def status_rows(d):
    """The page's status rules over a briefing's rows, with no page: the briefing's held-for-tracking, zero and
    stopped lines come from the same rules the page uses, so the two never disagree. Takes meta (brain, as_of), settings,
    presence, channels (each paid campaign with spend, revenue, roas, profit, orders, recent_spend, prior_orders,
    presence_orders and lines, as the page's data file carries them) and held_for_purpose; returns (errors, rows)."""
    errs = []
    meta = d.get("meta", {})
    if meta.get("brain") not in DASH_NOUN:
        return [f"meta.brain must be one of {', '.join(DASH_NOUN)}"], []
    try:
        as_of = _date(meta.get("as_of", ""))
    except (TypeError, ValueError):
        return ["meta.as_of is not a YYYY-MM-DD date"], []
    if not isinstance(d.get("presence"), dict):
        errs.append("presence: the presence check's read, or read null with the reason")
    for ch in d.get("channels", []):
        for c in [ch] + list(ch.get("campaigns", [])):
            for k in ("spend", "revenue", "profit", "orders"):
                if not _num(c.get(k)):
                    errs.append(f"{ch.get('name')} / {c.get('name')}: {k} must be the served number")
            rpe = ramp_problem(c.get("ramp"), as_of, f"{ch.get('name')} / {c.get('name')}")
            if rpe:
                errs.append(rpe)
    errs += settings_problems(d, meta["brain"])
    errs += objective_problems(d.get("settings", {}).get("objective"), meta["brain"])
    if errs:
        return errs, []
    P = Dash.__new__(Dash)  # the rules only: no page, so none of the page's other reads are needed
    P.d, P.brain = d, meta["brain"]
    P.dtc = P.brain == "dtc-ecommerce"
    P.noun1, P.noun = DASH_NOUN[P.brain]
    P.S = dash_settings(d)
    P.growth = P.S.get("goal", ("blended", False))[0] == "growth"
    W = dash_windows(as_of, P.S[HORIZON_KEY[P.brain]][0], P.brain)
    P.recent_a, P.recent_b = _span(*W["recent_a"]), _span(*W["recent_b"])
    P.prior_name = "the prior 30 days" if P.dtc else "the prior quarter"
    apply_objective(P, as_of)
    summ = {sc["name"] for sc in d.get("settings", {}).get("summary_channels", [])}
    P.paid = sorted([c for c in d.get("channels", []) if c["name"] not in summ and c["spend"] > 0], key=lambda c: (-c["spend"], c["name"]))
    rows = []
    for ch in P.paid:
        for c in sorted(P.drawn(ch), key=lambda c: (-c["spend"], c["name"])):
            word, why = P.status(ch, c)
            rows.append((ch["name"], c["name"], STATUS_WORD.get(word, ""), why))
    return [], rows


STATUS_REFUSED = "render.py: no status words. Fix these in the data:"
PAGE_REFUSED = "render.py: the page was not built. Fix these in the data:"
CHECK_PASSED = "render.py: the data is fit to render; nothing was written. The preview (the page's markdown twin):\n"


def status_text(d):
    """The status mode's answer: (what is wrong in the data; the lines it prints). One home for the lines, so
    the command line and the --api mode never differ."""
    errs, rows = status_rows(d)
    if errs:
        return errs, []
    return [], [
        "Status words (the brain's calculation: the page's status rules, run over the main read's campaign and ad-group rows, "
        "the recent-change read and the presence check):"
    ] + [f"- {n} ({ch}): {word or 'no word'}" + (f", {why}" if why else "") for ch, n, word, why in rows]


def handed_name(d):
    """The name of a file handed over, less its letter: <account-slug>-<kind>-<as-of date>."""
    return f"{account_slug(d['meta']['account']['name'])}-{d.get('kind')}-{d['meta'].get('as_of')}"


def name_problem(d, stem):
    """The one line saying what a handed-over page must be named, or None when the name fits the page."""
    want = handed_name(d)
    m = FILE_NAME.fullmatch(stem)  # the whole name: match alone would let a trailing line break through
    if not m or f"{m['slug']}-{m['kind']}-{m['date']}" != want:
        return (f"render.py: a page handed over is named {want}<letter> (a for the first of the day, then b, c ...); "
                "nothing written.")
    return None


# The --api mode: the window, status, check and page work for a caller that holds the data in memory (a server
# beside the Attribution MCP), as one JSON request on standard input and one JSON answer on standard output.
# It reads and writes no file. Each answer's text is what the matching command-line mode prints, to the byte (a
# page's text is the check's), up to the limits below: the caller is a server with a ceiling on what it can carry.
API_OPS = ("windows", "status", "check", "page")
API_BAD = ('render.py: --api takes one JSON request on standard input, {"op": "windows" | "status" | "check" | "page", ...}; '
           "nothing done.")
API_MAX_ERRORS = 60        # a refusal lists the first of these and counts the rest
API_MAX_ERROR_CHARS = 600  # and cuts each to this length, so the list fits in one tool result
# A refusal names the row each problem is on, so very many rows carrying a very long name multiply: 20,000 rows under
# one 2,000-character channel name is a third of a gigabyte of problems. The largest page fixture is 1,020 values with
# a longest text of 330 characters, a product of about a third of a million; this is fifteen times that.
API_MAX_WEIGHT = 5_000_000


def api_weight(data):
    """(how many values the data holds, the length of its longest text): the two that multiply in a refusal."""
    count, longest, stack = 0, 0, [data]
    while stack:
        x = stack.pop()
        count += 1
        if isinstance(x, str):
            longest = max(longest, len(x))
        elif isinstance(x, dict):
            for k, v in x.items():
                longest = max(longest, len(k))
                stack.append(v)
        elif isinstance(x, list):
            stack.extend(x)
    return count, longest


def refused(head, errs):
    shown = [e if len(e) <= API_MAX_ERROR_CHARS else e[:API_MAX_ERROR_CHARS] + " ..." for e in errs[:API_MAX_ERRORS]]
    if len(errs) > API_MAX_ERRORS:
        shown.append(f"and {len(errs) - API_MAX_ERRORS} more; fix these and check again")
    return {"ok": False, "text": "\n".join([head] + [f"- {e}" for e in shown]) + "\n", "errors": shown}


def api_answer(req):
    """One request's answer. windows: as_of, brain, horizon_days. status: rows. check and page: page, and name
    (the file name it will be handed over under) when it has one."""
    if req["op"] == "windows":
        h = req.get("horizon_days")
        if h is not None:  # whole days only: a decimal, a string or a yes/no is refused, as the command line refuses it
            h = str(h) if isinstance(h, int) and not isinstance(h, bool) else ""
        brain = req.get("brain")
        if brain is None:  # absent or null: the generic brain, as the command line's default
            brain = "dtc-ecommerce"
        why, lines = window_text(req.get("as_of"), brain if isinstance(brain, str) else "", h)
        return {"ok": False, "text": why + "\n", "errors": [why]} if why else {"ok": True, "text": "\n".join(lines) + "\n"}
    if req["op"] == "status":
        errs, lines = status_text(req.get("rows"))
        return refused(STATUS_REFUSED, errs) if errs else {"ok": True, "text": "\n".join(lines) + "\n"}
    d = req.get("page")
    errs = validate(d)
    if errs:
        return refused(PAGE_REFUSED, errs)
    if req.get("name") is not None:
        why = name_problem(d, req["name"] if isinstance(req["name"], str) else "")
        if why:
            return {"ok": False, "text": why + "\n", "errors": [why]}
    twin = page_md(d)
    # stem: the page's handed-over name less its letter, for a caller that names the files itself
    answer = {"ok": True, "text": CHECK_PASSED + "\n" + twin, "md": twin, "stem": handed_name(d)}
    if req["op"] == "page":
        answer["html"] = page_html(d)
    return answer


def api_mode():
    """--api. Exit 0 with an answer, fit or refused; exit 2 when the request itself cannot be read. Data not
    shaped as its data file describes is refused in one line naming the kind of fault, never with a traceback:
    the caller is a server, and a traceback would quote the data."""
    try:
        req = json.loads(sys.stdin.buffer.read().decode("utf-8"))
    except (ValueError, RecursionError):
        req = None
    count, longest = api_weight(req)
    if not isinstance(req, dict) or req.get("op") not in API_OPS:
        answer, code = {"ok": False, "text": API_BAD + "\n", "errors": [API_BAD]}, 2
    elif count * longest > API_MAX_WEIGHT:
        why = (f"render.py: the data is too heavy to check: {count:,} values with a text of {longest:,} characters among "
               "them. Shorten the long text or build the page from fewer rows; nothing was built.")
        answer, code = {"ok": False, "text": why + "\n", "errors": [why]}, 0
    else:
        try:
            answer, code = api_answer(req), 0
        except Exception as e:
            why = (f"render.py: the data is not shaped as its data file describes ({type(e).__name__}); nothing was "
                   "built. Check it against the data file's shape.")
            answer, code = {"ok": False, "text": why + "\n", "errors": [why], "misshaped": True}, 0
    sys.stdout.write(json.dumps(answer, ensure_ascii=True) + "\n")
    return code


def main(argv):
    if len(argv) < 2 or argv[1] in ("-h", "--help"):
        print(__doc__.strip())
        return 0 if len(argv) > 1 else 2
    if argv[1] == "--api":
        return api_mode()
    if argv[1] == "--pdf-probe":
        tool = pdf_tool()
        print(f"pdf: {tool[1] if tool else PDF_NONE}")
        return 0
    if argv[1] == "--window":
        return window_mode(argv)
    if ("--finalize" in argv or "--discard" in argv or "--preview" in argv) and not (argv[1].endswith(".json") and under(argv[1], PREVIEW_DIR)):
        print(f"render.py: --preview, --finalize and --discard take only the preview file in {PREVIEW_DIR}/; nothing changed.", file=sys.stderr)
        return 2
    if "--discard" in argv:
        if not os.path.isfile(argv[1]):
            print(f"render.py: no preview file at {argv[1]}; nothing changed.", file=sys.stderr)
            return 2
        remove_preview(argv[1])
        print(f"render.py: discarded the preview {argv[1]}; nothing else changed.")
        return 0
    try:
        if argv[1] == "-":
            d = json.loads(sys.stdin.read())
        else:
            with open(argv[1], encoding="utf-8") as fh:
                d = json.load(fh)
    except (OSError, ValueError) as e:
        print(f"render.py: cannot read the data: {e}", file=sys.stderr)
        return 2
    if "--status" in argv:
        errs, lines = status_text(d)
        if errs:
            print(STATUS_REFUSED, file=sys.stderr)
            for e in errs:
                print(f"- {e}", file=sys.stderr)
            return 2
        print("\n".join(lines))
        return 0
    errs = validate(d)
    if errs:
        print(PAGE_REFUSED, file=sys.stderr)
        for e in errs:
            print(f"- {e}", file=sys.stderr)
        return 2
    if "--check" in argv:
        print(CHECK_PASSED)
        print(page_md(d), end="")
        return 0
    if argv[1] == "-":
        print("render.py: write the preview file first; pages are drawn from a file only.", file=sys.stderr)
        return 2
    if "--preview" in argv:
        drawn = os.path.splitext(argv[1])[0] + ".html"
        with open(drawn, "w", encoding="utf-8") as fh:
            fh.write(page_html(d))
        print(f"render.py: drew the preview page {drawn}; open it to see the page as it would be saved. Nothing else was written.")
        return 0
    flag = "--finalize" if "--finalize" in argv else "--out"
    if flag not in argv or argv.index(flag) + 1 >= len(argv):
        print("render.py: give --check, --preview, --finalize exports/<folder>/<name>, --discard, or --out exports/<folder>/<name>", file=sys.stderr)
        return 2
    stem = argv[argv.index(flag) + 1]
    outdir = None
    if "--outdir" in argv:
        if argv.index("--outdir") + 1 >= len(argv):
            print("render.py: --outdir needs a folder; nothing written.", file=sys.stderr)
            return 2
        outdir = os.path.realpath(argv[argv.index("--outdir") + 1])
    if outdir is not None:
        target = os.path.realpath(os.path.join(outdir, stem))
        if not target.startswith(outdir + os.sep) or under(target, PREVIEW_DIR):
            print("render.py: with --outdir, the page's name must stay inside that folder; nothing written.", file=sys.stderr)
            return 2
        # The name of a file handed over: <account-slug>-<kind>-<as-of date><letter>; a rebuild the same
        # day takes the next letter, so a file already handed over is never overwritten.
        want = handed_name(d)
        why = name_problem(d, stem)
        if why:
            print(why, file=sys.stderr)
            return 2
        # --replace: a draft of this name the reply has not yet named is written over (state.md, File names); its PDF
        # goes first, so a page rebuilt without one, or with a PDF tool that fails, never keeps the draft's PDF.
        if "--replace" in argv and os.path.isfile(target + ".pdf"):
            os.remove(target + ".pdf")
        if "--replace" not in argv and any(os.path.exists(target + ext) for ext in (".html", ".md", ".pdf")):
            used = {f[len(want)] for f in os.listdir(outdir) if f.startswith(want) and len(f) > len(want) and f[len(want)].isalpha()}
            nxt = next((c for c in "abcdefghijklmnopqrstuvwxyz" if c not in used), None)
            print(f"render.py: {stem} was already handed over in this session; a rebuild takes the next letter"
                  + (f", {want}{nxt}" if nxt else "") + "; nothing written.", file=sys.stderr)
            return 2
    else:
        target = os.path.realpath(os.path.join(os.getcwd(), stem))
        if not under(stem, "exports") or under(stem, PREVIEW_DIR):
            print("render.py: pages go under exports/ in this folder (not exports/.preview/), or under the folder --outdir names; nothing written.", file=sys.stderr)
            return 2
    os.makedirs(os.path.dirname(target), exist_ok=True)
    with open(target + ".html", "w", encoding="utf-8") as fh:
        fh.write(page_html(d))
    with open(target + ".md", "w", encoding="utf-8") as fh:
        fh.write(page_md(d))
    pdf = make_pdf(target + ".html", target + ".pdf") if "--pdf" in argv else ""
    if flag == "--finalize":
        if outdir is None:  # a folder keeps the data file beside the page, to redraw it; chat hands over the page only
            with open(argv[1], encoding="utf-8") as src, open(target + ".json", "w", encoding="utf-8") as fh:
                fh.write(src.read())
        remove_preview(argv[1])
        shown = stem if outdir is None else target
        files = f"{shown}.html, {shown}.md and {shown}.json" if outdir is None else f"{shown}.html and {shown}.md"
        print(f"render.py: wrote {files} from the preview, and removed the preview file")
        if pdf:
            print(pdf)
        return 0
    print(f"render.py: wrote {stem}.html and {stem}.md")
    if pdf:
        print(pdf)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
