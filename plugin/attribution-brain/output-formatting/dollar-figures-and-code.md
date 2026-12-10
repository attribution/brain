## Dollar figures and the code-execution boundary

When a skill pipes values through a code-execution step (bash, python, any
shell-adjacent runtime), **never let a `$`-prefixed figure reach the
shell-adjacent string**: a shell expands `$<digits>` tokens (`$5.00` → `.00`,
`$0` → the first arg) and silently corrupts the figure. Two rules, both required:

1. **Quote the here-doc delimiter** — `python3 - <<'PY'` (quoted `'PY'`),
   never `<<PY`. A quoted delimiter disables expansion.
2. **Pass bare numeric literals to code; attach the `$` only in output.**
   Feed `2102.29`, not `$2102.29`. Let the code return a number, and write
   the `$` in the model-authored answer layer.

The model-authored answer text is never shell-processed, so `$`-figures
there are always safe — this discipline is for the code boundary only.
