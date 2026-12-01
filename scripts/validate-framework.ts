#!/usr/bin/env tsx
/**
 * Validate a decision framework against the replacement contract in
 * plugin/attribution-brain/decision-framework.md ("Replacing this framework").
 *
 * Structure, not wisdom: it checks that every section ID skills cite is
 * present as a heading, that DF-GRAMMAR names the five grammar fields, and
 * that DF-LADDER names the five rungs. Whether the rules suit the business
 * is the buyer's call (the warranty boundary).
 *
 * Usage:
 *   npm run validate-framework -- path/to/framework.md
 *   npm run validate-framework -- --overrides plugin/attribution-brain/brains/<brain>/decision-framework.md
 *
 * --overrides validates a per-brain override file: every `## DF-...` heading
 * must name a known section ID (overrides may cover any subset).
 */

import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const REQUIRED_SECTION_IDS = [
  "DF-LADDER",
  "DF-TEST",
  "DF-STEP",
  "DF-REVERSE",
  "DF-GRAMMAR",
  "DF-FLOOR",
  "DF-MATURITY",
] as const;

export const GRAMMAR_FIELDS = [
  "action",
  "trigger",
  "duration",
  "adjudicating metric",
  "reversal",
] as const;

export const LADDER_RUNGS = ["observation", "hold", "review", "experiment", "cut/scale"] as const;

export interface FrameworkReport {
  ok: boolean;
  problems: string[];
}

const HEADING_RE = /^##\s+(DF-[A-Z]+)\b/gm;

function headingIds(markdown: string): string[] {
  return [...markdown.matchAll(HEADING_RE)].map((m) => m[1]);
}

/** The body of one `## <ID>` section, up to the next `## ` heading. */
function sectionBody(markdown: string, id: string): string {
  const start = markdown.search(new RegExp(`^##\\s+${id}\\b`, "m"));
  if (start < 0) return "";
  const rest = markdown.slice(start + 1);
  const next = rest.search(/^##\s/m);
  return next < 0 ? rest : rest.slice(0, next);
}

/** Validate a full (replacement or default) framework. */
export function validateFramework(markdown: string): FrameworkReport {
  const problems: string[] = [];
  const ids = new Set(headingIds(markdown));
  for (const id of REQUIRED_SECTION_IDS) {
    if (!ids.has(id)) problems.push(`missing section heading: ## ${id}`);
  }
  const grammar = sectionBody(markdown, "DF-GRAMMAR").toLowerCase();
  if (grammar) {
    for (const f of GRAMMAR_FIELDS) {
      if (!grammar.includes(f)) problems.push(`DF-GRAMMAR does not name the grammar field: ${f}`);
    }
  }
  // Rungs match with flexible spacing around the slash ("cut / scale").
  const ladder = sectionBody(markdown, "DF-LADDER").toLowerCase().replace(/\s*\/\s*/g, "/");
  if (ladder) {
    for (const r of LADDER_RUNGS) {
      if (!ladder.includes(r)) problems.push(`DF-LADDER does not name the rung: ${r}`);
    }
  }
  return { ok: problems.length === 0, problems };
}

/** Validate a per-brain override file: every DF heading must be a known ID. */
export function validateOverrides(markdown: string): FrameworkReport {
  const known = new Set<string>(REQUIRED_SECTION_IDS);
  const problems = headingIds(markdown)
    .filter((id) => !known.has(id))
    .map((id) => `unknown section ID in override heading: ## ${id}`);
  return { ok: problems.length === 0, problems };
}

function main(argv: string[]): number {
  const overrides = argv.includes("--overrides");
  const file = argv.find((a) => !a.startsWith("--"));
  if (!file) {
    console.error("usage: validate-framework [--overrides] <path/to/framework.md>");
    return 2;
  }
  const report = (overrides ? validateOverrides : validateFramework)(readFileSync(file, "utf8"));
  if (report.ok) {
    console.log(`${file}: OK`);
    return 0;
  }
  for (const p of report.problems) console.error(`${file}: ${p}`);
  return 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(main(process.argv.slice(2)));
}
