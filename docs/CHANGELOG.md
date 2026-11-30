# Changelog

## Unreleased - Foundation

### Added

- Isolated `holy-bible-next/` development application.
- Verified v1.0.1 backup and SHA-256 manifest.
- Secure preload IPC for local Bible JSON reads.
- Canonical 66-book and translation metadata.
- Bible JSON and chapter-count validation.
- Versioned personal-data migration.
- Manual backup and restore for personal study data.
- SHA-256 backup checksums.
- Automated Node test suite.

### Reader

- Added Ctrl/Command verse selection.
- Added right-click verse context actions.
- Added verse and multi-verse copy formatting.
- Added native share support with clipboard fallback.

### Study Resources

- Added an in-app Study tab.
- Added English JFB verse commentary lookup.
- Added Amharic commentary reference lookup by verse.
- Added Amharic dictionary letter sections and indexed term search.

### Maps

- Added an offline Maps and Locations tab.
- Added a cataloged 10-image offline gallery.
- Clearly marked supplied images as not verified ancient maps.
- Added explicit no-invented-location behavior.
- Added a disabled Google Maps status until secure configuration and billing approval exist.

### Educational Resources

- Added an Educational Index study mode.
- Added source-grounded book-start, chapter, and verse navigation.
- Added Amharic commentary page/reference links.
- Explicitly avoids generated book introductions or AI commentary.

### AI Foundation

- Added an AI Bible Assistant tab.
- Added encrypted Gemini API-key storage using Electron safeStorage.
- Added key status, save, and removal actions.
- Added local Scripture and supplied-commentary grounding.
- Added personal-context sharing controls.
- Added Gemini Interactions API request handling with offline, timeout, and rate-limit errors.

### Security

- Disabled renderer Node integration.
- Enabled Electron context isolation and sandbox mode.
- Added a restrictive Content Security Policy.
- Restricted Bible file reads to an allow-listed set.

## Release 1.1.0 - Candidate

### Release verification

- 34 automated tests pass.
- Four active Bible datasets pass structural and canonical chapter validation.
- Windows NSIS installer artifact built successfully.
- Installer SHA-256: `77D34E9F9D6EDDC0F668B77891121F3377563E1D5865AE272B6BE3839191FF80`
- Production dependency audit reports 0 vulnerabilities.
- Restricted Resource1 translations remain outside bundled app data.
