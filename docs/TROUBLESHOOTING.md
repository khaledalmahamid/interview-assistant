# Troubleshooting

## No microphone input

Grant microphone permission to the packaged application in macOS System Settings, then restart it. Reopen Settings and select the intended input device.

## No transcript

Check that Groq or OpenAI has a saved key, that the transcription language is correct, and that the recording contains sustained speech rather than silence or background noise.

## No answer

Check the selected answer provider, model, and key. The app ignores greetings, filler, acknowledgements, and transcripts that do not look like meaningful technical requests.

## Development launch aborts

Run `npm run check` first. If Electron exits with a native SIGABRT before a window appears, capture the macOS Console crash report and test the packaged app separately; this cannot be diagnosed by JavaScript syntax checks alone.

## Windows packaging

Run `npm run build:win` on Windows for the native ZIP workflow. Windows x64 packaging is validated by the Windows GitHub Actions runner; microphone permissions, device selection, and live providers still require manual Windows testing.
