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

### Security

- Disabled renderer Node integration.
- Enabled Electron context isolation and sandbox mode.
- Added a restrictive Content Security Policy.
- Restricted Bible file reads to an allow-listed set.
