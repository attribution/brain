# The test suite

Vitest tests of the repository's real files and tools: the plugin loads, every path and section the brain names
exists, the generated files match their sources, the contracts with the Attribution MCP hold, and no customer's data
is in the tree. Run them with `npm test` (or `npm run check`, which adds the lint, the type check and the name check).

No test checks how the brain answers, and the suite holds no made-up reports, outputs or account data. The brain's
answers are judged on real accounts, read-only, by the owner. The seven files and what each checks are in
[testing](../docs/architecture/testing.md).

```
eval/
  <part>.test.ts             one file per part of the system
  helpers/skill-parser.ts    reads a skill's frontmatter for the tests
```

Tests reach a skill or a document through `scripts/plugin-paths.ts`, never by spelling a path, so a layout change is
one edit there.
