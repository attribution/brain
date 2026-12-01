/**
 * The always-on rules file as data, for the guards that read it (eval/plugin-and-state.test.ts, the Part C report): the hook's
 * output budget, the marked gate spans and the read line the hook prints after them, the check that a span names no
 * file path, and the skill listing's report against scripts/guards/listing.json.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { n as fmt, shippedSkills, sum, wordCount } from "./lib.js";

const HERE = path.dirname(new URL(import.meta.url).pathname);
export const HOOK_LIMIT = 9500;

export const OPEN = "<!-- gate -->";
export const SHUT = "<!-- /gate -->";
/** The hook's last line, after the gate spans: the read, with the tool named, since a shell read of the file is cut. */
export const readLine = (rulesPath: string) =>
  `Before you answer anything, read the whole rules file at ${rulesPath} with the Read tool, not a shell command: it is about 40 KB and a shell read is cut short.`;

/** A line break, its indentation and any blockquote marker read as one space. */
const flat = (t: string) => t.replace(/\n[ \t]*(?:>[ \t]*)*/g, " ").replace(/\s+/g, " ").trim();
/** The start of the numbered rules: a gate marker before it is outside the rule text. */
const rulesStart = (t: string) => t.search(/^1\. \*\*/m);

/** The marked spans, extracted as the hook extracts them: indentation and blockquote markers dropped, lines joined. */
export function gateSpans(text: string): { spans: string[]; ok: boolean; outside: boolean } {
  const joined = text.split("\n").map((l) => l.replace(/^[ \t]*(>[ \t]*)*/, "")).join(" ");
  const spans: string[] = [];
  let at = 0, ok = true;
  const firstRule = flat(text.slice(0, Math.max(0, rulesStart(text)))).length;
  let outside = false;
  for (;;) {
    const i = joined.indexOf(OPEN, at);
    if (i < 0) break;
    const j = joined.indexOf(SHUT, i);
    if (j < 0) { ok = false; break; }
    if (flat(joined.slice(0, i)).length < firstRule) outside = true;
    spans.push(joined.slice(i + OPEN.length, j).trim());
    at = j + SHUT.length;
  }
  if (joined.indexOf(SHUT, at) >= 0) ok = false;
  return { spans, ok, outside };
}

export const SPAN_URL_ALLOW = ["https://dashboard.attributionapp.com/onboarding?utm_source=claude_brain&utm_medium=referral&utm_campaign=empty_state"];
/** A pointer: a `${...}` variable, or a file path (a slash-joined token that starts with ./, ../, ~/ or /, starts
 * with a top-level folder of the plugin or the repository, or ends in a file extension). "and/or", a lone "/" and
 * "/mcp" are not paths; a bare skill name or "SKILL.md" names no location. */
const POINTER = /\$\{[^}]*\}|(?:\.\.?\/|~\/|\/)[\w.-]+\/[\w./-]*|\b(?:shared|brains|skills|hooks|exports|docs|scripts|evals?|plugin|dist|ops|mnt|root|\.claude)\/[\w./-]*|\b[\w.-]+\/[\w./-]*\.(?:md|json|py|sh|ts|html|csv)\b/g;
export const pointers = (t: string): string[] => SPAN_URL_ALLOW.reduce((s, u) => s.split(u).join(" "), t).match(POINTER) ?? [];

/**
 * The listing check (Part C), from scripts/guards/listing.json. Measured on Claude Code 2.1.316: the
 * listing's budget is the context window x 4 x 1% in characters, the built-in skills keep their entries first, and at a
 * 200K window that leaves about 220 characters for every brain description, so the 200K pin is dropped as unmeetable
 * (the owner's answer 1). The limit is the chat surface's: report-only at listing.json's ceiling until the cold-start
 * listing step on the final zip shows 0 dropped, then blocking at that figure. LISTING_BUDGET_CHARS overrides it for a
 * one-off check. A necessary condition only: the listing also carries every other installed plugin's skills.
 */
export function listingReport(): string {
  const L = JSON.parse(readFileSync(path.join(HERE, "listing.json"), "utf8")) as { range: { min: number; max: number }; ceiling: number; blocking: boolean };
  const skills = shippedSkills();
  const entry = (s: { name: string; description: string }) => [...s.name].length + [...s.description].length;
  const total = sum(skills.map(entry));
  const limit = process.env.LISTING_BUDGET_CHARS ? +process.env.LISTING_BUDGET_CHARS : L.ceiling;
  const words = skills.map((s) => wordCount(s.description));
  const outOfRange = skills.filter((s) => wordCount(s.description) < L.range.min || wordCount(s.description) > L.range.max).map((s) => `${s.name} (${wordCount(s.description)})`);
  return [
    `Listing text for the plugin's ${skills.length} skills (name plus description): ${fmt(total)} characters. Per-entry cap 1,536: ${skills.filter((s) => entry(s) > 1536).length} over.`,
    `Limit ${fmt(limit)} characters (${L.blocking ? "blocking: the chat listing step's figure" : "report-only until the chat listing step on the final zip shows 0 dropped"}): ${total <= limit ? "within" : "over"}.`,
    `Descriptions outside the ${L.range.min}-${L.range.max} word authoring range: ${outOfRange.length} of ${skills.length}${outOfRange.length ? ` (${outOfRange.join(", ")})` : ""}. Range of description words: ${Math.min(...words)} to ${Math.max(...words)}.`,
  ].join("\n");
}
