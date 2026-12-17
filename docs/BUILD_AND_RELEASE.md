# Build and release

Run `npm ci`, then `npm run check` and `npm run audit`. Build the macOS package with:

```bash
npm run build-mac
```

The local build uses `@electron/packager` and the native macOS `hdiutil` command to create an unsigned arm64 DMG on Apple Silicon. Users may need to approve an unsigned application in macOS. Production distribution requires an Apple Developer signing identity and notarization credentials; those are intentionally not stored in this repository or CI.
