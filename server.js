import express from 'express'
import cors from 'cors'
import { readFileSync, writeFileSync, appendFileSync, existsSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = 3001

app.use(cors())
app.use(express.json())

// Helper to get file path
const getPath = (filename) => join(__dirname, filename)

// POST /transcription - Append transcription text
app.post('/transcription', (req, res) => {
  const { text, timestamp } = req.body
  if (!text) {
    return res.status(400).json({ error: 'text required' })
  }

  const ts = timestamp || new Date().toLocaleTimeString('en-US', { hour12: false })
  const line = `[${ts}] ${text}\n`

  try {
    appendFileSync(getPath('transcription.md'), line)
    console.log(`[transcription] ${text}`)
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /file/:name - Read a file
app.get('/file/:name', (req, res) => {
  // Files in root directory
  const rootFiles = [
    'MODE.md', 'SPEC.md', 'hints.md', 'transcription.md',
    'claude-trace.log', 'WIREFRAME.html'
  ]
  // Files in loop/ directory
  const loopFiles = ['RUBRIC.md', 'modes-config.yaml']

  const { name } = req.params

  let filepath
  if (rootFiles.includes(name)) {
    filepath = getPath(name)
  } else if (loopFiles.includes(name)) {
    filepath = getPath(`loop/${name}`)
  } else {
    return res.status(403).json({ error: 'file not allowed' })
  }

  if (!existsSync(filepath)) {
    return res.status(404).json({ error: 'file not found' })
  }

  try {
    const content = readFileSync(filepath, 'utf-8')
    res.type('text/plain').send(content)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /file/:name - Write a file (for Claude Loop)
app.post('/file/:name', (req, res) => {
  const allowedFiles = [
    'MODE.md', 'SPEC.md', 'hints.md', 'claude-trace.log', 'WIREFRAME.html'
  ]

  const { name } = req.params
  const { content } = req.body

  if (!allowedFiles.includes(name)) {
    return res.status(403).json({ error: 'file not allowed' })
  }

  if (content === undefined) {
    return res.status(400).json({ error: 'content required' })
  }

  try {
    writeFileSync(getPath(name), content)
    console.log(`[write] ${name}`)
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', mode: 'proto-server' })
})

app.listen(PORT, () => {
  console.log(`Proto server running on http://localhost:${PORT}`)
  console.log('Endpoints:')
  console.log('  POST /transcription - Add transcription line')
  console.log('  GET  /file/:name    - Read file')
  console.log('  POST /file/:name    - Write file')
})
