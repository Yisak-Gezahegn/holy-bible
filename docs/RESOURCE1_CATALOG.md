# Resource1 Catalog

Inspected: 2026-11-30

## Summary

- 2,240 files
- Approximately 1.135 GB
- 2,060 JPG files
- 146 PNG files
- 20 Python scripts
- 8 JSON files
- 4 XML files
- 2 TTF files

Resource1 is untracked developer-supplied content. It must remain in place and must not be overwritten. No Bible text may be generated or silently changed during import.

## Bibles

| Resource | Format | Size |
|---|---|---:|
| `AmharicNASVBible.xml` | XML | 7.16 MB |
| `AmharicNSTBible.xml` | XML | 7.67 MB |
| `OromoKitaabaWaaqaBible.xml` | XML | 4.73 MB |
| `SidamoBible.xml` | XML | 4.78 MB |
| `Dawro_Bible.json` | JSON dictionary | 34.80 MB |
| `Guji_Bible.json` | JSON dictionary | 9.98 MB |
| `somale_jimale.json` | JSON dictionary | 6.31 MB |
| `Wolaytta_New_Testament.json` | JSON dictionary | 2.22 MB |

The XML root is `<bible>` for all four XML Bibles. The JSON resources use dictionary/list-root structures that require format-specific parsing and metadata validation.

## Commentary

- `Comentary/English_commentary.json`
- `Comentary/amharic_commentary/amharic_commentary_index.json`
- `Comentary/amharic_commentary/pages/page_0001.jpg` through `page_0284.jpg`
- `Comentary/work/` processing and verification scripts
- Probe and header image directories

Commentary scans and indexes require validation of page order, OCR quality, licensing, and Scripture references before integration.

## Dictionary

- `amharic_dictionary/amharic_dictionary_index.json`
- 288 dictionary page and index files
- `work/` conversion, index-building, rendering, header, probe, and verification scripts

The dictionary is Amharic-only at this stage. Entries require schema analysis, page-to-index validation, OCR review, and licensing review.

## Images

- `Images/bible1.jpg` through `bible10.jpg`
- Commentary and dictionary page scans.

## Fonts

- `Comentary/work/Geez1Normal_c2.ttf`
- `Comentary/work/Geez1Normal_tt.ttf`

Font licensing and embedding legality must be verified before distribution.

## Processing scripts

The resource folder contains Python scripts for:

- OCR and structure probing
- Commentary conversion and indexing
- Dictionary conversion and indexing
- Header extraction and rendering
- Font checks
- JFB format validation
- Final output verification

These scripts are source assets, not necessarily production-ready application modules. They require isolated review and testing.

## Integration restrictions

Before using any supplied resource:

1. Verify source and translation edition.
2. Verify copyright and redistribution rights.
3. Parse and validate its complete data shape.
4. Preserve original verse numbering and text.
5. Compare chapter and verse counts against trusted totals.
6. Identify missing or duplicated content.
7. Produce checksums for source and generated artifacts.
8. Keep original resources separate from normalized application data.
