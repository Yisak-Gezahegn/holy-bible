# Release Process

## Preconditions

- Phase 0 protected backup remains valid.
- Active Bible data passes `npm run validate:data`.
- Automated tests pass.
- Personal-data backup and restore are manually tested.
- Existing reader features pass manual regression.
- Restricted or unverified Resource1 translations are not bundled.
- API keys and personal data are absent from source and artifacts.

## Release command

From `holy-bible-next/`:

```powershell
npm run release
```

This runs tests, Bible validation, release file checks, and Electron Builder.

## Release artifacts

Electron Builder writes to `holy-bible-next/dist2/`.

Before publishing:

- Verify the Windows NSIS installer opens.
- Verify the app opens in the installed location.
- Verify the application title and version.
- Verify existing highlights, notes, and bookmarks survive an upgrade.
- Verify backup and restore use the 5 MB limit and checksum validation.
- Verify offline reading with no internet connection.
- Verify AI is disabled or missing-key behavior remains safe.
- Verify no API key appears in logs or package files.
- Create release notes and update the changelog.
