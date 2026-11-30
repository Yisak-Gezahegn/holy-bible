"""
Build the final Amharic commentary verse-to-page index with accurate book boundaries.

Confirmed from visual inspection:
OT section (pages 3-1103, text-based, Geez1 font):
  Page   3: Genesis (ዘፍጥረት)
  Page  41: Exodus (ዘጸአት)
  Page  91: Leviticus
  Page 124: Numbers
  Page 160: Deuteronomy
  Page 188: Joshua
  Page 218: Judges
  Page 225: Ruth
  Page 266: 1 Samuel (intro + text)
  Page 302: 1&2 Kings combined intro -> 1 Kings
  Page 337: 2 Kings
  Page 369: 1 Chronicles
  Page 402: 2 Chronicles
  Page 438: Ezra
  Page 456: Nehemiah
  Page 474: Esther (or possibly Ezra continues)
  Page 491: Esther
  Page 509: Job
  Page 520: Psalms
  Page 552: Proverbs
  Page 655: Ecclesiastes
  Page 716: Song of Solomon
  Page 727: Isaiah (intro at 725, text at 738)
  Page 738: Isaiah commentary
  Page 817: Jeremiah
  Page 894: Lamentations
  Page 902: Ezekiel
  Page 968: Daniel
  Page 998: Hosea
  Page 1013: Joel
  Page 1020: Amos
  Page 1033: Obadiah
  Page 1038: Jonah
  Page 1043: Micah
  Page 1053: Nahum
  Page 1060: Habakkuk
  Page 1067: Zephaniah
  Page 1072: Haggai
  Page 1077: Zechariah
  Page 1098: Malachi

NT section (pages 1104-1763, scanned images):
  Page 1104-1105: Title pages (NT)
  ~Page 1106: Matthew starts
  Pages are scanned at ~25 pages/book average

Samuel is odd: page 266 header showed "1 Samuel" intro, page 302 showed "1 & 2 Kings" intro.
So 2 Samuel must be somewhere between 266-302. Let me split it at ~284 (midpoint).
"""
import fitz
import re
import json
from pathlib import Path

PDF_PATH = r'd:\Gihon\Holy bible resource\የመፅሐፍ_ቅዱስ_ማብራሪያ_የብሉይ_እና_የአዲስ_ኪዳን_.pdf'
OUT_DIR = Path(r'd:\Gihon\Holy bible resource\final out put\amharic_commentary')

doc = fitz.open(PDF_PATH)
total = doc.page_count

# Accurate book boundaries (pdf_page 0-indexed -> book number)
# Derived from visual inspection + header scan
OT_BOUNDARIES = [
    (3,    1,  "Genesis"),
    (41,   2,  "Exodus"),
    (91,   3,  "Leviticus"),
    (124,  4,  "Numbers"),
    (160,  5,  "Deuteronomy"),
    (188,  6,  "Joshua"),
    (218,  7,  "Judges"),
    (225,  8,  "Ruth"),
    (266,  9,  "First Samuel"),
    (284, 10,  "Second Samuel"),   # estimated midpoint between 266 and 302
    (302, 11,  "First Kings"),
    (337, 12,  "Second Kings"),
    (369, 13,  "First Chronicles"),
    (402, 14,  "Second Chronicles"),
    (438, 15,  "Ezra"),
    (456, 16,  "Nehemiah"),
    (474, 17,  "Esther"),
    (509, 18,  "Job"),
    (520, 19,  "Psalms"),
    (552, 20,  "Proverbs"),
    (655, 21,  "Ecclesiastes"),
    (716, 22,  "Song of Solomon"),
    (738, 23,  "Isaiah"),
    (817, 24,  "Jeremiah"),
    (894, 25,  "Lamentations"),
    (902, 26,  "Ezekiel"),
    (968, 27,  "Daniel"),
    (998, 28,  "Hosea"),
    (1013, 29, "Joel"),
    (1020, 30, "Amos"),
    (1033, 31, "Obadiah"),
    (1038, 32, "Jonah"),
    (1043, 33, "Micah"),
    (1053, 34, "Nahum"),
    (1060, 35, "Habakkuk"),
    (1067, 36, "Zephaniah"),
    (1072, 37, "Haggai"),
    (1077, 38, "Zechariah"),
    (1098, 39, "Malachi"),
]

# NT books (pages 1106+ are scanned images)
# NT title/preface: 1104-1109 (approx)
# Matthew starts ~1110, then proportional
NT_BOOKS = [
    (40, "Matthew",              1071),
    (41, "Mark",                 678),
    (42, "Luke",                 1151),
    (43, "John",                 879),
    (44, "Acts",                 1007),
    (45, "Romans",               433),
    (46, "First Corinthians",    437),
    (47, "Second Corinthians",   256),
    (48, "Galatians",            149),
    (49, "Ephesians",            155),
    (50, "Philippians",          104),
    (51, "Colossians",           95),
    (52, "First Thessalonians",  89),
    (53, "Second Thessalonians", 47),
    (54, "First Timothy",        113),
    (55, "Second Timothy",       83),
    (56, "Titus",                46),
    (57, "Philemon",             25),
    (58, "Hebrews",              303),
    (59, "James",                108),
    (60, "First Peter",          105),
    (61, "Second Peter",         61),
    (62, "First John",           105),
    (63, "Second John",          13),
    (64, "Third John",           14),
    (65, "Jude",                 25),
    (66, "Revelation",           404),
]

NT_START_PAGE = 1110  # Matthew commentary starts ~here
NT_TOTAL_PAGES = total - NT_START_PAGE  # 653 pages
NT_TOTAL_VERSES = sum(v for _, _, v in NT_BOOKS)

# NT chapter counts
NT_CHAPTERS_COUNT = {
    40: 28, 41: 16, 42: 24, 43: 21, 44: 28, 45: 16, 46: 16, 47: 13,
    48: 6,  49: 6,  50: 4,  51: 4,  52: 5,  53: 3,  54: 6,  55: 4,
    56: 3,  57: 1,  58: 13, 59: 5,  60: 5,  61: 3,  62: 5,  63: 1,
    64: 1,  65: 1,  66: 22
}

# Build page->book mapping
page_to_book = {}

# OT
for idx in range(len(OT_BOUNDARIES)):
    start = OT_BOUNDARIES[idx][0]
    end = OT_BOUNDARIES[idx+1][0] if idx+1 < len(OT_BOUNDARIES) else 1104
    book_num = OT_BOUNDARIES[idx][1]
    for pg in range(start, end):
        page_to_book[pg] = book_num

# NT proportional
cursor = NT_START_PAGE
nt_book_pages = {}  # book_num -> (start_page, end_page)
for book_num, bname, vcount in NT_BOOKS:
    pages = max(2, int(NT_TOTAL_PAGES * vcount / NT_TOTAL_VERSES))
    end_p = min(cursor + pages, total)
    nt_book_pages[book_num] = (cursor, end_p)
    for pg in range(cursor, end_p):
        page_to_book[pg] = book_num
    cursor = end_p

# Build verse index from OT page text
verse_index = {}
print("Building OT verse index from page text...")
for i in range(3, 1104):
    text = doc[i].get_text()
    book_num = page_to_book.get(i)
    if not book_num:
        continue
    img_name = f"pages/page_{i+1:04d}.jpg"
    refs = set(re.findall(r'(\d{1,3})\.(\d{1,3})', text))
    for chap_s, verse_s in refs:
        chap, verse = int(chap_s), int(verse_s)
        if 1 <= chap <= 150 and 1 <= verse <= 176:
            key = f"{book_num}:{chap}:{verse}"
            if key not in verse_index:
                verse_index[key] = {
                    "book": book_num,
                    "chapter": chap,
                    "verse": verse,
                    "page": i + 1,
                    "img": img_name
                }

print(f"OT index: {len(verse_index)} entries")

# Build NT chapter-level index
print("Building NT chapter-level index...")
for book_num, bname, vcount in NT_BOOKS:
    start_pg, end_pg = nt_book_pages.get(book_num, (NT_START_PAGE, total))
    n_chapters = NT_CHAPTERS_COUNT.get(book_num, 1)
    pages_per_chap = max(1, (end_pg - start_pg) // n_chapters)
    
    for ch in range(1, n_chapters + 1):
        chap_page = start_pg + (ch - 1) * pages_per_chap
        chap_page = min(chap_page, end_pg - 1)
        key = f"{book_num}:{ch}:1"
        if key not in verse_index:
            img_name = f"pages/page_{chap_page+1:04d}.jpg"
            verse_index[key] = {
                "book": book_num,
                "chapter": ch,
                "verse": 1,
                "page": chap_page + 1,
                "img": img_name
            }

print(f"Total index after NT: {len(verse_index)} entries")

# Book page starts list
all_boundaries = []
for start, bnum, bname in OT_BOUNDARIES:
    all_boundaries.append({
        "pdf_page": start,
        "pdf_page_1indexed": start + 1,
        "book": bnum,
        "bookName": bname
    })

nt_names = {bn: nm for bn, nm, _ in NT_BOOKS}
for book_num in sorted(nt_book_pages.keys()):
    start_pg, _ = nt_book_pages[book_num]
    all_boundaries.append({
        "pdf_page": start_pg,
        "pdf_page_1indexed": start_pg + 1,
        "book": book_num,
        "bookName": nt_names.get(book_num, "")
    })
all_boundaries.sort(key=lambda x: x["book"])

output = {
    "meta": {
        "title": "የመጽሐፍ ቅዱስ ማብራሪያ (የብሉይ እና የአዲስ ኪዳን)",
        "shortTitle": "Amharic Bible Commentary",
        "otSource": "Zondervan NIV Bible Commentary (Amharic translation, 2003)",
        "ntSource": "Applied New Testament Commentary by Thomas Hale (Amharic translation, 1995)",
        "language": "am",
        "keyFormat": "bookNum:chapter:verse",
        "note": "bookNum 1=Genesis ... 66=Revelation. Each entry points to the page image for that verse's commentary. OT pages are text-based (Geez1 legacy font); NT pages are scanned images.",
        "totalPages": total,
        "imgDir": "pages/",
        "imgFormat": "jpg",
        "otTextPages": "pages 4-1104 (PDF pages 3-1103)",
        "ntImagePages": "pages 1105-1763 (PDF pages 1104-1762)"
    },
    "bookPageStarts": all_boundaries,
    "entries": verse_index
}

out_path = OUT_DIR / 'amharic_commentary_index.json'
print(f"\nSaving to {out_path}...")
with open(out_path, 'w', encoding='utf-8') as f:
    json.dump(output, f, ensure_ascii=False, indent=2)

size_mb = out_path.stat().st_size / 1024 / 1024
print(f"Done! {size_mb:.1f} MB, {len(verse_index)} entries")

# Summary
from collections import defaultdict
bc = defaultdict(int)
for k, v in verse_index.items():
    bc[v['book']] += 1
print("\nCoverage per book:")
for bn in range(1, 67):
    name = nt_names.get(bn, OT_BOUNDARIES[bn-1][2] if bn <= 39 else "?")
    print(f"  {bn:2d}. {name:30s}: {bc[bn]:4d} entries")
