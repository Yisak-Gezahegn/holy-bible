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

- English, Amharic, and Oromo data contain 66 books.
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

## Manual regression checks

Before feature completion, manually verify:

- Application starts.
- All four existing data files load.
- KJV, NIV, Amharic, and Oromo selection works.
- Parallel view loads without mixing translations.
- Search, highlights, notes, bookmarks, and library persist.
- Night mode and font size work.
- Window can close and reopen.
- Offline reading continues to work.
- AI key storage and personal-context settings are verified.
- Study and Maps tabs remain usable without internet.
