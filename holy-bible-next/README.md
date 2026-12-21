# ✝ Holy Bible — Multilingual Scripture Reader

A fully offline Electron desktop Bible app featuring **11 translations across 7 languages** — English, Amharic, Afaan Oromo, Sidamo, Somali, Wolayita and Dawro — with built-in study resources (Amharic commentary & dictionary, English JFB notes) and offline maps.

## ✨ Features

- 📖 **11 Bible translations** — KJV, NIV, NASV, NST, መጽሐፍ ቅዱስ, Borana, Guji, Sidamo, Somali, Wolayita (NT only) and Dawro
- ⊞ Side-by-side parallel view
- 🔍 Scoped search — Entire Bible / Old Testament / New Testament / Current book
- 🖊 6-color verse highlighting (persists after closing)
- 📝 Inline verse notes (auto-saved)
- 🔖 Bookmarks with a Library tab to review all saved items
- 📚 **Study Resources** — Amharic text commentary, Amharic dictionary (browse by letter or search) and English JFB commentary
- 🗺 **Maps & Locations** — offline maps and photos of Bible places
- 🙏 Prayer journal, reading plans and reading history
- 🌙 Night mode & adjustable font size
- 💾 Personal-data backup & restore (versioned envelope)
- 🔄 Automatic update check against GitHub Releases
- 📴 Fully offline — no internet required to read or study
- 🚫 No native menu bar — clean modern UI

## 📥 Download

Go to the [**Releases**](https://github.com/Yisak-Gezahegn/holy-bible/releases) page and download:

- **`Holy Bible Setup 1.3.0.exe`** — Windows installer (one-click install)

## 🛠 Build from Source

```bash
git clone https://github.com/Yisak-Gezahegn/holy-bible.git
cd holy-bible/holy-bible-next
npm install
npm start          # run in development
npm run dist       # build installer → dist3/
```

### Quality checks

```bash
npm test            # unit tests (node:test)
npm run validate:data   # validate every bundled translation
npm run release:check   # verify required release files
```

## 📁 Project Structure

```
holy-bible-next/
├── main.js                  # Electron main process
├── src/
│   ├── index.html           # App UI
│   ├── renderer.js          # App logic
│   ├── style.css            # Styles
│   ├── preload/index.js     # Secure IPC bridge
│   └── core/                # i18n, translations, study-viewer, backup, …
├── data/
│   ├── en_kjv.json          # English KJV
│   ├── en_niv.json          # English NIV
│   ├── amharic_*.json       # Amharic translations
│   ├── oromo_kw.json        # Afaan Oromo (Borana)
│   ├── guji.json, sidamo.json, somali.json, wolayita.json, dawro.json
│   └── study/               # Amharic commentary, dictionary, English notes
├── assets/                  # icons, bible-images/, map-images/
└── scripts/                 # build & data-validation scripts
```

## About

Developed by **Yisak Gezahegn**
Adama, Ethiopia
Computer Science Department, Haramaya University

🕊 *Made in loving memory of Gezahegn Mamo*

> "Bringing the Word of God to every reader, in every language."

## License

MIT © 2026 Yisak Gezahegn
