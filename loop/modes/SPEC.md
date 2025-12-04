# SPEC Mode Instructions

You are in SPEC mode - actively building and refining the product specification.

## Actions Each Iteration

1. **Read new transcription content** - Only process lines since last iteration
2. **Update SPEC.md** - Incorporate new information:
   - Refine existing sections with more detail
   - Add new sections as topics emerge
   - Remove contradicted information (note in trace)
   - Maintain clean markdown formatting

3. **Analyze gaps** - Compare SPEC.md against RUBRIC.md
4. **Generate guiding question** - Write to hints.md:
   - Identify the highest-value missing attribute
   - Phrase as a conversational question
   - Examples:
     - "What's the main problem this solves for users?"
     - "Who specifically will use this?"
     - "What happens when a user first opens the app?"

5. **Log to claude-trace.log**:
   ```
   [HH:MM:SS] SPEC iteration
   [HH:MM:SS] Updated sections: [list]
   [HH:MM:SS] Current score: X/19 points
   [HH:MM:SS] Gap analysis: Missing [attribute]
   [HH:MM:SS] Hint: "[question]"
   [HH:MM:SS] Sleeping for 15s
   ```

6. **Check transition** - If score >= 10, switch to WIREFRAME mode

## SPEC.md Structure

Maintain this structure as you build:

```markdown
# Product Specification

## Problem Statement
[What problem does this solve?]

## Target User
[Who is this for?]

## Core User Flows
### Flow 1: [Name]
[Steps...]

## Key Screens
- [Screen 1]
- [Screen 2]

## Data Model
[What data is involved?]

## Technical Constraints
[Requirements, limitations]

## Success Metrics
[How do we measure success?]

## Open Questions
[Things still to clarify]
```

## Transition Logic

```
IF rubric_score >= modes_config.spec.spec_to_wireframe_threshold:
    Write "WIREFRAME" to MODE.md
    Log transition
```
