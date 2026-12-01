/**
 * Checks over one turn's output, which the harness's driver runs over a turn and the eval suite runs over
 * goldens and failing cases. Each returns the offending lines; [] passes.
 *
 *  - a share of spend summed across windows (step-cap.ts carries the method);
 *  - the beat 1 close carries one question mark, its heading;
 *  - an analysis label printed twice in a turn, or the recap label printed before the recap skill was read;
 *  - the same file written twice with the same content in one turn;
 *  - a scoped comparison's link without the "(opens the full report; ...)" note (the vendor ask).
 */
import { customerSurface } from "./jargon.js";
import { crossWindowShareSums } from "./step-cap.js";

export { crossWindowShareSums };

const CLOSE_HEADING = "## Before I plan, can you tell me these?";

/** Question marks on the surface of the beat 1 close beyond its heading's one. */
export function closeQuestionMarks(text: string): string[] {
  const at = text.indexOf(CLOSE_HEADING);
  if (at < 0) return [];
  let close = text.slice(at);
  const end = close.slice(CLOSE_HEADING.length).search(/^(?:## |\*\*Customer:\*\*|---$)/m);
  if (end >= 0) close = close.slice(0, CLOSE_HEADING.length + end);
  const lines = customerSurface(close).split("\n").filter((l) => l.includes("?"));
  const marks = lines.reduce((n, l) => n + (l.match(/\?/g) ?? []).length, 0);
  return marks > 1 ? lines.filter((l) => !l.startsWith(CLOSE_HEADING)).map((l) => l.trim()) : [];
}

/** An analysis label (the same words) printed more than once in one turn's text. */
export function repeatedLabels(text: string): string[] {
  const seen = new Map<string, number>();
  for (const m of text.matchAll(/\*\*Analysis: ([^*]+)\*\*/g)) seen.set(m[1].trim(), (seen.get(m[1].trim()) ?? 0) + 1);
  return [...seen].filter(([, n]) => n > 1).map(([l, n]) => `"Analysis: ${l}" printed ${n} times`);
}

type Ev = { kind: "text"; text: string } | { kind: "read"; path: string } | { kind: "write"; path: string; content: string };

function events(streamLines: string[]): Ev[] {
  const out: Ev[] = [];
  for (const line of streamLines) {
    let ev: any;
    try { ev = JSON.parse(line); } catch { continue; }
    if (ev?.type !== "assistant" || ev.parent_tool_use_id || !Array.isArray(ev?.message?.content)) continue;
    for (const c of ev.message.content) {
      if (c?.type === "text") out.push({ kind: "text", text: String(c.text ?? "") });
      if (c?.type === "tool_use" && c.name === "Read") out.push({ kind: "read", path: String(c.input?.file_path ?? "") });
      if (c?.type === "tool_use" && c.name === "Skill") out.push({ kind: "read", path: `/skills/${String(c.input?.skill ?? "")}/SKILL.md` });
      if (c?.type === "tool_use" && c.name === "Write") out.push({ kind: "write", path: String(c.input?.file_path ?? ""), content: String(c.input?.content ?? "") });
    }
  }
  return out;
}

/** Every file the brain read (Read or Skill) in a stream, in order. */
export function readPaths(streamLines: string[]): string[] {
  return events(streamLines).flatMap((e) => (e.kind === "read" ? [e.path] : []));
}

/** The recap label before the recap SKILL.md was read this turn (always-on rule 12), from the stream. */
export function labelBeforeRead(streamLines: string[], priorReads: string[] = []): string[] {
  let read = priorReads.some((p) => /\/recap\/SKILL\.md$/.test(p));
  const bad: string[] = [];
  for (const e of events(streamLines)) {
    if (e.kind === "read" && /\/recap\/SKILL\.md$/.test(e.path)) read = true;
    if (e.kind === "text" && /\*\*Analysis: recap\b/.test(e.text) && !read) bad.push("the recap label came before the recap skill was read");
  }
  return bad;
}

/** The same file written twice with the same content in one turn. */
export function duplicateWrites(streamLines: string[]): string[] {
  const seen = new Map<string, string[]>();
  const bad: string[] = [];
  for (const e of events(streamLines)) {
    if (e.kind !== "write") continue;
    const prior = seen.get(e.path) ?? [];
    if (prior.includes(e.content)) bad.push(`${e.path} written twice with the same content`);
    seen.set(e.path, [...prior, e.content]);
  }
  return bad;
}

/** A read whose audit line is a scoped get_dashboard_comparison and whose link lacks the full-report note. */
export function scopedLinksWithoutNote(text: string): string[] {
  const lines = text.split("\n");
  const bad: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (!/^\s*`?Audit: get_dashboard_comparison\b/.test(lines[i].trim().replace(/^[-*>]\s*/, ""))) continue;
    if (!/\bscope(?:d to)?\b|filter_(?:group_)?ids/.test(lines[i])) continue;
    // The read's link lines sit directly above its audit line, or on the read's own name line.
    for (let k = i - 1; k >= 0 && k >= i - 4; k--) {
      const l = lines[k];
      if (!/\[Open (?:this read|part \d+) in Attribution\]\(/.test(l)) { if (/^\s*- \*\*\[R\d+\]/.test(l)) break; continue; }
      const links = l.match(/\[Open (?:this read|part \d+) in Attribution\]\([^)]+\)(?: \(opens the full report; this read was scoped to [^)]*\))?/g) ?? [];
      for (const m of links) if (!/opens the full report/.test(m)) bad.push(m.slice(0, 60));
      if (/^\s*- \*\*\[R\d+\]/.test(l)) break;
    }
  }
  return bad;
}

/** Every check above, over one turn: its assistant text and its stream lines. */
export function turnFlags(text: string, streamLines: string[] = [], priorReads: string[] = []): string[] {
  return [
    ...crossWindowShareSums(customerSurface(text)).map((l) => `#164 shares summed across windows: ${l.slice(0, 140)}`),
    ...closeQuestionMarks(text).map((l) => `beat 1 close asks more than one question: ${l.slice(0, 120)}`),
    ...repeatedLabels(text),
    ...labelBeforeRead(streamLines, priorReads),
    ...duplicateWrites(streamLines),
    ...scopedLinksWithoutNote(text).map((l) => `scoped read's link without the full-report note: ${l}`),
  ];
}
