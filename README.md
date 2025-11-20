## EasyFab Joint Studio

An Electron desktop playground for assembling rectangular or square tube joints. It combines precise numeric inputs with direct 3D manipulation, real-time joint previews, and packaging scripts so the project can ship as a standalone executable.

### Highlights
- Interactive tube workspace with drag/rotate gizmos, snap-to-angle, and orbit navigation.
- Configure dimensions, material thickness, and length for rectangular or square members.
- Add multiple tubes, edit the active member, duplicate/remove, and maintain undo/redo history.
- Wireframe ↔ solid material toggle, highlighted joint volumes, and live dimension readouts.
- Electron Forge packaging with documented steps for producing installers.

### Tech Stack
- Electron Forge + Webpack (main & preload processes)
- React 19 + TypeScript
- three.js with `@react-three/fiber` and `@react-three/drei`
- Zustand state container

### Structure
```
src/
  index.ts              # Electron main process
  preload.ts            # Safe bridge (extend as needed)
  renderer.tsx          # Renders React root
  renderer/
    App.tsx             # Layout + panels
    components/         # Scene, forms, toolbars
    state/              # Tube + history store
    utils/              # Geometry helpers / math
assets/ (optional)      # drop textures or icons here
docs/
  CHANGELOG.md          # Progress log
```

### Prerequisites
- Node.js 20+
- npm 10+

### Installation
```bash
npm install
```

### Development
```bash
npm start      # launches Electron + hot reload
npm run lint   # TypeScript-aware lint checks
```

### Packaging Steps
1. **Install dependencies:** `npm install`
2. **Build executables:** `npm run build:electron`
3. **Locate artifacts:** Electron Forge stores the platform-specific installers under `out/` (e.g., `out/make/squirrel.windows/x64/` on Windows). Distribute the `.exe` located there.

### Useful Controls
- **Left click** tube body to select; the gizmo attaches automatically.
- **Transform gizmo** buttons switch between move and rotate, with optional 45° snapping.
- **OrbitControls:** drag to orbit, right-drag to pan, scroll to zoom.
- **Undo / Redo:** toolbar buttons capture creation, deletion, and transform edits.

### Testing Checklist
- Create rectangular & square tubes with varying thicknesses.
- Use the gizmo to align members; verify joint highlights go red (contact) or amber (preview).
- Toggle wireframe to inspect interference.
- Run `npm run build:electron` and install the generated package.


