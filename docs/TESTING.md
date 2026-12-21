# Testing

## Automated foundation checks

From `holy-bible-next/`:

```powershell
npm test
npm run validate:data
npm audit --omit=dev
npm run release:check
```

## Current automated tests

- English, Amharic, and Oromo data contain 66 books (all 10 full datasets).
- Bible chapter/verse structures contain only supported types.
- Electron main configuration disables renderer Node integration.
- Electron context isolation and sandbox mode are enabled.
- Renderer CSP disables unsafe inline scripts.
- Legacy v1 personal data migrates into the versioned user-data envelope.
- Malformed personal data and invalid highlight ranges are rejected safely.
- Canonical 66-book metadata remains ordered and unique.
- Every active translation matches the canonical chapter-count baseline.
- Backup envelopes are format-versioned and require restore checksums.
- Font-size and night-mode settings migrate safely.
- AI functionality is fully removed (module, IPC, preload bridge, UI strings).
- Commentary (JFB + Amharic), Amharic dictionary, and Genesis educational index validate.
- Offline map catalog and gallery files validate with no invented coordinates.
- Resource1 license documentation exists; restricted resources are not exported.

See [docs/TESTING_REPORT.md](TESTING_REPORT.md) for the latest full run.

## Manual regression checks

Before feature completion, manually verify:

- Application starts.
- All 11 translation data files load.
- KJV, NIV, Amharic, Oromo, and the remaining translations select correctly.
- Parallel view loads without mixing translations.
- Search, highlights, notes, bookmarks, and library persist.
- Night mode and font size work.
- Window can close and reopen.
- Offline reading continues to work.
- Inline commentary appears below the selected verse and stays synchronized.
- Amharic dictionary browsing and search work with Ethiopic ordering.
- Offline map opens full-screen with zoom/pan and Escape to close.
- Study and Maps tabs remain usable without internet.
