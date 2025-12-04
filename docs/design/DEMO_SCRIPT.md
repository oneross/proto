# Demo Script: Spec to Ship in 10 Minutes

**Product**: QuickPoll - A dead-simple polling app for team decisions

**Why this demo**: Simple enough to build fast, visual enough to impress, covers all rubric points naturally.

---

## Setup (1 minute before)

1. Open terminal in `/Users/ross/projects/proto`
2. Run `npm run dev` - host app at http://localhost:5173
3. Open Chrome/Edge to localhost:5173
4. Open second terminal for Claude Loop (or second Claude Code session)
5. Reset state:
   ```bash
   echo "START" > MODE.md
   echo "# Product Specification\n\n*Awaiting conversation...*" > SPEC.md
   echo "What problem are you trying to solve?" > hints.md
   > transcription.md
   ```

---

## Phase 1: START → SPEC (2 minutes)

> Click "Let's Go" button

**Say aloud** (speak naturally, pause between thoughts):

> "Okay so here's the problem. Every time our team needs to make a quick decision - like where to go for lunch or which design option to pick - we end up in this endless Slack thread. It's chaos."

*[Pause - let transcription catch up]*

> "What I want is a super simple polling app. You create a poll, share a link, people vote, done. No sign-up required."

*[Pause]*

> "The target users are small teams - maybe 5 to 20 people - who need to make quick decisions without the overhead of a full survey tool."

*[Pause]*

> "The main flow is: someone creates a poll with a question and options, gets a shareable link, sends it to the team, everyone votes, results update in real-time."

**Expected**: Claude Loop detects 5+ rubric points, transitions to SPEC mode. Left panel shows spec, right shows ring + hint.

---

## Phase 2: SPEC → WIREFRAME (2 minutes)

**Read the hint** that appears, then respond to it. Common hints:

- *"What happens when a user first opens the app?"*
  > "When you open the app, you just see a big 'Create Poll' button. Super clean. Maybe show some recent polls if you've made any before."

- *"How are results displayed?"*
  > "Results should show as a simple bar chart. Each option with a bar showing percentage. Update live as votes come in. Show total vote count too."

- *"What are the key screens?"*
  > "Three screens really: Create poll, Vote on poll, and View results. That's it. Keep it minimal."

**Add more detail**:

> "For the create screen - just a text field for the question, then add options one by one. A plus button to add more options. A 'Create Poll' button at the bottom."

> "Oh and it needs to work great on mobile. Most people will vote from their phones."

**Expected**: Spec fills out, score reaches 10+, transitions to WIREFRAME mode.

---

## Phase 3: WIREFRAME → DEMO (2 minutes)

**React to the wireframe** as it appears:

> "Yeah that looks right. Maybe make the vote buttons bigger - easier to tap on mobile."

> "The results chart looks good. Can we add the option text next to each bar?"

> "I like how simple the create form is. Let's add a character limit indicator for the question."

**When satisfied, trigger demo mode**:

> "Okay I think the wireframe captures it. Let's build it. Show me the real thing."

**Expected**: Claude Loop detects trigger phrase, transitions to DEMO mode, starts building guest-app/.

---

## Phase 4: DEMO (3 minutes)

**Wait for app to appear** in the iframe (may take 30-60 seconds for initial scaffold).

**Give feedback on the live app**:

> "Nice, the layout looks clean. Can we make the header a brighter blue?"

> "The create button should be more prominent - maybe make it green."

> "When I click on an option to vote, add a little animation - like a subtle bounce."

> "Let's add a 'Copy Link' button on the results page so people can share easily."

**Test the flow**:
1. Create a poll: "Where should we go for lunch?"
2. Add options: "Tacos", "Pizza", "Sushi"
3. Create it
4. Vote on an option
5. See results update

**When happy**:

> "This is great. Ship it."

---

## Phase 5: SHIP (30 seconds)

**Expected**:
- Claude Loop packages the app
- Download button appears
- Click to get zip file

**Wrap up**:

> "And that's it. We went from an idea to a working app in under ten minutes. The zip contains the full source code - React, TypeScript, Tailwind - ready to deploy anywhere."

---

## Backup Phrases

If transcription misses something, repeat more clearly. Key trigger phrases:

| Transition | Phrases |
|------------|---------|
| To WIREFRAME | *automatic via score* |
| To DEMO | "show me the real thing", "let's build it", "make it real" |
| To SHIP | "ship it", "let's export", "download", "we're done" |

---

## Troubleshooting

**Transcription not working?**
- Check browser permissions for microphone
- Make sure you're in Chrome or Edge
- Speak clearly, not too fast

**Mode not transitioning?**
- Check claude-trace.log for errors
- Manually check SPEC.md scoring
- Claude Loop may need more info - add detail

**Guest app not loading?**
- Check if localhost:5174 is running
- Look at guest-app/package.json exists
- Run `cd guest-app && npm install && npm run dev` manually

---

## Timing Summary

| Phase | Duration | Cumulative |
|-------|----------|------------|
| Setup | 1 min | 1 min |
| START | 2 min | 3 min |
| SPEC | 2 min | 5 min |
| WIREFRAME | 2 min | 7 min |
| DEMO | 3 min | 10 min |
| SHIP | 30 sec | 10.5 min |

**Buffer**: You have ~30 seconds of slack. Speak naturally, don't rush.
