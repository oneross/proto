#!/usr/bin/env node

/**
 * Proto Studio - Voice-to-Product Design System
 *
 * Run from project root: node loop/loop.js
 *
 * Controls:
 *   Space/P  - Pause/Resume loop
 *   S        - Show status
 *   M        - Force mode check
 *   C        - Clear spec (back to SPEC mode)
 *   D        - Restart demo (rebuild app)
 *   R        - Full reset (back to START)
 *   Q        - Quit (stops servers too)
 *
 * Uses `claude` CLI for AI calls (uses your existing auth)
 */

import fs from 'fs'
import path from 'path'
import readline from 'readline'
import { spawn, exec } from 'child_process'

const ROOT = process.cwd()

// Server processes
let serverProc = null
let viteProc = null
const FILES = {
  mode: path.join(ROOT, 'MODE.md'),
  transcription: path.join(ROOT, 'transcription.md'),
  spec: path.join(ROOT, 'SPEC.md'),
  wireframe: path.join(ROOT, 'WIREFRAME.html'),
  hints: path.join(ROOT, 'hints.md'),
  trace: path.join(ROOT, 'claude-trace.log'),
}

// State
let isPaused = false
let currentMode = 'START'
let lastTranscription = ''
let lastWireframeLength = 0
let loopCount = 0
let lastAction = 'Initializing...'
let isProcessing = false

// Colors for terminal
const colors = {
  reset: '\x1b[0m',
  dim: '\x1b[2m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  red: '\x1b[31m',
}

const modeColors = {
  START: colors.dim,
  SPEC: colors.blue,
  WIREFRAME: colors.magenta,
  DEMO: colors.green,
  SHIP: colors.cyan,
}

// Server management
function startServers() {
  return new Promise((resolve) => {
    log('Starting file server (port 3001)...', colors.dim)
    serverProc = spawn('node', ['server.js'], {
      cwd: ROOT,
      stdio: ['ignore', 'pipe', 'pipe'],
      detached: false
    })
    serverProc.stdout.on('data', () => {})
    serverProc.stderr.on('data', () => {})

    log('Starting Vite dev server (port 5173)...', colors.dim)
    viteProc = spawn('npx', ['vite'], {
      cwd: ROOT,
      stdio: ['ignore', 'pipe', 'pipe'],
      detached: false
    })
    viteProc.stdout.on('data', () => {})
    viteProc.stderr.on('data', () => {})

    // Give servers a moment to start
    setTimeout(() => {
      log('Servers started', colors.green)
      resolve()
    }, 2000)
  })
}

function stopServers() {
  if (serverProc) {
    serverProc.kill()
    serverProc = null
  }
  if (viteProc) {
    viteProc.kill()
    viteProc = null
  }
}

function killExistingServers() {
  return new Promise((resolve) => {
    // Kill any existing processes on our ports
    exec('pkill -f "node server.js" 2>/dev/null; pkill -f "vite" 2>/dev/null', () => {
      setTimeout(resolve, 500)
    })
  })
}

// Call claude CLI (uses existing auth)
function callClaude(prompt) {
  return new Promise((resolve, reject) => {
    // Use --print with --tools "" to disable tools, pipe prompt via stdin
    const proc = spawn('claude', ['--print', '--tools', ''], {
      cwd: ROOT,
      env: { ...process.env },
      stdio: ['pipe', 'pipe', 'pipe']
    })

    let stdout = ''
    let stderr = ''

    proc.stdout.on('data', (data) => {
      stdout += data.toString()
    })

    proc.stderr.on('data', (data) => {
      stderr += data.toString()
    })

    proc.on('close', (code) => {
      if (code === 0) {
        resolve(stdout.trim())
      } else {
        reject(new Error(`claude exited with code ${code}: ${stderr}`))
      }
    })

    proc.on('error', (err) => {
      reject(err)
    })

    // Write prompt to stdin and close
    proc.stdin.write(prompt)
    proc.stdin.end()
  })
}

// Utility functions
function readFile(filepath) {
  try {
    return fs.readFileSync(filepath, 'utf-8')
  } catch {
    return ''
  }
}

function writeFile(filepath, content) {
  fs.writeFileSync(filepath, content, 'utf-8')
}

function log(msg, color = colors.reset) {
  const time = new Date().toLocaleTimeString('en-US', { hour12: false })
  console.log(`${colors.dim}[${time}]${colors.reset} ${color}${msg}${colors.reset}`)
}

function trace(msg) {
  const time = new Date().toLocaleTimeString('en-US', { hour12: false })
  const line = `[${time}] ${msg}\n`
  fs.appendFileSync(FILES.trace, line)
}

// Strip markdown code fences from Claude output
function stripCodeFences(text) {
  // Remove ```markdown or ```html or ``` wrappers (handles newlines)
  let result = text.trim()
  // Remove opening fence
  result = result.replace(/^```(?:markdown|html|[a-z]*)\s*/i, '')
  // Remove closing fence
  result = result.replace(/\s*```\s*$/i, '')
  return result.trim()
}

function clearLine() {
  process.stdout.write('\r\x1b[K')
}

function showStatus() {
  clearLine()
  const pauseStatus = isPaused ? `${colors.yellow}PAUSED${colors.reset}` : `${colors.green}RUNNING${colors.reset}`
  const modeColor = modeColors[currentMode] || colors.reset
  process.stdout.write(
    `${colors.dim}Loop #${loopCount}${colors.reset} | ` +
    `Mode: ${modeColor}${currentMode}${colors.reset} | ` +
    `${pauseStatus} | ` +
    `${colors.dim}${lastAction}${colors.reset}`
  )
}

// Rubric evaluation
const RUBRIC = {
  problem: { keywords: ['problem', 'issue', 'pain', 'frustrate', 'annoying', 'hate', 'difficult'], points: 3 },
  user: { keywords: ['user', 'customer', 'people', 'someone', 'they', 'person'], points: 2 },
  solution: { keywords: ['solution', 'idea', 'build', 'create', 'make', 'app', 'tool'], points: 3 },
  feature: { keywords: ['feature', 'button', 'page', 'screen', 'input', 'form', 'list'], points: 2 },
  flow: { keywords: ['flow', 'step', 'then', 'next', 'after', 'first', 'finally'], points: 2 },
  name: { keywords: ['called', 'name', 'title'], points: 1 },
  visual: { keywords: ['look', 'design', 'color', 'layout', 'style', 'ui', 'ux'], points: 2 },
  action: { keywords: ['click', 'tap', 'swipe', 'drag', 'submit', 'save', 'delete'], points: 2 },
  data: { keywords: ['data', 'store', 'save', 'load', 'sync', 'database'], points: 1 },
  ready: { keywords: ['ready', 'done', 'complete', 'finish', 'ship', 'launch', 'deploy'], points: 1 },
}

function evaluateRubric(text) {
  const lower = text.toLowerCase()
  let score = 0
  const matched = []

  for (const [category, { keywords, points }] of Object.entries(RUBRIC)) {
    for (const keyword of keywords) {
      if (lower.includes(keyword)) {
        score += points
        matched.push(category)
        break
      }
    }
  }

  return { score, matched, maxScore: 19 }
}

// Detect intent to build an app
function detectsAppIntent(text) {
  const lower = text.toLowerCase()

  const intentPatterns = [
    // Direct app mentions
    /\b(build|create|make|develop|design)\s+(an?\s+)?(app|application|tool|product|thing|something)/,
    /\b(app|application|tool)\s+(that|which|to|for)/,
    /\b(want|need|should|could|let'?s)\s+(build|create|make|have)/,
    // Feature discussions
    /\b(feature|button|screen|page|form|input|interface|ui|ux)\b/,
    /\b(user|users)\s+(can|will|should|could)/,
    /\bwhen\s+(they|you|user|someone)\s+(click|tap|press|open)/,
    // Product thinking
    /\b(product|mvp|prototype|demo)\b/,
    /\b(idea|concept)\s+for\b/,
    /\bsolve\s+(this|that|the)\s+problem/,
  ]

  return intentPatterns.some(pattern => pattern.test(lower))
}

// Mode transition logic
function determineMode(transcription) {
  const lower = transcription.toLowerCase()

  // Explicit triggers for later stages
  if (lower.includes("let's build it") || lower.includes("lets build it") || lower.includes("build it now")) {
    return 'DEMO'
  }
  if (lower.includes("ship it") || lower.includes("ready to ship") || lower.includes("deploy")) {
    return 'SHIP'
  }

  // Rubric-based transitions
  const { score } = evaluateRubric(transcription)

  if (score >= 10) return 'WIREFRAME'

  // Switch to SPEC as soon as app-building intent is detected
  if (score >= 5 || detectsAppIntent(transcription)) return 'SPEC'

  return 'START'
}

// Generate spec using Claude CLI
async function generateSpec(transcription) {
  log('Generating spec...', colors.blue)
  trace('Generating SPEC.md')

  const prompt = `Based on this product conversation, generate a product spec in markdown format.

Conversation:
${transcription}

Generate a spec with these sections:
# Product Name (infer a catchy name)

## Problem
What problem are we solving?

## Target User
Who is this for?

## Core Flow
Numbered steps of the main user journey

## Key Features
Bullet list of must-have features

## Nice to Have
Optional features mentioned

Keep it concise but complete. Use the exact information from the conversation. Return ONLY the raw markdown content - no code fences, no explanation.`

  const result = await callClaude(prompt)
  return stripCodeFences(result)
}

// Generate wireframe using Claude CLI
async function generateWireframe(spec, transcription) {
  log('Generating wireframe...', colors.magenta)
  trace('Generating WIREFRAME.html')

  const prompt = `Create an HTML wireframe mockup for this product. Use a fun, hand-drawn sketchy style.

SPEC:
${spec}

CONVERSATION CONTEXT:
${transcription}

Requirements:
1. Self-contained HTML with inline CSS
2. Mobile-first (max-width: 375px centered)
3. Show 2-3 key screens as cards
4. Use sketchy/hand-drawn CSS borders (box-shadow trick)
5. Include playful copy that matches the conversation tone
6. Use emoji where appropriate
7. Make buttons look tappable
8. Show the core user flow

Return ONLY the raw HTML starting with <!DOCTYPE html> - no code fences, no explanation.`

  const result = await callClaude(prompt)
  return stripCodeFences(result)
}

// Generate hints based on current state
function generateHints(mode, transcription) {
  const { score, matched } = evaluateRubric(transcription)
  const missing = Object.keys(RUBRIC).filter(k => !matched.includes(k))

  const hintMap = {
    problem: "What problem are you trying to solve?",
    user: "Who is this for? Describe your target user.",
    solution: "What's your solution idea?",
    feature: "What features should it have?",
    flow: "Walk me through the user flow.",
    name: "What should we call this?",
    visual: "How should it look?",
    action: "What actions can users take?",
    data: "What data needs to be stored?",
    ready: "Are we ready to build?"
  }

  if (mode === 'START' && missing.length > 0) {
    return hintMap[missing[0]] || "Tell me about your product idea."
  }
  if (mode === 'SPEC' && score < 10) {
    const need = missing.slice(0, 2).map(k => hintMap[k]).join('\n')
    return `Getting there! Still need:\n${need}`
  }
  if (mode === 'WIREFRAME') {
    return "Looking good! Say 'let's build it' when ready."
  }
  if (mode === 'DEMO') {
    return "App is building... give feedback on what you see."
  }
  return ""
}

// Main loop iteration
async function runLoop() {
  if (isPaused || isProcessing) return

  loopCount++

  try {
    // Read current state
    const transcription = readFile(FILES.transcription)
    const currentModeFile = readFile(FILES.mode).trim().toUpperCase()

    if (currentModeFile && ['START', 'SPEC', 'WIREFRAME', 'DEMO', 'SHIP'].includes(currentModeFile)) {
      currentMode = currentModeFile
    }

    // Check if transcription changed
    if (transcription === lastTranscription) {
      lastAction = 'Waiting for input...'
      showStatus()
      return
    }

    lastTranscription = transcription
    isProcessing = true

    // Determine target mode
    const targetMode = determineMode(transcription)

    // Handle mode transitions
    if (targetMode !== currentMode) {
      const oldMode = currentMode

      // Transition: START -> SPEC
      if (oldMode === 'START' && targetMode === 'SPEC') {
        lastAction = 'Transitioning to SPEC...'
        showStatus()

        const spec = await generateSpec(transcription)
        writeFile(FILES.spec, spec)
        writeFile(FILES.mode, 'SPEC')
        currentMode = 'SPEC'

        log(`Mode: START → SPEC`, colors.blue)
        trace('Transition: START → SPEC')
      }

      // Transition: SPEC -> WIREFRAME
      else if ((oldMode === 'START' || oldMode === 'SPEC') && targetMode === 'WIREFRAME') {
        lastAction = 'Transitioning to WIREFRAME...'
        showStatus()

        // Generate spec first if needed
        let spec = readFile(FILES.spec)
        if (!spec) {
          spec = await generateSpec(transcription)
          writeFile(FILES.spec, spec)
        }

        const wireframe = await generateWireframe(spec, transcription)
        writeFile(FILES.wireframe, wireframe)
        writeFile(FILES.mode, 'WIREFRAME')
        currentMode = 'WIREFRAME'

        log(`Mode: ${oldMode} → WIREFRAME`, colors.magenta)
        trace(`Transition: ${oldMode} → WIREFRAME`)
      }

      // Transition: -> DEMO
      else if (targetMode === 'DEMO' && oldMode !== 'DEMO') {
        writeFile(FILES.mode, 'DEMO')
        currentMode = 'DEMO'
        log(`Mode: ${oldMode} → DEMO`, colors.green)
        trace(`Transition: ${oldMode} → DEMO`)
        lastAction = 'Building app...'
      }

      // Transition: -> SHIP
      else if (targetMode === 'SHIP') {
        writeFile(FILES.mode, 'SHIP')
        currentMode = 'SHIP'
        log(`Mode: ${oldMode} → SHIP`, colors.cyan)
        trace(`Transition: ${oldMode} → SHIP`)
      }
    }

    // Update hints
    const hints = generateHints(currentMode, transcription)
    if (hints) {
      writeFile(FILES.hints, hints)
    }

    // Update spec if in SPEC mode and content changed significantly
    if (currentMode === 'SPEC' || currentMode === 'WIREFRAME') {
      const existingSpec = readFile(FILES.spec)
      if (!existingSpec || transcription.length - existingSpec.length > 200) {
        lastAction = 'Updating spec...'
        showStatus()
        const spec = await generateSpec(transcription)
        writeFile(FILES.spec, spec)
        trace('Updated SPEC.md')
      }
    }

    // Update wireframe if in WIREFRAME mode and conversation changed
    if (currentMode === 'WIREFRAME') {
      const existingWireframe = readFile(FILES.wireframe)
      // Regenerate if empty or transcription grew significantly
      if (!existingWireframe.trim() || transcription.length > (lastWireframeLength || 0) + 150) {
        lastAction = 'Updating wireframe...'
        showStatus()
        let spec = readFile(FILES.spec)
        if (!spec) {
          spec = await generateSpec(transcription)
          writeFile(FILES.spec, spec)
        }
        const wireframe = await generateWireframe(spec, transcription)
        writeFile(FILES.wireframe, wireframe)
        lastWireframeLength = transcription.length
        log('Updated wireframe', colors.magenta)
        trace('Updated WIREFRAME.html')
      }
    }

    lastAction = 'Monitoring...'

  } catch (err) {
    log(`Error: ${err.message}`, colors.red)
    trace(`Error: ${err.message}`)
    lastAction = `Error: ${err.message.slice(0, 30)}...`
  } finally {
    isProcessing = false
    showStatus()
  }
}

// Setup keyboard input
function setupKeyboard() {
  readline.emitKeypressEvents(process.stdin)
  if (process.stdin.isTTY) {
    process.stdin.setRawMode(true)
  }

  process.stdin.on('keypress', (str, key) => {
    if (key.ctrl && key.name === 'c') {
      console.log('\n')
      log('Stopping servers...', colors.dim)
      stopServers()
      log('Goodbye!', colors.cyan)
      process.exit(0)
    }

    switch (key.name) {
      case 'space':
      case 'p':
        isPaused = !isPaused
        console.log('')
        log(isPaused ? 'Loop PAUSED' : 'Loop RESUMED', isPaused ? colors.yellow : colors.green)
        showStatus()
        break

      case 'q':
        console.log('\n')
        log('Stopping servers...', colors.dim)
        stopServers()
        log('Goodbye!', colors.cyan)
        process.exit(0)
        break

      case 's':
        console.log('')
        log(`Status: Mode=${currentMode}, Loops=${loopCount}, Paused=${isPaused}`, colors.cyan)
        showStatus()
        break

      case 'm':
        console.log('')
        log('Forcing mode check...', colors.cyan)
        lastTranscription = '' // Force reprocess
        runLoop()
        break

      case 'c':
        console.log('')
        log('Clearing spec, back to SPEC mode...', colors.blue)
        writeFile(FILES.spec, '')
        writeFile(FILES.mode, 'SPEC')
        currentMode = 'SPEC'
        lastAction = 'Spec cleared'
        showStatus()
        break

      case 'd':
        console.log('')
        log('Restarting demo...', colors.green)
        writeFile(FILES.mode, 'DEMO')
        currentMode = 'DEMO'
        lastAction = 'Demo restarted'
        // Could trigger app rebuild here if needed
        showStatus()
        break

      case 'r':
        console.log('')
        log('Full reset to START...', colors.yellow)
        writeFile(FILES.mode, 'START')
        writeFile(FILES.transcription, '')
        writeFile(FILES.spec, '')
        writeFile(FILES.wireframe, '')
        writeFile(FILES.hints, 'What problem are you trying to solve?')
        currentMode = 'START'
        lastTranscription = ''
        lastAction = 'Reset complete'
        showStatus()
        break
    }
  })
}

// Main
async function main() {
  console.clear()
  console.log(`
${colors.cyan}╔═══════════════════════════════════════════╗
║                                           ║
║   ${colors.bright}Proto Studio${colors.cyan}                            ║
║   ${colors.dim}Voice-to-Product Design System${colors.cyan}           ║
║                                           ║
╚═══════════════════════════════════════════╝${colors.reset}

${colors.dim}Controls:${colors.reset}
  ${colors.bright}Space/P${colors.reset}  Pause/Resume loop
  ${colors.bright}S${colors.reset}        Show status
  ${colors.bright}M${colors.reset}        Force mode check
  ${colors.bright}C${colors.reset}        Clear spec → SPEC mode
  ${colors.bright}D${colors.reset}        Restart demo
  ${colors.bright}R${colors.reset}        Full reset → START
  ${colors.bright}Q${colors.reset}        Quit (stops servers)

${colors.dim}───────────────────────────────────────────${colors.reset}
`)

  // Kill any existing servers first
  log('Checking for existing servers...', colors.dim)
  await killExistingServers()

  // Start servers
  await startServers()

  // Initialize state
  currentMode = readFile(FILES.mode).trim().toUpperCase() || 'START'
  lastTranscription = readFile(FILES.transcription)

  console.log('')
  log(`Loop starting in ${currentMode} mode`, modeColors[currentMode])
  console.log(`${colors.dim}───────────────────────────────────────────${colors.reset}`)

  // Setup keyboard controls
  setupKeyboard()

  // Run loop every 2 seconds
  setInterval(runLoop, 2000)

  // Initial status
  showStatus()
}

main().catch(err => {
  console.error('Fatal error:', err)
  process.exit(1)
})
