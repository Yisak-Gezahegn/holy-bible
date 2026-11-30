# AI Guide

## Provider

Holy Bible uses Google Gemini through the Gemini API Interactions endpoint.

The app does not include or hardcode an API key.

## API key setup

1. Open AI Bible Assistant.
2. Create or obtain a Gemini API key from Google AI Studio.
3. Enter the key in the AI settings section.
4. Save the key.

On supported Windows systems, Electron secure storage encrypts the key locally. The renderer never receives the API key.

## Privacy

- Personal-context sharing is enabled by default.
- Users can disable personal-context sharing.
- AI can be disabled completely.
- Notes, highlights, and bookmarks are not sent merely because the app opens.
- AI sends only current-chapter relevant personal context when sharing is enabled.
- Gemini is an external online service.

## Grounding

Each request includes:

- Verified local passage text from the active Bible translation.
- Relevant supplied English commentary where available.
- Relevant local personal context only when enabled.

The assistant must distinguish Scripture from interpretation and must not invent verses or citations.

## Limitations

- Gemini availability and free-tier limits can change.
- Network, timeout, provider, and rate-limit failures are handled without crashing the app.
- Supplied commentary and data may be incomplete.
- AI answers require verification against the local Scripture and authoritative source material.
