# Interview Assistant

![Interview Assistant icon](build/icon.png)

Interview Assistant is a small Electron desktop application for voice-based technical interview practice. It listens for a spoken question, transcribes meaningful speech, and streams an answer from a provider you configure.

Maintained by Khaled Almahamid.

## Features

- Groq, Anthropic Claude, and OpenAI answer providers.
- Groq or OpenAI Whisper transcription with English as the default language.
- Automatic voice activity and silence detection with noise-only filtering.
- Streaming answers, newest-first history, and Focus or History display modes.
- Secure API-key storage through Electron `safeStorage`.
- Editable role, experience, and instruction context stored locally.
- Vertical, Horizontal, Compact, and Custom window layouts.

## Supported platforms

macOS and Windows x64 are supported runtime and packaging targets. The application uses each platform’s native microphone permission flow. Linux is not supported or tested.

## Requirements

- macOS
- Windows 10 or newer, x64
- Node.js 18 or newer
- Microphone access
- An API key for the selected provider

## Development

```bash
npm ci
npm start
```

On Windows, use PowerShell or Command Prompt in the same project directory.

Open Settings, choose a provider and model, enter its API key, and save. Keys are encrypted with Electron `safeStorage` and are not written to source files or logs. If secure storage is unavailable, the application refuses to save the key.

Press Start and ask a technical question. Press Stop or Spacebar to finalize the current recording. Only accepted technical questions are sent to the selected provider. Use Settings to choose the microphone, transcription language, answer display, appearance, and window layout.

## Providers and data flow

Audio is captured locally by the renderer and sent only to the transcription provider selected by the configured keys. The accepted transcript and the current question are then sent to the selected answer provider. The application does not include a server or synchronize session history. Review each provider's terms and privacy policy before use.

Do not use recording or AI assistance in an actual interview without the interviewer’s permission. Use consented practice sessions only.

## Commands

| Command | Purpose |
| --- | --- |
| `npm ci` | Reproducible dependency installation |
| `npm start` | Run the development application |
| `npm test` | Run local smoke tests |
| `npm run check` | Syntax checks and tests |
| `npm run audit` | Run npm’s dependency audit |
| `npm run build-mac` | Build an unsigned macOS DMG locally |
| `npm run build:mac` | Build an unsigned macOS app and DMG |
| `npm run build:win` | Build a Windows x64 app and portable ZIP |

## Project structure

The current application intentionally remains small: `main.js` owns the Electron lifecycle, secure storage, window layout, permissions, and IPC; `preload.js` exposes the narrow context bridge; `index.html` contains the renderer UI, audio pipeline, transcription, provider streaming, and Markdown rendering; `build/` contains packaging icons. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the boundaries and known trade-offs.

## Privacy and local data

Credentials are stored in Electron’s encrypted application storage. Preferences, profile text, and session data remain in the local application profile. No personal profile or API key is included in this repository. The application does not record or transmit audio until the user starts a session.

## Known limitations

- Linux is not a supported runtime or packaging target.
- Provider and microphone behavior requires the user’s own API key, permissions, and a consented live practice session; automated tests do not contact providers or record audio.
- Local builds are unsigned. Public binary distribution additionally requires Apple signing/notarization for macOS and Windows code signing if desired.
- macOS packaging uses the audited Electron Packager toolchain. Signing and notarization are not included in local builds.

## Troubleshooting

- Grant microphone access in macOS System Settings → Privacy & Security → Microphone.
- Confirm the selected input device and transcription language in Settings.
- If a provider request fails, verify the selected key and model.
- Unsigned DMGs may require approval in macOS Privacy & Security. Signing and notarization require the maintainer’s Apple Developer credentials.

See [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md), [docs/PRIVACY.md](docs/PRIVACY.md), and [SECURITY.md](SECURITY.md).

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request. Please include tests or a reproducible validation note for behavior changes.

## License

MIT. See [LICENSE](LICENSE). The inherited `pyk-boo` copyright notice remains because substantial portions of the initial Electron renderer and main-process implementation were retained; all current project maintenance and original changes are attributed to Khaled Almahamid.
