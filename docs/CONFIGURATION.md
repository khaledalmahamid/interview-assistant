# Configuration

Provider keys are entered in Settings and encrypted through Electron `safeStorage`. They are never read from environment variables or committed files.

Renderer preferences are stored in the application’s local storage, including provider/model choice, microphone selection, profile text, transcription language, display mode, appearance, and window layout. A new installation starts with an empty profile. Credentials and profile data are local to the current operating-system user.
