# Interview Assistant

Minimal macOS Electron assistant for voice-based technical interview practice.

## Requirements

- macOS
- Node.js 18 or newer
- Microphone access
- An API key for Groq, Anthropic, or OpenAI

## Setup

```bash
npm install
npm start
```

To build a macOS package:

```bash
npm run build-mac
```

## Personal-use workflow

1. Open Settings and choose an answer provider, model, and audio input.
2. Enter the provider API key. Credentials are stored with Electron
   `safeStorage`, using macOS Keychain support when available.
3. Configure transcription, answer display, appearance, and window layout.
4. Return to Main and press Start, or use Spacebar while the focused window is
   active.
5. Ask a technical interview question. Meaningful speech is transcribed and
   the answer streams into the app.

The app supports Groq, Anthropic Claude, and OpenAI answer generation, Groq or
OpenAI Whisper transcription, Focus and History answer display, and visible
Vertical, Horizontal, Compact, and Custom window layouts. Profile defaults can
be supplied in the Git-ignored `.local/profile-defaults.json` file; user
settings and credentials remain local.

## License

MIT. See [LICENSE](LICENSE).
