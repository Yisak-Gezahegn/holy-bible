# Changelog — v1.3.0

## Status: In Development

This file will be updated as each phase is completed.

---

## Planned Changes

### Phase 1 — Commentary System Replacement
- Replace image-page commentary viewer with inline text-based commentary
- Display Amharic commentary (Zondervan OT + Hale NT) directly below selected verses
- Display English commentary (JFB) directly below selected verses
- Remove 1,763 commentary page images from the application (793 MB saving)

### Phase 2 — Dictionary Rebuild
- Import Amharic Bible Dictionary from Resource1
- Build Amharic alphabetical navigation
- Replace image-page dictionary with searchable text entries
- Remove 287 dictionary page images from the application (163 MB saving)

### Phase 3 — Background Image Fix
- Restore background images on Daily Bible Verse popup
- Restore background images on Shared Verses overlay

### Phase 4 — Remove AI Functionality
- Remove Gemini AI assistant from UI, navigation, settings
- Remove AI IPC channels from main process
- Remove ai-context.js
- Remove AI dependencies

### Phase 5 — Verse-Commentary Navigation
- Ensure verse selection reliably loads and displays corresponding commentary

### Phase 6 — Map Viewer Fix
- Fix location detail overlay appearing behind page content
- Add full-screen modal behavior with Escape support and zoom/pan

### Phase 7 — Microsoft Store Preparation
- Create MSIX-compatible packaging configuration
- Document publisher identity requirements

### Phase 8 — Icon and Publisher Warning
- Fix application icon to include all required Windows resolutions (16, 32, 48, 256)
- Document code-signing requirements

### Phase 9 — Auto-Update System
- Implement optional update checker using electron-updater or GitHub Releases API
- User-controlled — never force updates

### Phase 10 — Storage Optimization
- Remove build artifacts from installer
- Exclude work scripts, OCR models, and crop images from packaging
- Target installer size: under 400 MB (from ~1.3 GB)

### Phase 11 — Architecture Cleanup
- Update package.json version to 1.3.0
- Document module responsibilities

---

## Completed Changes

Verified against the `v1.3.0-dev` tree via the automated suite (`npm test`,
`npm run validate:data`, `npm run release:check`) — see
[docs/TESTING_REPORT.md](TESTING_REPORT.md).

### Phase 1 — Commentary System Replacement
- Inline text commentary rendered directly below the selected verse.
- Amharic commentary index/text and English JFB commentary are loaded as JSON.
- Legacy commentary page images excluded from the packaged build.

### Phase 2 — Dictionary Rebuild
- Amharic dictionary index with Ethiopic alphabetical browsing and search.
- Legacy dictionary page images excluded from the packaged build.

### Phase 3 — Background Image Fix
- Bible-image backgrounds restored on Daily Verse and Shared Verses.

### Phase 4 — Remove AI Functionality
- `src/core/ai-context.js` removed; AI IPC, preload bridge, UI, and strings removed.
- Covered by the `ai-removed` test file.

### Phase 5 — Verse-Commentary Navigation
- Verse selection loads the matching commentary; source-grounded, no invented content.

### Phase 6 — Map Viewer Fix
- Full-screen location overlay (z-index above page content) with Escape-to-close.
- Map/photo lightbox now supports **zoom (wheel, +/− buttons, double-click,
  pinch) and pan/drag**; background page scroll is locked while open.

### Phase 9 — Auto-Update System
- Startup GitHub Releases check announces new versions in an **in-app modal**
  showing version, release notes, and size — never forced.
- In-app HTTPS download with a progress bar, **SHA-256 integrity verification**
  (GitHub asset digest or a published `SHA256SUMS.txt`), then launch-installer +
  restart. Unverified downloads are deleted and never run.
- Dependency-free (Node built-ins only); `0 vulnerabilities` preserved.

### Phase 10 — Storage Optimization
- `assets/commentary-pages/` and `assets/dictionary-pages/` excluded from packaging.

### Phase 11 — Architecture Cleanup
- `package.json` version set to `1.3.0`; modules documented.

### Phase 7 / Phase 8 — Store & Signing (requirements documented only)
- Microsoft Store (MSIX) and code-signing requirements documented in
  [docs/WINDOWS_PACKAGING.md](WINDOWS_PACKAGING.md) and
  [docs/CODE_SIGNING_GUIDE.md](CODE_SIGNING_GUIDE.md).
- Not implemented: the owner has no Partner Center account or signing certificate yet.

---

## Pending Before Release

- Packaged / installed Windows application testing (§16).
- Owner-supplied Microsoft Store identity and code-signing certificate.
