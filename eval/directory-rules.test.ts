// The Claude directory's submission checks, over the plugin folder only (plugin/attribution-brain/, the folder
// submitted): the served documents (served-docs/) are not submitted, so they are checked here only where the two trees
// meet (no file in both, no code served). The portal's Validate is the authority; a passing suite here is a floor.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, lstatSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import matter from "gray-matter";
import { describe, expect, test } from "vitest";
import { PLUGIN_DIR, REPO_ROOT, SERVED_DIR, pluginSkills, rootDocs } from "../scripts/plugin-paths.js";

const walk = (d: string, base = d): string[] =>
  readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name), base)
    : [path.relative(base, path.join(d, e.name)).split(path.sep).join("/")])).sort();
const FILES = walk(PLUGIN_DIR);
const SERVED = walk(SERVED_DIR);
const abs = (rel: string) => path.join(PLUGIN_DIR, rel);
const bytes = (rel: string) => readFileSync(abs(rel));
const IMAGE = /\.(png|jpe?g|gif|webp|ico)$/i;
const TEXT = /\.(md|txt|json|ya?ml)$/i;
const CODE = /\.(py|sh|js|mjs|cjs|ts|rb|pl)$/;
// The plugin's own files that pass by name: the licence and orientation's VERSION (plain text the access line reads).
const BY_NAME = new Set(["LICENSE", "skills/orientation/VERSION"]);
const MANIFEST = JSON.parse(bytes(".claude-plugin/plugin.json").toString("utf8")) as Record<string, unknown>;

describe("The Claude directory's submission checks on the plugin folder", () => {
  test("no hook of any type: no hooks folder, no hooks.json, no hooks field in the manifest", () => {
    expect(FILES.filter((f) => f === "hooks" || f.startsWith("hooks/") || /(^|\/)hooks\.json$/.test(f))).toEqual([]);
    expect(MANIFEST.hooks).toBeUndefined();
  });

  test("no allowed-tools in any skill: a skill pre-approves no tool", () => {
    for (const f of FILES.filter((x) => /SKILL\.md$/.test(x))) {
      const text = bytes(f).toString("utf8");
      const fm = matter(text).data as Record<string, unknown>;
      expect("allowed-tools" in fm || "allowedTools" in fm, f).toBe(false);
      // The structure half of security-sweep L222: no allowed-tools line anywhere in the file either.
      expect(/^allowed-tools:/m.test(text), f).toBe(false);
    }
  });

  test("only Markdown, text, JSON, YAML and the allowed images, besides the files named by path", () => {
    expect(FILES.filter((f) => !IMAGE.test(f) && !TEXT.test(f) && !BY_NAME.has(f))).toEqual([]);
  });

  test("no file starts with #!, every text file is UTF-8 with no NUL byte", () => {
    for (const f of FILES.filter((x) => !IMAGE.test(x))) {
      const b = bytes(f);
      expect(b.subarray(0, 2).toString("latin1") === "#!", `${f} starts with #!`).toBe(false);
      expect(b.includes(0), `${f} holds a NUL byte`).toBe(false);
      expect(() => new TextDecoder("utf-8", { fatal: true }).decode(b), f).not.toThrow();
    }
  });

  test("none of the names the portal refuses: Claude Code's own settings, commands or agents, package files, build files", () => {
    const refused = /(^|\/)(claude|claude\.local|agents)\.md$|(^|\/)\.claude(\/|$)|(^|\/)\.lsp\.json$|(^|\/)monitors\.json$|(^|\/)(package(-lock)?\.json|pnpm-workspace\.yaml|requirements\.txt|yarn\.lock|CMakeLists\.txt|Taskfile\.ya?ml|compose\.ya?ml)$|(^|\/)node_modules\/|(^|\/)(commands|agents|output-styles|egress)\//i;
    expect(FILES.filter((f) => refused.test(f))).toEqual([]);
    expect(FILES.filter((f) => f.startsWith(".claude-plugin/")).filter((f) => f !== ".claude-plugin/plugin.json" && !IMAGE.test(f))).toEqual([]);
  });

  test("no line attaches a dot-file with @ (an @.env attaches a file that can hold keys)", () => {
    for (const f of FILES.filter((x) => x.endsWith(".md"))) expect(/(^|\s)@\.[\w-]/.test(bytes(f).toString("utf8")), f).toBe(false);
  });

  test("the manifest: only the fields Claude Code reads, a privacy policy URL, and an icon only where its file ships", () => {
    const fields = ["name", "version", "description", "author", "homepage", "repository", "license", "keywords", "privacyPolicyUrl", "icon", "categories", "tags", "contributors"];
    expect(Object.keys(MANIFEST).filter((k) => !fields.includes(k))).toEqual([]);
    expect(String(MANIFEST.privacyPolicyUrl)).toMatch(/^https:\/\/\S+$/);
    if (MANIFEST.icon !== undefined) {
      expect(String(MANIFEST.icon)).toMatch(/^\.claude-plugin\/icon\.(png|jpe?g)$/);
      expect(FILES.includes(String(MANIFEST.icon)), "the icon's file ships").toBe(true);
      expect(statSync(abs(String(MANIFEST.icon))).size).toBeLessThan(2 * 1024 * 1024);
    }
  });

  test("the MCP file: one remote server, every field on the portal's lists", () => {
    const mcp = JSON.parse(bytes(".mcp.json").toString("utf8")) as Record<string, unknown>;
    expect(Object.keys(mcp).filter((k) => !["mcpServers", "$schema", "description", "_comment", "//"].includes(k))).toEqual([]);
    for (const [name, s] of Object.entries(mcp.mcpServers as Record<string, Record<string, unknown>>)) {
      expect(["http", "sse"].includes(String(s.type)), `${name} is remote`).toBe(true);
      expect(String(s.url)).toMatch(/^https:\/\//);
      expect(Object.keys(s).filter((k) => !["type", "url", "headers", "timeout", "alwaysLoad", "oauth", "name", "title", "displayName", "description"].includes(k)), name).toEqual([]);
      expect(s.command ?? s.args ?? s.headersHelper, `${name} runs no command`).toBeUndefined();
    }
  });

  test("sizes: every non-image file under 256 KiB, every file under 5 MiB, at most 512 files", () => {
    expect(FILES.length).toBeLessThanOrEqual(512);
    for (const f of FILES) {
      const size = statSync(abs(f)).size;
      expect(size, f).toBeLessThan(5 * 1024 * 1024);
      if (!IMAGE.test(f)) expect(size, f).toBeLessThan(256 * 1024);
    }
  });

  // From plugin-and-state L180.
  test("no symlinks, no binaries but the icon, no .gitattributes, no root package files, no bin/, inside the size limits", () => {
    for (const f of FILES) expect(lstatSync(abs(f)).isSymbolicLink(), f).toBe(false);
    expect(FILES.filter((f) => !/\.(md|json|py|sh)$|(^|\/)(VERSION|LICENSE)$/.test(f) && f !== ".claude-plugin/icon.png")).toEqual([]);
    expect(FILES.some((f) => f.endsWith(".gitattributes"))).toBe(false);
    expect(FILES.some((f) => /^bin\//.test(f) || f === "package.json" || /(^|\/)(package-lock\.json|yarn\.lock|pnpm-lock\.yaml|[\w-]+\.lock)$/.test(f))).toBe(false);
    expect(FILES.reduce((a, f) => a + statSync(abs(f)).size, 0)).toBeLessThan(200 * 1024 * 1024);
  });

  // From settings-and-accounts L346.
  test("the file count stays under the 512 cap", () => {
    expect(FILES.length).toBeLessThan(512);
  });
});

describe("Every shared document ships once, served, and the plugin ships no code (from one-copy-per-document)", () => {
  const GUARD = 300;
  const LIMIT = 512;
  test("each shared document and the brain templates are served at the root, once; the plugin ships no code", () => {
    const docs = rootDocs();
    expect(docs.length).toBe(13);
    // decision-framework.md is also each brain's own template (brains/<brain>/), a different document.
    for (const d of docs) {
      expect(FILES.filter((f) => path.basename(f) === `${d}.md`), `${d} in the plugin`).toEqual([]);
      expect(SERVED.filter((f) => path.basename(f) === `${d}.md` && !f.startsWith("brains/")), d).toEqual([`${d}.md`]);
    }
    expect(FILES.filter((f) => CODE.test(f) || f.includes("/scripts/"))).toEqual([]);
    for (const b of ["dtc-ecommerce", "b2b-enterprise-slg"]) for (const n of ["brain-config.md", "decision-framework.md"]) {
      expect(FILES.filter((f) => f.endsWith(`${b}/${n}`)), `${b}/${n} in the plugin`).toEqual([]);
      expect(SERVED.filter((f) => f.endsWith(`${b}/${n}`)), `${b}/${n}`).toEqual([`brains/${b}/${n}`]);
    }
    // The Quickstart is at the repository root, out of the plugin.
    expect(FILES.filter((f) => path.basename(f) === "QUICKSTART.md")).toEqual([]);
  });

  test("no skill folder in the plugin holds a copy of a shared document: SKILL.md, orientation's VERSION and references", () => {
    const copies = new Set(rootDocs().map((d) => readFileSync(path.join(SERVED_DIR, `${d}.md`), "utf8")));
    for (const s of pluginSkills()) {
      const own = walk(s.dir);
      expect(own.filter((f) => f !== "SKILL.md" && !f.startsWith("examples/") && !f.startsWith("references/") && !(s.name === "orientation" && f === "VERSION")), s.name).toEqual([]);
      for (const f of own) expect(copies.has(readFileSync(path.join(s.dir, f), "utf8")), `${s.name}/${f}`).toBe(false);
    }
    expect(FILES.some((f) => f.includes("/reference/"))).toBe(false);
  });

  test(`the plugin folder holds at most ${GUARD} files, under the ${LIMIT}-file limit`, () => {
    expect(FILES.length).toBeLessThanOrEqual(GUARD);
    expect(GUARD).toBeLessThan(LIMIT);
  });

  test("the release gate checks the plugin against the same guard", async () => {
    const { PLUGIN_FILE_GUARD } = await import("../scripts/public-gate.js");
    expect(PLUGIN_FILE_GUARD).toBe(GUARD);
  });
});

describe("The always-on rules: one file (from plugin-and-state L192)", () => {
  test("the one always-on.md, at the plugin root, with no per-skill copies", () => {
    expect(bytes("always-on.md").toString("utf8").startsWith("## ALWAYS-ON disciplines")).toBe(true);
    expect(FILES.filter((f) => path.basename(f) === "always-on.md")).toEqual(["always-on.md"]);
    for (const s of pluginSkills()) expect(existsSync(path.join(s.dir, "always-on.md")), s.name).toBe(false);
  });
});

describe("Shipped text Claude Code reads as written", () => {
  // From line-length.test.ts. Claude Code's Read tool cuts a line at 2,000 characters, so text past the cut never
  // reaches the model. Checked over every Markdown file the brain reads: the plugin's, the served documents and the
  // Quickstart (the old check covered both trees; the served copies are read whole too).
  test("every line of every shipped .md file is at most 2,000 characters", () => {
    const files = [...FILES.map(abs), ...SERVED.map((f) => path.join(SERVED_DIR, f)), path.join(REPO_ROOT, "QUICKSTART.md")].filter((f) => f.endsWith(".md"));
    const over = files.flatMap((f) => readFileSync(f, "utf8").split("\n").map((l, i) => ({ at: `${path.relative(REPO_ROOT, f)}:${i + 1}`, len: l.length })))
      .filter((x) => x.len > 2000);
    expect(over).toEqual([]);
  });

  // From plugin-and-state L117. Claude Code fills "$0", "$3" or "$12" in a skill's main file with a word passed with
  // the skill call, in a code span as anywhere else; one backslash before the sign escapes it, a doubled one does not.
  test("a dollar amount in a skill's main file is escaped, so Claude Code delivers it as written", () => {
    for (const s of pluginSkills()) {
      const body = matter(readFileSync(s.file, "utf8")).content;
      const bare = body.split("\n").filter((l) => /(?<!\\)\$\d/.test(l) || /\\\\\$\d/.test(l));
      expect(bare, `${s.name}: in SKILL.md write a dollar amount with one backslash before the sign`).toEqual([]);
    }
  });
});

describe("The plugin holds exactly what always-on says stays, and the two trees do not overlap", () => {
  // (a) The directory's text limit for a non-Verified org, measured as ~/brain-ab-runs/measure-plugin.sh measures it.
  const NOT_TEXT = /\.(png|jpe?g|gif|webp|svg|ico)$/i;
  const textBytes = FILES.filter((f) => !NOT_TEXT.test(f) && path.basename(f) !== ".DS_Store").reduce((a, f) => a + statSync(abs(f)).size, 0);
  test(`(a) plugin text under 512,000 bytes (today ${textBytes.toLocaleString("en-US")})`, () => {
    expect(textBytes).toBeLessThan(512_000);
  });

  test("(b) the plugin holds always-on.md, every SKILL.md, orientation's VERSION and references, README, LICENSE, the manifests and the icon; nothing else", () => {
    // always-on.md's "Served documents" paragraph is the list: confirm it still names what stays.
    const para = /^\*\*Served documents\.\*\*[\s\S]*?\n\n/m.exec(bytes("always-on.md").toString("utf8"))?.[0] ?? "";
    for (const named of ["`SKILL.md`", "`skills/orientation/VERSION`", "orientation's `references/`"]) expect(para.includes(named), named).toBe(true);
    const icon = MANIFEST.icon === undefined ? [] : [String(MANIFEST.icon)];
    const fixed = ["always-on.md", "README.md", "LICENSE", ".claude-plugin/plugin.json", ".mcp.json", "skills/orientation/VERSION", ...icon];
    for (const f of fixed) expect(FILES.includes(f), `${f} ships`).toBe(true);
    for (const s of readdirSync(path.join(PLUGIN_DIR, "skills"))) expect(FILES.includes(`skills/${s}/SKILL.md`), `${s} has its SKILL.md`).toBe(true);
    const stays = (f: string) => fixed.includes(f) || /^skills\/[^/]+\/SKILL\.md$/.test(f) || /^skills\/orientation\/references\/[^/]+\.md$/.test(f);
    expect(FILES.filter((f) => !stays(f))).toEqual([]);
  });

  test("(c) no file is in both plugin/attribution-brain/ and served-docs/ at the same path", () => {
    const plugin = new Set(FILES);
    expect(SERVED.filter((f) => plugin.has(f))).toEqual([]);
  });

  test("(d) no code file in served-docs/", () => {
    expect(SERVED.filter((f) => CODE.test(f) || f.includes("/scripts/") || readFileSync(path.join(SERVED_DIR, f)).subarray(0, 2).toString("latin1") === "#!")).toEqual([]);
  });
});

// Delivery checks on the brain's text (kept by the owner's Q4 answer): what a command in the brain may look like, so a
// run neither searches outside the working folder nor trips Claude Code's own Bash safety check. Real files only.
const mdUnder = (rel: string): string[] => existsSync(path.join(REPO_ROOT, rel))
  ? walk(path.join(REPO_ROOT, rel)).filter((f) => f.endsWith(".md")).map((f) => `${rel}/${f}`) : [];
const BRAIN_MD = [...mdUnder("plugin/attribution-brain"), ...mdUnder("served-docs")];

/** The code in a Markdown file: each line of a fenced block, and each inline code span. */
function codeSegments(md: string): string[] {
  const segs: string[] = [];
  const rest = md.replace(/```[^\n]*\n([\s\S]*?)```/g, (_m, body: string) => { segs.push(...body.split("\n")); return ""; });
  for (const m of rest.matchAll(/`([^`\n]+)`/g)) segs.push(m[1]);
  return segs;
}
/** A find / fd / mdfind / locate / grep / rg not anchored at the working folder (".", "./...", $CLAUDE_PROJECT_DIR) or a session
 * scratch path (always-on rule 15). */
const ANCHORED = /^["']?(\.(\/|$)|\$\{?CLAUDE_PROJECT_DIR\}?|.*scratchpad)/;
const OUTSIDE = /^["']?(\/|~|\$\{?HOME\}?)/;
function unanchored(seg: string): string[] {
  const bad: string[] = [];
  for (const cmd of seg.split(/[|;&]+/)) {
    const toks = cmd.trim().split(/\s+/);
    const i = toks.findIndex((t) => /^(find|fd|mdfind|locate|grep|rg)$/.test(t));
    if (i === -1) continue;
    const tool = toks[i], args = toks.slice(i + 1), nonFlag = args.filter((t) => !t.startsWith("-"));
    if (tool === "mdfind" || tool === "locate") {
      const only = args.indexOf("-onlyin");
      if (only === -1 || !ANCHORED.test(args[only + 1] ?? "")) bad.push(cmd.trim());
    } else if (tool === "find") {
      if (nonFlag[0] === undefined || !ANCHORED.test(nonFlag[0])) bad.push(cmd.trim());
    } else if (nonFlag.slice(1).some((p) => OUTSIDE.test(p) && !ANCHORED.test(p))) bad.push(cmd.trim()); // grep, rg, fd: pattern, then paths
  }
  return bad;
}
/** A here-doc that carries a dict or set literal with quoted keys: it trips Claude Code's own Bash safety check. */
const braceQuoteHeredocs = (text: string): string[] =>
  [...text.matchAll(/```[^\n]*\n([\s\S]*?)```/g)].map((m) => m[1])
    .filter((code) => /<<-?\s*['"]?\w+/.test(code) && /\{\s*["'][^"'\n]*["']\s*[:,}]/.test(code));

describe("Delivery checks on the brain's text", () => {
  const SEARCH_FILES = [...BRAIN_MD, ...mdUnder("docs/quickstart"), ...mdUnder("docs/acceptance")];
  test("reads the brain's files", () => {
    expect(BRAIN_MD.length).toBeGreaterThan(100);
    // The checks read real code. Today no code block carries a search or a here-doc: both checks guard what is added.
    expect(SEARCH_FILES.flatMap((f) => codeSegments(readFileSync(path.join(REPO_ROOT, f), "utf8"))).length).toBeGreaterThan(1000);
  });
  test("no unanchored find / fd / mdfind / locate / grep / rg in the code of a skill, document or procedure (rule 15)", () => {
    const bad = SEARCH_FILES.flatMap((f) => codeSegments(readFileSync(path.join(REPO_ROOT, f), "utf8")).flatMap(unanchored).map((c) => `${f}: ${c}`));
    expect(bad, bad.join("\n")).toEqual([]);
  });
  test("no here-doc carries a dict or set literal with quoted keys", () => {
    const files = [...BRAIN_MD, "docs/forking-a-brain.md"];
    const bad = files.filter((f) => braceQuoteHeredocs(readFileSync(path.join(REPO_ROOT, f), "utf8")).length);
    expect(bad, bad.join("\n")).toEqual([]);
  });
  // Can they fail: a temporary copy of a real skill, with one line added to its first code block.
  const REAL_SKILL = path.join(PLUGIN_DIR, "skills", "briefing", "SKILL.md");
  const brokenCopy = (line: string): string => {
    const text = readFileSync(REAL_SKILL, "utf8");
    const at = text.indexOf("```");
    expect(at, "the briefing's SKILL.md has a code block").toBeGreaterThanOrEqual(0);
    const open = text.indexOf("\n", at) + 1;
    const tmp = mkdtempSync(path.join(tmpdir(), "brain-delivery-"));
    try {
      const f = path.join(tmp, "SKILL.md");
      writeFileSync(f, text.slice(0, open) + line + "\n" + text.slice(open));
      return readFileSync(f, "utf8");
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  };
  test("the search check names a search outside the working folder added to a copy of the briefing's SKILL.md", () => {
    expect(codeSegments(readFileSync(REAL_SKILL, "utf8")).flatMap(unanchored)).toEqual([]);
    for (const cmd of ["find ~ -name notes.md", "rg plan /", "fd plan $HOME"]) expect(codeSegments(brokenCopy(cmd)).flatMap(unanchored)).toEqual([cmd]);
  });
  test("the here-doc check names a quoted-key dict added to a copy of the briefing's SKILL.md", () => {
    expect(braceQuoteHeredocs(readFileSync(REAL_SKILL, "utf8"))).toEqual([]);
    expect(braceQuoteHeredocs(brokenCopy("python3 - <<'PY'\nrows = {\"a\": 1}\nPY"))).toHaveLength(1);
  });
});

// F4: the real `claude plugin validate --strict`, through scripts/validate-plugin.ts, on a temporary copy of the real
// plugin with one required manifest field removed. Replaces the old tests of its tolerance on made-up CLI output.
// Skipped locally without the claude CLI; in CI (CI is set) it runs, and fails if the CLI is missing.
const HAS_CLAUDE = spawnSync("claude", ["--version"], { encoding: "utf8" }).status === 0;
describe("F4: npm run validate-plugin fails a broken copy of the real plugin", () => {
  test.skipIf(!HAS_CLAUDE && !process.env.CI)("the copy passes as it is; with the manifest's name removed it fails, naming the field", async () => {
    const { validateTarget } = await import("../scripts/validate-plugin.js");
    const tmp = mkdtempSync(path.join(tmpdir(), "brain-validate-"));
    try {
      const copy = path.join(tmp, "attribution-brain");
      cpSync(PLUGIN_DIR, copy, { recursive: true });
      expect(validateTarget(copy).ok, "the unbroken copy passes").toBe(true);
      const manifest = path.join(copy, ".claude-plugin", "plugin.json");
      const m = JSON.parse(readFileSync(manifest, "utf8")) as Record<string, unknown>;
      delete m.name;
      writeFileSync(manifest, JSON.stringify(m, null, 2));
      const v = validateTarget(copy);
      expect(v.error).toBeUndefined();
      expect(v.ok).toBe(false);
      expect(v.tolerated).toBe(false);
      expect(v.out).toMatch(/(^|\s)name:/m);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  }, 60_000);
});
