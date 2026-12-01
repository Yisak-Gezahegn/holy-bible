# ✝ Holy Bible — Multilingual Scripture Reader

> *"Bringing the Word of God to every reader, in every language."*

A desktop Bible reader and study platform supporting **11 translations across 7 languages** — built with Electron, fully offline, privacy-first.

🕊 *Made in loving memory of Gezahegn Mamo*

## 🌍 Translations (11)

| Language | Translation | Coverage |
|---|---|---|
| English | KJV — King James Version | Full Bible |
| English | NIV — New International Version | Full Bible |
| አማርኛ (Amharic) | NASV — አዲሱ መደበኛ ትርጒም | Full Bible |
| አማርኛ (Amharic) | NST — አዲሱ መደበኛ ትርጉም (2005) | Full Bible |
| አማርኛ (Amharic) | ቀዳሚ ትርጉም (Original) | Full Bible |
| Afaan Oromo | KW — Kitaaba Waaqaa (Borana) | Full Bible |
| Oromo | GJI — Kitaaba Woyyuu (Guji) | Full Bible |
| Sidamo | QMX — Qullaawa Maxaafa | Full Bible |
| Somali | JIM — Kitaabka Quduuska Ah | Full Bible |
| Wolayita | WAL — Wolaytta Geeshsha Maxaafaa | New Testament |
| Dawro | DAW — Geeshsha Mas'aafaa | Full Bible |

## ✨ Features (v1.2.0)

- 📖 Read the Bible in 11 translations across 7 languages
- ⊞ Parallel view — pick any 3 translations side by side
- 🕊 Daily verse popup (English + Amharic) with rotating Bible-image background
- 📅 Reading Plans — NT in 30 days, Psalms in 30 days, Gospels in 28 days, Bible in 1 year
- 🙏 Prayer Journal — personal prayers, auto-linked to the open passage
- 🕐 Reading History — jump back to your last 20 passages
- 🔍 Scoped search — Bible / OT / NT / Current Book
- 🔗 Cross-references — right-click any verse
- 📚 Study tab — Amharic commentary (1,763 pages), Amharic dictionary (287 pages), English JFB commentary, with zoomable page viewer
- 🗺 Maps — 29 biblical locations with photos and ancient maps
- 🖼 Verse Image Share — render any verse onto a 1080×1080 Bible-image card
- 🖊 6-color highlighting, notes, bookmarks, Library
- ✨ AI Bible Assistant (optional, Gemini) — grounded in local Scripture
- 🌙 Night mode, adjustable font size, keyboard shortcuts
- 📤 Backup & restore personal data (SHA-256 verified)
- 🔒 100% local & offline — no accounts, no tracking, no cloud

## 📥 Download

Go to the [**Releases**](https://github.com/Yisak-Gezahegn/holy-bible/releases) page and download:

- **`Holy Bible Setup 1.2.0.exe`** — Windows installer (one-click install)

## 🛠 Build from Source

```bash
git clone https://github.com/Yisak-Gezahegn/holy-bible.git
cd holy-bible/holy-bible-next
npm install
npm start          # run in development
npm test           # run the 46-test suite
npm run dist       # build Windows installer → dist2/
```

> **Note:** `Resource1/` contains developer-supplied source resources (commentary/dictionary page scans, map images). The app serves these directly from disk via a secure IPC bridge. Keep the full repository folder intact when running from source.

## 📁 Project Structure

```
holy-bible/
├── holy-bible-next/        # The application (v1.2.0)
│   ├── main.js             # Electron main process + secure IPC
│   ├── src/                # Renderer, preload, core modules
│   ├── data/               # 11 Bible translations + study indexes
│   ├── tests/              # 46 automated tests
│   └── scripts/            # Importers, validation, release checks
├── legacy-v1.0.1/          # Protected original release (read-only)
├── Resource1/              # Developer-supplied source resources
│   ├── Images/             # Bible background images
│   ├── map_image/          # 148 biblical location photos & maps
│   ├── Comentary/           # Amharic commentary (1,763 pages) + JFB
│   ├── amharic_dictionary/ # 287 dictionary pages
│   └── *.xml / *.json      # Source Bible texts (8 translations)
├── docs/                   # Architecture, roadmap, licenses, guides
├── LICENSE                 # MIT
└── README.md
```

## 🔒 Privacy

All personal data (notes, highlights, bookmarks, prayers, reading plans) is stored **locally on your device**. The AI assistant is optional and only sends data when you actively ask a question. Nothing is ever sent at launch.

## 📄 License

MIT © 2026 Yisak Gezahegn

Bible translation copyrights belong to their respective publishers — see [docs/DATA_SOURCES_AND_LICENSES.md](docs/DATA_SOURCES_AND_LICENSES.md).
