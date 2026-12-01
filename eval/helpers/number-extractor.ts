/**
 * Extracts metric-looking numeric tokens from a markdown string.
 *
 * Used by the no-math regression guard: every numeric token in a skill's
 * golden output MUST also appear in the source fixture's response markdown.
 *
 * Recognizes: money ($1,234.56, -$500), percentages (3.36%), counts
 * with commas (10,089), bare decimals (4.417), and floats. Pre-strips
 * date patterns (YYYY-MM-DD) so dates don't fragment into year/month/day
 * tokens.
 *
 * Normalization: strips the leading $ and thousands commas so that
 * "$1,234.56" and "1234.56" compare equal. The percent sign is preserved
 * (it's part of the value's identity).
 */

const DATE_RE = /\b\d{4}-\d{2}-\d{2}\b/g;
const TIME_RE = /\b\d{1,2}:\d{2}(?::\d{2})?\b/g;
// Number = optional sign + optional $ + (either comma-separated thousands
//   groups [1-3 digits then ,3 digits one or more times] OR continuous digits)
//   + optional .decimal + optional %.
// The first alternative requires at least one comma so we never match a
// stray trailing comma in prose ("Visits 421, ..." → "421", not "421,").
const NUMBER_RE = /-?\$?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?%?/g;

export function extractNumericTokens(text: string): Set<string> {
  const stripped = text.replace(DATE_RE, " ").replace(TIME_RE, " ");
  const matches = stripped.match(NUMBER_RE) ?? [];
  const tokens = matches
    .map(normalizeNumberToken)
    .filter((t) => t !== null) as string[];
  return new Set(tokens);
}

function normalizeNumberToken(raw: string): string | null {
  let t = raw.trim();
  if (!t) return null;

  // Drop bare integers without commas or decimal/percent — too noisy
  // (page numbers, ranks, counts <1000 that aren't formatted). Real
  // metrics either format with commas or carry a $/decimal/%.
  const hasFormatting = /[\$,.\%]/.test(t);
  if (!hasFormatting) {
    return null;
  }

  // Note whether this is a percentage (preserve in canonical form).
  const isPercent = t.endsWith("%");

  // Strip $ and commas and trailing % for parseFloat.
  const stripped = t.replace(/[\$,\%]/g, "");
  if (!/\d/.test(stripped)) return null;

  // Parse to a number to normalize trailing zeros: "$11,500" and "$11,500.00"
  // both → 11500 → "11500". Without this, the no-math test fails on
  // formatting differences between sources (user-pasted "$11,500" vs
  // golden's "$11,500.00").
  const n = parseFloat(stripped);
  if (!Number.isFinite(n)) return null;

  return n.toString() + (isPercent ? "%" : "");
}

/**
 * For test ergonomics: returns the set of tokens in `golden` that do NOT
 * appear in ANY of the provided sources. Empty means every golden number
 * traces; non-empty means a no-math violation. Multiple sources are
 * unioned (a number is "traced" if it appears in any one of them).
 */
export function untracedTokens(
  golden: string,
  ...sources: string[]
): Set<string> {
  const g = extractNumericTokens(golden);
  const allowed = new Set<string>();
  for (const s of sources) {
    for (const t of extractNumericTokens(s)) allowed.add(t);
  }
  const missing = new Set<string>();
  for (const t of g) if (!allowed.has(t)) missing.add(t);
  return missing;
}
