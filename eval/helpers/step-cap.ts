/**
 * A share of spend is computed on one window and one denominator.
 *
 * The reference method the step-cap check states (decision-framework.md, DF-STEP "One window, one
 * denominator"): each share checked against the cap names its window and denominator; shares on different
 * windows or denominators are never added, and the brain says "these shares are on different windows and
 * cannot be added". A combined check re-reads the lines on one window first and computes once.
 *
 * The error this catches: a recap that says "the three pauses move 5.42% of spend" by adding a 90-day keyword
 * share to two 30-day shares. Everything named in the tests is synthetic.
 */

export const REFUSAL = "these shares are on different windows and cannot be added";

export type ShareItem = {
  line: string;
  spend: number;
  window: { start: string; end: string };
  denominator: { label: string; value: number };
};

export type CombinedShare =
  | { ok: true; share: number; window: { start: string; end: string }; denominator: { label: string; value: number } }
  | { ok: false; refusal: string; items: { line: string; share: number; window: string }[] };

const windowKey = (w: { start: string; end: string }) => `${w.start}→${w.end}`;

/** One combined share when every item shares a window and a denominator; the refusal otherwise. */
export function combinedStepShare(items: ShareItem[]): CombinedShare {
  const windows = new Set(items.map((i) => windowKey(i.window)));
  const denoms = new Set(items.map((i) => `${i.denominator.label}=${i.denominator.value}`));
  if (windows.size === 1 && denoms.size === 1) {
    const spend = items.reduce((a, b) => a + b.spend, 0);
    return { ok: true, share: (100 * spend) / items[0].denominator.value, window: items[0].window, denominator: items[0].denominator };
  }
  return {
    ok: false,
    refusal: REFUSAL,
    items: items.map((i) => ({ line: i.line, share: (100 * i.spend) / i.denominator.value, window: windowKey(i.window) })),
  };
}

/** The surface sentence for a combined check (the shape the briefing, keyword report and recap use). */
export function stepCapSentence(items: ShareItem[], cap: number): string {
  const r = combinedStepShare(items);
  if (r.ok) {
    const s = r.share.toFixed(1);
    const side = r.share > cap ? "over" : "under";
    return `Together these tests move ${s}% of ${r.denominator.label}, ${r.window.start} to ${r.window.end} (the brain's calculation), ${side} the ${cap}% cap on how much spend moves at once.`;
  }
  const each = r.items.map((i) => `${i.line} ${i.share.toFixed(2)}% (${i.window.replace("→", " to ")})`).join("; ");
  return `I can't give one combined figure: ${r.refusal}. Each on its own window: ${each}. I'll re-read them on one window before checking them together against the cap.`;
}

const WINDOW_WORDS = /\b(\d+)[- ]day\b|\b(\d+) days\b/gi;

/**
 * The driver's sweep: a line that adds two or more percentages ("0.64% ... + 3.21% ... + 1.47%") while naming
 * more than one window length ("90-day", "30-day") is a cross-window sum. Returns the offending lines.
 */
export function crossWindowShareSums(text: string): string[] {
  const bad: string[] = [];
  for (const line of text.split("\n")) {
    // Two percentages joined by a plus ("0.64% ... + 3.21%"), not a threshold beside a date sum.
    if (!/\d%[^+\n]{0,100}\+[^%\n]{0,100}\d[\d.,]*%/.test(line)) continue;
    const lens = new Set([...line.matchAll(WINDOW_WORDS)].map((m) => m[1] ?? m[2]));
    if (lens.size > 1 || /windows of different length|different windows[^.]*added|added as an approximate/i.test(line)) bad.push(line.trim());
  }
  return bad;
}
