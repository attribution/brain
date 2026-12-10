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
import { ALLOWED_FRONTMATTER, docPath, PLUGIN_DIR, projectMethodErrors, referenceFiles, rootDocs, topicDocs } from "./plugin-paths.js";

const REPO_ROOT = process.cwd();

// Canonical Attribution MCP tool surface — the single source of truth for the
// tools a skill may declare in `required_tools:`. Committed snapshot
// reconciled against whoami's exposed list at build time; NOT from
// .mcp.json (an HTTP transport that lists no tools — the .mcp.json drift lesson).
const TOOL_SURFACE = new Set<string>(
  (JSON.parse(readFileSync(join(REPO_ROOT, "scripts/mcp-tool-surface.json"), "utf8"))
    .tools as string[]),
);

const REQUIRED_FRONTMATTER = ["name", "description", "metadata"] as const;
// The listing's authoring rule (scripts/guards/listing.json): the word range.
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
  // rename drift).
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
    for (const t of tools) {
      if (!TOOL_SURFACE.has(t)) {
        findings.push({
          file,
          level: "error",
          message: `metadata required_tools names unknown tool "${t}" — not in scripts/mcp-tool-surface.json`,
        });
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

const summary = `\nLinted ${files.length} SKILL.md file(s): ${errors} error(s), ${warns} warning(s)`;
if (errors > 0) {
  console.error(summary);
  process.exit(1);
} else {
  console.log(summary);
}
