# Proto Studio

**Voice-driven product design from idea to app in one conversation.**

Proto Studio is an experimental tool that transforms spoken product ideas into specs, wireframes, and working prototypes—all through natural conversation. Just talk about what you want to build, and watch it take shape in real-time.

## How It Works

Proto Studio progresses through five modes as your conversation evolves:

| Mode | What Happens |
|------|--------------|
| **START** | Ambient listening with a particle ring visualization |
| **SPEC** | AI extracts a structured product spec from your conversation |
| **WIREFRAME** | Generates hand-drawn style mockups based on the spec |
| **DEMO** | Builds a working React app you can interact with |
| **SHIP** | Package and export your prototype |

The system uses real-time voice transcription (Deepgram) and Claude to progressively understand what you're building and generate artifacts at each stage.

## Demo Video

Watch a full 5-minute walkthrough from idea to working prototype:

[📺 **Watch the demo video**](docs/demo.mp4) (click to download/view)

## Screenshots

### 1. START Mode
The particle ring visualization indicates ambient listening. Click "Let's Go" and start describing your product idea.

![START mode with particle ring](docs/screenshots/01-start.png)

### 2. SPEC Mode
As you talk, the AI extracts a structured specification. The right panel shows contextual hints prompting you for more details.

![SPEC mode building the specification](docs/screenshots/02-spec-building.png)

### 3. WIREFRAME Mode
Once the spec is complete, hand-drawn style mockups appear based on your description. The spec stays visible on the left.

![WIREFRAME mode with mockups](docs/screenshots/03-wireframe.png)

### 4. Wireframes Evolve
Keep talking to refine the design. Here showing a results screen with bar charts that emerged from the conversation.

![Wireframe results screen](docs/screenshots/04-wireframe-results.png)

### 5. DEMO Mode
Say "let's build it" and Proto Studio generates a working React application from your spec and wireframes.

![DEMO mode building the app](docs/screenshots/05-demo-building.png)

## Tech Stack

- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **State**: Zustand
- **Voice**: Deepgram WebSocket API (real-time transcription)
- **AI**: Claude CLI for spec/wireframe generation
- **3D**: Three.js (particle ring visualization)

## Getting Started

```bash
# Install dependencies
npm install

# Set up environment variables
cp sample.env .env
# Edit .env and add your Deepgram API key

# Run the full system
node loop/loop.js
```

The loop runner starts:
- File server on port 3001
- Vite dev server on port 5173
- Claude loop for AI generation

### Keyboard Controls (in loop.js)

| Key | Action |
|-----|--------|
| `Space` / `P` | Pause/Resume loop |
| `S` | Show status |
| `M` | Force mode check |
| `C` | Clear spec (back to SPEC) |
| `D` | Restart demo |
| `R` | Full reset to START |
| `Q` | Quit |

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Browser (React)                       │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────────┐  │
│  │ Particle │  │   Spec   │  │  Wireframe/Demo      │  │
│  │   Ring   │  │  Viewer  │  │      Renderer        │  │
│  └──────────┘  └──────────┘  └──────────────────────┘  │
│  ┌──────────────────────────────────────────────────┐  │
│  │            Transcription Panel                    │  │
│  │         (Deepgram WebSocket → text)              │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│                   File Server (3001)                     │
│         MODE.md │ SPEC.md │ WIREFRAME.html              │
│         transcription.md │ hints.md                      │
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│                    Claude Loop (loop.js)                 │
│  • Monitors transcription.md                            │
│  • Detects mode transitions via rubric scoring          │
│  • Calls Claude CLI to generate specs/wireframes        │
│  • Writes artifacts back to files                       │
└─────────────────────────────────────────────────────────┘
```

## File Coordination

The system uses files as the coordination layer between the UI and the AI loop:

- `MODE.md` - Current mode (START/SPEC/WIREFRAME/DEMO/SHIP)
- `SPEC.md` - Generated product specification
- `WIREFRAME.html` - Self-contained HTML wireframe mockup
- `transcription.md` - Accumulated voice transcription
- `hints.md` - Contextual prompts shown to the user

## Project Structure

```
proto/
├── README.md                 # This file
├── sample.env                # Environment template
├── server.js                 # File coordination server
├── package.json
│
├── MODE.md                   # ← Dynamic: current mode
├── SPEC.md                   # ← Dynamic: generated spec
├── WIREFRAME.html            # ← Dynamic: generated wireframe
├── transcription.md          # ← Dynamic: voice transcription
├── hints.md                  # ← Dynamic: contextual prompts
│
├── loop/                     # Loop runner & configuration
│   ├── loop.js               # Main orchestrator
│   ├── reset-demo.sh         # Reset to initial state
│   ├── RUBRIC.md             # Mode transition rubric
│   ├── BEST_PRACTICES.md     # Claude generation guidelines
│   ├── CLAUDE_LOOP.md        # Loop behavior spec
│   ├── modes-config.yaml     # Mode definitions
│   └── modes/                # Per-mode prompts
│
├── docs/
│   ├── screenshots/          # README images
│   └── design/               # "How I built this" docs
│       ├── HOST_SPEC.md
│       ├── DEMO_SCRIPT.md
│       └── ...
│
└── src/                      # React frontend
    ├── App.tsx
    ├── components/
    └── ...
```

## License

MIT
