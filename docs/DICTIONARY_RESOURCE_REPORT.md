# Dictionary Resource Report
**Version:** v1.3.0 development — Phase 0 Audit  
**Status:** Analysis complete, implementation pending approval

---

## Current State

The dictionary feature exists in the UI (study-viewer.js, same image-page viewer as commentary) but has **no content**. The index file `data/study/amharic_dictionary_index.json` contains an empty entries array.

The dictionary pages are displayed from `assets/dictionary-pages/` (287 JPGs, 163 MB) but without an index, users cannot navigate or search — they can only page through images manually.

---

## Available Resource

`Resource1/Dictionary/extracted/dictionary_pages.jsonl`

- 287 records, one per dictionary page
- Each record:
  ```json
  {
    "page": 1,
    "source": "...",
    "columns": 1,
    "column_text": { "page": "Amharic text..." },
    "text": "Amharic text..."
  }
  ```

**Source document:**
- Title: የመጽሐፍ ቅዱስ መዝገበ ቃሳት (Bible Dictionary)
- Publisher: Ethiopian Bible Society (አብያተ ክርስቲያናት)
- Language: Amharic
- Coverage: 287 pages of biblical terms, people, places, theological concepts

---

## Amharic Alphabet Ordering

The correct Ethiopic (Ge'ez) alphabet order for navigation is:

ሀ ሁ ሂ ሃ ሄ ህ ሆ → ለ ሉ ሊ ላ ሌ ል ሎ → ሐ ሑ ሒ ሓ ሔ ሕ ሖ → ...

The standard ordering by first letter (base form) used for dictionary navigation:

| Order | Letter | Unicode Range |
|---|---|---|
| 1 | ሀ (Hä) | U+1200 |
| 2 | ለ (Lä) | U+1208 |
| 3 | ሐ (Ḥä) | U+1210 |
| 4 | መ (Mä) | U+1218 |
| 5 | ሠ (Śä) | U+1220 |
| 6 | ረ (Rä) | U+1228 |
| 7 | ሰ (Sä) | U+1230 |
| 8 | ሸ (Šä) | U+1238 |
| 9 | ቀ (Qä) | U+1240 |
| 10 | ቈ (Qwä) | U+1248 |
| 11 | ቐ (Q̈ä) | U+1250 |
| 12 | ቘ | U+1258 |
| 13 | በ (Bä) | U+1260 |
| 14 | ቨ (Vä) | U+1268 |
| 15 | ተ (Tä) | U+1270 |
| 16 | ቸ (Čä) | U+1278 |
| 17 | ኀ (Ḫä) | U+1280 |
| 18 | ነ (Nä) | U+1290 |
| 19 | ኘ (Ñä) | U+1298 |
| 20 | አ (Ä) | U+12A0 |
| 21 | ከ (Kä) | U+12A8 |
| 22 | ኸ (K̈ä) | U+12B8 |
| 23 | ወ (Wä) | U+12C8 (and U+12D0) |
| 24 | ዐ (ʿÄ) | U+12D0 |
| 25 | ዘ (Zä) | U+12D8 |
| 26 | ዠ (Žä) | U+12E0 |
| 27 | የ (Yä) | U+12E8 |
| 28 | ደ (Dä) | U+12F0 |
| 29 | ዸ (Ḍä) | U+12F8 |
| 30 | ጀ (Jä) | U+1300 |
| 31 | ገ (Gä) | U+1308 |
| 32 | ጐ (Gwä) | U+1310 |
| 33 | ጠ (Ṭä) | U+1320 |
| 34 | ጨ (Č̣ä) | U+1328 |
| 35 | ጰ (Ṗä) | U+1330 |
| 36 | ጸ (Ṣä) | U+1338 |
| 37 | ፀ (Ṡä) | U+1340 |
| 38 | ፈ (Fä) | U+1348 |
| 39 | ፐ (Pä) | U+1350 |

**For the navigation UI:** Only letters that actually begin dictionary entries need to appear as navigation buttons. Letters with no entries should be omitted or shown as disabled.

---

## Implementation Plan for Phase 2

### Step 1 — Parse OCR text into entries
The `dictionary_pages.jsonl` text must be parsed to identify individual dictionary entries. Each entry typically begins with a bolded Amharic word followed by its definition. This requires:
1. Reading all 287 pages of text
2. Identifying entry headings (usually a word at the start of a line in a distinct pattern)
3. Associating following text as the definition
4. Extracting any Bible references embedded in the text

**Note:** OCR quality varies. Some entries may be partially garbled. Entries should be preserved as-is from the OCR text rather than rewritten.

### Step 2 — Build the dictionary index
Create `data/study/amharic_dictionary_index.json` with structure:
```json
{
  "meta": { "source": "...", "language": "am", "totalEntries": N },
  "entries": [
    {
      "id": "unique-id",
      "headword": "አምላክ",
      "firstLetter": "አ",
      "definition": "...",
      "references": ["Gen 1:1", ...],
      "page": 45
    }
  ]
}
```

### Step 3 — Build the UI
- Amharic alphabet bar at the top (buttons for each letter with entries)
- Clicking a letter scrolls to or filters to entries beginning with that letter
- Search box for text matching
- Entry detail view with headword, definition, and Bible references
- "Back to list" navigation

### Step 4 — Remove image-based dictionary
After the text-based dictionary is verified:
- Remove `assets/dictionary-pages/*.jpg` from the build (287 files, 163 MB)
- Keep the original `Resource1/Dictionary/` source files

---

## Files to Retain

| File | Retain? | Reason |
|---|---|---|
| `Resource1/Dictionary/extracted/dictionary_pages.jsonl` | YES | Primary text source |
| `Resource1/Dictionary/extracted/dictionary_pages.json` | YES | Alternative format |
| `data/study/amharic_dictionary_index.json` | YES | Will be rebuilt |
| `assets/dictionary-pages/*.jpg` | REMOVE after Phase 2 | 287 images, 163 MB — not needed once text-based |
| `Resource1/Dictionary/*.traineddata` | PRESERVE in repo, exclude from build | OCR models, not runtime-needed |
