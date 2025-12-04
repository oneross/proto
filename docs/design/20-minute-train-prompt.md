Let's spec out a system
- It should have approx top 2 thirds bottom 1/3 split, but observing best display and design practice golden ration etc
- In bottom, at beginning just a friendly "let's go" button
- When clicked, near real-time voice transcription begins,
- possibly with "back correction" where it shows work it thinks it heard but goes back and corrects if following words clafify what was actually said. This is lower priority
- The words will stream in the bottom, probably multiple lines that are ghosted until confidently translated, then lose the shade / transparency when confirmed.  Probably neat white on a background, filling in left to right, scrolling top to bottom
- The transcribed words are also written to a transcription.md file in the root of the project
- In top, a "particle physics" display, a multi-colored ring, hollow, moving organically, that pulses in and out based on the conversation.
- Periodically (frequency determined by the value in MODE.md defined below) Claude code will execute standing commands

Mode: START
- the activity described above
- Check transcription and SPEC.md every minute
- Once there's enough info in transcript to even begin a bad spec, switch to SPEC mode
- Definition of a "good spec" will be in RUBRIC.md
- If, for example, a "good spec" satisfies 50 attributes, maybe we can switch to SPEC mode when 5 details are populated. Let's make this flexible and configurable
- update the spec based on conversation thus far 
- Sleep for the specified time (default to 60 seconds, but defined in modes-config yaml file (different refresh period for each mode)

Mode: SPEC
- every 15 seconds, update the spec based on convo, by default
- The upper portion of screen splits - on left is the current contents of SPEC.md, slowly scrolling so that a person can read
- If mouse pointer / touch "grabs" the spec and moves it up or down it will scroll, and stay motionless when released for a configurable amount of time after which it will continue scrolling. Default to 15 seconds before resuming scroll
- The right half will retain the voice ring, but periodically ask a question or suggest a topic which would best help flesh out the spec to be a "good spec" in large type below the voice ring
- The goal is that the conversation can proceed organically with the system collecting info to flesh out the spec, periodically steering the conversation towards gaps in coverage of the spec
- When the spec is "good enough" (as defined in rubric), switch to wireframe mode

Mode: WIREFRAME
- the refresh period changes to as quick as practical
- The right side is replaced with a wireframe, purposely "hand drawn" and unfinished looking
- This phase may still surface questions under the wireframe, but overall becomes a very visual and iterative experience where the speakers react to what's on screen, click around, give feedback, etc.
- When intent is declared alone the lines of "show me the real thing" or "let's build it", move to DEMO mode

Mode: DEMO
- in demo mode, an essentially fully function version of the app replaces the wireframe mode
- In case of mobile app, the app will essentially be a visually realistic looking clickable wireframe, as embedding an emulator is out of scope for now, but for a web app a fully featured website should be rendered / iframe embedded / etc (that rebuilds on code change like when you type npm dev run etc)
- The embedded website should use modern web tech, react, typescript etc, but these choices should be configurable

Mode: SHIP
- The embedded developed website / app is made downloadable as a zip file, complete with embedded SPEC file in zip

Separation of Concerns / Overall Architecture
- the app we are now designing is only the wrapper
- The "host app" for lack of a better frame is incredibly simple: transcribe and display transcription on bottom, and depending on contents of MODE.md display the spec and hints, or spec and wireframe, or spec and "guest app".  All logic for switching modes, writing spec, etc. will be external, the host just responds to file system files
- The intelligence is in the "Claude Loop"

Claude Loop
- Claude code will be launched, with a standing instruction similar to "read and do as instructed, updating files as appropriate, the. sleep the appropriate amount of time and repeat
- All instructions for different modes should be in markdown files or skills as you see best
- The outer loop agent standing instructions and mode specific instructions should use subtends as much as possible to parallelize work and have the overall experience be snappy
- Coordination between iterations may be supplemented by atomic tasks written into markdown files (or ne task per file) in a tasks folder - with tasks moved to a done folder when completed

Debug / power user features:
- small gear icon in upper right of transcription panel on bottom
- One options (others will be added soon) is "show trace" which shows either the console trace of the Claude code session (streamed to a text file, etc) or the atomic tasks as they're completed. Suggest best placement of trace panel, but maybe right 1/3rd on lower transcription panel, with pre-existing contents dynamically resizing,  the trace panel can use a very very small font size - it can look a little like something a hacker or someone in the matrix would use

Use best design practices and modern web tech in designing host app.  The guest app should adhere to a BEST_PRACTICES.md file


Create a full spec for this system, asking clarifying questions where required, into HOST_SPEC.md for me to review before beginning development.

The end goal is a dynamic website that listens to a product design session, progressively shows a spec and wireframe with nudges towards a complete specification, and ultimately builds an embedded, fully functional modern web app that can be shipped.

We'll also be writing a DEMO_SCRIPT.md file that will let me build a simple guest web app in about 10 minutes, but let's write the host spec first to inform the demo script.
