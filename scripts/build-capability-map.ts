/**
 * The capability map: the plugin's capability-map.md is the one copy of every line and pointer.
 *
 * Section 3 ("Every line": id, group, brain, skill, ability, example) and section 2 ("The capability pointers":
 * skill, condition, target, line) are the declarations. A line's brain is its skill's brain (the skill's metadata
 * brain field), so a line belongs to one brain only when its skill does. This script reads the two tables, checks
 * them, and rewrites what is drawn from them:
 *
 *   plugin/attribution-brain/capability-map.md   section 1, the answer to "what can you do" per brain
 *   docs/quickstart/plugin.md                    the "What you can ask" list between the capability-map markers
 *                                                (npm run quickstart then writes it into the plugin's QUICKSTART.md)
 *
 *   npm run capability-map
 *
 * A test fails the suite when a drawn copy no longer matches the tables.
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { PLUGIN_REL, REPO_ROOT, docPath, pluginSkills } from "./plugin-paths.js";

export { REPO_ROOT };
export const MAP_FILE = path.join(REPO_ROOT, docPath("capability-map"));
/** The file that carries the "What you can ask" list between the markers: the Quickstart's source. */
export const LIST_CARRIERS = ["docs/quickstart/plugin.md"];
export const LIST_START = "<!-- capability-map:start (drawn from plugin/attribution-brain/capability-map.md by npm run capability-map; edit the map's tables, not this list) -->";
export const LIST_END = "<!-- capability-map:end -->";
export const CLOSING_LINE = "Ask for any of these in your own words.";
export const ANSWER_OPENING = "Here's what I can do with your Attribution data:";
/** The line after the list when "what can you do" was the session's first message. */
export const BRIEFING_OFFER = "Or say \"brief me\" and I'll study your marketing and give you one briefing.";

export const GROUPS = [
  { key: "running", title: "Running the account" },
  { key: "problems", title: "Finding problems" },
  { key: "deciding", title: "Deciding" },
  { key: "reports", title: "Reports for others" },
  { key: "setup", title: "Setup" },
] as const;
export type GroupKey = (typeof GROUPS)[number]["key"];
export type Scope = "both" | "ecommerce" | "b2b";
export const BRAIN_SCOPE: Record<string, Scope> = { "shared": "both", "dtc-ecommerce": "ecommerce", "b2b-enterprise-slg": "b2b" };

/** Display order inside each group. Every declared id must be here exactly once, so a new line is placed on purpose. */
export const ORDER = [
  "morning-check", "briefing", "weekly-pacing",
  "profit-leaks", "keyword-leaks", "tracking-health", "platform-check",
  "budget-moves", "winners", "new-vs-returning", "payback", "payback-by-channel", "journeys", "ai-assistants",
  "closed-won", "cost-per-opportunity", "model-compare",
  "recap", "board-page", "dashboard", "hand-off-list",
  "settings", "settings-file", "plan-file", "scheduled-briefing", "scheduled-morning-check", "switch-project",
];

export type Capability = { id: string; group: GroupKey; ability: string; example: string; scope: Scope; skill: string };
export type Pointer = { skill: string; scope: Scope; when: string; target: string; line: string };

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** The rows of the markdown table under a section heading, split into cells (an escaped bar stays in its cell). */
function tableRows(text: string, heading: string): string[][] {
  const i = text.indexOf(heading);
  if (i < 0) throw new Error(`capability-map.md: no "${heading}" section`);
  const rest = text.slice(i + heading.length);
  const next = rest.search(/^## /m);
  const lines = (next < 0 ? rest : rest.slice(0, next)).split("\n").filter((l) => l.startsWith("|"));
  return lines.slice(2).map((l) => l.slice(1, -1).split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, "|")));
}

const unquote = (s: string) => s.replace(/^"([\s\S]*)"$/, "$1");
const SCOPE_OF: Record<string, Scope> = { both: "both", ecommerce: "ecommerce", b2b: "b2b" };

/** Read and validate every line and pointer from the map's tables. Throws on any broken declaration. */
export function readCapabilities(mapText = readFileSync(MAP_FILE, "utf8")): { lines: Capability[]; pointers: Pointer[] } {
  const groups = new Map<string, GroupKey>(GROUPS.map((g) => [g.title, g.key]));
  const skillScope = new Map(pluginSkills().map((s) => [s.name, BRAIN_SCOPE[s.brain]]));
  const scopeOf = (skill: string): Scope => {
    const sc = skillScope.get(skill);
    if (!sc) throw new Error(`${skill}: not a skill in the plugin, or its brain is unknown`);
    return sc;
  };
  const lines: Capability[] = tableRows(mapText, "## 3. Every line").map(([id, group, brain, skill, ability, example]) => {
    const cap: Capability = { id, group: groups.get(group) as GroupKey, ability, example: unquote(example), scope: SCOPE_OF[brain], skill };
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(cap.id)) throw new Error(`${skill}: capability id "${cap.id}" is not kebab-case`);
    if (!cap.group) throw new Error(`${skill}/${id}: group "${group}" is not one of ${[...groups.keys()].join(", ")}`);
    if (!cap.ability || !cap.example) throw new Error(`${skill}/${id}: ability and example are required`);
    if (cap.scope !== scopeOf(skill)) throw new Error(`${skill}/${id}: brain "${brain}" is not its skill's brain`);
    return cap;
  });
  const pointers: Pointer[] = tableRows(mapText, "## 2. The capability pointers").map(([skill, when, target, line]) => {
    const ptr: Pointer = { skill, scope: scopeOf(skill), when, target, line: unquote(line) };
    if (!ptr.when || !ptr.target || !ptr.line) throw new Error(`${skill}: every pointer needs a condition, a target and a line`);
    return ptr;
  });
  const ids = new Map<string, Capability>();
  for (const c of lines) {
    if (ids.has(c.id)) throw new Error(`capability id "${c.id}" listed for both ${ids.get(c.id)!.skill} and ${c.skill}`);
    ids.set(c.id, c);
  }
  const missing = ORDER.filter((id) => !ids.has(id));
  const unplaced = [...ids.keys()].filter((id) => !ORDER.includes(id));
  if (missing.length || unplaced.length) throw new Error(`ORDER and the listed ids differ: missing ${missing.join(", ") || "none"}; unplaced ${unplaced.join(", ") || "none"}`);
  for (const p of pointers) {
    const t = ids.get(p.target);
    if (!t) throw new Error(`${p.skill}: pointer target "${p.target}" is not a listed capability id`);
    if (t.scope !== "both" && t.scope !== p.scope) throw new Error(`${p.skill}: pointer "${p.target}" is ${t.scope} only, but the skill runs in ${p.scope}`);
  }
  lines.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
  return { lines, pointers };
}

const item = (c: Capability) => `- ${c.ability}. Try: "${c.example}"`;
const scopeNote = (c: Capability) => (c.scope === "ecommerce" ? " (ecommerce brain)" : c.scope === "b2b" ? " (B2B brain)" : "");

/** The grouped list for one brain, or for both with each one-brain line marked. */
export function groupedList(lines: Capability[], brain: Scope): string {
  const out: string[] = [];
  for (const g of GROUPS) {
    const ls = lines.filter((c) => c.group === g.key && (brain === "both" || c.scope === "both" || c.scope === brain));
    if (!ls.length) continue;
    out.push(`**${g.title}**`, "", ...ls.map((c) => item(c) + (brain === "both" ? scopeNote(c) : "")), "");
  }
  return out.join("\n").trimEnd();
}

/** The answer to "what can you do" for the brain in use, said word for word ("both" while the brain is not settled). */
export function answerFor(brain: Scope, lines = readCapabilities().lines): string {
  return `${ANSWER_OPENING}\n\n${groupedList(lines, brain)}\n\n${CLOSING_LINE}`;
}

/** The "What you can ask" list in the Quickstart. */
export function readmeList(lines = readCapabilities().lines): string {
  return `${groupedList(lines, "both")}\n\n${CLOSING_LINE} In a chat, "what can you do" lists only the lines for the brain you're using.`;
}

const cell = (s: string) => s.replace(/\|/g, "\\|");

export function capabilityMap(): string {
  const { lines, pointers } = readCapabilities();
  const ptrRows = pointers.map((p) => `| ${p.skill} | ${cell(p.when)} | ${p.target} | "${cell(p.line)}" |`);
  const lineRows = lines.map((c) => `| ${c.id} | ${GROUPS.find((g) => g.key === c.group)!.title} | ${c.scope === "both" ? "both" : c.scope} | ${c.skill} | ${cell(c.ability)} | "${cell(c.example)}" |`);
  return `# The capability map

<!-- Sections 2 and 3 hold every line and pointer; npm run capability-map (source repository only) draws section 1 and the README lists from them - edit the tables in plugin/attribution-brain/capability-map.md, not section 1 -->

What the brain can do, one line per ability, grouped by job. It has two uses:
section 1 is the answer to "what can you do", said for the brain in use; section
2 is the table an analysis close reads for its one capability pointer. Section 3
lists every line with the skill behind it, for the brain's own lookup; skill
names never reach the customer.

## 1. The answer to "what can you do"

"What can you do", "help", "what else can I ask", "what do you do" and their
variants get the version for the brain in use, **word for word**: a grouped
list in marketer language, one line per ability with its example, no skill
names, no rule words, ending with "${CLOSING_LINE}" This is the one place a
list of abilities is said; the briefing and the analyses stay menu-free. It is
not an analysis: no label, no warranty, no next step of its own.

When it is the session's first message, the reply before the yes is the usual
one, with the statement that the list follows; after the yes, the list stands
in place of the briefing's first beat, and one line after it offers the
briefing, word for word:

> ${BRIEFING_OFFER}

**The media-mix export is its own plugin.** A request for an export for a media-mix model gets, word for word:
"The media-mix export is its own plugin, Attribution media-mix export; install it beside this one and ask there."

### The ecommerce brain

${answerFor("ecommerce", lines)}

### The B2B brain

${answerFor("b2b", lines)}

### Either brain (while the business type is not settled)

${answerFor("both", lines)}

## 2. The capability pointers

After an analysis's next step (and after the tracking prescription when it
leads), the close may carry **at most one** pointer line: from this table's
rows for the skill that produced the analysis, the first row, in the order
listed, whose condition the read showed and whose ability the customer has not
used or asked for this session. One line, word for word, never a list, never
in the next step's place. The close's standing lines (the plan-file line,
the recap and hand-off list line, the scheduled-task line) are not pointers
and never crowd one out. A row whose offer the close already makes (its
hand-off list, its platform reconciliation) is passed over for the next row
that fits. No row fits: no pointer. The briefing takes no row from this
table: its one pointer is its keyword leak offer.

| Skill | When the read shows | Points to | The line |
|---|---|---|---|
${ptrRows.join("\n")}

## 3. Every line

| Id | Group | Brain | Skill | Ability | Example |
|---|---|---|---|---|---|
${lineRows.join("\n")}
`;
}

/** Replace the text between the markers; throws when a carrier lost its markers. */
export function withList(text: string, list: string, file: string): string {
  const i = text.indexOf(LIST_START);
  const j = text.indexOf(LIST_END);
  if (i < 0 || j < i) throw new Error(`${file}: no capability-map markers`);
  return text.slice(0, i + LIST_START.length) + "\n" + list + "\n" + text.slice(j);
}

export function buildCapabilityMap(): { map: string; carriers: number } {
  const map = capabilityMap();
  writeFileSync(MAP_FILE, map);
  const list = readmeList();
  for (const rel of LIST_CARRIERS) {
    const p = path.join(REPO_ROOT, rel);
    writeFileSync(p, withList(readFileSync(p, "utf8"), list, rel));
  }
  return { map, carriers: LIST_CARRIERS.length };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  buildCapabilityMap();
  console.log(`wrote ${docPath("capability-map")} section 1 and the list in ${LIST_CARRIERS.length} carriers`);
}
