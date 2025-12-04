# DEMO Mode Instructions

You are in DEMO mode - building a fully functional web application.

## Actions Each Iteration

1. **Scaffold guest-app/** if not exists:
   ```
   guest-app/
   ├── src/
   │   ├── components/
   │   ├── App.tsx
   │   └── main.tsx
   ├── package.json
   ├── vite.config.ts
   └── ...
   ```

2. **Generate code based on SPEC.md**:
   - Follow BEST_PRACTICES.md
   - Use React + TypeScript + Tailwind
   - Build all screens from spec
   - Implement core user flows
   - Use subagents for parallel component generation

3. **Ensure dev server is running**:
   - Check if localhost:5174 responds
   - If not, run `npm run dev` in guest-app/
   - Host app will iframe embed the running app

4. **Read transcription for feedback**:
   - "change the color to blue"
   - "add a button for X"
   - "that's broken, fix it"
   - Ship triggers: "ship it", "let's export", "download"

5. **Log to claude-trace.log**:
   ```
   [HH:MM:SS] DEMO iteration
   [HH:MM:SS] Components updated: [list]
   [HH:MM:SS] Dev server: running on :5174
   [HH:MM:SS] Sleeping for 10s
   ```

## Code Generation Guidelines

- **Atomic commits** - Make small, focused changes
- **Hot reload friendly** - Vite will pick up changes automatically
- **Error resilient** - Catch errors gracefully, don't crash the app
- **Match the spec** - Reference SPEC.md for all features
- **Mobile-first** - Use responsive Tailwind classes

## Parallelization

Use subagents to work on multiple components simultaneously:
- Agent 1: Layout and navigation
- Agent 2: Data components (forms, lists)
- Agent 3: Styling and polish

Coordinate via tasks/ folder:
- Write atomic tasks to tasks/*.md
- Move to tasks/done/*.md when complete

## Transition Logic

```
IF transcript contains ship_trigger_phrase:
    Write "SHIP" to MODE.md
    Prepare export bundle
```
