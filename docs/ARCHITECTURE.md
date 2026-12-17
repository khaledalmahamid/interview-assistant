# Architecture

The application is intentionally a small Electron application:

- `main.js`: application lifecycle, visible `BrowserWindow`, macOS menu and Dock identity, permissions, safeStorage credentials, window layout persistence, and validated IPC handlers.
- `preload.js`: the narrow `contextBridge` API for credentials, profile defaults, window layout, and app events.
- `index.html`: renderer UI, settings persistence, audio capture and voice activity detection, transcription requests, provider streaming, question filtering, and escaped Markdown rendering.
- `build/`: macOS icon sources used by development and Electron Packager.

The renderer currently owns provider HTTP requests because this is the existing working design. Context isolation, sandboxing, CSP, escaped rendering, and restricted IPC reduce the renderer attack surface. A future major change could move provider requests into the main process, but that would require a broader behavioral and credential-flow migration.
