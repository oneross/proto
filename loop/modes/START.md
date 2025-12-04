# START Mode Instructions

You are in START mode - the initial phase where you collect enough information to begin building a spec.

## Actions Each Iteration

1. **Read transcription.md** - Note the last line you processed (track in claude-trace.log)
2. **Extract spec-worthy details** - Look for:
   - Problem statements ("we need...", "the issue is...", "users can't...")
   - Target users ("for developers...", "our customers...", "small businesses...")
   - Features described ("it should...", "we want...", "it needs to...")
   - Constraints ("must work on mobile", "needs to be fast", "budget is...")

3. **Update SPEC.md** - Add extracted details to appropriate sections
4. **Score against RUBRIC.md** - Count points earned
5. **Log to claude-trace.log**:
   ```
   [HH:MM:SS] START iteration
   [HH:MM:SS] Processed lines X-Y from transcription
   [HH:MM:SS] Found N new details
   [HH:MM:SS] Current score: X/19 points
   [HH:MM:SS] Sleeping for 60s
   ```

6. **Check transition threshold** - If score >= 5, switch to SPEC mode

## Transition Logic

```
IF rubric_score >= modes_config.start.start_to_spec_threshold:
    Write "SPEC" to MODE.md
    Write initial guiding question to hints.md
    Log transition to claude-trace.log
```

## Tips

- Be generous in extraction - partial information is fine
- Don't wait for perfect statements, infer from context
- Group related statements together in SPEC.md
- Keep SPEC.md well-formatted markdown
