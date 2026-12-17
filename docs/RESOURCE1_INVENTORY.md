# Resource1 Inventory
**Generated:** Phase 0 Audit — v1.3.0 development
**Location:** `d:\Gihon\holy-bible\Resource1\`

---

## Directory Summary

| Folder | Files | Total Size | File Types |
|---|---|---|---|
| `commentary-prepared/` | 3,239 | ~2,329 MB | .txt, .json, .jsonl, .png |
| `Dictionary/` | 427 | ~217 MB | .traineddata, .py, .json, .jsonl, .png |
| `Images/` | 10 | ~0.5 MB | .jpg |
| `map_image/` | 148 | ~26 MB | .jpg, .jfif, .webp, .png |
| `work/` | 81 | ~4.6 MB | .py, .png |
| **Root-level files** | 8 | ~74 MB | .xml, .json |

**Total Resource1 size on disk: approximately 2,651 MB (2.6 GB)**

---

## Root-Level Bible Translation Files

| Filename | Format | Size | Language | Content |
|---|---|---|---|---|
| `AmharicNASVBible.xml` | XML | 6.8 MB | Amharic | NASV Bible (full OT+NT) |
| `AmharicNSTBible.xml` | XML | 7.3 MB | Amharic | NST Bible 2005 (full OT+NT) |
| `Dawro_Bible.json` | JSON | 33.2 MB | Dawro | Full Dawro Bible |
| `Guji_Bible.json` | JSON | 9.5 MB | Guji Oromo | Full Guji Bible |
| `OromoKitaabaWaaqaBible.xml` | XML | 4.5 MB | Oromo (Borana) | Kitaaba Waaqaa |
| `SidamoBible.xml` | XML | 4.6 MB | Sidamo | Full Sidamo Bible |
| `somale_jimale.json` | JSON | 6.0 MB | Somali | Full Somali Bible |
| `Wolaytta_New_Testament.json` | JSON | 2.1 MB | Wolayita | New Testament only |

**Status:** These are the original source files. Processed versions already exist in `holy-bible-next/data/`. These should be preserved and not modified.

---

## commentary-prepared/

### Root Files

| Filename | Size | Description |
|---|---|---|
| `amharic_commentary_prepared.txt` | 16.5 MB | Full OCR text of the Amharic commentary (raw) |
| `amharic_commentary_records.jsonl` | 17.0 MB | 1,763 records, one per page, with OCR text + detected verse refs |
| `amharic_commentary_records.json` | 17.1 MB | Same as above in JSON array format |
| `commentary_pages.json` | 32.9 MB | Full page-level structure with column_text fields |
| `commentary_pages.jsonl` | 32.8 MB | Same as above, JSONL format |
| `commentary_ocr.txt` | 16.3 MB | Raw OCR output text |
| `review_pages.txt` | 0.001 MB | Small review/notes file |

### crops/ Subdirectory
- **3,232 PNG files** — cropped column images extracted from the commentary PDF pages
- Naming: `page_NNNN_left.png` and `page_NNNN_right.png`
- Size range: approximately 0.59–0.77 MB each
- **These are intermediate work files, not needed for the application**

### Commentary Data Structure (amharic_commentary_records.jsonl)

Each record (one per page) has this structure:
```json
{
  "page": 11,
  "source": "...",
  "source_image": "...",
  "text": "Amharic OCR text with verse references...",
  "detected_references": ["21:14", "44:21", ...],
  "uncertainty_score": 0.004
}
```

### Commentary Sources
- **OT (pages 4–1104):** Zondervan NIV Bible Commentary, Volume 1 — Old Testament (Amharic translation, 2003)
- **NT (pages 1105–1763):** Applied New Testament Commentary by Thomas Hale (Amharic translation, 1995)
- Also references The Expositor's Bible Commentary
- **Language:** Amharic (Ethiopic Unicode)
- **Total pages:** 1,763

### Existing Commentary Index (data/study/amharic_commentary_index.json)
- **14,544 verse entries** — keyed as `bookNum:chapter:verse`
- Each entry: `{ book, chapter, verse, page, img: "pages/page_NNNN.jpg" }`
- Points to commentary page images in `assets/commentary-pages/`
- Currently **image-based** presentation (page scan viewer)

### Prepared Text Commentary (amharic_commentary_records.jsonl)
- 1,763 records corresponding to 1,763 pages
- Contains actual extracted Amharic text per page
- Detected verse references included with uncertainty scores
- **This is the key resource for Phase 1 (text-based commentary replacement)**

---

## Dictionary/

### Root Files

| Filename | Size | Description |
|---|---|---|
| `amh.traineddata` | 8.0 MB | Tesseract OCR trained data for Amharic |
| `eng.traineddata` | 3.9 MB | Tesseract OCR trained data for English |
| `osd.traineddata` | 10.1 MB | Tesseract orientation/script detection |
| `extract_dictionary.py` | 0.004 MB | Python script used to extract dictionary pages |

### extracted/ Subdirectory

| Filename | Size | Description |
|---|---|---|
| `dictionary_pages.json` | (see jsonl) | Full page extraction results |
| `dictionary_pages.jsonl` | — | 287 records, one per dictionary page |
| `crops/` | 287 PNG files | Cropped dictionary page images |

### Dictionary Data Structure (dictionary_pages.jsonl)

```json
{
  "page": 1,
  "source": "...",
  "columns": 1,
  "column_text": { "page": "Amharic text..." },
  "text": "Amharic text..."
}
```

### Dictionary Sources
- **Title:** የመጽሐፍ ቅዱስ መዝገበ ቃሳት (Bible Dictionary)
- **Subtitle:** የኢትዮጵያ አብያተ ክርስቲያናት የመጽሐፍ ቅዱስ ማኅበር (Ethiopian Bible Society)
- **Language:** Amharic (Ethiopic Unicode)
- **Total pages:** 287 (crops 1–287)
- **Content:** Biblical terms, people, places, and theological concepts in Amharic

### Existing Dictionary Index (data/study/amharic_dictionary_index.json)
- Structure: `{ entries: [] }` — **entries array is empty (0 entries)**
- The dictionary has NOT been imported yet
- **This confirms the dictionary needs to be built from `dictionary_pages.jsonl`**

### OCR Trained Data (.traineddata files)
- These are Tesseract model files used during the extraction phase
- **Not needed in the application** — can be excluded from packaging

---

## Images/

| Filename | Size | Description |
|---|---|---|
| `bible1.jpg` through `bible10.jpg` | ~0.5 MB total | Background/decorative Bible images |

**Status:** These are the source images. Copies exist in `assets/bible-images/` and are already bundled in the application.

---

## map_image/

- **148 image files** — biblical location images for the Maps tab
- Formats: .jpg, .jfif, .webp, .png
- Total size: ~26 MB
- **Status:** Copies bundled in `assets/map-images/` (148 files, 26 MB)

---

## work/

- 81 files (Python scripts + PNG probes)
- These are development/conversion scripts used to build the processed resources
- **Not needed in the application**
- Subdirectories: `dict_headers/`, `dict_probe/`

---

## Commentary Coverage Assessment

The existing `amharic_commentary_index.json` contains **14,544 verse-to-page mappings** covering:
- Genesis through Revelation (books 1–66)
- OT coverage: pages 4–1104 (Zondervan NIV Commentary, Amharic translation)
- NT coverage: pages 1105–1763 (Hale Applied NT Commentary, Amharic translation)

The `amharic_commentary_records.jsonl` provides extracted text for all 1,763 pages with detected verse references and uncertainty scores.

**Critical finding:** The existing commentary system is entirely image-based — it displays scanned page images, not searchable text. The `amharic_commentary_records.jsonl` file contains extracted text that can enable text-based verse-level commentary display.

---

## Dictionary Coverage Assessment

- **Source:** 287-page Amharic Bible Dictionary (Ethiopian Bible Society)
- **Current application state:** Empty index — dictionary content has NOT been imported
- **Available resource:** `dictionary_pages.jsonl` with OCR-extracted text from all 287 pages
- **Amharic alphabet ordering** must be verified from actual page content before building the navigation index

---

## Files NOT Needed in the Application (Candidates for Exclusion)

The following Resource1 files are build/work artifacts and should not be packaged:

| Path | Reason |
|---|---|
| `commentary-prepared/crops/*.png` | Intermediate image crops (3,232 files, ~2.3 GB) |
| `Dictionary/amh.traineddata` | Tesseract OCR model, not needed at runtime |
| `Dictionary/eng.traineddata` | Tesseract OCR model, not needed at runtime |
| `Dictionary/osd.traineddata` | Tesseract OCR model, not needed at runtime |
| `Dictionary/extract_dictionary.py` | Build script |
| `Dictionary/extracted/crops/*.png` | Intermediate image crops (287 files, ~163 MB) |
| `work/*.py` | Build/conversion scripts |
| `work/dict_probe/*.png` | Probe images |
| `work/dict_headers/*.png` | Header detection images |
| `commentary-prepared/review_pages.txt` | Dev notes |

**Estimated savings if excluded from packaging: ~2,500 MB**

These should be preserved in the repository for future use but excluded from the installer build.
