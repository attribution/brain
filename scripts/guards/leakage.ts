/**
 * Section 1: leakage inventory. Counts, per shipped file, the internal-provenance patterns the runtime cannot
 * resolve (SPEC citations, repository paths, run numbers, finding numbers, incident dates, mirror guards, a test
 * session cited under any spelling).
 * Patterns run over normalized text, so a citation hard-wrapped across a blockquote line still counts once.
 */
import { mdTable, normalize, shippedFiles, sum, type ShippedFile } from "./lib.js";

/** The patterns the review asks for, and the test-session citation. Their sum is a file's leakage total. */
export const PATTERNS: { key: string; label: string; re: RegExp }[] = [
  { key: "specSection", label: "SPEC §", re: /SPEC\s*§/g },
  { key: "specMd", label: "SPEC.md", re: /SPEC\.md/g },
  { key: "claudeMd", label: "CLAUDE.md", re: /CLAUDE\.md/g },
  { key: "sharedPath", label: "shared/", re: /\bshared\//g },
  { key: "upTwo", label: "../../", re: /\.\.\/\.\.\//g },
  { key: "siblingSkill", label: "../<skill>/SKILL.md", re: /(?<!\.)\.\.\/[a-z0-9-]+\/SKILL\.md/g },
  { key: "runN", label: "Run N", re: /\bRuns? \d+(?:\.\d+)?[a-z]?\b/g },
  { key: "findingN", label: "finding #", re: /\bfindings? #\d+/gi },
  { key: "incidentChat", label: "date + chat", re: /\b20\d\d-\d\d-\d\d chat\b/g },
  { key: "mustNotDiverge", label: "must not diverge", re: /must\s+not\s+diverge/gi },
  // A rule says why it exists, not when or where the problem was seen. These are the operator harness's own words for a
  // test session (the self-test in eval/part-c.test.ts lists them); the plan's "In flight" section and a preflight
  // check are not citations. The [i] and [e] keep this file from matching its own pattern in
  // eval/session-citations.test.ts.
  {
    key: "testSession",
    label: "test session",
    re: /(?<!\bin\s+|pre)fl[i]ght|\bRun ?\d{1,2}(?:\.\d+[a-z]?)?\b|\brun\d{1,2}[a-z]?\b|\b0\.\d\.\d{1,2}\b|live\s+(?:check|pass|probe|run)|outside\s+test|teammate\s+trial|t[e]ster/gi,
  },
];

/** Wider nets, reported beside the total but not in it: they catch the same leakage in other spellings. */
export const EXTRA_PATTERNS: { key: string; label: string; re: RegExp; mdOnly?: boolean }[] = [
  { key: "anySection", label: "§N (any)", re: /§\s*\d+/g },
  { key: "ruleN", label: "rule N", re: /\brules? \d+\b/g },
  { key: "bareIssue", label: "(#N)", re: /(?<![\w&])#\d{2,3}(?=[),;:\s])/g, mdOnly: true },
  { key: "anyDate", label: "any ISO date", re: /\b20\d\d-\d\d-\d\d\b/g },
  { key: "dottedVersion", label: "0.3.N sweep", re: /\b0\.3\.\d+\b/g },
];

export type LeakRow = { rel: string; counts: Record<string, number>; extras: Record<string, number>; total: number };

function count(text: string, re: RegExp): number {
  return (text.match(new RegExp(re.source, re.flags)) ?? []).length;
}

export function leakage(files: ShippedFile[] = shippedFiles()): LeakRow[] {
  return files
    .map((f) => {
      const t = normalize(f.text);
      const counts = Object.fromEntries(PATTERNS.map((p) => [p.key, count(t, p.re)]));
      const extras = Object.fromEntries(
        EXTRA_PATTERNS.map((p) => [p.key, p.mdOnly && !f.rel.endsWith(".md") ? 0 : count(t, p.re)]),
      );
      return { rel: f.rel, counts, extras, total: sum(Object.values(counts)) };
    })
    .sort((a, b) => b.total - a.total || a.rel.localeCompare(b.rel));
}

export function leakageReport(rows = leakage()): string {
  const hit = rows.filter((r) => r.total > 0);
  const totals = PATTERNS.map((p) => sum(rows.map((r) => r.counts[p.key])));
  const extraTotals = EXTRA_PATTERNS.map((p) => sum(rows.map((r) => r.extras[p.key])));
  const head = ["File", ...PATTERNS.map((p) => p.label), "Total"];
  const body = hit.map((r) => [r.rel, ...PATTERNS.map((p) => r.counts[p.key]), r.total]);
  body.push(["**All files**", ...totals, sum(totals)]);
  const extraTable = mdTable(
    ["File", ...EXTRA_PATTERNS.map((p) => p.label)],
    [
      ...rows
        .filter((r) => sum(Object.values(r.extras)) > 0)
        .sort((a, b) => sum(Object.values(b.extras)) - sum(Object.values(a.extras)))
        .slice(0, 15)
        .map((r) => [r.rel, ...EXTRA_PATTERNS.map((p) => r.extras[p.key])]),
      ["**All files**", ...extraTotals],
    ],
  );
  return [
    `Shipped text files scanned: ${rows.length}. Files with at least one hit: ${hit.length}. Total hits: ${sum(totals)}.`,
    "",
    mdTable(head, body),
    "",
    "Wider nets (not in the total; top 15 files):",
    "",
    extraTable,
  ].join("\n");
}
