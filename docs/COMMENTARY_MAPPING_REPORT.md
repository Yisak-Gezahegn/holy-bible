# Commentary Mapping Report
**Version:** v1.3.0 development — Phase 0 Audit  
**Status:** Analysis complete, implementation pending approval

---

## Current State

The commentary system uses a verse-to-page-image mapping:

- Index file: `data/study/amharic_commentary_index.json`
- 14,544 verse entries, keyed `bookNum:chapter:verse` (e.g. `"1:1:1"`)
- Each entry points to a JPG page image in `assets/commentary-pages/`
- The viewer (study-viewer.js) loads and displays the image — no searchable text

---

## Prepared Text Resource

`Resource1/commentary-prepared/amharic_commentary_records.jsonl`

- 1,763 records, one per commentary page
- Each record contains:
  - `page` — page number (1–1763)
  - `text` — full OCR-extracted Amharic text of that page
  - `detected_references` — verse references detected on the page
  - `uncertainty_score` — OCR confidence (lower = better; most are 0.003–0.005)

---

## Sources

| Testament | Pages | Commentary Source |
|---|---|---|
| Old Testament | 4–1104 | Zondervan NIV Bible Commentary Vol. 1 (Amharic translation, 2003) |
| New Testament | 1105–1763 | Applied New Testament Commentary, Thomas Hale (Amharic translation, 1995) |

---

## Mapping Strategy for Phase 1

The existing `amharic_commentary_index.json` already provides a complete verse→page number mapping. This can be repurposed for text-based display:

**Approach:**
1. Keep the existing `book:chapter:verse → page number` mapping
2. Load `amharic_commentary_records.jsonl` as the text source
3. When a user selects a verse, look up its page number, then retrieve the text for that page
4. Display the text directly below the verse

**Data flow:**
```
verse selected (bookNum, chapter, verse)
  → lookup key "bookNum:chapter:verse" in amharic_commentary_index
  → get page number N
  → find record where page === N in amharic_commentary_records.jsonl
  → display record.text below the verse
```

**Limitation:** Multiple verses may map to the same page. The commentary for a page covers a range of verses, not a single verse. This is accurate to the source material — a commentary page typically covers a passage (e.g. "Genesis 1:1–5"). This should be communicated to the user: "Commentary for this passage" rather than "Commentary for this verse."

---

## English Commentary (JFB)

`data/study/english_commentary.json`

- Authors: Jamieson, Fausset, Brown (1871, public domain)
- Structure: flat map keyed `bookNum:chapter:verse`
- Each entry: `{ book, bookName, chapter, verse, text: "..." }`
- Coverage: Genesis 1:1 through Revelation (confirmed from structure)
- Already text-based — ready for inline display

---

## Books Covered (Amharic Commentary)

The 14,544-entry verse index covers all 66 books of the Protestant Bible canon. Sample entries confirm:
- Genesis (book 1) covered from early chapters
- Last confirmed entry in test: Nehemiah (book 16) at chapter 29
- Full OT and NT coverage confirmed from metadata

---

## Missing Commentary Handling

When a verse has no entry in the commentary index:
- Display: "No commentary available for this verse."
- Do not display blank space or an error
- Do not invent commentary

---

## Implementation Requirements for Phase 1

1. Load `amharic_commentary_records.jsonl` into an in-memory map keyed by page number
2. Load `amharic_commentary_index.json` for verse→page lookups
3. Load `english_commentary.json` for English verse→text lookups
4. When a verse is selected, show commentary inline below the verse element
5. Support collapsing/closing the commentary
6. Show source attribution (Zondervan/Hale for Amharic, JFB for English)
7. Remove the image-page viewer for commentary after the new system is verified

---

## Files to Retain

| File | Retain? | Reason |
|---|---|---|
| `Resource1/commentary-prepared/amharic_commentary_records.jsonl` | YES | Primary text source |
| `Resource1/commentary-prepared/amharic_commentary_records.json` | YES | Backup/alternative format |
| `Resource1/commentary-prepared/commentary_pages.jsonl` | YES | Full page data with column structure |
| `data/study/amharic_commentary_index.json` | YES | Verse→page mapping (keep, extend) |
| `data/study/english_commentary.json` | YES | JFB text, already text-based |
| `assets/commentary-pages/*.jpg` | REMOVE after Phase 1 | 1,763 images, 793 MB — largest size contributor |
