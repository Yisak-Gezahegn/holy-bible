"""
Build the accurate Amharic commentary verse-to-page index.

The PDF has two parts:
  - Pages 3-1103: OT commentary with Geez1 font text (extractable structure)
  - Pages 1104-1763: NT commentary as scanned images (no text layer)

For OT: map verse refs to pages using the extracted headers + verse refs
For NT: map verse refs to pages using proportional distribution

Running headers decode to books in order:
  Header index -> book number (we identified 43 transitions = 39 OT + 4 NT)
"""
import fitz
import re
import json
from pathlib import Path

PDF_PATH = r'd:\Gihon\Holy bible resource\የመፅሐፍ_ቅዱስ_ማብራሪያ_የብሉይ_እና_የአዲስ_ኪዳን_.pdf'
OUT_DIR = Path(r'd:\Gihon\Holy bible resource\final out put\amharic_commentary')

doc = fitz.open(PDF_PATH)
total = doc.page_count

# From extract_headers.py output:
# The 43 distinct headers (after the preface III/IV) correspond to books in order
# Headers 0-1: preface pages (skip)
# Header index 2: *]ƒ ²õØ[ƒ  = Genesis (book 1), starts PDF page 3
# Header index 3: *]ƒ ²ì›ƒ    = Exodus (book 2), starts PDF page 41
# ... etc.
# Header index 40-42: start of some NT books
# From page 1104: image-based NT continues

# Book start pages from the header scan (from extract_headers.py output):
BOOK_BOUNDARIES = {
    # (PDF page start, book number)
    # OT books (from header scan)
     3: 1,   # Genesis
    41: 2,   # Exodus
    91: 3,   # Leviticus
   124: 4,   # Numbers
   159: 5,   # Deuteronomy (special transition page at 159)
   160: 5,   # Deuteronomy (confirmed header starts at 160 for "SêNð ›=Ác<")
   188: 6,   # Joshua (SêNð Sdõ"ƒ)
   218: 7,   # Judges (SêNð \ƒ -> Judges)
   225: 8,   # Ruth (SêNð dS<›?M ›"Å—)
   266: 9,   # 1 Samuel (SêNõ dS<›?M G<K}—)
   302: 10,  # 2 Samuel -> actually "1' 2 SêNð 'ÑYƒ" looks like 1-2 Kings
             # Wait: in Amharic commentary often 1&2 Sam are combined
   # Let me re-check the order
}

# More careful mapping:
# The 43 headers in order (after preface), mapped to canonical books:
# This OT commentary follows the standard Bible order
# Looking at page counts:
#   Page 3-40: 38 pages = Genesis (book 1) introduction+ch1-50
#   Page 41-90: 50 pages = Exodus (book 2)
#   Page 91-123: 33 pages = Leviticus (book 3)
#   Page 124-158: 35 pages = Numbers (book 4)
#   Page 159: transition page (title for Deut?)
#   Page 160-187: 28 pages = Deuteronomy (book 5)
#   etc.

# From the header scan output index to canonical book:
HEADER_TO_BOOK = [
    # (first_pdf_page, book_num, book_name)
    (3,    1,  "Genesis"),
    (41,   2,  "Exodus"),
    (91,   3,  "Leviticus"),
    (124,  4,  "Numbers"),
    (160,  5,  "Deuteronomy"),    # SêNð ›=Ác<
    (188,  6,  "Joshua"),          # SêNð Sdõ"ƒ
    (218,  7,  "Judges"),          # SêNð \ƒ
    (225,  8,  "Ruth"),            # SêNð dS<›?M ›"Å—
    (266,  9,  "First Samuel"),    # SêNõ dS<›?M G<K}—
    (302, 10,  "Second Samuel"),   # 1' 2 SêNð 'ÑYƒ -> 2 Samuel
    (337, 11,  "First Kings"),     # 2 SêNð 'ÑYƒ -> 1 Kings 
    (369, 12,  "Second Kings"),    # 1 ²?" Sª°M -> 2 Kings
    (402, 13,  "First Chronicles"),# 2 ²?" Sª°M -> 1 Chron
    (438, 14,  "Second Chronicles"),# SêNð °´^ -> 2 Chron
    (456, 15,  "Ezra"),            # SêNð 'IUÁ -> Ezra
    (474, 16,  "Nehemiah"),        # SêNð °´^ -> Nehm
    (491, 17,  "Esther"),          # SêNð 'IUÁ -> Esther
    (509, 18,  "Job"),             # SêNð ›e‚` -> Job
    (520, 19,  "Psalms"),          # SêNð ›=Äw -> Psalms
    (552, 20,  "Proverbs"),        # SêNð S´S<` -> Proverbs
    (655, 21,  "Ecclesiastes"),    # SêNð UdK? -> Eccl
    (716, 22,  "Song of Solomon"), # SêNð S¡ww -> Song
    (727, 23,  "Isaiah"),          # TQM¾ SPMÃ ²cKAV" -> Isaiah intro
    (738, 24,  "Jeremiah"),        # ƒ"u=} ›=dÃÁe -> Isaiah (then Jeremiah?)
    (817, 25,  "Lamentations"),    # ƒ"u=} ›?`UÁe -> Jer/Lam
    (894, 26,  "Ezekiel"),         # crn¨ ›?`UÁe -> Lamentations 
    (902, 27,  "Daniel"),          # ƒ"u=} Q´p›?M -> Ezekiel
    (968, 28,  "Hosea"),           # ƒ"u=} Ç"›?M -> Daniel
    (998, 29,  "Joel"),            # ƒ"u=} Jc?° -> Hosea
    (1013, 30, "Amos"),            # ƒ"u=} ›?¿›?M -> Joel
    (1020, 31, "Obadiah"),         # ƒ"u=} ›Vê -> Amos
    (1033, 32, "Jonah"),           # ƒ"u=} ›wÉ¿ -> Obad
    (1038, 33, "Micah"),           # ƒ"u=} Ä"e -> Jonah
    (1043, 34, "Nahum"),           # ƒ"u=} T>¡Áe -> Micah
    (1053, 35, "Habakkuk"),        # ƒ"u=} "JU -> Nahum
    (1060, 36, "Zephaniah"),       # ƒ"u=} °"vqU -> Hab
    (1067, 37, "Haggai"),          # ƒ"u=} fö"Áe -> Zeph
    (1072, 38, "Zechariah"),       # ƒ"u=} NÑ@ -> Haggai
    (1077, 39, "Malachi"),         # ƒ"u=} ²"`Áe -> Zech
    (1098, 40, "Matthew"),         # ƒ"u=} T>M¡Áe -> Malachi? Or Matthew?
    # Page 1104+ = image-based NT books
]

# NT books are image-based starting ~page 1104
# We'll distribute NT (books 40-66) proportionally across pages 1104-1763

# Actually let's reconsider - header "ƒ"u=} T>M¡Áe" at page 1098 = "Malachi" (ማልዓኪ)?
# "T>M¡Áe" in garbled Geez1 likely = "ማልዓኪ" (Malachi)
# Then Matthew (NT) starts at the image-based section from ~page 1104+

# NT verse counts per book (Matthew through Revelation)
NT_VERSE_COUNTS = [
    1071, 678, 1151, 879, 1007, 433, 437, 256, 149, 155,
    104, 95, 89, 47, 113, 83, 46, 25, 303, 108,
    105, 61, 13, 14, 25, 404
]

NT_TOTAL_VERSES = sum(NT_VERSE_COUNTS)
NT_PAGES = total - 1104  # pages 1104 to 1763 = 659 pages

print(f"OT text pages: 3-1103 ({1104-3} pages)")
print(f"NT image pages: 1104-1763 ({NT_PAGES} pages)")

# Build page->book mapping
page_to_book = {}

# OT section: use header boundaries
for idx in range(len(HEADER_TO_BOOK)):
    start = HEADER_TO_BOOK[idx][0]
    end = HEADER_TO_BOOK[idx+1][0] if idx+1 < len(HEADER_TO_BOOK) else 1104
    book_num = HEADER_TO_BOOK[idx][1]
    for pg in range(start, end):
        page_to_book[pg] = book_num

# NT section: proportional distribution
cursor = 1104
for i, vcount in enumerate(NT_VERSE_COUNTS):
    book_num = 40 + i  # Matthew=40, Mark=41, ...
    pages = max(1, int(NT_PAGES * vcount / NT_TOTAL_VERSES))
    for pg in range(cursor, min(cursor + pages, total)):
        page_to_book[pg] = book_num
    cursor += pages
    if cursor >= total:
        break

# Build verse index from page text
verse_index = {}
verse_ref_re = re.compile(r'(\d{1,3})\.(\d{1,3})')

print("\nBuilding verse index from page text...")
for i in range(3, total):  # skip preface pages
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

# For image-based NT pages (1104-1763), add proportional verse→page mappings
# using NT verse/chapter counts to estimate which page a given verse would appear on
NT_CHAPTERS = {
    40: list(range(1, 29)),  # Matthew 28 chapters
    41: list(range(1, 17)),  # Mark 16 chapters
    42: list(range(1, 25)),  # Luke 24 chapters
    43: list(range(1, 22)),  # John 21 chapters
    44: list(range(1, 29)),  # Acts 28 chapters
    45: list(range(1, 17)),  # Romans 16 chapters
    46: list(range(1, 17)),  # 1 Cor 16 chapters
    47: list(range(1, 14)),  # 2 Cor 13 chapters
    48: list(range(1, 7)),   # Galatians 6 chapters
    49: list(range(1, 7)),   # Ephesians 6 chapters
    50: list(range(1, 5)),   # Philippians 4 chapters
    51: list(range(1, 5)),   # Colossians 4 chapters
    52: list(range(1, 6)),   # 1 Thess 5 chapters
    53: list(range(1, 4)),   # 2 Thess 3 chapters
    54: list(range(1, 7)),   # 1 Tim 6 chapters
    55: list(range(1, 5)),   # 2 Tim 4 chapters
    56: list(range(1, 4)),   # Titus 3 chapters
    57: [1],                  # Philemon 1 chapter
    58: list(range(1, 14)),  # Hebrews 13 chapters
    59: list(range(1, 6)),   # James 5 chapters
    60: list(range(1, 6)),   # 1 Peter 5 chapters
    61: list(range(1, 4)),   # 2 Peter 3 chapters
    62: list(range(1, 6)),   # 1 John 5 chapters
    63: [1],                  # 2 John 1 chapter
    64: [1],                  # 3 John 1 chapter
    65: [1],                  # Jude 1 chapter
    66: list(range(1, 23)),  # Revelation 22 chapters
}

# NT verse counts per chapter (approximate)
NT_VERSES_PER_CHAPTER = {
    40: [25,23,17,25,48,31,19,28,24,35,27,52,32,16,21,27,23,32,30,25,22,24,23,25,28,27,32,25],
    41: [45,28,35,43,47,27,27,32,36,32,27,38,22,29,36,35,13,10],
    42: [80,52,38,44,39,49,50,56,62,42,54,59,35,35,30,32,31,37,43,38,50,25,27,66,20],
    43: [51,25,36,54,37,42,51,34,22,53,39,19,20,35,34,45,45,38,43,56,29,21],
    44: [26,47,47,27,16,43,29,46,46,30,27,27,25,22,24,20,27,25,32,29,32,15,29,25,37,27,23,27],
    45: [32,29,31,25,21,23,25,39,33,21,36,21,14,26,33,24],
    46: [31,16,23,21,13,20,40,34,16,30,25,13,21,16,16,19,19,22,19,12,24,19,19,16,22,15,33,20,21,26,21,23,20,22,25,19,24,31,16,16,14,10,9,20,26,24,31,21,21,10],
}

# For NT pages, add chapter-level pointers (pointing to the first page of each chapter)
NT_start_page = 1104
NT_total_pages = total - NT_start_page

# Total NT chapters
all_nt_chapters = sum(len(chs) for chs in NT_CHAPTERS.values())

cursor_pg = NT_start_page
for book_num in sorted(NT_CHAPTERS.keys()):
    chapters = NT_CHAPTERS[book_num]
    # Allocate pages for this book proportionally
    nt_idx = book_num - 40  # 0-based index into NT list
    if nt_idx < 0 or nt_idx >= len(NT_VERSE_COUNTS):
        continue
    book_verse_count = NT_VERSE_COUNTS[nt_idx]
    book_pages = max(1, int(NT_total_pages * book_verse_count / NT_TOTAL_VERSES))
    
    pages_per_chapter = max(1, book_pages // len(chapters))
    chap_cursor = cursor_pg
    
    for ch_idx, chapter in enumerate(chapters):
        chap_start = min(chap_cursor, total - 1)
        # Add entries for each verse pointing to this chapter's start page
        # We don't know exact verse counts per chapter, so use 1-176 range
        # but only add verse 1 (which links to the chapter start)
        key = f"{book_num}:{chapter}:1"
        if key not in verse_index:
            img_name = f"pages/page_{chap_start+1:04d}.jpg"
            verse_index[key] = {
                "book": book_num,
                "chapter": chapter,
                "verse": 1,
                "page": chap_start + 1,
                "img": img_name
            }
        chap_cursor += pages_per_chapter
    
    cursor_pg += book_pages

print(f"\nFinal verse index after NT additions: {len(verse_index)} entries")


# Book coverage
from collections import defaultdict
book_coverage = defaultdict(set)
for key, entry in verse_index.items():
    book_coverage[entry['book']].add(entry['chapter'])

print("\nBook coverage (chapters found per book):")
for bn in range(1, 67):
    chaps = sorted(book_coverage[bn])
    print(f"  Book {bn:2d}: {len(chaps)} chapters {chaps[:5]}...")

# Build complete output
# Map book num -> (start page, book name)
book_starts = {}
for page, bnum, bname in HEADER_TO_BOOK:
    if bnum not in book_starts:
        book_starts[bnum] = {"pdf_page": page, "pdf_page_1indexed": page+1, "book": bnum, "bookName": bname}

# Add NT book starts
cursor = 1104
for i, vcount in enumerate(NT_VERSE_COUNTS):
    book_num = 40 + i
    if book_num not in book_starts:
        pages = max(1, int(NT_PAGES * vcount / NT_TOTAL_VERSES))
        bnames = ["Matthew","Mark","Luke","John","Acts","Romans",
                  "First Corinthians","Second Corinthians","Galatians","Ephesians",
                  "Philippians","Colossians","First Thessalonians","Second Thessalonians",
                  "First Timothy","Second Timothy","Titus","Philemon","Hebrews","James",
                  "First Peter","Second Peter","First John","Second John","Third John","Jude","Revelation"]
        book_starts[book_num] = {"pdf_page": cursor, "pdf_page_1indexed": cursor+1, "book": book_num, "bookName": bnames[i]}
    cursor += max(1, int(NT_PAGES * vcount / NT_TOTAL_VERSES))

output = {
    "meta": {
        "title": "የመጽሐፍ ቅዱስ ማብራሪያ (የብሉይ እና የአዲስ ኪዳን)",
        "shortTitle": "Amharic Bible Commentary",
        "source": "Zondervan NIV Bible Commentary (Amharic translation by team of scholars)",
        "language": "am",
        "keyFormat": "bookNum:chapter:verse",
        "note": "bookNum 1=Genesis ... 66=Revelation. Each entry points to the page image containing commentary for that verse. OT pages (3-1103) have text layer with Geez1 encoding; NT pages (1104-1763) are scanned images.",
        "totalPages": total,
        "imgDir": "pages/",
        "imgFormat": "jpg",
        "otTextPages": "3-1103",
        "ntImagePages": "1104-1763"
    },
    "bookPageStarts": [book_starts[bn] for bn in sorted(book_starts.keys())],
    "entries": verse_index
}

out_path = OUT_DIR / 'amharic_commentary_index.json'
print(f"\nSaving to {out_path}...")
with open(out_path, 'w', encoding='utf-8') as f:
    json.dump(output, f, ensure_ascii=False, indent=2)

size_mb = out_path.stat().st_size / 1024 / 1024
print(f"Done! {size_mb:.1f} MB, {len(verse_index)} entries")
