/**
 * Turn one `claude plugin eval` run's trace into a session file a case can resume (`context.history_file`, which the
 * harness passes to Claude Code as `--resume`). The triggering cases resume the "What can you do?" opening on a
 * saved account, so their prompt is a later message in the session: on a first message the first-contact gate runs and
 * no analysis skill is loaded, which is what the gate is for, not what a description decides.
 *
 * The trace's user and assistant events become session entries in order, chained by parentUuid, with the case's
 * prompt first. Thinking blocks are dropped (their signatures cover text this rewrites), and every path is made
 * neutral: the sandbox's folder becomes /private/tmp/eval and the plugin's folder /plugin/attribution-brain, so no
 * machine path is committed. The mocks are synthetic, so nothing from a live account is in the trace.
 *
 *   npx tsx scripts/eval-history.ts <trace.jsonl> "<the run's prompt>" <out.jsonl>
 */
import { readFileSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";

type Entry = Record<string, unknown>;

// Not inside a web address: no "://" earlier in the same run of characters. The run stops at a backslash too, so a
// path on its own line is matched in decoded text and in serialized JSON alike.
const NOT_IN_URL = "(?<!:\\/)(?<!:\\/\\/[^\\s\"'`\\\\]*)";

export function neutral(text: string): string {
  return text
    .replace(/\/private\/tmp\/e-[A-Za-z0-9]+/g, "/private/tmp/eval")
    .replace(/\/tmp\/claude-eval-[A-Za-z0-9]+/g, "/private/tmp/eval")
    .replace(new RegExp(`${NOT_IN_URL}(?:\\/[^\\s"'\`/]+)+?\\/attribution-brain(?=\\/)`, "g"), "/plugin/attribution-brain");
}

/** A committed session's neutral plugin paths, pointed at the folder a run's plugin is in. */
export function rebase(text: string, pluginDir: string): string {
  return text.replace(new RegExp(`${NOT_IN_URL}\\/plugin\\/attribution-brain\\/`, "g"), () => `${pluginDir}/`);
}

export function toSession(traceLines: string[], prompt: string): Entry[] {
  const sessionId = randomUUID();
  const base = { isSidechain: false, userType: "external", cwd: "/private/tmp/eval/home/cwd", sessionId, version: "2.1.316" };
  const out: Entry[] = [];
  let parent: string | null = null;
  const push = (type: string, message: unknown, timestamp: string) => {
    const uuid = randomUUID();
    out.push({ ...base, parentUuid: parent, type, uuid, timestamp, message });
    parent = uuid;
  };
  push("user", { role: "user", content: prompt }, "2026-11-03T00:00:00.000Z");
  for (const line of traceLines) {
    let e: Entry;
    try { e = JSON.parse(line); } catch { continue; }
    if (e.type !== "user" && e.type !== "assistant") continue;
    if (e.parent_tool_use_id) continue; // a subagent's events stay out of the main thread
    const message = JSON.parse(neutral(JSON.stringify(e.message))) as { content?: unknown };
    if (Array.isArray(message.content)) {
      message.content = message.content.filter((c: { type?: string }) => c.type !== "thinking" && c.type !== "redacted_thinking");
      if ((message.content as unknown[]).length === 0) continue;
    }
    push(e.type as string, message, String(e.timestamp ?? "2026-11-03T00:00:01.000Z"));
  }
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [trace, prompt, outPath] = process.argv.slice(2);
  const entries = toSession(readFileSync(trace, "utf8").split("\n"), prompt);
  writeFileSync(outPath, entries.map((x) => JSON.stringify(x)).join("\n") + "\n");
  console.log(`${entries.length} entries to ${outPath}`);
}
