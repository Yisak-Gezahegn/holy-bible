# Project Architecture
**Application:** Holy Bible Desktop  
**Version audited:** v1.2.2 (HEAD: 44e9f7e)  
**Audit date:** Phase 0 — v1.3.0 development

---

## Repository Layout

```
holy-bible/                         ← Git repository root
├── holy-bible-next/                ← ACTIVE APPLICATION (Electron)
│   ├── main.js                     ← Electron main process
│   ├── package.json                ← version 1.2.0 (note: not updated to 1.2.2)
│   ├── RELEASE-MANIFEST.json
│   ├── src/
│   │   ├── index.html              ← Single-page UI shell (22 KB)
│   │   ├── renderer.js             ← All renderer logic (101 KB, ~2,600 lines)
│   │   ├── style.css               ← All styles (68 KB)
│   │   ├── core/
│   │   │   ├── ai-context.js       ← AI grounding context builder
│   │   │   ├── backup.js           ← User data backup
│   │   │   ├── bible-data.js       ← Bible data utilities
│   │   │   ├── educational-resources.js
│   │   │   ├── i18n.js             ← Internationalisation strings (9.5 KB)
│   │   │   ├── study-viewer.js     ← Image-page study viewer (19 KB)
│   │   │   ├── translations.js     ← Translation metadata (9.2 KB)
│   │   │   ├── user-data.js        ← Bookmarks, highlights, notes
│   │   │   └── verse-actions.js    ← Right-click/selection verse actions
│   │   └── preload/
│   │       └── index.js            ← IPC bridge (contextBridge)
│   ├── data/
│   │   ├── en_kjv.json             ← KJV Bible (4.3 MB)
│   │   ├── en_niv.json             ← NIV Bible (3.8 MB)
│   │   ├── amharic_nasv.json       ← Amharic NASV (5.9 MB)
│   │   ├── amharic_nst.json        ← Amharic NST (6.4 MB)
│   │   ├── amharic_bible.json      ← Amharic (classic) (5.4 MB)
│   │   ├── oromo_kw.json           ← Oromo Kitaaba Waaqaa (3.6 MB)
│   │   ├── guji.json               ← Guji Oromo (4.4 MB)
│   │   ├── sidamo.json             ← Sidamo (3.7 MB)
│   │   ├── somali.json             ← Somali (4.5 MB)
│   │   ├── wolayita.json           ← Wolayita NT only (0.9 MB)
│   │   ├── dawro.json              ← Dawro (4.1 MB)
│   │   ├── cross_references.json   ← Cross-reference map (0.007 MB)
│   │   ├── offline_maps_catalog.json ← 148 map location entries (0.014 MB)
│   │   └── study/
│   │       ├── amharic_commentary_index.json  ← 14,544 verse→page mappings (2 MB)
│   │       ├── amharic_dictionary_index.json  ← EMPTY — not yet imported
│   │       └── english_commentary.json        ← JFB Commentary full text (12.8 MB)
│   ├── assets/
│   │   ├── icon.ico / icon.png / icon.icns / icon-512.png
│   │   ├── bible-images/           ← 10 background JPGs (0.5 MB)
│   │   ├── commentary-pages/       ← 1,763 commentary page JPGs (793 MB)
│   │   ├── dictionary-pages/       ← 287 dictionary page JPGs (163 MB)
│   │   └── map-images/             ← 148 map images (26 MB)
│   ├── tests/
│   ├── scripts/
│   ├── dist2/ dist3/               ← Previous build outputs (not committed)
│   └── node_modules/
├── Resource1/                      ← Owner-supplied source resources
├── docs/                           ← Documentation
├── legacy-v1.0.1/                  ← Legacy version preserved
└── .gitignore / README.md / LICENSE
```

---

## Technology Stack

| Component | Technology |
|---|---|
| Runtime | Electron v41.1.1 |
| Packaging | electron-builder v26.8.1 |
| Main process | Node.js (CommonJS) |
| Renderer | Vanilla JavaScript (no framework) |
| Styles | Vanilla CSS with CSS custom properties |
| Data | JSON files loaded synchronously via IPC |
| User data | localStorage (bookmarks, highlights, notes, settings, history) |
| IPC model | contextBridge + ipcRenderer.sendSync / ipcRenderer.on |
| Build type | `asar: false` — files unpacked |
| Output | NSIS Windows installer |

---

## Application Features (Current Status)

### Working Features
| Feature | Location | Status |
|---|---|---|
| Bible reading (11 translations) | renderer.js | ✅ Working |
| Book/chapter/verse navigation | renderer.js | ✅ Working |
| Search (full-text) | renderer.js | ✅ Working |
| Bookmarks | user-data.js | ✅ Working |
| Highlights (5 colors) | user-data.js | ✅ Working |
| Notes per verse | user-data.js | ✅ Working |
| Reading history (last 20) | renderer.js | ✅ Working |
| Cross-references | renderer.js | ✅ Working |
| Daily Bible Verse popup | renderer.js | ✅ Working |
| Verse-to-image share | renderer.js | ✅ Working |
| Background image (daily verse) | renderer.js | ⚠️ Broken — see below |
| Background image (share) | renderer.js | ⚠️ Broken — see below |
| Offline Maps (148 locations) | renderer.js | ✅ Maps display |
| Map popup/detail overlay | renderer.js | ⚠️ Popup appears behind page content |
| Prayer Journal | renderer.js | ✅ Working |
| Amharic Commentary (image) | study-viewer.js | ✅ Working (image viewer) |
| English Commentary (JFB) | study-viewer.js | ✅ Working (text) |
| Bible Dictionary | study-viewer.js | ⚠️ Viewer exists, index empty |
| AI Bible Assistant (Gemini) | ai-context.js, main.js | ✅ Working — scheduled for removal |
| Application icon | assets/icon.ico | ✅ Fixed — 6 frames (16–256px), embedded via signAndEditExecutable default |
| Auto-update | — | ❌ Not implemented |

---

## Main Process (main.js)

### Responsibilities
- Creates BrowserWindow with security settings
- Strips native menu
- Resolves icon path at runtime
- Handles all IPC channels

### IPC Channels
| Channel | Direction | Purpose |
|---|---|---|
| `bible:read-json` | sync | Load a Bible translation JSON |
| `study:read-json` | sync | Load a study resource JSON |
| `resource1:page-image` | sync | Resolve a file:// URI for an image |
| `clipboard:write-text` | sync | Write text to clipboard |
| `ai:key-status` | sync | Check if Gemini key is configured |
| `ai:key-set` | sync | Encrypt and store Gemini key |
| `ai:key-clear` | sync | Delete stored Gemini key |
| `ai:send` | async | Send question to Gemini API |
| `userdata:*` | sync | Bookmarks, highlights, notes, settings |
| `backup:*` | sync | Backup and restore user data |

### Security Configuration
- `nodeIntegration: false`
- `contextIsolation: true`
- `sandbox: true`
- `devTools: false`
- Allowlist-based file access (ALLOWED_BIBLE_FILES, ALLOWED_STUDY_FILES)
- Path traversal prevention on image requests

---

## Renderer Architecture

`renderer.js` is a single large file (~2,600 lines) containing:

1. **Bible data loading and caching** — loadJSON, VERSION_DEFS, BIBLE_CACHE
2. **UI navigation** — tab switching, book/chapter/verse selectors
3. **Verse rendering** — buildVerseEl, verse actions (bookmark, highlight, note, commentary, cross-ref, copy, share)
4. **Search** — full-text search across the active translation
5. **Study viewer bridge** — calls window.StudyViewer.openCommentaryForVerse
6. **Maps** — renderMaps, loadMapsCatalog, location detail overlay
7. **Daily verse popup** — initDailyVerse, with background image
8. **Verse share overlay** — canvas-based image generation
9. **Background image** — initBgImage, sets CSS variable --daily-bg
10. **Reading history** — localStorage-based
11. **Prayer journal**
12. **AI tab** — setup, send, receive
13. **Init sequence** — wires up all event listeners at bottom of file

---

## Commentary System (Current)

**Type:** Image-page viewer (study-viewer.js)

**Flow:**
1. User clicks 📖 button on a verse
2. renderer.js calls `StudyViewer.openCommentaryForVerse(book, chapter, verse, label)`
3. study-viewer.js looks up `amharic_commentary_index.json` for the key `book:chapter:verse`
4. If found: navigates the page viewer to the matching page image
5. Displays scanned commentary page image (not searchable text)

**Data:** `data/study/amharic_commentary_index.json` — 14,544 entries mapping verse → page number → image filename

**English commentary:** `data/study/english_commentary.json` — JFB Commentary, full text, keyed by `book:chapter:verse`, ~7,000+ entries

---

## Dictionary System (Current)

**Type:** Image-page viewer (same study-viewer.js)

**Data:** `data/study/amharic_dictionary_index.json` — **entries array is empty**

**Actual resource:** `Resource1/Dictionary/extracted/dictionary_pages.jsonl` — 287 pages of OCR text, not yet imported

**Conclusion:** The dictionary feature exists in the UI but has no content. It shows only page images from `assets/dictionary-pages/`.

---

## Background Image System (Current — Broken)

**Implementation:** `initBgImage()` in renderer.js (line ~1725)

**Intended behavior:**
1. Select one of 10 bible images based on current day
2. Load via IPC (`getPageImage('bible_images', filename)`)
3. Convert to base64 data URI via canvas (necessary because `file://` URIs cannot be used directly in CSS)
4. Set CSS variable `--daily-bg`
5. Apply to `.dv-card` background-image

**Known issue:** The function exists and appears logically sound. The background images ARE present in `assets/bible-images/`. The likely cause of the breakage is a CSS specificity issue or the CSS variable not being applied to the correct selectors for both the daily verse popup AND the verse share overlay. Investigation needed in `style.css`.

---

## Map System (Current — Partially Broken)

**Data:** `data/offline_maps_catalog.json` — 148 location entries

**Images:** `assets/map-images/` — 148 images

**Issue:** Location detail overlay (`locDetailOverlay`) is created dynamically with `document.body.appendChild(overlay)` and uses CSS class `loc-detail-overlay`. The overlay appears behind page content because of CSS stacking context issues. The `.maps-content` section or its parent likely establishes a stacking context that traps the overlay.

---

## Packaging Configuration (package.json)

```json
{
  "appId": "com.holybible.app",
  "productName": "Holy Bible",
  "asar": false,
  "icon": "assets/icon.png",
  "win": { "target": "nsis", "icon": "assets/icon.ico" }
}
```

**Icon/packaging fixes applied in v1.3.0:**
- `signAndEditExecutable: false` removed — this was preventing rcedit from embedding `icon.ico` and version metadata into `Holy Bible.exe`, which caused the Electron icon on the exe, shortcuts, taskbar and Alt+Tab.
- `assets/icon.ico` rebuilt from `assets/icon.png` with 16/32/48/64/128/256 px frames (DIB below 256, PNG 256).
- `main.js` sets `app.setAppUserModelId('com.holybible.app')` on Windows to match the NSIS shortcut AUMID.
- No code signing configured (certificate still required for publisher identity).

**Remaining notes:**
- `asar: false` — all files are unpacked, increasing installer size and disk footprint
- `version` in package.json is `1.2.0`, not `1.2.2`
- No `files` exclusion patterns to prevent packaging node_modules dev tools, work scripts, or large image crops

---

## Size Breakdown (Why the Installer is ~1.3 GB)

| Component | Size | Notes |
|---|---|---|
| assets/commentary-pages/ | 793 MB | 1,763 commentary page JPGs |
| assets/dictionary-pages/ | 163 MB | 287 dictionary page JPGs |
| assets/map-images/ | 26 MB | 148 map images |
| data/ (all JSON) | ~60 MB | Bible translations + study data |
| assets/bible-images/ | 0.5 MB | Background images |
| Electron runtime | ~200–300 MB | Electron 41 binary |
| node_modules (included) | Variable | electron-builder dependencies |

**Main contributor:** The 1,763 commentary page images (793 MB) and 287 dictionary page images (163 MB) account for approximately 956 MB of the installer — nearly all of it.

**If the commentary and dictionary are replaced with text-based implementations, those ~956 MB of images can be removed from the packaged application.**
