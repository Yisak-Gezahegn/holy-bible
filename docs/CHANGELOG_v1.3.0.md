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

*(None yet — Phase 0 audit complete, awaiting owner approval)*
