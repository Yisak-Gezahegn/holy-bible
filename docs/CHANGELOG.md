# Changelog

## Unreleased — v1.2.0 Development

### Phase 7 — AI Bible Assistant
- Fixed Gemini API endpoint: now uses correct `/v1beta/models/gemini-3.8-flash:generateContent`
- Request body uses standard `contents/parts/text` schema
- Response parsed from `candidates[0].content.parts[0].text`
- Added temperature 0.4, maxOutputTokens 2048, safety settings
- 6 quick-prompt buttons: Explain passage, Historical context, Key themes, Study questions, Prayer points, Sermon outline
- Markdown rendering: headings, bold, italic, bullet lists in AI responses
- Styled loading, error, and welcome states in the response area

### Phase 5 — Biblical Geography (Maps)
- 29 real biblical locations with photos and maps from Resource1/map_image/
- Location browser with accordion cards grouped by OT / NT / Both
- Descriptions and Bible reference badges for each location
- Fullscreen lightbox on image click (Esc or click outside to close)
- IPC handler extended to serve Resource1/map_image/ files securely
- Allowed .jfif and .webp extensions alongside .jpg and .png

### Phase 3 — Reader & Study Improvements
- **Daily verse popup**: fullscreen bilingual popup on startup
  - English (KJV) + Amharic (NASV) for the same verse
  - 20-second countdown bar, auto-closes
  - Close with ✕, Esc, click outside, or Close button
  - Background: today's rotating Bible image (Resource1/Images)
  - "Read chapter" button jumps directly to the passage
- **Reading Plans (📅)**: 4 built-in plans
  - New Testament in 30 Days
  - Psalms in 30 Days (5 Psalms/day)
  - Four Gospels in 28 Days
  - Bible in One Year (365 days)
  - Progress bar, day counter, today's reading, Mark done, Read now
  - Progress persists in localStorage

### Phase 4 — Dictionary & Commentary
- Rebuilt Study tab with page-viewer for all image-based content
- Amharic commentary: 66-book navigation → opens commentary page images
- Amharic dictionary: 26-letter sections + maps/intro navigation
- English commentary (JFB): browse by book, search text
- Page viewer: Prev/Next, zoom −/+/reset (Ctrl+wheel), drag-to-scroll
- Each verse has 📖 button that jumps to its commentary page
- IPC handler serves Resource1 page images securely (no bundling)

### Phase 2 — Bible Data and Multilingual Support
- Imported 7 new Bible translations from Resource1:
  NASV (Amharic), NST (Amharic), Kitaaba Waaqaa (Oromo/Borana),
  Sidamo, Somali (Jimale), Guji Oromo, Wolayita NT, Dawro
- 3 Amharic versions: NASV + NST + original (ቀዳሚ ትርጉም)
- Language selector redesigned as dropdown with language groups
- Parallel view: per-column translation dropdowns (any 3 from all languages)
- Bible data importers: import-xml-bible.js, import-json-bible.js

### Phase 1 — Foundation (complete)
- Secure Electron: nodeIntegration off, contextIsolation on, sandbox, CSP
- Preload IPC bridge with allow-listed Bible and study file access
- API key stored with Electron safeStorage (OS encryption)
- Versioned personal data migration
- Backup and restore with SHA-256 checksums
- 46 automated tests, all passing

## v1.1.0 Release Candidate (2026-11-30)
- 34 automated tests passing
- Windows NSIS installer built successfully
- Four Bible datasets structurally validated

## v1.0.1 (tagged)
- NIV translation added
- Verse highlights, notes, bookmarks, library, scoped search
