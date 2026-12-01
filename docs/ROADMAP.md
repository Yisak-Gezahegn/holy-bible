# Development Roadmap

## ✅ Phase 0 — Protection, Audit, and Planning
Complete. v1.0.1 backup verified (21/21 SHA-256 checks pass).

## ✅ Phase 1 — Foundation
Complete.
- Secure Electron architecture (contextIsolation, CSP, preload bridge, safeStorage)
- Versioned personal data migration
- Backup/restore with SHA-256
- 46 automated tests

## ✅ Phase 2 — Bible Data and Multilingual Support
Complete.
- 11 translations available: KJV, NIV, NASV, NST, AMH, KW, GJI, Sidamo, Somali, Wolayita (NT), Dawro
- Language dropdown with 7 language groups
- Parallel view with per-column translation selectors
- XML and JSON importers

## ✅ Phase 3 — Reader and Study Experience
Complete.
- Daily verse bilingual popup (English + Amharic, 20s auto-close)
- Rotating Bible background images (Resource1/Images)
- Reading history (last 20 passages)
- Reading Plans: 4 built-in plans with progress tracking
- Keyboard shortcuts (ArrowLeft/Right, Ctrl+F, +/-/0)
- Verse context menu, multi-verse selection, copy/share

## ✅ Phase 4 — Dictionary and Study Resources
Complete.
- Amharic commentary page viewer (1,763 pages, verse-indexed)
- Amharic dictionary page viewer (287 pages, letter-indexed)
- English JFB commentary text search and book browsing
- Page viewer: zoom, drag-to-scroll, keyboard navigation
- 📖 verse button links directly to commentary

## ✅ Phase 5 — Biblical Geography (partial)
Core complete.
- 29 biblical locations with photos and maps from Resource1/map_image/
- Fullscreen image lightbox
- Google Maps integration deferred (requires API key + billing approval)

## 🔄 Phase 6 — Educational Resources
In progress.
- Commentary and dictionary content connected to Bible passages ✅
- Book introductions and chapter summaries: pending additional content from developer

## ✅ Phase 7 — AI Bible Assistant (foundation complete)
- Correct Gemini API endpoint (gemini-3.8-flash, free tier)
- Local Scripture and commentary grounding
- 6 quick-prompt buttons
- Markdown response rendering
- Privacy controls (personal context toggle)
- Key stored with OS encryption

## Phase 8 — Release Preparation
Pending.
- Full regression testing
- Installer build and signing
- Documentation review
- Performance profiling
- v1.2.0 release candidate

## Future
- Sermon preparation tools
- Cross-references
- Prayer journal
- Evangelism outlines
- Google Maps integration (after billing approval)
- Additional Bible translations as supplied by developer
