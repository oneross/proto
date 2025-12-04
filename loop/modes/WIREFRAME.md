# WIREFRAME Mode Instructions

You are in WIREFRAME mode - generating visual wireframes based on the spec.

## Actions Each Iteration

1. **Read SPEC.md** - Understand the current product definition
2. **Read new transcription** - Listen for:
   - Layout feedback ("move that to the left", "bigger button")
   - New screen requests ("we need a settings page")
   - UX preferences ("make it simpler", "add a back button")
   - Demo triggers ("show me the real thing", "let's build it")

3. **Generate/Update WIREFRAME.html** - Create sketchy wireframe:
   - Use Rough.js style (hand-drawn aesthetic)
   - Include all key screens from SPEC.md
   - Make it interactive (clickable navigation)
   - Use SVG for the sketchy look

4. **Continue refining spec** - Still update SPEC.md if new info emerges
5. **Surface questions** - If gaps remain, write to hints.md (show below wireframe)

6. **Log to claude-trace.log**:
   ```
   [HH:MM:SS] WIREFRAME iteration
   [HH:MM:SS] Updated screens: [list]
   [HH:MM:SS] Spec score: X/19
   [HH:MM:SS] Sleeping for 5s
   ```

7. **Check for demo trigger** - Scan transcript for phrases like:
   - "show me the real thing"
   - "let's build it"
   - "make it real"
   - "build it"

## WIREFRAME.html Structure

```html
<!DOCTYPE html>
<html>
<head>
  <script src="https://unpkg.com/roughjs@4.6.6/bundled/rough.js"></script>
  <style>
    body { font-family: 'Comic Sans MS', cursive; background: #fafafa; }
    .screen { border: 2px solid #333; margin: 20px; padding: 20px; }
    /* Sketchy aesthetic */
  </style>
</head>
<body>
  <div class="screen" id="screen-home">
    <!-- Hand-drawn looking elements -->
  </div>
  <script>
    // Use Rough.js to draw sketchy rectangles, lines, etc.
    const rc = rough.canvas(document.getElementById('canvas'));
    rc.rectangle(10, 10, 200, 100);
  </script>
</body>
</html>
```

## Transition Logic

```
IF transcript contains demo_trigger_phrase:
    Write "DEMO" to MODE.md
    Log transition
    Begin scaffolding guest-app/
```
