# Build and release

Run `npm ci`, then `npm run check`, `npm audit`, and `npm audit --omit=dev`. Build packages with:

```bash
npm run build-mac
npm run build:win
```

The macOS build uses `@electron/packager` and native `hdiutil` to create an unsigned app and DMG. The Windows build targets x64 and creates a portable app directory and ZIP; Windows runners use native PowerShell ZIP creation. The Windows `.ico` is generated from the existing branded PNG and committed as `build/icon.ico`.

Local builds are unsigned. Users may need to approve an unsigned application in macOS or Windows. Production distribution requires platform signing and, for macOS, notarization credentials; those are intentionally not stored in this repository or CI.
