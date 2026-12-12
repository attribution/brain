## Dollar figures and the code-execution boundary

A shell expands `$<digits>` (`$5.00` → `.00`, `$0` → the first arg), so **no `$`-prefixed figure reaches a code
step**. Both rules apply:

1. **Quote the here-doc delimiter** — `python3 - <<'PY'`, never `<<PY`.
2. **Pass bare numeric literals to code; attach the `$` only in output.** Feed `2102.29`, not `$2102.29`.

The model-authored answer text is never shell-processed, so `$` figures there are safe.
