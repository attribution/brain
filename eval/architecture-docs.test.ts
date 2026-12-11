// W1a: the architecture docs under docs/architecture/. A paths-and-links lint only, no content guards: a rule's
// one home is the plugin, and these docs point at it.
import { describe, expect, test } from "vitest";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { decodeHTML } from "entities";
import GithubSlugger from "github-slugger";
import { marked, type Token, type Tokens } from "marked";
import { brainPath, PLUGIN_DIR, REPO_ROOT, SERVED_DIR } from "../scripts/plugin-paths.js";

const DIR = path.join(REPO_ROOT, "docs", "architecture");
const DOCS = ["glossary.md", "plugin-structure.md", "logical-structure.md", "testing.md", "always-on-rationale.md"];
const docs = () => readdirSync(DIR).filter((f) => f.endsWith(".md")).sort();
const unfenced = (t: string) => t.replace(/^```[\s\S]*?^```/gm, "");
const text = (f: string) => unfenced(readFileSync(path.join(DIR, f), "utf8"));

/** A backticked token that names a path: no spaces, and a slash or a file extension. Placeholders (`<name>`, `*`,
 * `${...}`) and the customer's working-folder files (`exports/`, `*.local.md`), which no repository holds, are not
 * checked. */
function pathsIn(t: string): string[] {
  return [...t.matchAll(/`([^`\s]+)`/g)].map((m) => m[1].replace(/[.,;:)]+$/, "").replace(/:\d+$/, ""))
    .filter((p) => /\/|\.(md|ts|json|py|sh|txt|yml|toml)$/.test(p) && !/^[a-z]+:\/\//.test(p))
    .filter((p) => !/[<>*{}$]|^~|^exports\/|^runs\/|\.local\.(md|txt)$|^dist\//.test(p))
    .filter((p) => !/^(mcp__|plugin:)/.test(p));
}
/** A path resolves from the repository root or, for a path written from inside the plugin, from the plugin root or the
 * served documents' (the same path from either); a path written from a skill's folder (`../../<doc>/<topic>.md`,
 * `../<skill>/references/<name>`, `references/<name>`, the forms step 6 adds) resolves from some skill's folder in
 * either tree. */
const SKILL_DIRS = readdirSync(path.join(PLUGIN_DIR, "skills")).flatMap((s) => [path.join(PLUGIN_DIR, "skills", s), path.join(SERVED_DIR, "skills", s)]);
const resolves = (p: string) => [REPO_ROOT, PLUGIN_DIR, SERVED_DIR].some((root) => existsSync(path.join(root, p.replace(/^\.?\//, ""))))
  || (/^(\.\.\/|references\/)/.test(p) && SKILL_DIRS.some((d) => existsSync(path.join(d, p))));

/** A heading's plain text, from the inline tokens marked parses: code spans keep their content, links give their
 * text, emphasis and strong their content; an image and inline HTML tags add nothing (GitHub slugs the heading's text
 * content, and an image's alt is an attribute, not text). Character references are
 * decoded once, as the page shows them (marked has already escaped a code span's text, so its literal "&amp;" stays). */
function plainText(tokens: Token[]): string {
  return tokens.map((t) => {
    if (t.type === "html" || t.type === "image") return "";
    if ("tokens" in t && t.tokens?.length) return plainText(t.tokens);
    return "text" in t ? decodeHTML(t.text) : "";
  }).join("");
}
/** A file's headings in document order, lexed as one document so reference links resolve, headings inside a
 * blockquote or a list count, and a fenced block's lines do not. Leading front matter, a --- line closed by another
 * ---, is metadata, not Markdown, so it is set aside first (its closing --- would otherwise read as a setext
 * underline); an opening --- with no closing one is a thematic break, and the document is lexed whole. */
function headings(tokens: Token[]): Tokens.Heading[] {
  return tokens.flatMap((t): Tokens.Heading[] => {
    if (t.type === "heading") return [t as Tokens.Heading];
    if (t.type === "list") return (t as Tokens.List).items.flatMap((i) => headings(i.tokens));
    return "tokens" in t && t.tokens && t.type !== "paragraph" ? headings(t.tokens) : [];
  });
}
/** The anchors GitHub gives a Markdown file's headings, by github-slugger (GitHub's own slug rules, repeats numbered
 * as GitHub numbers them), one slugger per file. */
function anchors(md: string): Set<string> {
  const slugger = new GithubSlugger();
  const front = /^---[ \t]*\r?\n(?:[\s\S]*?\r?\n)?---[ \t]*(?:\r?\n|$)/.exec(md);
  const body = front ? md.slice(front[0].length) : md;
  return new Set(headings(marked.lexer(body)).map((h) => slugger.slug(plainText(h.tokens))));
}
/** Every relative link in a doc that does not resolve: a missing file, or a fragment that names no heading in the
 * Markdown file it points at (the doc itself, for a fragment-only link). */
function brokenLinks(md: string, dir: string, read = (p: string) => readFileSync(p, "utf8")): string[] {
  return [...unfenced(md).matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]).filter((l) => !/^[a-z]+:/.test(l)).filter((l) => {
    const [file, frag] = l.split("#");
    const target = file ? path.resolve(dir, file) : null;
    if (target && !existsSync(target)) return true;
    if (frag === undefined || (target && !target.endsWith(".md"))) return false;
    return !anchors(target ? read(target) : md).has(decodeURIComponent(frag));
  });
}

describe("W1a. The architecture docs", () => {
  test("the five docs exist, and no other", () => {
    expect(docs()).toEqual([...DOCS].sort());
  });
  for (const f of DOCS) {
    test(`${f}: every path it names exists`, () => {
      const missing = pathsIn(text(f)).filter((p) => !resolves(p));
      expect(missing, missing.join(", ")).toEqual([]);
    });
    test(`${f}: every relative link resolves, its fragment included`, () => {
      const broken = brokenLinks(readFileSync(path.join(DIR, f), "utf8"), DIR);
      expect(broken, broken.join(", ")).toEqual([]);
    });
  }
  test("anchors follow GitHub's: literal underscores kept, code spans included, repeats numbered past every anchor", () => {
    const heading = readFileSync(path.join(REPO_ROOT, brainPath("cohort-payback-discipline.md")), "utf8").split("\n")[27];
    expect(heading).toBe("## Binding precondition — the look-forward view (`look_forward_view_id`)");
    expect([...anchors(heading)]).toEqual(["binding-precondition--the-look-forward-view-look_forward_view_id"]);
    expect([...anchors("## Foo\n\n## Foo-1\n\n## Foo")]).toEqual(["foo", "foo-1", "foo-2"]);
    expect([...anchors("## Foo\n\n## Foo")]).toEqual(["foo", "foo-1"]);
    expect([...anchors("## The _real_ snake_case **name**")]).toEqual(["the-real-snake_case-name"]);
    expect([...anchors("## The _snake_case_ name")]).toEqual(["the-snake_case-name"]);
    expect([...anchors("## The __snake_case__ name")]).toEqual(["the-snake_case-name"]);
    expect([...anchors("## The `look_forward_view_id` field")]).toEqual(["the-look_forward_view_id-field"]);
    expect([...anchors("## __outer _inner_ end__")]).toEqual(["outer-inner-end"]);
    expect([...anchors("## _foo _bar_ baz_")]).toEqual(["foo-bar-baz"]);
    expect([...anchors("## &#65; and &#x42;")]).toEqual(["a-and-b"]);
    expect([...anchors("## Caf&eacute; &mdash; menu")]).toEqual(["café--menu"]);
    expect([...anchors("## The `&amp;` entity")]).toEqual(["the-amp-entity"]);
    expect([...anchors("## [Docs][ref] page\n\n[ref]: /guide")]).toEqual(["docs-page"]);
    expect([...anchors("## Real\n\n```\n## not a heading\n```\n\n> ## Quoted")]).toEqual(["real", "quoted"]);
    expect([...anchors("## Hello![world](img.png)")]).toEqual(["hello"]);
    expect([...anchors("## Hello ![**bold** alt](i.png) there")]).toEqual(["hello--there"]);
    expect([...anchors("---\ntitle: Hello\n---\n\n# Title Hello")]).toEqual(["title-hello"]);
    expect([...anchors("---\n\n# Title\n")]).toEqual(["title"]);
    expect([...anchors("---\n---\n\n# After empty front matter")]).toEqual(["after-empty-front-matter"]);
  });
  test("a link to a renamed heading is broken", () => {
    const testing = readFileSync(path.join(DIR, "testing.md"), "utf8");
    expect(testing).toMatch(/^### Goldens$/m);
    const renamed = (p: string) => (p.endsWith("testing.md") ? testing.replace(/^### Goldens$/m, "### Pinned outputs") : readFileSync(p, "utf8"));
    expect(brokenLinks("See [goldens](testing.md#goldens).", DIR)).toEqual([]);
    expect(brokenLinks("See [goldens](testing.md#goldens).", DIR, renamed)).toEqual(["testing.md#goldens"]);
    expect(brokenLinks("See [x](#no-such-heading).\n\n## A heading", DIR)).toEqual(["#no-such-heading"]);
  });
});
