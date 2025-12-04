# PRE_SPEC: Decision Points

## Decided

| Component | Choice | Notes |
|-----------|--------|-------|
| Particle ring | Three.js | Rich, organic visuals |
| Claude Loop | Option C (self-loop) | Start simple, grow to A/B |
| Wireframes | Library-based (Excalidraw style) | Fast, hand-drawn aesthetic |
| Guest app | iframe embed | Simple, upgrade path later |

---

## Decision 1: Voice Transcription

### Option A: Browser Web Speech API

**Pros**
- Zero cost
- Zero setup - works immediately in Chrome/Edge
- No API keys or backend needed
- Low latency (runs locally)
- Privacy: audio never leaves device

**Cons**
- Chrome/Edge only (no Firefox/Safari)
- No "back correction" - results are final when emitted
- Accuracy varies by accent/background noise
- No punctuation in most implementations
- Can randomly stop; needs reconnection logic
- No confidence scores for "ghosted until confirmed" UX

### Option B: OpenAI Whisper API (Real-time via whisper-1)

**Pros**
- Excellent accuracy across accents
- Punctuation included
- You already have the key
- Works in any browser (audio sent to API)
- Consistent behavior

**Cons**
- Cost: ~$0.006/min (negligible for 10-20 min sessions)
- Latency: ~1-2s round trip per chunk
- Requires chunking logic (send audio every N seconds)
- No native streaming - must batch audio segments
- Audio leaves device (privacy consideration)

### Option C: Deepgram (Streaming)

**Pros**
- True real-time streaming via WebSocket
- "Back correction" built-in (interim + final results)
- Confidence scores per word (enables ghosted → confirmed UX)
- Punctuation and formatting
- Best-in-class latency (~300ms)

**Cons**
- Requires account + API key
- Cost: ~$0.0043/min (slightly cheaper than OpenAI)
- Another vendor dependency
- Audio leaves device

### Recommendation

**Start with Web Speech API** for zero-friction prototyping. The "ghosted until confirmed" UX won't work perfectly, but you'll validate the core flow.

**Upgrade to Deepgram** when you want polish - it's the only option that truly supports interim → final word states for the visual effect you described.

OpenAI Whisper is awkward middle ground: costs money but doesn't give you streaming benefits.

---

## Decision 2: Host App Framework

### Option A: Vite + React

**Pros**
- Fastest dev server startup (<500ms)
- Hot module replacement is instant
- Minimal config, just works
- Lighter bundle, simpler mental model
- Perfect for single-page app (which this is)
- Easy to spawn guest app dev servers from same toolchain

**Cons**
- No SSR (irrelevant for this use case)
- No built-in routing (also irrelevant - single page)
- If you later want API routes, need to add Express/Fastify

### Option B: Next.js (App Router)

**Pros**
- API routes built-in (could serve transcription file, etc.)
- If host app ever needs auth/database, infrastructure exists
- Larger ecosystem of examples
- Server components could stream spec updates (fancy)

**Cons**
- Slower dev startup (~2-5s)
- More complex mental model (server vs client components)
- Overkill for a local tool reading/writing files
- HMR slightly slower
- App Router has quirks and is still maturing

### Option C: Vite + Vanilla TS (no React)

**Pros**
- Even simpler, even faster
- No framework overhead
- Forces clean separation (just reacting to file changes)

**Cons**
- Manual DOM updates get tedious
- No component model for the split-pane layouts
- Harder to maintain as complexity grows

### Recommendation

**Vite + React**. This is a local tool, not a deployed web app. You want speed and simplicity. Next.js adds complexity you won't use. Vanilla TS would slow you down on the UI layout work.

---

## Your Call

1. **Transcription**: Web Speech (free, now) or Deepgram (polish, later)?
2. **Framework**: Vite + React (recommended) or Next.js?

Once you confirm, I'll write HOST_SPEC.md.
