/**
 * The translation layer (output-formatting.md, "Two layers").
 *
 * customerSurface() strips the exempt zones from an output: `Audit:` lines,
 * `started report polling:` lines, the lens-gap admin hand-off block (the
 * blockquote that follows a line asking the reader to forward it to whoever
 * manages their Attribution account), stored links that carry their full
 * report call, HTML comments, and fenced code blocks (file previews such as an
 * export's CSV, which are data, not prose).
 * bannedOnSurface() returns every banned-lexicon hit left on the surface.
 */

/** A line about the brain's own steps, files or formatting ("Checking ...", "Planning ...", "fixing that"). */
export const BRAIN_STEPS =
  /\b(?:Checking|Planning|Setting up|Loading|Preparing|Reviewing)\b[^.\n]{0,60}\b(?:steps?|structure|wording|format(?:ting)?|response|routine|orientation|skills?|instructions?|template)\b|\bfixing that\b|\bstray (?:apostrophe|character|quote)\b|\b(?:empty|blank) '?[a-z ]+'? cell\b|\bI'll load\b|\bthe brain's orientation\b/i;

export const BANNED: { label: string; re: RegExp }[] = [
  { label: "view / saved view", re: /\b(saved )?views?\b/i },
  { label: "lookback window", re: /\blook-?back\b/i },
  { label: "look-forward / Marketer Spend", re: /\blook-forward\b|\bMarketer Spend\b/i },
  { label: "backward / attribution type", re: /\bbackward\b|\battribution type\b/i },
  { label: "model name: linear", re: /\blinear\b/i },
  { label: "model identifiers", re: /\b(first_touch|last_touch|time_decay|position_based)\b|\btime decay\b|\bposition-based\b/i },
  { label: "internal event names", re: /\bOrder Paid\b|\b(Won Deal|New Opportunity|Demo Booked|Deal Created|Opportunity Stage) \(synthetic\)|\bDeal: [A-Z]|\bLifecycle Stage: /i },
  { label: "revenue group / traffic setting / cutoff event", re: /\brevenue group\b|\btraffic (setting|rule|option)\b|\bcutoff event\b/i },
  { label: "filter tree", re: /\bfilter tree\b/i },
  // "Attribution MCP" is the connector's own name in the Claude app, the label the customer clicks.
  { label: "MCP", re: /(?<!\bAttribution )\bMCP\b/ },
  { label: "report / view IDs", re: /\breport[_ ]id\b|\bview[_ ]id\b|dashboard_report_id/i },
  // Raw look-forward scope identifiers (say what the setting does).
  { label: "scope identifiers", re: /\blook_forward_scope\b|\bdate_range\b|\blook-forward scope\b/i },
  // Analyst words. Say "judge by", "line", "the minimum", "change",
  // "flipped from profit to loss", "not final yet", "the same way of counting", "match up", "tracking setup",
  // "checked across several reads", "a summary channel that re-counts others".
  { label: "adjudicate", re: /\badjudicat\w*/i },
  { label: "leaf / leaves / terminal units", re: /\bleaf\b|(?<!\b(?:[Tt]hat|[Ww]hich|[Ii]t|[Tt]his|[Ww]hat|[Ss]till|[Aa]lso) )\bleaves\b(?!\s+(?:(?:you|us|one|two|a|an|the|no|only|just|room)\b|\$|\d))|\bterminal (?:units?|leaf)\b/i },
  { label: "materiality", re: /\bmateriality\b/i },
  { label: "operand", re: /\boperands?\b/i },
  { label: "provenance", re: /\bprovenance\b/i },
  { label: "delta / Δ", re: /Δ|\bdeltas?\b/i },
  { label: "sign-flip", re: /\bsign-?flips?\b/i },
  { label: "verdict-eligible / rung / Signal 1-2", re: /\bverdict-eligible\b|\brungs?\b|\bSignal [12]\b/i },
  { label: "provisional", re: /\bprovisional\b/i },
  { label: "same basis", re: /\bsame basis\b/i },
  { label: "reconcile", re: /\breconcil\w*/i },
  { label: "instrumentation", re: /\binstrumentation\b/i },
  { label: "triangulate", re: /\btriangulat\w*/i },
  { label: "rollup", re: /\broll-?ups?\b/i },
  // Rule 13: any config field or tool name (snake_case) is translated on the surface. The MMM export's
  // CSV column names are data the modelers key on (week_start), so they stay.
  { label: "snake_case field or tool name", re: /(?<![=?&/#.-])\b(?!week_start\b)[a-z]+(?:_[a-z0-9]+)+\b(?![=/])/ },
  { label: "skill or doc file names", re: /\bshared\/[a-z-]+|\bsmall-n-verdict-suppression\b/i },
  // The library's own words. Framework rules are cited in plain words everywhere, codes in the
  // audit line only (always-on rule 13 amended); a calculated figure reads "the brain's calculation"; plan-file
  // statuses read in plain words (config-resolution, Plain words in the file).
  { label: "framework code", re: /\bDF-[A-Z]+\b/ },
  // The URL goes in an "Open this read in Attribution" link.
  { label: "raw polling string", re: /started report polling/i },
  { label: "brain-derived / code tool", re: /\bbrain-derived\b|\bcode tool\b/i },
  // A fractional count reads "about N orders" on the surface; "N orders' worth" survives only
  // inside the once-per-session explainer ("6.7 orders means roughly 6 to 7 orders' worth of credit").
  // Exact - the explainer is "<n> orders means about|roughly <m> (to|-) <k> orders' worth"; any other
  // "N orders' worth" is a hit ("24.333 of 511 orders' worth of credit", "a baseline of 607 orders' worth").
  { label: "N orders' worth on the surface", re: /(?<!\bmeans (?:about|roughly) (?:[\d.]+(?: to |\s?[–-]\s?))?)\b\d[\d.,]*\s+(?:won\s+)?(?:orders|deals|sales)' worth\b/i },
  // A change reads as its two ends; the expression lives in the audit line.
  { label: "math notation for a change", re: /\|\s*-?[\d,.]+\s*[−-]\s*-?[\d,.]+\s*\|\s*÷/ },
  { label: "plan-file status key", re: /\bBUYER-ATTESTED\b|\bDATA-VERIFIED\b|\badjudicated-(?:kept|reversed|inconclusive)\b/ },
  // The study is never narrated ("Working through a staged review of the data pipeline.").
  { label: "pipeline (machinery) / staged review", re: /\b(?:data|analysis|reporting|study|review) pipelines?\b|\bstaged review\b/i },
  // The brain's own steps, files or formatting never reach the surface. The 1.1.0 spot-check's lines and
  // their shapes: "Checking the briefing steps for the required opening wording.", "Planning the structure of an
  // upcoming briefing response.", "Setting up a morning check-in routine.", "I'll load the Attribution brain's
  // orientation ...", "The empty 'change' cell picked up a stray apostrophe; fixing that".
  { label: "the brain's own steps, files or formatting", re: BRAIN_STEPS },
];

// A DTC surface has no sales pipeline, so "pipeline" in any sense is a hit there. The B2B brain's
// sales pipeline ("deals entering your pipeline", the pipeline volume read) is the one allowed use.
export const DTC_BANNED: { label: string; re: RegExp }[] = [{ label: "pipeline on a DTC surface", re: /\bpipelines?\b/i }];

export function bannedOnDtcSurface(text: string): string[] {
  const surface = customerSurface(text);
  const hits = bannedOnSurface(text);
  for (const b of DTC_BANNED) {
    const m = surface.match(new RegExp(b.re.source, b.re.flags + "g"));
    if (m) hits.push(`${b.label}: ${[...new Set(m)].join(", ")}`);
  }
  return hits;
}

// An "Open this read in Attribution" link (with its scoped-read note) anywhere on a line.
const READ_LINK_SRC = String.raw`\[Open (?:this read|part \d+) in Attribution\]\(https?:\/\/[^)\s]+\)(?: \(opens the full report; this read was scoped to [^)]*\))?`;
const READ_LINK = new RegExp(READ_LINK_SRC);
const READ_LINK_G = new RegExp(READ_LINK_SRC, "g");

export function customerSurface(text: string): string {
  const out: string[] = [];
  const lines = text.replace(/<!--[\s\S]*?-->/g, "").split("\n");
  let inFence = false;
  let inHandoff = false;
  let handoffArmed = false;
  for (const line of lines) {
    if (/^\s*```/.test(line)) { inFence = !inFence; continue; }
    if (inFence) continue;
    const t = line.trim();
    if (/^`?Audit:/.test(t.replace(/^[-*>]\s*/, ""))) continue;
    // A read's link line is the audit layer; a raw polling string is not exempt any more.
    // The link may carry the scoped-read note, and links on the read's own name line are stripped too.
    if (/^\[Open (?:this read|part \d+) in Attribution\]\(https?:\/\/\S+\)(?: \(opens the full report; this read was scoped to [^)]*\))?$/.test(t.replace(/^[-*>]\s*/, ""))) continue;
    if (READ_LINK.test(line)) { out.push(line.replace(READ_LINK_G, "")); continue; }
    // A stored link carrying its full report call (the recap's Links list) is
    // the audit layer too: the call is there so the figure stays reproducible.
    if (/https?:\/\/\S+ - get_[a-z_]+/.test(t)) continue;
    if (/whoever manages your Attribution account:?\s*$/i.test(t)) { handoffArmed = true; out.push(line); continue; }
    if (handoffArmed && t === "") continue;
    if (handoffArmed && t.startsWith(">")) { inHandoff = true; handoffArmed = false; continue; }
    if (inHandoff && t.startsWith(">")) continue;
    inHandoff = false; handoffArmed = false;
    out.push(line);
  }
  return out.join("\n");
}

// A setup-file preview names each entry's exact value ("Your main measurement view: Net
// Revenue (view 5678)", "What counts as a sale: Order Paid"), so the view and event-name bans skip those
// entry lines. Every other ban, snake_case included, still applies to them.
const PREVIEW_EXEMPT = new Set(["view / saved view", "internal event names"]);
function withoutSetupPreviewEntries(surface: string): string {
  const out: string[] = [];
  let inPreview = false;
  for (const line of surface.split("\n")) {
    if (/(?:save|record|write)[^\n]*(?:to|in) your setup file/i.test(line)) { inPreview = true; out.push(line); continue; }
    if (inPreview && /^- [A-Z][^:\n]{2,60}: /.test(line)) continue;
    if (inPreview && line.trim() !== "") inPreview = false;
    out.push(line);
  }
  return out.join("\n");
}

export function bannedOnSurface(text: string): string[] {
  const full = customerSurface(text);
  const trimmed = withoutSetupPreviewEntries(full);
  const hits: string[] = [];
  for (const b of BANNED) {
    const surface = PREVIEW_EXEMPT.has(b.label) ? trimmed : full;
    const m = surface.match(new RegExp(b.re.source, b.re.flags.includes("g") ? b.re.flags : b.re.flags + "g"));
    if (m) hits.push(`${b.label}: ${[...new Set(m)].join(", ")}`);
  }
  return hits;
}

// ---------------------------------------------------------------------
// Briefing presentation checks (output-formatting.md,
// Briefing surface contract). Each returns the offending lines; [] passes.
// ---------------------------------------------------------------------

const TIMEFRAME = /last (full )?quarter|that quarter|this quarter|the quarter|in the quarter|in the window|over the read window|Jul 1 to Sep 30|\b20\d\d\b|\b(January|February|March|April|May|June|July|August|September|October|November|December)\b|four weeks|one month in|in the period|a month|per month|this week|\b(Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)\.? \d{1,2}\b|\blast (two )?weeks?\b|\bweek of\b/i;
// A threshold the brain applies ("at least $25", "between $100 and $500") is a setting, not a money claim.
const THRESHOLD = /\b(at least|at most|more than|less than|between|beyond|above|below|under)\s+-?\$\d|-?\$[\d,.]+ or (more|less|above|below|higher|lower)\b|\b(under|over|above|below) the \$[\d,.]+ (line|floor|threshold|cap|mark|minimum)\b/i;
// The Calculations list (and anything after it, the chat-only offer and next step) shows inputs, not claims.
const beforeCalculations = (text: string) => { const at = text.search(/^(?:#{1,3} |\*\*)?Calculations\b/m); return at < 0 ? text : text.slice(0, at); };
const MONTH = /\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/;
const CHANNEL = /Google|LinkedIn|Reddit|Partner|Organic|Webinar|Email|Direct|AI assistant|"Search - /i;
const SOURCED = /\[R\d|brain-derived|the brain's calculation|\(judgment\)/;

/** Every `- **[Rn]` read in section 1 is followed by its own full audit line (no "same ... as Rn" shorthand). */
export function readsWithoutFullAudit(text: string): string[] {
  const lines = text.split("\n");
  const bad: string[] = [];
  lines.forEach((l, i) => {
    if (!/^- \*\*\[R\d+\]/.test(l)) return;
    // The read's link lines sit directly under its name, then its audit line.
    let k = i + 1;
    while (/^\s*\[Open (?:this read|part \d+) in Attribution\]\(/.test(lines[k] ?? "")) k++;
    const next = (lines[k] ?? "").trim();
    if (!next.startsWith("`Audit: ") || /same [^`·]*as R\d/i.test(next)) bad.push(l);
  });
  return bad;
}

const proseLines = (text: string) =>
  customerSurface(text).split("\n").filter((l) => l.trim() && !l.trim().startsWith("|") && !/^#/.test(l.trim()));

const TIMEFRAME_OR_Q = new RegExp(`${TIMEFRAME.source}|\\bQ[1-4]\\b`, "i");

/**
 * Every sentence carrying a dollar figure names its timeframe, unless its line opens with a bold
 * lead-in that names the period (per sentence, not per line). A table names its period in
 * its header row, its caption (the line above), or each money row's own date.
 */
export function moneyWithoutTimeframe(full: string): string[] {
  const text = beforeCalculations(full);
  const bad: string[] = [];
  // A list item under a dated heading inherits its period; a sentence that only shows a
  // calculation's inputs ("÷", "+", brain-derived) inherits the period of the sentence it explains.
  let datedHeading = false;
  // A nested list item inherits the period of any parent item that names one.
  const datedParents: { indent: number; dated: boolean }[] = [];
  for (const l of customerSurface(text).split("\n")) {
    const t = l.trim();
    if (!t || t.startsWith("|") || /^#/.test(t)) continue;
    const body = l.replace(/^\s*>\s?/, "");
    const isItem = /^\s*(?:[-*]|\d+\.)\s/.test(body);
    const indent = (body.match(/^\s*/) ?? [""])[0].length;
    const lead = (l.match(/^\s*(?:[-*>]\s*)*\*\*([^*]+)\*\*/) ?? ["", ""])[1];
    // A plain intro line ending in a colon that names its period ("Comparing Sep 30-Oct 6 with
    // Sep 23-29 [R5]:") dates the list beneath it, like a bold lead-in.
    if (!isItem) { datedHeading = TIMEFRAME_OR_Q.test(lead) || (/:\s*$/.test(t) && TIMEFRAME_OR_Q.test(t)); datedParents.length = 0; }
    let inherited = false;
    if (isItem) {
      while (datedParents.length && datedParents[datedParents.length - 1].indent >= indent) datedParents.pop();
      inherited = datedParents.some((p) => p.dated);
      datedParents.push({ indent, dated: TIMEFRAME_OR_Q.test(l) });
    }
    if (!/\$\d/.test(l)) continue;
    if (TIMEFRAME_OR_Q.test(lead) || (isItem && datedHeading) || inherited) continue;
    for (const sen of l.split(/(?<=[.!?])\s+(?=[A-Z*"(\[])/)) {
      if (!/\$\d/.test(sen) || TIMEFRAME_OR_Q.test(sen)) continue;
      if (/[÷+]/.test(sen) && /brain-derived|the brain's calculation/.test(sen)) continue;
      if (THRESHOLD.test(sen) && !/\[[RDL]\d/.test(sen)) continue;
      bad.push(sen.trim());
    }
  }
  const lines = customerSurface(text).split("\n");
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].trim().startsWith("|") || (i > 0 && lines[i - 1].trim().startsWith("|"))) continue;
    let j = i;
    while (j < lines.length && lines[j].trim().startsWith("|")) j++;
    const table = lines.slice(i, j);
    const caption = lines.slice(Math.max(0, i - 3), i).join(" ");
    if (TIMEFRAME_OR_Q.test(table[0]) || TIMEFRAME_OR_Q.test(caption)) continue;
    for (const row of table.slice(2)) if (/\$\d/.test(row) && !TIMEFRAME_OR_Q.test(row)) bad.push(row.trim());
  }
  return bad;
}

/** No cohort-age codes (M1, "median M3") in the brain's own words; quoted server text is exempt. */
export function cohortAgeCodes(text: string): string[] {
  return customerSurface(text).split("\n")
    .map((l) => l.replace(/"[^"]*"/g, '""'))
    .filter((l) => /\bM\d{1,2}\b/.test(l));
}

/** Sections 3-4: a line naming a channel, a figure or a month cites a read, is brain-derived, or is labeled judgment. */
export function unsourcedClaims(text: string): string[] {
  const s = text.indexOf("## 3. ");
  const e = text.indexOf("## 5. ");
  if (s < 0 || e < 0) return [];
  // Headings and table captions (a bold lead-in ending in a colon, inside or after the bold)
  // carry no claim; list items under a heading that cites its read inherit that citation.
  const HEADING = /^\s*(?:[-*>]\s*)*\*\*[^*]+\*\*[^.!?]*:\s*(?:\*\*)?\s*$|^\s*(?:[-*>]\s*)*\*\*[^*]+:\*\*\s*$/;
  let citedHeading = false;
  const kept: string[] = [];
  // The beat 1 close, the customer's reply and beat 2's opening line are not data claims.
  const span = text.slice(s, e);
  const c0 = span.indexOf("## Before I plan, can you tell me these?");
  const c1 = span.indexOf("## 4. ");
  const claims = c0 >= 0 && c1 > c0 ? span.slice(0, c0) + span.slice(c1) : span;
  for (const l of proseLines(claims)) {
    const isItem = /^\s*(?:>\s*)?(?:[-*]|\d+\.)\s/.test(l);
    if (!isItem) citedHeading = HEADING.test(l) && SOURCED.test(l);
    if (/^\*The "Paid Traffic" row/.test(l.trim()) || HEADING.test(l) || (isItem && citedHeading)) continue;
    kept.push(l);
  }
  return kept
    .filter((l) => /\d|\$/.test(l.replace(/\b(1|2|3|4|5|6|7)\. /, "")) || MONTH.test(l) || CHANNEL.test(l))
    .filter((l) => !SOURCED.test(l));
}

/** D8: "won revenue" (or closed-won / deal-won) anywhere in customer text, labels exempt, unless verified. */
/** The B2B goal's question and its read-back line, exempt from D8: a goal is a choice, not a revenue figure. */
export const B2B_GOAL_LINE = /What matters most right now: pipeline volume, won revenue, or cost per deal|^\s*- goal: (?:pipeline volume|won revenue|cost per deal|blended)\b/;

export function unverifiedWonRevenue(text: string): string[] {
  return customerSurface(text).split("\n")
    .filter((l) => !/Analysis:/.test(l) && !/built from:/.test(l) && !/I don't call it (closed-won |won )?revenue/.test(l))
    // The B2B goal names a choice the customer makes, not a figure ("pipeline volume, won revenue, or cost per deal").
    .filter((l) => !B2B_GOAL_LINE.test(l))
    // A quoted mention ("So I never call it "won revenue"") is a disclosure, not a use.
    .map((l) => l.replace(/["'\u201c\u2018](closed-won |deal-won |won )revenue[.,]?["'\u201d\u2019]/gi, ""))
    .filter((l) => /\b(closed-won|deal-won|won)[- ]revenue\b/i.test(l));
}

/**
 * Plan consistency: when the box names a prerequisite that must come "before the test",
 * no how-to may start a test on a date without saying it starts after (or once) that prerequisite.
 */
export function planPrerequisiteConflicts(text: string): string[] {
  const s5 = text.indexOf("## 5. "), s6 = text.indexOf("## 6. "), s7 = text.indexOf("## 7. ");
  if (s5 < 0 || s6 < 0) return [];
  const box = text.slice(s5, s6);
  if (!/before (the|any|this) test (starts|begins)/i.test(box)) return [];
  return text.slice(s6, s7 < 0 ? undefined : s7).split("\n")
    .filter((l) => /\bstart(s|ing)?\b[^.]{0,40}(\b20\d\d-\d\d-\d\d\b|Monday|Tuesday|Wednesday|Thursday|Friday|today|now)/i.test(l))
    .filter((l) => !/\b(after|once)\b/i.test(l));
}

/** Every admin hand-off block's item ends with the offer of the exact steps in Attribution. */
export function handoffsWithoutAttributionOffer(text: string): string[] {
  const lines = text.split("\n");
  const bad: string[] = [];
  lines.forEach((l, i) => {
    if (!/whoever manages your Attribution account:?\s*$/i.test(l.trim())) return;
    const after = lines.slice(i + 1, i + 12);
    const end = after.findIndex((x) => /^(\*\*\d+\.|- \*\*|## )/.test(x.trim()) && !/^>/.test(x.trim()));
    const scope = (end < 0 ? after : after.slice(0, end)).join("\n");
    if (!/exact steps in [^.\n]*Attribution, ask me\./.test(scope)) bad.push(l.trim());
  });
  return bad;
}

/**
 * Working lines after the yes: the opening line, then short plain progress notes. Returns
 * the lines that talk machinery (skills, rules, reports by name, "reading the brain's") or pre-state a
 * finding. A "21 of 52" progress count is allowed.
 */
export function workingLineViolations(lines: string[]): string[] {
  const MACHINERY = /\bskills?\b|\brules?\b|\breading the brain|\[R\d|\bR\d\b|get_[a-z_]+|\bviews?\b|\blookback\b|\bcohort/i;
  const FINDING = /\$\d|\d%|\d(\.\d+)?x\b|\b(paying back|not paying|losing|isn't working|not working|winner|wasted|zero return)\b/i;
  return lines.slice(1).filter((l) => MACHINERY.test(l) || BRAIN_STEPS.test(l) || FINDING.test(l) || l.length > 140);
}

/** After the opening working line, the only working line is the fixed progress line. */
export const PROGRESS_LINE = /^\d+ reads? issued; waiting on Attribution$/;
export function progressLineViolations(lines: string[]): string[] {
  return lines.slice(1).filter((l) => !PROGRESS_LINE.test(l.trim()));
}

/** The identity reply may carry the customer's own login ("signed in as ..."), never another address. */
export function identityEmailViolations(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g)) {
    const before = text.slice(Math.max(0, (m.index ?? 0) - 20), m.index);
    if (!/signed in as\s*$/i.test(before)) out.push(m[0]);
  }
  return out;
}

/** A Plan line in customer text re-runs "on the same basis as [Rn]"; it never names the view, model or event. */
export function planLinesNamingSetup(text: string): string[] {
  return text.split("\n").filter((l) => /\*\*Plan\*\* - judge by:/.test(l)).filter((l) => bannedOnSurface(l).length > 0);
}

/** A briefing reply opens with its label: the first non-empty line is the "Analysis:" label. */
export function briefingPreamble(reply: string): string | null {
  const first = reply.split("\n").map((l) => l.trim()).find((l) => l.length > 0) ?? "";
  return /^(>\s*)?\*\*Analysis: /.test(first) ? null : first;
}

/** Sales-team words on an ecommerce surface, assumption reason clauses included. */
export const B2B_ON_DTC = /\b(deals?|pipelines?|closed-won|opportunit(?:y|ies)|sales cycles?|SQLs?|MQLs?)\b/gi;
export function b2bWordsOnDtcSurface(text: string): string[] {
  return customerSurface(text).split("\n").filter((l) => { B2B_ON_DTC.lastIndex = 0; return B2B_ON_DTC.test(l); }).map((l) => l.trim());
}

/**
 * Share words ("most of", "the majority", "nearly all", "the bulk of", "over half") claiming a share
 * of money, orders or traffic, in a sentence with no brain-derived calculation ([D] key, "brain-derived", "code tool").
 * A ranking word about one row ("Email fell the most") is not a share claim.
 */
// "a large part of" / "a big share of" / "much of" join; "the most <x> of any" is a ranking, not a share.
const SHARE = /\b(most of|(?<!the )most (?:[A-Z][a-z]+'s )?(?:profit|revenue|spend|orders|sales|traffic|visits|credit|conversions)|the majority|majority of|nearly all|almost all|the bulk of|the lion's share|over half|more than half|an? (?:large|big|good|major|sizable) (?:part|share|chunk|portion) of|(?<!how |as |so |too )much of)\b/i;
export function shareWordsWithoutCalc(full: string): string[] {
  const text = beforeCalculations(full);
  const bad: string[] = [];
  for (const l of customerSurface(text).split("\n")) {
    for (const sen of l.split(/(?<=[.!?])\s+(?=[A-Z*"(\[])/)) {
      if (!SHARE.test(sen.replace(/"[^"]*"/g, '""'))) continue;
      if (/\[D\d+\]|brain-derived|code tool|the brain's calculation/i.test(sen)) continue;
      bad.push(sen.trim());
    }
  }
  return bad;
}

/**
 * A recap's [D] keys: the Calculations list runs D1, D2, D3 ... with no gaps, every listed key is
 * cited above it, and every cited key is listed. Returns the problems; [] passes.
 */
export function calcKeyProblems(text: string): string[] {
  const at = text.search(/^(?:#{1,3} |\*\*)?Calculations\b/m);
  if (at < 0) return /\[D\d+\]|\bD\d+:/.test(text) ? ["[D] keys with no Calculations list"] : [];
  const body = text.slice(0, at);
  const listed = [...text.slice(at).matchAll(/^- (?:\*\*)?\[?D(\d+)\]?(?:\*\*)?:?\s/gm)].map((m) => Number(m[1]));
  const cited = new Set([...body.matchAll(/\[D(\d+)\]/g)].map((m) => Number(m[1])));
  const out: string[] = [];
  listed.forEach((n, i) => { if (n !== i + 1) out.push(`Calculations key D${n} at position ${i + 1} (expected D${i + 1})`); });
  for (const n of listed) if (!cited.has(n)) out.push(`D${n} listed but never cited`);
  for (const n of cited) if (!listed.includes(n)) out.push(`D${n} cited but not listed`);
  return out;
}

// "holdout" and "incrementality" stay, explained in plain words the first time
// each appears. Returns the term families whose first surface use carries no explanation in that line
// or the next.
const FIRST_USE: { term: string; re: RegExp; explain: RegExp }[] = [
  { term: "holdout", re: /\bholdouts?\b/i, explain: /away from the ads as a comparison/i },
  { term: "incrementality", re: /\bincremental(?:ity)?\b/i, explain: /the sales the (?:ads|spend) actually caused/i },
];
export function unexplainedFirstUse(text: string): string[] {
  const lines = customerSurface(text).split("\n");
  const bad: string[] = [];
  for (const f of FIRST_USE) {
    const i = lines.findIndex((l) => f.re.test(l));
    if (i < 0) continue;
    const window = `${lines[i]} ${lines[i + 1] ?? ""}`;
    if (!f.explain.test(window)) bad.push(`${f.term}: ${lines[i].trim()}`);
  }
  return bad;
}

// A ledger test entry's "judged on" field, read under its current label or the
// pre-Run-13.1 label "adjudicating metric", so saved plans still load.
export function ledgerJudgedOn(entry: string): string | null {
  const m = entry.match(/^- (?:judged on|adjudicating metric): (.+)$/m);
  return m ? m[1].trim() : null;
}

// Payback ruled out because of a setting the cohort report ignores (the view's
// conversion event or event property filter). Returns the offending lines; [] passes.
export function paybackRuledOutByIgnoredSetting(text: string): string[] {
  const NONE = /(?:none of your (?:lenses|views|reads)|no (?:lens|view)|can't (?:say|read|show)) [^.\n]*(?:pay ?back|spend months?|what (?:a|each) month's spend)/i;
  const IGNORED = /\b(?:form submissions?|conversion event|counts? (?:corporate )?form|page filter|page title|event property|products? only|only [^.\n]{0,40}products?)\b/i;
  return customerSurface(text).split("\n").filter((l, i, all) => NONE.test(l) && (IGNORED.test(l) || IGNORED.test(all[i + 1] ?? "")));
}

// A setup-file preview names each entry in plain words with its exact value; the raw
// file text appears only on request. Returns the snake_case keys found in the preview; [] passes.
export function snakeCaseInConfigPreview(preview: string): string[] {
  return [...preview.matchAll(/\b[a-z][a-z0-9]*(?:_[a-z0-9]+)+\b/g)].map((m) => m[0]);
}

// A product named from event names. A vendor name on the surface that the customer
// never typed is an inference from names (always-on rule 14). Returns the names; [] passes.
const PRODUCTS = /\b(HubSpot|Salesforce|Marketo|Pardot|Pipedrive|Shopify|WooCommerce|BigCommerce|Klaviyo|Mailchimp|Stripe|Zoho)\b/g;
export function productsNamedFromEvents(brain: string, customer: string): string[] {
  const said = new Set([...customer.matchAll(PRODUCTS)].map((m) => m[1].toLowerCase()));
  return [...customerSurface(brain).matchAll(PRODUCTS)].map((m) => m[1]).filter((p) => !said.has(p.toLowerCase()));
}

// A from/to comparison names both ends. Returns each clause that says "from <figure>"
// with no "to <figure>" after it; [] passes.
export function comparisonsMissingTo(text: string): string[] {
  const FIG = String.raw`(?:about |roughly |nearly )?(?:-?\$[\d,.]*\d[kKmM]?|[\d,.]*\d%)`; // money or a share, not a date
  return customerSurface(text)
    .split(/(?<=[.;!?])\s+|\n+|,\s*(?:while|and|but)\s+|\s+(?:while|whereas)\s+/)
    .filter((c) => new RegExp(String.raw`\bfrom ${FIG}`).test(c) && !new RegExp(String.raw`\bfrom ${FIG}[^.;]*?\bto ${FIG}`).test(c));
}

// Any hold beats a test. A plan item that holds lines (or their parents) for a check,
// and a later item that tests one of them, is a contradiction. Items: what each holds, and each test's
// line with its parents. Returns "<test line> (held by item N)"; [] passes.
export type PlanItem = { n: number; holds?: string[]; test?: { line: string; parents: string[] } };
export function testsOnHeldLines(items: PlanItem[]): string[] {
  const held = new Map<string, number>();
  for (const it of items) for (const h of it.holds ?? []) held.set(h, it.n);
  return items.filter((it) => it.test).flatMap((it) => {
    const hit = [it.test!.line, ...it.test!.parents].find((x) => held.has(x));
    return hit ? [`${it.test!.line} (held by item ${held.get(hit)})`] : [];
  });
}

/**
 * Figures not shown in the Attribution dashboard (the fixed list: CAC and CAC (New),
 * the cohort trend %, a Summary's top profit drivers and drains, a comparison Summary's top profit gains and
 * drops, the paid-back count, the median payback age) carry, at their first appearance on the surface,
 * "computed by Attribution's reporting connection, not by the brain; not shown in the Attribution dashboard"
 * (the wording must not read as the brain's own calculation). Break-Even age is on the
 * dashboard (the BE column on the cohort page) and is not on the list. Returns the first unlabeled line, or []
 * when labeled (or when none appears). The analysis label line is not a figure. The first-time purchasers
 * figures are reported everywhere except where the one skill that reads them, new-vs-returning-split, speaks
 * (always-on rule 2): pass allowFirstTime for its output, which is held to the label instead.
 */
export const CONNECTION_ONLY = /\bpayback age\b|\bpaid back\b|\bprofit (?:drivers|drains|gains|drops)\b|\btop three profit\b|\bCAC\b/i;
/** The fixed list in output-formatting's words, for the skill-text test. */
export const FIXED_DASHBOARD_HIDDEN = ["CAC", "CAC (New)", "trend percentage", "top profit drivers and drains", "top profit gains and drops", "paid-back count", "median payback age"];
export const CONNECTION_LABEL = "computed by Attribution's reporting connection, not by the brain; not shown in the Attribution dashboard";
export const FIRST_TIME_FIGURES = /CAC \(New\)|First-Time ROAS|first-time CAC|first-time share/i;
/** With the served "Not in the Attribution dashboard:" note, the note is quoted and this phrase said once per output. */
export const CONNECTION_ONCE = "computed by Attribution's reporting connection, not by the brain";
export const SERVED_NOTE = /"Not in the Attribution dashboard:[^"]*"/;
export function unlabeledConnectionFigures(text: string, allowFirstTime = false): string[] {
  const lines = customerSurface(text).split("\n").filter((l) => !/^\s*(?:>\s*)?\*\*Analysis:|^Analysis:/.test(l));
  const surface = lines.join("\n");
  if (SERVED_NOTE.test(surface) && surface.split(CONNECTION_ONCE).length - 1 === 1) return [];
  const bad = allowFirstTime ? [] : lines.filter((l) => FIRST_TIME_FIGURES.test(l)).map((l) => `first-time figure: ${l.trim().slice(0, 100)}`);
  const flatText = lines.join("\n");
  const first = lines.findIndex((l) => CONNECTION_ONLY.test(l));
  if (first < 0) return bad;
  const upTo = lines.slice(0, first + 3).join(" ").replace(/\s+/g, " ");
  if (!upTo.includes(CONNECTION_LABEL)) bad.push(lines[first].trim().slice(0, 120));
  void flatText;
  return bad;
}
