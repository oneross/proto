#!/bin/bash
# Reset Proto to initial state for demo
# Run from project root: ./loop/reset-demo.sh

# Change to project root (parent of loop/)
cd "$(dirname "$0")/.."

echo "Resetting Proto for demo..."

# Reset mode
echo "START" > MODE.md

# Reset spec
cat > SPEC.md << 'EOF'
# Product Specification

*This spec will be populated as the conversation progresses.*

---

## Problem Statement

(Not yet defined)

## Target User

(Not yet defined)

## Core User Flow

(Not yet defined)

---

## Details

(Awaiting conversation input)
EOF

# Reset transcription
cat > transcription.md << 'EOF'
# Transcription Log

EOF

# Reset hints
echo "What problem are you trying to solve?" > hints.md

# Clear trace
> claude-trace.log

# Clear tasks
rm -f tasks/*.md 2>/dev/null
rm -f tasks/done/*.md 2>/dev/null

# Remove guest app if exists
rm -rf guest-app 2>/dev/null

# Remove wireframe
rm -f WIREFRAME.html 2>/dev/null

# Clear exports
rm -rf exports/*.zip 2>/dev/null

echo "Done! Proto reset to START mode."
echo ""
echo "To run the demo:"
echo "  1. npm run dev"
echo "  2. Open http://localhost:5173 in Chrome"
echo "  3. node loop/loop.js"
echo "  4. See docs/design/DEMO_SCRIPT.md"
