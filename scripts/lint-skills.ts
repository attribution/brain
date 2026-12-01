#!/usr/bin/env tsx
/**
 * Lint every SKILL.md in the plugin folder against the skill template (docs/architecture/plugin-structure.md, "How a
 * skill is built").
 *
 * These rules are OUR contract for skill quality. The frontmatter is the
 * plugin form: claude.ai's keys only, with our `brain`, `version` and
 * `required_tools` under `metadata`, which we use for grouping, versioning and
 * the tool check.
 *
 * Errors fail the run. Warnings report but pass.
 */

import { readFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import matter from "gray-matter";
import { ALLOWED_FRONTMATTER, docPath, goldenNames, goldenPath, PLUGIN_DIR, pluginToolName, projectMethodErrors, referenceFiles, rootDocs, skillPath, topicDocs, withTopics } from "./plugin-paths.js";

const REPO_ROOT = process.cwd();

// Canonical Attribution MCP tool surface — the single source of truth for the
// tools a skill may declare in `required_tools:`. Committed snapshot
// reconciled against whoami's exposed list at build time; NOT from
// .mcp.json (an HTTP transport that lists no tools — the .mcp.json drift lesson).
const TOOL_SURFACE = new Set<string>(
  (JSON.parse(readFileSync(join(REPO_ROOT, "scripts/mcp-tool-surface.json"), "utf8"))
    .tools as string[]),
);

const REQUIRED_FRONTMATTER = ["name", "description", "allowed-tools", "metadata"] as const;
// The listing's authoring rule (scripts/guards/listing.json): the word range and one "Do not use for" line.
const LISTING = JSON.parse(readFileSync(join(REPO_ROOT, "scripts", "guards", "listing.json"), "utf8")) as { range: { min: number; max: number } };
const REQUIRED_METADATA = ["brain", "version", "required_tools"] as const;
const VALID_BRAINS = new Set(["shared", "dtc-ecommerce", "b2b-enterprise-slg"]);
const REQUIRED_HEADINGS = [
  "What this skill does",
  "When to trigger",
  "Required tools",
  "Required configuration",
  "Protocol",
  "Critical: no math, no estimation",
  "Output format",
  "Closing",
  "Example trigger phrases",
];
const NO_MATH_REFERENCE = "../../no-math-discipline.md";
// Skills that run on, or can touch, a look-forward (Marketer
// Spend) view must reference the look-forward mechanism doc. Two payback skills
// run ON a forward view; the four dashboard skills reason about forward accrual
// (conversion_settling_days) and a project's default view can itself be forward.
const FORWARD_BOUND_SKILLS = new Set([
  "cohort-payback-review",
  "break-even-payback-by-channel",
  "weekly-pacing-review",
  "profit-leak-finder",
  "winning-creative-amplifier",
  "budget-reallocation-grounded",
  // The MMM export can read a look-forward view (allowed, flagged).
  "mmm-export",
  // Every report-calling skill can read a Marketer Spend view
  // (a default or bound view can itself be forward); only the two metadata
  // pickers cannot.
  "ai-referral-tracker",
  "platform-vs-attributed-credit-check",
  "journey-patterns",
  "closed-won-revenue-attribution",
  "cost-per-opportunity",
  "briefing",
  "orientation",
  "recap",
]);
const LOOK_FORWARD_REFERENCE = "../../look-forward-attribution.md";
// Forward-bound skills read the look-forward scope from the
// views list and carry the scope fact.
const SCOPE_REFERENCE = "look_forward_scope";
const PROTOCOL_WARN_LINES = 200;

const IGNORE_DIRS = new Set(["node_modules", ".git", "dist", ".claude"]);

type Finding = { file: string; level: "error" | "warn"; message: string };

function walk(dir: string): string[] {
  const out: string[] = [];
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return out;
  }
  for (const name of entries) {
    if (IGNORE_DIRS.has(name) || name.startsWith(".")) continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) {
      out.push(...walk(p));
    } else if (name === "SKILL.md") {
      out.push(p);
    }
  }
  return out;
}

function lintFile(file: string): Finding[] {
  const findings: Finding[] = [];
  const raw = readFileSync(file, "utf8");
  let parsed: ReturnType<typeof matter>;
  try {
    parsed = matter(raw);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    findings.push({
      file,
      level: "error",
      message: `YAML frontmatter failed to parse: ${msg.split("\n")[0]}. ` +
        `Common cause: an unquoted ': ' (colon-space) inside a description ` +
        `value — YAML reads it as a mapping separator. Quote the value or ` +
        `rephrase to remove the colon.`,
    });
    return findings;
  }
  const fm = parsed.data as Record<string, unknown>;
  const folder = basename(dirname(file));

  // Every skill's first step loads the always-on rules when they are not in context (the only
  // carrier in Claude chat, where hooks do not run).
  // The heading may also carry a run tag; either form is step 0.
  if (!/> \*\*Step 0, the always-on rules\.\*\* If the `## ALWAYS-ON disciplines`/.test(raw)) {
    findings.push({ file, level: "error", message: "missing step 0 (read always-on.md from this skill's folder when the always-on block is not in context)" });
  }

  for (const key of REQUIRED_FRONTMATTER) {
    const v = fm[key];
    if (v === undefined || v === null || v === "") {
      findings.push({ file, level: "error", message: `missing frontmatter: ${key}` });
    }
  }
  for (const key of Object.keys(fm).filter((k) => !ALLOWED_FRONTMATTER.has(k))) {
    findings.push({ file, level: "error", message: `frontmatter key "${key}" is not one claude.ai accepts (ours go under metadata)` });
  }
  const meta = (fm.metadata && typeof fm.metadata === "object" ? fm.metadata : {}) as Record<string, unknown>;
  for (const key of REQUIRED_METADATA) {
    const v = meta[key];
    if (v === undefined || v === null || v === "") {
      findings.push({ file, level: "error", message: `missing metadata: ${key}` });
    }
  }

  if (typeof fm.name === "string") {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(fm.name)) {
      findings.push({ file, level: "error", message: `name "${fm.name}" is not kebab-case` });
    }
    if (fm.name !== folder) {
      findings.push({
        file,
        level: "error",
        message: `name "${fm.name}" does not match folder "${folder}"`,
      });
    }
  }

  if (typeof fm.description === "string") {
    const len = fm.description.length;
    if (len < 1 || len > 1024) {
      findings.push({ file, level: "error", message: `description length ${len} outside 1-1024` });
    }
    const words = fm.description.split(/\s+/).filter(Boolean).length;
    if (words < LISTING.range.min || words > LISTING.range.max) {
      findings.push({ file, level: "error", message: `description ${words} words, outside ${LISTING.range.min}-${LISTING.range.max} (scripts/guards/listing.json)` });
    }
    if ((fm.description.match(/Do not use for/g) ?? []).length !== 1) {
      findings.push({ file, level: "error", message: `description needs one "Do not use for" line` });
    }
  }

  if (typeof meta.brain === "string" && !VALID_BRAINS.has(meta.brain)) {
    findings.push({
      file,
      level: "error",
      message: `metadata brain "${meta.brain}" must be one of: ${[...VALID_BRAINS].join(", ")}`,
    });
  }

  if (typeof meta.version === "string" && !/^\d+\.\d+\.\d+$/.test(meta.version)) {
    findings.push({
      file,
      level: "error",
      message: `metadata version "${meta.version}" must be MAJOR.MINOR.PATCH`,
    });
  }

  // The capability lines and pointers live in capability-map.md; scripts/build-capability-map.ts checks
  // ids, order, brains and targets there.

  // metadata required_tools: a non-empty comma-separated list, every named tool in the canonical surface (catches
  // rename drift), and each pre-approved in allowed-tools under the plugin's own server name.
  const rt = meta.required_tools;
  if (rt !== undefined && rt !== null && rt !== "") {
    const tools = typeof rt === "string" ? rt.split(",").map((t) => t.trim()).filter(Boolean) : [];
    if (tools.length === 0) {
      findings.push({
        file,
        level: "error",
        message: `metadata required_tools must be a non-empty, comma-separated list of MCP tool names`,
      });
    }
    const allowed = String(fm["allowed-tools"] ?? "").split(" ");
    for (const t of tools) {
      if (!TOOL_SURFACE.has(t)) {
        findings.push({
          file,
          level: "error",
          message: `metadata required_tools names unknown tool "${t}" — not in scripts/mcp-tool-surface.json`,
        });
      } else if (!allowed.includes(pluginToolName(t))) {
        findings.push({ file, level: "error", message: `allowed-tools does not pre-approve ${pluginToolName(t)}` });
      }
    }
  }

  const body = parsed.content;
  const headings = [...body.matchAll(/^##\s+(.+?)\s*$/gm)].map((m) => m[1].trim());

  for (const h of REQUIRED_HEADINGS) {
    if (!headings.includes(h)) {
      findings.push({ file, level: "error", message: `missing section: ## ${h}` });
    }
  }

  if (!body.includes(NO_MATH_REFERENCE)) {
    findings.push({
      file,
      level: "error",
      message: `body must reference "${NO_MATH_REFERENCE}"`,
    });
  }

  // Forward-bound skills must reference the look-forward mechanism doc: they
  // run on, or can touch, a look-forward (Marketer Spend) view, so they carry
  // the reference to look-forward-attribution.md and
  // read it before explaining any forward-view result or anomaly.
  if (typeof fm.name === "string" && FORWARD_BOUND_SKILLS.has(fm.name)) {
    if (!body.includes(LOOK_FORWARD_REFERENCE)) {
      findings.push({
        file,
        level: "error",
        message: `forward-bound skill must reference "${LOOK_FORWARD_REFERENCE}" (R7 look-forward carrier)`,
      });
    }
    if (!body.includes(SCOPE_REFERENCE) || !/Lifetime/i.test(body) || !/Date range/i.test(body)) {
      findings.push({
        file,
        level: "error",
        message: `forward-bound skill must read "${SCOPE_REFERENCE}" and carry the scope fact (Date range / Lifetime)`,
      });
    }
  }

  const protocolHeading = "\n## Protocol\n";
  const protocolStart = body.indexOf(protocolHeading);
  if (protocolStart !== -1) {
    const after = body.slice(protocolStart + protocolHeading.length);
    const next = after.match(/\n##\s+/);
    const section = next ? after.slice(0, next.index) : after;
    const lines = section.split("\n").length;
    if (lines > PROTOCOL_WARN_LINES) {
      findings.push({
        file,
        level: "warn",
        message: `Protocol section is ${lines} lines (>${PROTOCOL_WARN_LINES}); consider splitting`,
      });
    }
  }

  return findings;
}

const files = walk(join(PLUGIN_DIR, "skills"));
let errors = 0;
let warns = 0;

for (const f of files) {
  for (const finding of lintFile(f)) {
    const rel = relative(REPO_ROOT, finding.file);
    const tag = finding.level === "error" ? "ERROR" : "WARN ";
    const stream = finding.level === "error" ? console.error : console.warn;
    stream(`${tag} ${rel}: ${finding.message}`);
    if (finding.level === "error") errors++;
    else warns++;
  }
}

// The surface lint. The customer-readable templates (the fenced blocks of the
// recap, dashboard, hand-off, board-page and plan-file contracts) and the matching goldens may not carry the
// library's own vocabulary: framework codes, "Adjudicat*", plan-file status keys, "brain-derived", "code
// tool". Audit lines keep the codes ("Audit:", "- audit:"), and a template line that names an OLD label in
// order to keep reading it is exempt ("old label").
const SURFACE_BANNED: { label: string; re: RegExp }[] = [
  { label: "Adjudicat*", re: /\badjudicat\w*/i },
  { label: "framework code", re: /\bDF-[A-Z]+\b/ },
  { label: "plan-file status key", re: /\bBUYER-ATTESTED\b|\bDATA-VERIFIED\b/ },
  { label: "brain-derived", re: /\bbrain-derived\b/i },
  { label: "code tool", re: /\bcode tool\b/i },
];
const SURFACE_TEMPLATES = [skillPath("recap"), skillPath("dashboard"), skillPath("handoff-list"),
  docPath("config-resolution"), docPath("visual-exports")];
const SURFACE_GOLDENS = /^(recap|dashboard|handoff-list)\.|^plan-reread\./;
function surfaceLines(text: string, fencedOnly: boolean): string[] {
  const out: string[] = [];
  let fence = false;
  for (const line of text.replace(/<!--[\s\S]*?-->/g, "").split("\n")) {
    if (/^\s*```/.test(line)) { fence = !fence; continue; }
    if (fencedOnly && !fence) continue;
    const t = line.trim().replace(/^[-*>]\s*/, "");
    if (/^`?Audit:/i.test(t) || /^audit:/i.test(t) || /old label/i.test(t)) continue;
    out.push(line);
  }
  return out;
}
const surfaceTargets: { file: string; fencedOnly: boolean }[] = [
  ...SURFACE_TEMPLATES.map((f) => ({ file: join(REPO_ROOT, f), fencedOnly: true })),
  ...goldenNames().filter((f) => SURFACE_GOLDENS.test(f))
    .map((f) => ({ file: join(REPO_ROOT, goldenPath(f)), fencedOnly: false })),
];
for (const { file, fencedOnly } of surfaceTargets) {
  // A split shared document or skill is read whole (its topic or reference files expanded), so its moved templates stay
  // checked (step 6).
  surfaceLines(withTopics(readFileSync(file, "utf8"), file), fencedOnly).forEach((line) => {
    for (const b of SURFACE_BANNED) {
      if (!b.re.test(line)) continue;
      console.error(`ERROR ${relative(REPO_ROOT, file)}: surface lint - ${b.label} on a customer surface: ${line.trim().slice(0, 120)}`);
      errors++;
    }
  });
}

// Sign or word, never both. A loss or direction word followed by a signed figure
// ("a loss of -$701.82", "down -$75.1K") is refused in every golden and in the skill templates' fenced blocks.
const SIGN_AND_WORD = /\b(?:a loss of|loss of|lost|losing|down|fell|dropped|declined|up|rose|grew)\s+[-−+]\$?\d/i;
const signTargets: { file: string; fencedOnly: boolean }[] = [
  ...files.map((file) => ({ file, fencedOnly: true })),
  ...goldenNames().filter((f) => f.endsWith(".md"))
    .map((f) => ({ file: join(REPO_ROOT, goldenPath(f)), fencedOnly: false })),
];
for (const { file, fencedOnly } of signTargets) {
  surfaceLines(withTopics(readFileSync(file, "utf8"), file), fencedOnly).forEach((line) => {
    if (!SIGN_AND_WORD.test(line)) return;
    console.error(`ERROR ${relative(REPO_ROOT, file)}: sign rule - a sign and a loss or direction word together (sign or word, never both): ${line.trim().slice(0, 120)}`);
    errors++;
  });
}

// The beat 1 close carries one question mark, its heading; each numbered prompt is a statement.
// Checked over every golden that carries the close: its one question mark is its heading's.
const CLOSE_HEADING = "## Before I plan, can you tell me these?";
for (const f of goldenNames().filter((x) => x.endsWith(".md"))) {
  const text = readFileSync(join(REPO_ROOT, goldenPath(f)), "utf8");
  const at = text.indexOf(CLOSE_HEADING);
  if (at < 0) continue;
  const rest = text.slice(at + CLOSE_HEADING.length);
  const end = rest.search(/^(?:## |\*\*Customer:\*\*|---$)/m);
  const close = surfaceLines(end < 0 ? rest : rest.slice(0, end), false).join("\n");
  const marks = (close.match(/\?/g) ?? []).length;
  if (marks > 0) {
    console.error(`ERROR ${goldenPath(f)}: close questions - the beat 1 close has ${marks} question mark(s) beyond its heading; each prompt is a statement`);
    errors++;
  }
}

// The Projects tool's methods are named only as scripts/project-tool-surface.json lists them
// (projectMethodErrors in scripts/plugin-paths.ts), in every skill and its references/ files, every shared document and
// every shared document's topic file.
const projectDocs = [...files, ...referenceFiles().map((f) => join(REPO_ROOT, f)), ...[...rootDocs(), ...topicDocs()].map((d) => join(REPO_ROOT, docPath(d)))];
for (const file of projectDocs) {
  for (const e of projectMethodErrors(relative(REPO_ROOT, file), readFileSync(file, "utf8"))) {
    console.error(`ERROR ${e}`);
    errors++;
  }
}

const summary = `\nLinted ${files.length} SKILL.md file(s) and ${surfaceTargets.length} customer surface(s): ${errors} error(s), ${warns} warning(s)`;
if (errors > 0) {
  console.error(summary);
  process.exit(1);
} else {
  console.log(summary);
}
