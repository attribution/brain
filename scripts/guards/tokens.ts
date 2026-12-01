/**
 * The tokens mode (Part D, "Measurement for every step"): counts the files each measured run reads with the
 * token-counting endpoint and prints them beside the words. Local only: it needs ANTHROPIC_API_KEY, so CI reports
 * words (npm run part-c) and each pull request records the counts this prints.
 *   npm run audit-tokens                          # count with the default model
 *   npm run audit-tokens -- --model <model id>    # count with another model
 */
import path from "node:path";
import { PLUGIN_DIR, mdTable, shippedFiles, stripLocationNote } from "./lib.js";
import { graph, loads } from "./size-and-deps.js";

const DEFAULT_MODEL = "claude-opus-5-5";
const BRIEFING_NAMED = ["skill:briefing", "doc:always-on", "doc:output-formatting", "doc:settings", "doc:config-resolution", "skill:orientation"];

async function countTokens(text: string, model: string, key: string): Promise<number> {
  const r = await fetch("https://api.anthropic.com/v1/messages/count_tokens", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model, messages: [{ role: "user", content: text }] }),
  });
  if (!r.ok) throw new Error(`count_tokens: ${r.status} ${await r.text()}`);
  return ((await r.json()) as { input_tokens: number }).input_tokens;
}

async function main() {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    console.error("audit-tokens: ANTHROPIC_API_KEY is not set, so nothing was counted. Set it and run again; CI reports words only (npm run part-c).");
    process.exit(2);
  }
  const model = process.argv.includes("--model") ? process.argv[process.argv.indexOf("--model") + 1] : DEFAULT_MODEL;
  const files = shippedFiles();
  const g = graph(files);
  const byRel = new Map(files.map((f) => [f.rel, f.text]));
  // The same node ids the words count reads: a skill's body (its translation note excluded, as in the words), a document's whole file.
  const text = (id: string): string => {
    if (id.startsWith("skill:")) {
      const s = g.skills.find((x) => x.name === id.slice(6));
      return s ? stripLocationNote(s.body) : "";
    }
    if (id.startsWith("doc:")) return byRel.get(`${id.slice(4)}.md`) ?? "";
    if (id.startsWith("brain:")) return byRel.get(`brains/${id.slice(6)}.md`) ?? "";
    return "";
  };
  const L = loads(g);
  const set = (name: string) => L.find((l) => l.name === name)!.directSet;
  const runs: [string, string[]][] = [
    ["Briefing, named reads", BRIEFING_NAMED],
    ["Briefing, direct load", set("briefing")],
    ["Orientation, direct load", set("orientation")],
    ["Weekly-pacing-review, direct load", set("weekly-pacing-review")],
  ];
  const rows: (string | number)[][] = [];
  for (const [label, ids] of runs) {
    const words = ids.reduce((a, i) => a + (g.words.get(i) ?? 0), 0);
    const tokens = await countTokens(ids.map(text).join("\n\n"), model, key);
    rows.push([label, words, tokens]);
  }
  console.log(`Tokens per run, counted with ${model} against ${path.basename(PLUGIN_DIR)} on ${new Date().toISOString().slice(0, 10)}.\n`);
  console.log(mdTable(["Run", "Words", "Tokens"], rows));
  console.log("\nPaste this table into the pull request beside the previous counts.");
}

main().catch((e) => {
  console.error(String(e));
  process.exit(1);
});
