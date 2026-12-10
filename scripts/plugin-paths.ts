/**
 * Where everything lives in the plugin folder (docs/architecture/plugin-structure.md). The plugin folder is the only copy of
 * every skill and shared document, so every test and script reaches a skill, a root document or a brain document
 * through these helpers, never by spelling a path. Each returns a path relative to the
 * repository root, so it works with a reader that joins REPO_ROOT and with path.join alike.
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
export const BRAINS = ["dtc-ecommerce", "b2b-enterprise-slg"] as const;
/** The served documents: every brain document that is not a file in the plugin (the root documents, both brains'
 * documents, every skill's references but orientation's), at the path the plugin root names it. The plugin directory's
 * text limit keeps them out of the plugin; the Attribution MCP serves them, pinned to the plugin's version, through
 * `get_brain_doc`. Relative to the repository root, and absolute. */
export const SERVED_REL = "served-docs";
export const SERVED_DIR = path.join(REPO_ROOT, SERVED_REL);
/** The files that stay in the plugin at its root: the rules file and the plugin's own README. */
const PLUGIN_ROOT_FILES = new Set(["always-on", "README"]);
/** A brain document by its path from the plugin root, repository-relative: the plugin's file when it ships there,
 * else the served copy. */
export function brainPath(rel: string): string {
  const inPlugin = existsSync(path.join(PLUGIN_DIR, rel));
  if (inPlugin && existsSync(path.join(SERVED_DIR, rel))) throw new Error(`${rel} is in both the plugin and served-docs: one copy only`);
  return inPlugin ? `${PLUGIN_REL}/${rel}` : `${SERVED_REL}/${rel}`;
}
/** The same, absolute; the parts are joined first, as path.join would. */
export const brainAbs = (...parts: string[]) => path.join(REPO_ROOT, brainPath(path.join(...parts).split(path.sep).join("/")));
/** A skill's folder. */
export const skillDir = (name: string) => `${PLUGIN_REL}/skills/${name}`;
/** A skill's SKILL.md. */
export const skillPath = (name: string) => `${PLUGIN_REL}/skills/${name}/SKILL.md`;
/** A shared document at the plugin root (served, except the rules file and the README), or one of its topic files. */
export const docPath = (name: string) => PLUGIN_ROOT_FILES.has(name) ? `${PLUGIN_REL}/${name}.md` : `${SERVED_REL}/${name}.md`;
/** A brain's config template or decision framework (served). */
export const brainDocPath = (brain: string, name: string) => `${SERVED_REL}/brains/${brain}/${name}`;
export type PluginSkill = { name: string; brain: string; dir: string; file: string };

/** A skill's brain, from its metadata (the plugin form), falling back to a top-level key. */
export function skillBrain(text: string): string {
  const fm = matter(text).data as { brain?: unknown; metadata?: { brain?: unknown } };
  return String(fm.metadata?.brain ?? fm.brain ?? "");
}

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

/** The shared documents at the plugin root (every root .md except the rules files and the package documents). */
export function rootDocs(): string[] {
  const notDocs = new Set(["always-on", "README", "QUICKSTART"]);
  return readdirSync(SERVED_DIR)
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
  const skillDir = /\/skills\/[^/]+\/SKILL\.md$/.test(abs.split(path.sep).join("/")) ? path.join(root, "skills", path.basename(path.dirname(abs))) : null;
  return text.replace(/^(?: {0,4}- | {1,4}|\d+[a-z]?\. )?Read `(?:\.\.\/\.\.\/([a-z0-9-]+)\/([a-z0-9-]+)|references\/([a-z0-9-]+)|\.\.\/([a-z0-9-]+)\/references\/([a-z0-9-]+))\.md` \(.*\) when .*\.$/gm,
    (line, doc?: string, topic?: string, ref?: string, sib?: string, sibRef?: string) => {
      // In the plugin folder itself, a reference or topic file may be served rather than shipped: read it either way.
      const at = (rel: string) => (root === PLUGIN_DIR ? brainAbs(rel) : path.join(root, rel));
      const f = sib !== undefined ? at(`skills/${sib}/references/${sibRef}.md`)
        : ref !== undefined ? (skillDir ? at(`skills/${path.basename(skillDir)}/references/${ref}.md`) : null) : at(`${doc!}/${topic}.md`);
      return f !== null && existsSync(f) ? readFileSync(f, "utf8").replace(/\n$/, "") : line;
    });
}

/** Every skill's references/ file, repository-relative (step 6): a check that lists files by name reads these too. */
export function referenceFiles(root = PLUGIN_DIR): string[] {
  // The plugin's own references (orientation's) and the served ones: one list, as the brain reads them.
  return root === PLUGIN_DIR ? [...referencesUnder(PLUGIN_DIR), ...referencesUnder(SERVED_DIR)].sort() : referencesUnder(root);
}
function referencesUnder(root: string): string[] {
  const skills = path.join(root, "skills");
  if (!existsSync(skills)) return [];
  return readdirSync(skills).flatMap((s) => {
    const dir = path.join(skills, s, "references");
    return existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".md")).sort().map((f) => path.relative(REPO_ROOT, path.join(dir, f)).split(path.sep).join("/")) : [];
  }).sort();
}

/** The topic files of the split shared documents, each as `<doc>/<topic>`, so `docPath()` reaches it: every
 * `.md` in a folder at the plugin root that sits beside a shared document of the same name. A check that reads the
 * shared documents file by file, rather than through `withTopics()`, reads these too. */
export function topicDocs(): string[] {
  return rootDocs().filter((d) => existsSync(path.join(SERVED_DIR, d)))
    .flatMap((d) => readdirSync(path.join(SERVED_DIR, d)).filter((f) => f.endsWith(".md")).sort().map((f) => `${d}/${f.slice(0, -3)}`));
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

export function packageVersion(): string {
  return (JSON.parse(readFileSync(path.join(REPO_ROOT, "package.json"), "utf8")) as { version: string }).version;
}
