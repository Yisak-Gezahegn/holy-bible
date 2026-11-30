# Holy Bible - Next Architecture

## Isolation

`holy-bible-next/` is the Phase 1 development location. The original v1.0.1 application remains under `legacy-v1.0.1/` and is not modified during development.

## Stack

- Electron
- HTML
- CSS
- JavaScript
- Local JSON Bible data
- Browser `localStorage`
- Node.js built-in test runner

## Processes

### Main process

`holy-bible-next/main.js` creates the application window and a restricted IPC listener.

The listener:

- Accepts only an allow-listed Bible filename.
- Resolves the file inside `holy-bible-next/data/`.
- Reads and parses local JSON.
- Returns structured success/error output.

### Preload process

`holy-bible-next/src/preload/index.js` exposes only `holyBible.readJson(filename)` to the renderer.

It does not expose Node modules, Electron APIs, shell access, filesystem writes, or unrestricted IPC.

### Renderer

`holy-bible-next/src/renderer.js` contains the existing reader behavior and uses the preload bridge for Bible JSON.

The renderer uses:

- `nodeIntegration: false`
- `contextIsolation: true`
- Electron sandbox mode
- A restrictive Content Security Policy

## Data

The current datasets remain copied in `holy-bible-next/data/`. No Scripture text was changed during isolation.

Data validation is implemented in `src/core/bible-data.js`. The validation script checks JSON readability and basic 66-book structure.

`src/core/translations.js` defines canonical 66-book metadata and chapter-count expectations.
Translation metadata identifies language, script, source filename, verification status, and known licensing uncertainty.

## Storage

Personal notes, highlights, and bookmarks remain in the existing `localStorage` key `hb_userdata_v1`.

The `src/core/user-data.js` module validates and migrates legacy v1 records into storage
version 2. Malformed JSON and invalid entries fall back safely. Valid v1 entries and IDs are preserved.

## Backup and restore

`src/core/backup.js` defines the versioned backup envelope.
The Electron main process:

- Opens native save/open dialogs.
- Limits backups to 5 MB.
- Writes backups atomically through a temporary file.
- Adds a SHA-256 checksum.
- Re-normalizes restored personal data.
- Rejects unsupported formats, invalid JSON, oversized files, and checksum mismatches.

## Next steps

1. Migrate personal data to a validated versioned storage module.
2. Split renderer behavior into feature modules.
3. Add import and backup/restore.
4. Add full reference validation and translation metadata.
