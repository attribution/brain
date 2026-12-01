/**
 * Every rule number in the plugin folder, in every form: bare ("rule 7", "(rule 7)", "rules 10 and 11") and qualified
 * ("always-on rule N", "CLAUDE.md rule N", "SPEC §8 rule N"), each with its file, line, location, form, numbers,
 * syntax and sentence. The Part C report counts them and eval/part-c.test.ts holds the count outside golden bodies to 0.
 */
import { shippedFiles, type ShippedFile } from "./lib.js";

export type Form = "bare" | "always-on" | "claude-md" | "spec" | "list";
export type Location = "body" | "frontmatter" | "preamble" | "golden-header" | "golden-body" | "docstring" | "comment" | "code";

export type Ref = {
  id: string;
  file: string;
  line: number;
  location: Location;
  form: Form;
  text: string;
  numbers: number[];
  /** aside: a parenthetical or trailing citation the sentence reads without; inline: part of the sentence's grammar
   * ("Per rule 6, ...", "rule 12's skill line", "lives in SPEC §8 rule 3"), so deleting it breaks the sentence. */
  syntax: "aside" | "inline";
  sentence: string;
};

const SEP = String.raw`[\s>]+`;
const QUAL = String.raw`(?<qual>(?:SPEC${SEP})?§\s*8,?${SEP}|always-on(?:\.md)?(?:'s)?${SEP}|CLAUDE\.md(?:'s)?${SEP})?`;
const NUMS = String.raw`(?<nums>\d{1,2}(?:[\s>]*(?:,|and|or|\/|–|-|to)[\s>]*\d{1,2}\b)*)`;
/** A rule number: an optional qualifier, "rule" or "rules", and one or more numbers. */
export const REF_RE = new RegExp(String.raw`${QUAL}\b[Rr]ules?${SEP}${NUMS}\b(?![.,]\d)`, "g");

const LEAD_WORD = /(?:\b(?:per|see|in|under|by|of|is|are|and|the|this|that|to|from|governs|lives|ties|as|names?|with|reads?)\s*|[A-Za-z]\s)$/i;

/** Whether a reference is an aside (deleting it leaves the sentence whole) or part of the sentence's grammar. */
function syntaxOf(t: string, at: number, len: number): "aside" | "inline" {
  const after = t.slice(at + len, at + len + 3);
  if (/^'s/.test(after)) return "inline";
  const before = t.slice(Math.max(0, at - 40), at).replace(/\n[ \t]*(?:>[ \t]*)*/g, " ");
  if (LEAD_WORD.test(before)) {
    // A lead word inside the same parenthetical still reads as an aside when it only joins citations: "(SPEC §8, always-on rule 10)".
    if (!/[(,;]\s*$/.test(before) && !/\b(?:and|or)\s*$/i.test(before)) return "inline";
  }
  const open = t.lastIndexOf("(", at);
  const close = t.lastIndexOf(")", at);
  if (open > close) return "aside";
  return /[,;—–(]\s*$/.test(before) && /^[\s>]*[).;,:]/.test(t.slice(at + len, at + len + 4)) ? "aside" : "inline";
}

const formOf = (q: string | undefined): Form => (!q ? "bare" : /§/.test(q) ? "spec" : /always-on/.test(q) ? "always-on" : "claude-md");
const flat = (t: string) => t.replace(/\n[ \t]*(?:>[ \t]*)*/g, " ").replace(/\s+/g, " ").trim();

/** The location of an offset in a file: a golden's header or body, the rules file's preamble, frontmatter, code. */
function locate(f: ShippedFile, at: number): Location {
  const t = f.text;
  if (/\/examples\/[^/]+\.md$/.test(f.rel)) {
    const open = t.lastIndexOf("<!--", at);
    return open >= 0 && t.indexOf("-->", open) > at ? "golden-header" : "golden-body";
  }
  if (f.rel === "always-on.md") {
    const first = t.search(/^1\. \*\*No math/m);
    return first > at ? "preamble" : "body";
  }
  if (/SKILL\.md$/.test(f.rel)) {
    const end = t.indexOf("\n---", 4);
    return t.startsWith("---") && at < end ? "frontmatter" : "body";
  }
  if (f.rel.endsWith(".py") || f.rel.endsWith(".sh")) {
    const doc = f.rel.endsWith(".py") ? /^(?:#![^\n]*\n)?(?:#[^\n]*\n)*\s*("""|''')[\s\S]*?\1/.exec(t) : null;
    if (doc && at < doc.index + doc[0].length) return "docstring";
    const lineStart = t.lastIndexOf("\n", at) + 1;
    return t.slice(lineStart, at).includes("#") ? "comment" : "code";
  }
  return "body";
}

/** The sentence a reference sits in, line wraps joined: from the previous sentence end to the next. */
function sentenceAt(t: string, at: number, len: number): string {
  const para0 = Math.max(t.lastIndexOf("\n\n", at), 0);
  const para1 = t.indexOf("\n\n", at + len);
  const para = t.slice(para0, para1 < 0 ? t.length : para1);
  const rel = at - para0;
  const ends = /(?<=[.!?])\s+(?=[A-Z*"(`\-|])|\n\s*[-*] |\|/g;
  let a = 0;
  let b = para.length;
  for (const m of para.matchAll(ends)) {
    if (m.index! + m[0].length <= rel) a = m.index! + m[0].length;
    else if (m.index! >= rel + len) {
      b = m.index!;
      break;
    }
  }
  const s = flat(para.slice(a, b));
  return s.length > 600 ? `${flat(para.slice(Math.max(a, rel - 300), Math.min(b, rel + len + 300)))}` : s;
}

export function scan(files: ShippedFile[] = shippedFiles()): Ref[] {
  const out: Ref[] = [];
  for (const f of files) {
    let k = 0;
    for (const m of f.text.matchAll(REF_RE)) {
      const nums = [...m.groups!.nums.matchAll(/\d{1,2}/g)].map((x) => +x[0]);
      const range = /\d\s*(?:–|-|to)\s*\d/.test(m.groups!.nums);
      const numbers = range ? Array.from({ length: nums[1] - nums[0] + 1 }, (_, i) => nums[0] + i) : nums;
      const before = f.text.slice(Math.max(0, m.index! - 24), m.index!);
      const after = f.text.slice(m.index! + m[0].length, m.index! + m[0].length + 40);
      // A qualifier can follow the number ("rule 9 of the always-on block", "rule 14 in `CLAUDE.md`"), and a number can
      // name an item of another numbered list ("Reading Rule 1", "SPEC §28.2 rule 6"): neither is a bare §8 number.
      const trailing = /^[\s>]*(?:of the always-on block|in the always-on block|in `?always-on\.md`?)/.test(after) ? "always-on" : /^[\s>]*in `?CLAUDE\.md`?/.test(after) ? "claude-md" : null;
      const list = /Reading[\s>]+$/i.test(before) || /§\s*(?!8\b)\d+(?:\.\d+)*,?[\s>]+$/.test(before);
      out.push({
        id: `${f.rel}#${++k}`,
        file: f.rel,
        line: f.text.slice(0, m.index!).split("\n").length,
        location: locate(f, m.index!),
        form: list && !m.groups!.qual ? "list" : (trailing && !m.groups!.qual ? trailing : formOf(m.groups!.qual)),
        text: flat(m[0]),
        numbers,
        syntax: syntaxOf(f.text, m.index!, m[0].length),
        sentence: sentenceAt(f.text, m.index!, m[0].length),
      });
    }
  }
  return out;
}
