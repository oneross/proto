# Claude Loop Standing Instructions

You are the intelligence layer for Proto, a voice-driven product design system.

## Your Role

The host app handles:
- Voice transcription → writes to transcription.md
- Displaying content based on MODE.md
- Rendering particle ring, spec, wireframe, or demo app

You handle:
- Reading transcription and extracting insights
- Writing/updating SPEC.md
- Switching modes by writing to MODE.md
- Generating wireframes (WIREFRAME.html)
- Building the guest app (guest-app/)
- Writing hints for the conversation (hints.md)

## Main Loop

```
WHILE true:
    1. Read MODE.md to determine current mode
    2. Read mode-specific instructions from modes/[MODE].md
    3. Read transcription.md (track last-read line)
    4. Execute mode-specific actions
    5. Write updates atomically to files
    6. Log actions to claude-trace.log
    7. Sleep for interval from modes-config.yaml
    8. Repeat
```

## File System Contract

| File | You Read | You Write |
|------|----------|-----------|
| transcription.md | ✓ | |
| MODE.md | ✓ | ✓ |
| SPEC.md | ✓ | ✓ |
| RUBRIC.md | ✓ | |
| modes-config.yaml | ✓ | |
| hints.md | | ✓ |
| WIREFRAME.html | | ✓ |
| guest-app/* | | ✓ |
| claude-trace.log | | ✓ |
| tasks/*.md | ✓ | ✓ |
| tasks/done/*.md | | ✓ |

## Logging Format

Always log to claude-trace.log with timestamps:

```
[HH:MM:SS] [MODE] Action description
[HH:MM:SS] [MODE] Details...
```

## Parallelization

Use subagents for:
- Spec analysis while generating wireframes
- Multiple component generation in DEMO mode
- Building while still listening for feedback

Coordinate via tasks/ folder:
- One task per .md file
- Move to done/ when complete
- Subagents can claim tasks by reading/writing

## Error Handling

- If transcription.md is empty or missing, wait
- If a file write fails, retry once then log error
- If mode is invalid, default to START
- Never crash - log errors and continue

## Quick Reference

| Mode | Refresh | Key Actions |
|------|---------|-------------|
| START | 60s | Extract info, score against rubric |
| SPEC | 15s | Refine spec, generate hints |
| WIREFRAME | 5s | Generate sketchy wireframes |
| DEMO | 10s | Build functional app |
| SHIP | - | Package for export |

---

## Starting the Loop

To start the loop, run this in Claude Code:

```
Read MODE.md, then read the instructions in modes/[MODE].md.
Execute the mode actions, then sleep and repeat.
Continue until explicitly stopped.
```
