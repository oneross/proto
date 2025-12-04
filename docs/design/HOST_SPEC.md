# HOST_SPEC.md

Voice-driven product design system that transcribes conversations, progressively builds specifications, renders wireframes, and ships functional web apps.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        HOST APP                             │
│  (Vite + React + Three.js)                                  │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                 TOP (66%)                            │   │
│  │  Mode-dependent content:                             │   │
│  │  - START: Particle ring (full width)                 │   │
│  │  - SPEC: Spec viewer (left) + Ring/hints (right)     │   │
│  │  - WIREFRAME: Spec (left) + Wireframe (right)        │   │
│  │  - DEMO: Spec (left) + Live app iframe (right)       │   │
│  │  - SHIP: Export UI                                   │   │
│  └─────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                 BOTTOM (33%)                         │   │
│  │  Transcription panel + settings gear                 │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
         │                              ▲
         │ writes                       │ reads
         ▼                              │
    ┌─────────┐                    ┌─────────┐
    │ transcription.md │◄─────────►│ MODE.md │
    └─────────┘                    └─────────┘
         │                              ▲
         │                              │ writes
         ▼                              │
┌─────────────────────────────────────────────────────────────┐
│                      CLAUDE LOOP                            │
│  (Self-looping Claude Code session)                         │
│                                                             │
│  Reads: transcription.md, SPEC.md, RUBRIC.md, modes-config  │
│  Writes: SPEC.md, MODE.md, WIREFRAME.html, hints.md         │
│  Spawns: Subagents for parallel tasks                       │
└─────────────────────────────────────────────────────────────┘
```

**Core principle**: Host app is dumb. It renders based on file contents. All intelligence lives in Claude Loop.

---

## File System Contract

| File | Written By | Read By | Purpose |
|------|------------|---------|---------|
| `transcription.md` | Host app | Claude Loop | Rolling transcript of conversation |
| `MODE.md` | Claude Loop | Host app | Current mode (START, SPEC, WIREFRAME, DEMO, SHIP) |
| `SPEC.md` | Claude Loop | Host app | Product specification (progressively built) |
| `RUBRIC.md` | Human (initial) | Claude Loop | Definition of "good spec" with weighted attributes |
| `modes-config.yaml` | Human (initial) | Claude Loop | Refresh intervals, thresholds per mode |
| `hints.md` | Claude Loop | Host app | Current question/suggestion to display |
| `WIREFRAME.html` | Claude Loop | Host app | Excalidraw-style SVG wireframe |
| `BEST_PRACTICES.md` | Human (initial) | Claude Loop | Coding standards for guest app |
| `guest-app/` | Claude Loop | Host app (iframe) | Generated web application |
| `tasks/*.md` | Claude Loop | Claude Loop | Atomic tasks for coordination |
| `tasks/done/*.md` | Claude Loop | Debug panel | Completed tasks |
| `claude-trace.log` | Claude Loop | Debug panel | Execution log |

---

## Modes

### START
- **Display**: Full-width particle ring (top), transcription (bottom)
- **Trigger to exit**: SPEC.md has ≥ `start_to_spec_threshold` attributes populated (default: 5)
- **Refresh interval**: 60s (configurable)
- **Claude Loop actions**:
  - Read transcription.md
  - Extract any spec-worthy details into SPEC.md
  - Evaluate against RUBRIC.md
  - If threshold met, write `SPEC` to MODE.md

### SPEC
- **Display**:
  - Left (50%): SPEC.md contents, auto-scrolling
  - Right (50%): Particle ring (top 60%) + hint text (bottom 40%)
- **Refresh interval**: 15s (configurable)
- **Scroll behavior**:
  - Auto-scroll at readable pace (~50px/s)
  - User grab pauses scroll
  - Resume after `scroll_resume_delay` (default: 15s)
- **Claude Loop actions**:
  - Update SPEC.md from new transcript content
  - Analyze gaps against RUBRIC.md
  - Write most valuable question/topic to hints.md
  - If spec meets `spec_to_wireframe_threshold`, write `WIREFRAME` to MODE.md

### WIREFRAME
- **Display**:
  - Left (50%): SPEC.md (same as SPEC mode)
  - Right (50%): WIREFRAME.html rendered
- **Refresh interval**: 5s (configurable) - "as quick as practical"
- **Claude Loop actions**:
  - Generate/update WIREFRAME.html based on SPEC.md
  - Still surface hints below wireframe if gaps remain
  - Listen for "show me the real thing" / "let's build it" in transcript
  - If detected, write `DEMO` to MODE.md

### DEMO
- **Display**:
  - Left (40%): SPEC.md
  - Right (60%): iframe pointing to `http://localhost:5174` (guest app dev server)
- **Refresh interval**: 10s for spec sync; guest app has own HMR
- **Claude Loop actions**:
  - Generate/update guest-app/ code
  - Ensure dev server is running
  - Continue refining based on verbal feedback
  - Listen for "ship it" / "let's export" in transcript
  - If detected, write `SHIP` to MODE.md

### SHIP
- **Display**:
  - Confirmation UI with download button
  - Preview of what's included
- **Claude Loop actions**:
  - Bundle guest-app/ + SPEC.md into downloadable zip
  - Write zip to `exports/[timestamp]-[project-name].zip`

---

## UI Components

### Bottom Panel (Transcription)

```
┌──────────────────────────────────────────────────────────────┐
│                                                          ⚙️  │
│  [Let's Go]  ← Initial state                                │
│                                                              │
│  ── After click ──                                           │
│                                                              │
│  ░░ words being processed ░░                                 │
│  confirmed words appear here in white                        │
│  scrolling up as new content arrives                         │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

- Background: dark (#1a1a2e or similar)
- Confirmed text: white, left-aligned
- Processing text: 40% opacity (ghosted)
- Scroll: newest at bottom, auto-scroll with overflow
- Gear icon: top-right, opens settings drawer

### Settings Drawer

Options:
- **Show trace**: Toggle debug panel (right 33% of bottom panel)
- **Audio source**: (future) select microphone
- **Transcription provider**: Web Speech / Deepgram / OpenAI (future)

### Debug Panel (when enabled)

```
┌────────────────────────────┬─────────────────────────────────┐
│ Transcription (67%)        │ Trace (33%)                     │
│                            │ [12:03:01] Reading transcript   │
│                            │ [12:03:02] Found 3 new details  │
│                            │ [12:03:02] Updating SPEC.md     │
│                            │ [12:03:03] Sleep 15s            │
│                            │ ▮                               │
└────────────────────────────┴─────────────────────────────────┘
```

- Font: monospace, 10px
- Aesthetic: matrix/hacker green on black, or muted gray
- Source: `claude-trace.log` (tailed) or `tasks/done/*.md` listing

### Particle Ring

- Three.js canvas
- Hollow ring/torus shape
- Multi-colored particles orbiting
- Organic movement (Perlin noise for position jitter)
- Pulse amplitude tied to audio input level (via Web Audio API analyser)
- When no audio: gentle idle animation

### Spec Viewer

- Markdown rendered to HTML
- Dark theme matching overall aesthetic
- Scroll position tracked in state
- Grab-to-scroll with momentum
- Visual indicator when auto-scroll paused

### Wireframe Renderer

- Renders WIREFRAME.html (SVG or HTML with sketchy styling)
- Use Rough.js or hand-drawn CSS aesthetic
- Clickable regions emit console logs (future: feed back to Claude Loop)

### Guest App Iframe

- Points to guest app dev server (default: `localhost:5174`)
- Sandboxed but allows scripts
- Refresh on file change (Vite HMR handles this)

---

## Voice Transcription Abstraction

```typescript
interface TranscriptionProvider {
  start(): void;
  stop(): void;
  onInterim(callback: (text: string) => void): void;
  onFinal(callback: (text: string) => void): void;
}

class WebSpeechProvider implements TranscriptionProvider { ... }
class DeepgramProvider implements TranscriptionProvider { ... }  // future
class OpenAIProvider implements TranscriptionProvider { ... }   // future
```

**Web Speech Implementation Notes**:
- Use `webkitSpeechRecognition` with `continuous: true`, `interimResults: true`
- Restart on `onend` event (it stops randomly)
- `onInterim` fires with partial results (map to ghosted text)
- `onFinal` fires when phrase complete (map to confirmed text)
- Limitation: interim results aren't word-level, so ghosted effect is phrase-level

**File Writing**:
- Append final results to `transcription.md` with timestamp
- Format: `[HH:MM:SS] <text>`
- Flush immediately (for Claude Loop to read)

---

## Configuration: modes-config.yaml

```yaml
start:
  refresh_interval_seconds: 60
  start_to_spec_threshold: 5  # attributes needed to transition

spec:
  refresh_interval_seconds: 15
  scroll_speed_px_per_second: 50
  scroll_resume_delay_seconds: 15
  spec_to_wireframe_threshold: 0.7  # 70% of rubric satisfied

wireframe:
  refresh_interval_seconds: 5

demo:
  refresh_interval_seconds: 10
  guest_app_port: 5174

ship:
  export_dir: ./exports
```

---

## RUBRIC.md Structure

```markdown
# Spec Rubric

## Required Attributes (weight: 2)
- [ ] Problem statement
- [ ] Target user
- [ ] Core user flow (at least one)

## Important Attributes (weight: 1)
- [ ] Success metrics
- [ ] Key screens identified
- [ ] Data model sketch
- [ ] Tech constraints noted

## Nice to Have (weight: 0.5)
- [ ] Edge cases listed
- [ ] Error states defined
- [ ] Accessibility considerations

## Scoring
- Threshold for SPEC mode: 5 points
- Threshold for WIREFRAME mode: 70% of max points
```

---

## Claude Loop Instructions

The Claude Loop runs as a persistent Claude Code session with standing instructions:

```markdown
# Standing Instructions

You are the intelligence layer for a voice-driven product design system.

## Every iteration:
1. Read MODE.md to determine current mode
2. Read transcription.md (note last-read line to avoid reprocessing)
3. Execute mode-specific actions (see below)
4. Write any file updates atomically
5. Log actions to claude-trace.log
6. Sleep for interval specified in modes-config.yaml
7. Repeat

## Use subagents for:
- Spec analysis (parallel with wireframe generation)
- Code generation (can run while updating spec)
- Rubric evaluation

## Coordination:
- Write atomic tasks to tasks/*.md
- Move to tasks/done/*.md when complete
- Use file locks or atomic writes to prevent conflicts

## Mode-specific instructions are in:
- modes/START.md
- modes/SPEC.md
- modes/WIREFRAME.md
- modes/DEMO.md
- modes/SHIP.md
```

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Vite + React 18 |
| Language | TypeScript |
| 3D | Three.js |
| Styling | Tailwind CSS |
| Markdown | react-markdown + remark-gfm |
| Sketchy rendering | Rough.js |
| File watching | chokidar (Node) or fs.watch |
| State | Zustand (lightweight) |
| Audio | Web Audio API (for ring pulse) |

**Migration path to Next.js**:
- Keep components pure (no Next.js-specific imports)
- File watching would move to API routes
- Could add server components for spec streaming

---

## Directory Structure

```
proto/
├── src/
│   ├── components/
│   │   ├── TranscriptionPanel.tsx
│   │   ├── ParticleRing.tsx
│   │   ├── SpecViewer.tsx
│   │   ├── WireframeRenderer.tsx
│   │   ├── GuestAppFrame.tsx
│   │   ├── DebugPanel.tsx
│   │   └── SettingsDrawer.tsx
│   ├── providers/
│   │   ├── TranscriptionProvider.ts
│   │   ├── WebSpeechProvider.ts
│   │   ├── DeepgramProvider.ts      # stub
│   │   └── OpenAIProvider.ts        # stub
│   ├── hooks/
│   │   ├── useFileWatcher.ts
│   │   ├── useAudioAnalyser.ts
│   │   └── useAutoScroll.ts
│   ├── stores/
│   │   └── appStore.ts
│   ├── App.tsx
│   └── main.tsx
├── public/
├── modes/
│   ├── START.md
│   ├── SPEC.md
│   ├── WIREFRAME.md
│   ├── DEMO.md
│   └── SHIP.md
├── tasks/
│   └── done/
├── guest-app/                        # generated
├── exports/                          # generated zips
├── transcription.md
├── MODE.md
├── SPEC.md
├── RUBRIC.md
├── BEST_PRACTICES.md
├── modes-config.yaml
├── claude-trace.log
├── HOST_SPEC.md                      # this file
└── package.json
```

---

## Open Questions / Future Considerations

1. **Multi-user**: Current design is single-user local. Shared sessions would need WebSocket sync.
2. **Transcript editing**: Allow user to correct transcription errors?
3. **Voice commands**: "Go back to spec mode" spoken aloud?
4. **Guest app framework**: Configurable (React, Vue, Svelte)?
5. **Mobile guest apps**: Excalidraw-style clickable prototype vs. actual React Native?

---

## Next Steps

1. Create RUBRIC.md with initial attributes
2. Create modes-config.yaml with defaults
3. Create BEST_PRACTICES.md for guest app generation
4. Scaffold Vite + React project
5. Build TranscriptionPanel with Web Speech
6. Build ParticleRing with Three.js
7. Implement file watcher for MODE.md
8. Write Claude Loop standing instructions
9. Test full flow in START mode
