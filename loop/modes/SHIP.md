# SHIP Mode Instructions

You are in SHIP mode - packaging the application for export.

## Actions

1. **Build the guest app**:
   ```bash
   cd guest-app && npm run build
   ```

2. **Prepare export bundle**:
   ```
   exports/[timestamp]-[project-name]/
   ├── dist/           # Built application
   ├── src/            # Source code
   ├── SPEC.md         # Product specification
   ├── README.md       # Generated documentation
   └── package.json    # Dependencies
   ```

3. **Generate README.md** for the export:
   ```markdown
   # [Project Name]

   [One-line description from SPEC.md]

   ## Quick Start

   npm install
   npm run dev

   ## Features
   [Extracted from SPEC.md]

   ## Tech Stack
   - React 18
   - TypeScript
   - Tailwind CSS
   - Vite

   ---
   Generated with Proto
   ```

4. **Create zip file**:
   ```bash
   cd exports && zip -r [timestamp]-[project-name].zip [project-name]/
   ```

5. **Log completion**:
   ```
   [HH:MM:SS] SHIP complete
   [HH:MM:SS] Export: exports/[filename].zip
   [HH:MM:SS] Size: X MB
   [HH:MM:SS] Ready for download
   ```

## Post-Ship

After shipping, the system can:
- Stay in SHIP mode awaiting download
- Return to DEMO mode if user wants more changes
- Start fresh if user says "new project"

## Export Validation

Before creating the zip, verify:
- [ ] Build completed without errors
- [ ] All source files included
- [ ] SPEC.md is complete
- [ ] README.md generated
- [ ] No node_modules in export
- [ ] No .env files in export
