/**
 * brain-tools.json: every tool the brain's text uses, with the parameters it names, for the Attribution MCP's
 * cross-repository test (each `"attribution"` tool and parameter must exist in the MCP's TOOLS.md and registered
 * schemas). Written from the real brain text, never by hand: `npm run brain-tools` writes it, and the generated-files
 * test fails when the committed file differs from what this builder writes.
 *
 * Read from the text:
 *   - every skill's `metadata.required_tools`;
 *   - every Attribution tool the text names in backticks: the stable catalog's tools and optional tools
 *     (scripts/mcp-tool-surface.json), and any other backticked `get_`/`put_`/`list_`/`check_`/`render_`/`log_` name;
 *   - every Projects tool method the text names, except the ones the brain must never call
 *     (scripts/project-tool-surface.json), with the arguments that file gives it (`brain_write_args` for project_write).
 *
 * An Attribution tool's `params` are the backticked names the text passes to it, in a sentence that names that tool
 * alone: after "with" when a call verb comes right before the tool ("call `get_brain_windows` with `as_of`, `brain`
 * and `horizon_days`"), or as "as `<name>`" in a sentence that passes something ("pass that heading as `section`",
 * "passed as `view_id`"). A name right after "=", or right before "as `<name>`", is a value, not a parameter. A tool the text calls in prose only
 * ("call `get_dashboard_report` with the default view") has no named parameters.
 *
 * Not captured: a parameter the text names outside those call forms, such as an options list ("Options it may pass:
 * the date range, `aggregate_by_period`, ...") or a range named in prose ("`start` / `end`" in a step that does not
 * call the tool by a call verb). The MCP's test reads such a tool's params as a floor, not the full set.
 *
 * `catalog` says where the tool stands in the brain's own copy of the MCP catalog: "stable", "optional", or
 * "unlisted" (not in scripts/mcp-tool-surface.json). Projects methods have no catalog. The brain's own tools
 * (get_brain_doc, the page and status tools) read "unlisted" until the catalog copy is regenerated from the MCP's
 * tool declarations with a Brain group (plan 11d); that is the copy's gap, not the tool's.
 *
 * `optional` is true for an Attribution tool the brain uses only when the connection offers it: at least one sentence
 * names it under that condition ("when ... `tool` ... in this connection's tool list", "when the session's surface
 * has `tool`"), and no skill lists it in `required_tools`. A tool the brain checks for but cannot work without (it
 * gives the missing-tool line or stops) is not optional. The MCP's test requires every non-optional tool to exist.
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import matter from "gray-matter";
import { REPO_ROOT } from "./plugin-paths.js";
import { REAL_TREES, brainFiles, type Trees } from "./build-served-refs.js";

export const BRAIN_TOOLS = "brain-tools.json";

export type BrainTool = {
  name: string; server: "attribution" | "projects"; params: string[]; catalog: "stable" | "optional" | "unlisted" | null; optional: boolean;
};
export type BrainTools = { version: string; tools: BrainTool[] };

type Surface = { tools: string[]; optional_tools?: string[] };
type ProjectSurface = { methods: Record<string, { args: string[] }>; brain_never: string[]; brain_write_args: string[] };

const TOOL_LIKE = /^(?:get|put|list|check|render|log)_[a-z0-9_]+$/;
/** A sentence that makes a tool's use depend on the connection offering it. */
const WHEN_OFFERED = /\bwhen\b.*\b(?:in this connection's tool list|the session's surface has)\b/;
/** Sentences of a text, with hard-wrapped and blockquoted lines joined. */
const sentences = (text: string) => text.replace(/\n[ \t]*(?:>[ \t]*)*/g, " ").split(/(?<=\.)\s+(?=[A-Z*`(0-9-])/);
const ticks = (s: string) => [...s.matchAll(/`([a-z][a-z0-9_]*)(?::)?`/g)];

export function brainTools(t: Trees = REAL_TREES): BrainTools {
  const version = (JSON.parse(readFileSync(path.join(t.plugin, ".claude-plugin", "plugin.json"), "utf8")) as { version: string }).version;
  const surface = JSON.parse(readFileSync(path.join(REPO_ROOT, "scripts", "mcp-tool-surface.json"), "utf8")) as Surface;
  const projects = JSON.parse(readFileSync(path.join(REPO_ROOT, "scripts", "project-tool-surface.json"), "utf8")) as ProjectSurface;
  const stable = new Set(surface.tools);
  const optional = new Set(surface.optional_tools ?? []);
  const known = new Set([...stable, ...optional]);
  const files = brainFiles(t);

  const attribution = new Map<string, Set<string>>();
  const required = new Set<string>();
  const offered = new Set<string>();
  const use = (name: string) => { if (!attribution.has(name)) attribution.set(name, new Set()); return attribution.get(name)!; };
  for (const f of files) {
    if (f.rel.endsWith("SKILL.md")) {
      const req = (matter(f.text).data as { metadata?: { required_tools?: string } }).metadata?.required_tools ?? "";
      for (const n of req.split(",").map((x) => x.trim()).filter(Boolean)) { use(n); required.add(n); }
    }
    for (const s of sentences(f.text)) {
      const named = ticks(s).map((m) => m[1]).filter((n) => known.has(n) || TOOL_LIKE.test(n));
      for (const n of named) use(n);
      if (WHEN_OFFERED.test(s)) for (const n of named) offered.add(n);
      if (new Set(named).size !== 1) continue; // params only where one tool is in the sentence
      const tool = named[0];
      const at = s.indexOf(`\`${tool}\``);
      for (const m of ticks(s)) {
        const name = m[1];
        if (name === tool || known.has(name) || TOOL_LIKE.test(name)) continue;
        const before = s.slice(0, m.index);
        if (/=\s*$/.test(before)) continue;
        if (/^\s+as\s+`/.test(s.slice(m.index! + m[0].length))) continue; // "`a` as `b`": a is the value passed as b
        // "call `tool` ... with `x`": a call verb right before the tool, "with" soon after it, the name after "with".
        const called = /\b(?:[Cc]all(?:s|ed|ing)?|[Rr]un)\s+(?:the\s+)?\**$/.test(s.slice(0, at)) || /\b[Cc]all(?:s|ed|ing)?\s+(?:the\s+)?\**`$/.test(s.slice(0, at + 1));
        const withAt = s.slice(at).search(/\bwith\b/);
        const afterWith = called && withAt >= 0 && withAt < 60 && m.index! > at + withAt;
        // "pass ... as `x`" / "passed as `x`" in the tool's sentence.
        const asName = /\bas\s*$/.test(before) && /\b[Pp]ass(?:ed|es|ing)?\b/.test(s);
        if (afterWith || asName) attribution.get(tool)!.add(name);
      }
    }
  }

  const methods = new Map<string, string[]>();
  for (const f of files) for (const [m, spec] of Object.entries(projects.methods)) {
    if (projects.brain_never.includes(m) || !new RegExp(`\\b${m}\\b`).test(f.text)) continue;
    methods.set(m, m === "project_write" ? projects.brain_write_args : spec.args.map((a) => a.split(/\s/)[0]));
  }

  const tools: BrainTool[] = [
    ...[...attribution].map(([name, ps]) => ({ name, server: "attribution" as const, params: [...ps].sort(),
      catalog: stable.has(name) ? "stable" as const : optional.has(name) ? "optional" as const : "unlisted" as const,
      optional: offered.has(name) && !required.has(name) })),
    ...[...methods].map(([name, ps]) => ({ name, server: "projects" as const, params: ps, catalog: null, optional: false })),
  ].sort((a, b) => a.server.localeCompare(b.server) || a.name.localeCompare(b.name));
  return { version, tools };
}

export function renderTools(b: BrainTools): string {
  return `{ "version": ${JSON.stringify(b.version)},\n  "tools": [\n${b.tools.map((x) => `    ${JSON.stringify(x)}`).join(",\n")}\n  ] }\n`;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const b = brainTools();
  writeFileSync(path.join(REPO_ROOT, BRAIN_TOOLS), renderTools(b));
  console.log(`brain tools: ${b.tools.length} tools, version ${b.version}`);
}
