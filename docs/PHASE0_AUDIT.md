# Holy Bible - Phase 0 Audit

Date: 2026-11-30

## 1. Repository and Git status

- Repository: `Yisak-Gezahegn/holy-bible`
- Branch: `master`
- Package version: `1.0.1`
- Existing commits inspected:
  - `a2e5c00` v1.0.1 - NIV, highlights, notes, bookmarks, library, scoped search
  - `4c8b77d` Add about section, LICENSE, README, and copyright info
  - `7467a52` Initial release
- Before Phase 0 changes, Git had two untracked items: `Resource1/` and `prompt.md`.
- No working-tree tracked-file changes were present at audit start.

## 2. Protected v1.0.1 backup

The original v1.0.1 application is preserved under [legacy-v1.0.1/](/d:/Gihon/holy-bible/legacy-v1.0.1). It contains the application source, assets, data, scripts, package manifests, README, license, and VS Code settings.

Verification:

- 21 source and asset files were copied.
- Backup size: 19,592,321 bytes.
- Python SHA-256 comparison against the original: 21 files verified, 0 missing, 0 mismatches.
- [SHA256-MANIFEST.csv](/d:/Gihon/holy-bible/legacy-v1.0.1/SHA256-MANIFEST.csv) and [SHA256SUMS.txt](/d:/Gihon/holy-bible/legacy-v1.0.1/SHA256SUMS.txt) record the backup.

The backup must remain read-only in normal development.

## 3. Current architecture

- Electron desktop application.
- Main process: [main.js](/d:/Gihon/holy-bible/main.js)
- Renderer: [src/renderer.js](/d:/Gihon/holy-bible/src/renderer.js)
- UI markup: [src/index.html](/d:/Gihon/holy-bible/src/index.html)
- Styling: [src/style.css](/d:/Gihon/holy-bible/src/style.css)
- Bible data: [data/](/d:/Gihon/holy-bible/data)
- Native menus are disabled.
- The renderer loads local JSON files with Node.js filesystem APIs.
- User highlights, notes, and bookmarks are stored in browser `localStorage` under `hb_userdata_v1`.

The app is currently a small, single-renderer monolith. It has no preload process, IPC boundary, test suite, or separate modules.

## 4. Existing features

Implemented in the source:

- English, Amharic, and Afaan Oromo language selection.
- KJV, NIV, Amharic, and Oromo data loading.
- Three-column parallel reading.
- Testament and book navigation.
- Chapter navigation.
- Whole-Bible, Testament, and book search.
- Six-color verse highlights.
- Verse notes.
- Verse bookmarks.
- Library filtering by highlights, bookmarks, and notes.
- Night mode.
- Adjustable font size.
- Fully local JSON-based reading.
- Electron NSIS, DMG, and AppImage build targets.

The data files exist and the features are implemented in source. This audit does not claim runtime behavior has passed manual or automated testing.

## 5. Bible data audit

All four active JSON datasets contain 66 books and 1,189 chapters.

| File | Books | Chapters | Verses |
|---|---:|---:|---:|
| `data/amharic_bible.json` | 66 | 1,189 | 30,752 |
| `data/en_kjv.json` | 66 | 1,189 | 31,100 |
| `data/en_niv.json` | 66 | 1,189 | 31,103 |
| `data/oromo_bible.json` | 66 | 1,189 | 31,103 |

Formats:

- English JSON: array of `{ abbrev, chapters: string[][] }`.
- Amharic JSON: object with `title` and `books`; each chapter uses `{ chapter, title, verses }`.
- Oromo JSON: object with `title` and `books`; each chapter uses `{ chapter, title, verses }`.

Risks:

- Verse totals differ, so verse alignment must not assume identical numbering.
- NIV completeness and exact licensing were not verified.
- Amharic completeness and source/edition metadata were not verified.
- Oromo completeness and source/edition metadata were not verified.
- The Amharic `amt` version is a UI placeholder with no file.

## 6. Resource1 catalog

Resource1 contains 2,240 files totaling approximately 1.135 GB.

Types:

- 2,060 JPG files
- 146 PNG files
- 20 Python scripts
- 8 JSON files
- 4 XML files
- 2 TTF fonts

Major content:

- Amharic NASV and NST XML Bibles.
- Oromo Kitaaba Qulqulluu XML Bible.
- Sidamo XML Bible.
- Dawro, Guji, Somali/Jimale, and Wolaytta JSON content.
- English commentary JSON.
- Amharic commentary pages and index.
- Amharic dictionary index and page images.
- Processing, verification, rendering, and probe scripts.
- Bible and study-resource image assets.

No resource licensing, provenance, or text-accuracy verification has been performed. See [docs/RESOURCE1_CATALOG.md](/d:/Gihon/holy-bible/docs/RESOURCE1_CATALOG.md).

## 7. Dependencies and build status

- Electron `^41.1.1`
- electron-builder `^26.8.1`
- `node_modules/` is absent.
- `npm list --depth=0` reported both Electron dependencies as unmet.
- No test framework or test scripts are configured.
- No package scripts exist for linting or validation.

## 8. Security audit

- No API keys, passwords, or tokens were found in the inspected application source.
- No network fetching or external API use was found in the renderer.
- [main.js](/d:/Gihon/holy-bible/main.js) uses `nodeIntegration: true` with `contextIsolation: false`.
- This is a high-risk Electron configuration because local Node capabilities are exposed to renderer content.
- A preload context with an allow-listed IPC API is recommended for the next architecture.
- Browser `localStorage` is local and contains no server synchronization.
- The app is offline-oriented and has no cloud account or analytics in the inspected source.
- The visible source does not contain secrets.

## 9. Features that need testing

- Electron startup and window lifecycle.
- All 66 books and 1,189 chapters in every translation.
- Parallel verse rendering and mismatch behavior.
- Search scope and special-character handling.
- Highlight, note, bookmark, and library persistence.
- Night mode and font-size persistence.
- Windows installer build.
- macOS and Linux packaging.
- Large commentary/dictionary resource loading.
- Upgrade behavior for local user data.

## 10. Known bugs and risks

- NIV is visible in README and UI definitions, but runtime `npm` dependencies are not installed.
- Amharic NIV-era UI placeholder `amt` is present as "coming soon".
- The renderer contains all application logic, making isolated testing difficult.
- Electron security settings should be hardened.
- Search data and verse alignment should be validated across translations.
- Data licensing and source provenance are unknown for supplied resources.
- There is no backup/restore mechanism for `localStorage`.
- There is no automated backup or migration plan for user data.
- No automated tests or test fixtures exist.

## 11. Reusable components and resources

Reusable from v1.0.1:

- Electron desktop shell.
- Existing top bar and sidebar layout.
- Bible reader and chapter navigation.
- Parallel reading concept.
- Search UI and search scope.
- Settings and library UX.
- Local JSON loading approach.
- Color theme and icon assets.
- User preference and library patterns.

Reusable resources:

- Existing JSON translations.
- Bible images.
- Dictionary and commentary scans.
- Commentary/dictionary indexes.
- Supplied XML and JSON translations.
- Amharic fonts.

## 12. Recommended architecture

Preserve the existing Electron/HTML/CSS/JavaScript stack and add gradual structure:

- `legacy-v1.0.1/` read-only backup.
- `holy-bible-next/` isolated implementation.
- `src/main/` Electron main-process code.
- `src/preload/` strict IPC bridge.
- `src/renderer/` UI, state, and feature modules.
- `src/core/` Bible data, search, validation, and storage.
- `src/features/` reader, library, dictionary, commentary, and later geography.
- `data/` maintained curated Bible datasets.
- `Resource1/` developer-supplied source resources, kept separate from package output until validated.
- `tests/` unit and integration tests.
- `docs/` architecture, data, licensing, and roadmap documents.

Avoid copying user data or secrets into new source files.

## 13. Recommended folder structure

```text
holy-bible/
├── legacy-v1.0.1/
├── Resource1/
├── holy-bible-next/
├── data/
├── docs/
├── tests/
├── main.js
├── src/
├── assets/
├── package.json
└── README.md
```

This structure keeps the old application and supplied resources separate while allowing future development without modifying v1.0.1.

## 14. Development roadmap

1. Phase 0: complete and obtain approval.
2. Phase 1: create the modular foundation, validation, tests, and secure Electron boundary.
3. Phase 2: validate and import multilingual Bible data.
4. Phase 3: improve reader and study tools.
5. Phase 4: add dictionary and commentary.
6. Phase 5: add geography and maps.
7. Later phases: reading plans, sermon tools, and strictly constrained optional AI study tools.

## 15. Recommended release version

Recommend `1.1.0` for the next approved release after the foundation phase. Reserve `2.0.0` for a major architecture migration or breaking user-data change.

## 16. Approval gate

Major implementation is stopped at this point. Begin nothing else until the developer approves the Phase 0 findings and proposed structure.
