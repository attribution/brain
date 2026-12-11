/**
 * Where everything lives (docs/architecture/plugin-structure.md). A brain file is either in the plugin folder or a
 * served document in served-docs/, at the same path from its root, and there is one copy of each; every test and
 * script reaches a skill, a root document, a brain document, the renderer or a golden through these helpers, never by
 * spelling a path. Each returns a path relative to the repository root, so it works with a reader that joins
 * REPO_ROOT and with path.join alike.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";

export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const PLUGIN_NAME = "attribution-brain";
/** The plugin folder, relative to the repository root, and absolute. */
export const PLUGIN_REL = `plugin/${PLUGIN_NAME}`;
export const PLUGIN_DIR = path.join(REPO_ROOT, PLUGIN_REL);
/** The served documents: the brain's documents that are not files in the plugin, each at its path from the plugin
 * root (`served-docs/settings.md` is the brain's `settings.md`). The Attribution MCP serves them through
 * `get_brain_doc`. Relative to the repository root, and absolute. */
export const SERVED_REL = "served-docs";
export const SERVED_DIR = path.join(REPO_ROOT, SERVED_REL);
export const BRAINS = ["dtc-ecommerce", "b2b-enterprise-slg"] as const;

/** A brain file by its path from the plugin root, repository-relative: the plugin's file when it ships there, else the
 * served document. */
export const brainPath = (rel: string) => (existsSync(path.join(PLUGIN_DIR, rel)) ? `${PLUGIN_REL}/${rel}` : `${SERVED_REL}/${rel}`);

/** A skill's folder. */
export const skillDir = (name: string) => `${PLUGIN_REL}/skills/${name}`;
/** A skill's SKILL.md. */
export const skillPath = (name: string) => `${PLUGIN_REL}/skills/${name}/SKILL.md`;
/** A shared root document, or one of its topic files (`<doc>/<topic>`). */
export const docPath = (name: string) => brainPath(`${name}.md`);
/** A brain's config template or decision framework. */
export const brainDocPath = (brain: string, name: string) => brainPath(`brains/${brain}/${name}`);
/** The goldens, outside the plugin: the model never reads them. */
export const GOLDENS_REL = "eval/goldens";
/** A golden (a pinned example output, read only by tests) in its skill's folder under eval/goldens/: the skill it
 * exercises, or for one spanning skills, the skill whose step produces its opening line. */
export const golden = (skill: string, name: string) => `${GOLDENS_REL}/${skill}/${name}`;
/** The page renderer. It runs on Attribution's server, behind the Attribution MCP's Brain tools, so it sits outside the
 * plugin: the plugin ships no code. Its own tests run it here. */
export const RENDER_PATH = "renderer/render.py";

export type PluginSkill = { name: string; brain: string; dir: string; file: string };

/** A skill's brain, from its metadata (the plugin form), falling back to a top-level key. */
export function skillBrain(text: string): string {
  const fm = matter(text).data as { brain?: unknown; metadata?: { brain?: unknown } };
  return String(fm.metadata?.brain ?? fm.brain ?? "");
}

/** A skill's main file as Claude Code delivers it: the backslash before a dollar amount is removed. */
export const delivered = (text: string) => text.replace(/\\\$(?=\d)/g, "$");

/** Every skill in the plugin folder, sorted by name. */
export function pluginSkills(): PluginSkill[] {
  const root = path.join(PLUGIN_DIR, "skills");
  return readdirSync(root)
    .filter((d) => existsSync(path.join(root, d, "SKILL.md")))
    .map((d) => {
      const file = path.join(root, d, "SKILL.md");
      return { name: d, brain: skillBrain(readFileSync(file, "utf8")), dir: path.join(root, d), file };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** Every golden, by name, with its home skill and its path, sorted by name. */
let goldenCache: { skill: string; name: string; path: string }[] | undefined;
export function goldens(): { skill: string; name: string; path: string }[] {
  const root = path.join(REPO_ROOT, GOLDENS_REL);
  return goldenCache ??= readdirSync(root)
    .flatMap((skill) => readdirSync(path.join(root, skill)).map((name) => ({ skill, name, path: golden(skill, name) })))
    .sort((a, b) => a.name.localeCompare(b.name));
}
/** Every golden's file name, sorted. */
export const goldenNames = () => goldens().map((g) => g.name);
/** A golden's path by its name alone, for a test that builds the name from a variable. */
export function goldenPath(name: string): string {
  const g = goldens().find((x) => x.name === name);
  if (!g) throw new Error(`no golden named ${name}`);
  return g.path;
}

/** What the old source trees held, as it sits in the plugin folder and served-docs/: every SKILL.md, every shared
 * root document and both brains' documents (repository-relative). */
export function brainTextFiles(): string[] {
  return [...pluginSkills().map((s) => skillPath(s.name)), ...rootDocs().map(docPath),
    ...BRAINS.flatMap((b) => ["brain-config.md", "decision-framework.md"].map((n) => brainDocPath(b, n)))];
}

/** The shared root documents (every root .md of either tree except the rules files and the package documents). */
export function rootDocs(): string[] {
  const notDocs = new Set(["always-on", "README", "QUICKSTART"]);
  return [...readdirSync(PLUGIN_DIR), ...readdirSync(SERVED_DIR)]
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.slice(0, -3))
    .filter((n) => !notDocs.has(n))
    .sort();
}

/** A shared document or a skill as one text again: each pointer line a moved section left in its place,
 * "Read `../../<doc>/<topic>.md` (<heading>) when <the situation>." in a shared document's index, or "Read
 * `references/<name>.md` (<heading>) when <the situation>." in a SKILL.md (after a step's number or a list's indent when
 * the moved run was a numbered step or an indented paragraph; after a list's bullet when it was a bullet), or "Read
 * `../<skill>/references/<name>.md` ...", every reference's form, replaced by the file it names, so a check
 * reads the text whole wherever it now sits. A references line resolves only when `file` (repository-relative or
 * absolute) is a skill's SKILL.md. Any other text, and the tree before a split, comes back unchanged. */
export function withTopics(text: string, file?: string, root = PLUGIN_DIR): string {
  const abs = file === undefined ? "" : path.isAbsolute(file) ? file : path.join(REPO_ROOT, file);
  const skill = /\/skills\/[^/]+\/SKILL\.md$/.test(abs.split(path.sep).join("/")) ? path.basename(path.dirname(abs)) : null;
  // The plugin folder's own text reads a topic or a reference from whichever tree holds it; any other root is one tree.
  const at = (rel: string) => (root === PLUGIN_DIR ? path.join(REPO_ROOT, brainPath(rel)) : path.join(root, rel));
  return text.replace(/^(?: {0,4}- | {1,4}|\d+[a-z]?\. )?Read `(?:\.\.\/\.\.\/([a-z0-9-]+)\/([a-z0-9-]+)|references\/([a-z0-9-]+)|\.\.\/([a-z0-9-]+)\/references\/([a-z0-9-]+))\.md` \(.*\) when .*\.$/gm,
    (line, doc?: string, topic?: string, ref?: string, sib?: string, sibRef?: string) => {
      const f = sib !== undefined ? at(`skills/${sib}/references/${sibRef}.md`)
        : ref !== undefined ? (skill ? at(`skills/${skill}/references/${ref}.md`) : null) : at(`${doc!}/${topic}.md`);
      return f !== null && existsSync(f) ? readFileSync(f, "utf8").replace(/\n$/, "") : line;
    });
}

/** Every skill's references/ file, repository-relative (step 6): a check that lists files by name reads these too. The
 * plugin folder's list holds the served references as well. */
export function referenceFiles(root = PLUGIN_DIR): string[] {
  return root === PLUGIN_DIR ? [...referencesUnder(PLUGIN_DIR), ...referencesUnder(SERVED_DIR)].sort() : referencesUnder(root);
}
function referencesUnder(root: string): string[] {
  const skills = path.join(root, "skills");
  return readdirSync(skills).flatMap((s) => {
    const dir = path.join(skills, s, "references");
    return existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".md")).sort().map((f) => path.relative(REPO_ROOT, path.join(dir, f)).split(path.sep).join("/")) : [];
  }).sort();
}

/** The topic files of the split shared documents, each as `<doc>/<topic>`, so `docPath()` reaches it: every
 * `.md` in a folder at the plugin root that sits beside a shared document of the same name. A check that reads the
 * shared documents file by file, rather than through `withTopics()`, reads these too. */
export function topicDocs(): string[] {
  return rootDocs().filter((d) => existsSync(path.join(REPO_ROOT, brainPath(d))))
    .flatMap((d) => readdirSync(path.join(REPO_ROOT, brainPath(d))).filter((f) => f.endsWith(".md")).sort().map((f) => `${d}/${f.slice(0, -3)}`));
}

/** The Projects tool's methods are named only as scripts/project-tool-surface.json lists them: a backticked
 * `project_<word>` must be a listed method (or one of the Attribution identifiers that share the prefix), and a method
 * the brain never calls may appear only on a line that says so ("never"). One message per finding. */
export function projectMethodErrors(file: string, text: string): string[] {
  const S = JSON.parse(readFileSync(path.join(REPO_ROOT, "scripts", "project-tool-surface.json"), "utf8")) as
    { methods: Record<string, unknown>; brain_never: string[] };
  const notProjects = new Set(["project_id", "project_state"]);
  const out: string[] = [];
  text.split("\n").forEach((line, i) => {
    for (const m of line.matchAll(/`(project_[a-z_]+)`/g)) {
      const name = m[1];
      if (notProjects.has(name)) continue;
      if (!(name in S.methods)) out.push(`${file}:${i + 1}: Projects tool - "${name}" is not a Projects method in scripts/project-tool-surface.json`);
      else if (S.brain_never.includes(name) && !/\bnever\b/i.test(line)) out.push(`${file}:${i + 1}: Projects tool - "${name}" is a Projects method the brain never calls; name it only on a line that says so`);
    }
  });
  return out;
}

// ------------------------------------------------------------------ the plugin's standing contracts
// What the retired generator enforced while it built the plugin, kept here for the tests that now guard the
// committed folder directly.

/** The frontmatter keys a skill may carry. */
export const ALLOWED_FRONTMATTER = new Set(["name", "description", "license", "compatibility", "metadata"]);

/** The renderer's modes as the plugin reaches them: tools of the Attribution MCP (the window mode, the status mode, the
 * check mode and the page), as visual-exports.md tables them. The plugin runs the renderer no other way: no skill
 * carries a command for it. */
export const RENDER_TOOLS = ["get_brain_windows", "get_brain_status_words", "check_brain_page", "render_brain_page"] as const;

export function packageVersion(): string {
  return (JSON.parse(readFileSync(path.join(REPO_ROOT, "package.json"), "utf8")) as { version: string }).version;
}

/** The always-on rules: from the block's heading up to (not including) the next level-2 heading, read from the rules
 * file, their one home (`plugin/attribution-brain/always-on.md`), unless a text is given. */
export function alwaysOnBlock(claudeMd = readFileSync(path.join(PLUGIN_DIR, "always-on.md"), "utf8")): string {
  const lines = claudeMd.split("\n");
  const start = lines.findIndex((l) => l.startsWith("## ALWAYS-ON disciplines"));
  if (start < 0) throw new Error("no ## ALWAYS-ON disciplines block");
  let end = lines.findIndex((l, i) => i > start && l.startsWith("## "));
  if (end < 0) end = lines.length;
  return lines.slice(start, end).join("\n") + "\n";
}
