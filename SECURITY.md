# Security policy

## Reporting a vulnerability

Please do not publish credentials or exploit details in an issue. Contact the maintainer privately through the GitHub repository’s current security contact. Include the affected version, a concise reproduction, and the expected versus actual security boundary.

## Security model

The renderer runs with context isolation, no Node.js integration, and sandboxing enabled. IPC handlers validate that requests originate from the local application window. API keys are encrypted with Electron `safeStorage`; there is no plaintext fallback. A restrictive Content Security Policy limits scripts, network destinations, frames, and object content.

The application sends audio and accepted transcripts to the provider selected by the user. Users are responsible for provider account security, consent, and any data-retention terms.
