"""
Convert Amharic Commentary PDF to image-based format.

Since the PDF uses a legacy Geez1 font encoding that is not machine-readable as Unicode,
we render each page as a JPEG image and build a JSON index mapping:
  book_num:chapter:verse -> { "page": N, "img": "pages/page_NNNN.jpg" }

The index is built by:
1. Finding book boundaries from the printed page counter resets and verse number patterns
2. Tracking chapter/verse references that survive as digit patterns in the garbled text

Output structure:
  amharic_commentary/
    amharic_commentary_index.json   - lookup index
    pages/
      page_0001.jpg ... page_1763.jpg
"""
import fitz
import re
import json
from pathlib import Path

PDF_PATH = r'd:\Gihon\Holy bible resource\የመፅሐፍ_ቅዱስ_ማብራሪያ_የብሉይ_እና_የአዲስ_ኪዳን_.pdf'
OUT_DIR = Path(r'd:\Gihon\Holy bible resource\final out put\amharic_commentary')
IMG_DIR = OUT_DIR / 'pages'
IMG_DIR.mkdir(parents=True, exist_ok=True)

# Book name to number mapping
BOOK_MAP = {
    "Genesis": 1, "Exodus": 2, "Leviticus": 3, "Numbers": 4, "Deuteronomy": 5,
    "Joshua": 6, "Judges": 7, "Ruth": 8, "First Samuel": 9, "Second Samuel": 10,
    "First Kings": 11, "Second Kings": 12, "First Chronicles": 13, "Second Chronicles": 14,
    "Ezra": 15, "Nehemiah": 16, "Esther": 17, "Job": 18, "Psalms": 19, "Proverbs": 20,
    "Ecclesiastes": 21, "Song of Solomon": 22, "Isaiah": 23, "Jeremiah": 24,
    "Lamentations": 25, "Ezekiel": 26, "Daniel": 27, "Hosea": 28, "Joel": 29,
    "Amos": 30, "Obadiah": 31, "Jonah": 32, "Micah": 33, "Nahum": 34,
    "Habakkuk": 35, "Zephaniah": 36, "Haggai": 37, "Zechariah": 38, "Malachi": 39,
    "Matthew": 40, "Mark": 41, "Luke": 42, "John": 43, "Acts": 44, "Romans": 45,
    "First Corinthians": 46, "Second Corinthians": 47, "Galatians": 48, "Ephesians": 49,
    "Philippians": 50, "Colossians": 51, "First Thessalonians": 52,
    "Second Thessalonians": 53, "First Timothy": 54, "Second Timothy": 55,
    "Titus": 56, "Philemon": 57, "Hebrews": 58, "James": 59, "First Peter": 60,
    "Second Peter": 61, "First John": 62, "Second John": 63, "Third John": 64,
    "Jude": 65, "Revelation": 66
}

# Amharic book names -> English names (for detecting book starts)
# These appear as Unicode on some title pages of the commentary
AMH_BOOK_NAMES = {
    "ዘፍጥረት": "Genesis",
    "ዘጸአት": "Exodus",
    "ዘሌዋውያን": "Leviticus",
    "ዘኁልቁ": "Numbers",
    "ዘዳግም": "Deuteronomy",
    "ኢያሱ": "Joshua",
    "መሳፍንት": "Judges",
    "ሩት": "Ruth",
    "፩ሳሙኤል": "First Samuel",
    "፩ ሳሙኤል": "First Samuel",
    "1ሳሙኤል": "First Samuel",
    "፪ሳሙኤል": "Second Samuel",
    "፪ ሳሙኤል": "Second Samuel",
    "2ሳሙኤል": "Second Samuel",
    "፩ነገሥት": "First Kings",
    "፩ ነገሥት": "First Kings",
    "1ነገሥት": "First Kings",
    "፪ነገሥት": "Second Kings",
    "፪ ነገሥት": "Second Kings",
    "2ነገሥት": "Second Kings",
    "፩ዜናሜዋ": "First Chronicles",
    "፪ዜናሜዋ": "Second Chronicles",
    "ዕዝራ": "Ezra",
    "ነህምያ": "Nehemiah",
    "አስቴር": "Esther",
    "ኢዮብ": "Job",
    "መዝሙር": "Psalms",
    "ምሳሌ": "Proverbs",
    "መክብብ": "Ecclesiastes",
    "መኃልየ": "Song of Solomon",
    "ኢሳይያስ": "Isaiah",
    "ኤርምያስ": "Jeremiah",
    "ሰቆቃወ": "Lamentations",
    "ሕዝቅኤል": "Ezekiel",
    "ዳንኤል": "Daniel",
    "ሆሴዕ": "Hosea",
    "ዮኤል": "Joel",
    "አሞጽ": "Amos",
    "ኦባዲያ": "Obadiah",
    "ዮናስ": "Jonah",
    "ሚክያስ": "Micah",
    "ናሆም": "Nahum",
    "ዕንባቆም": "Habakkuk",
    "ሶፎንያስ": "Zephaniah",
    "ሐጌ": "Haggai",
    "ዘካርያስ": "Zechariah",
    "ሚልክያስ": "Malachi",
    "ማቴዎስ": "Matthew",
    "ማርቆስ": "Mark",
    "ሉቃስ": "Luke",
    "ዮሐንስ": "John",
    "ሐዋርያት": "Acts",
    "ሮሜ": "Romans",
    "፩ቆሮንቶስ": "First Corinthians",
    "፩ ቆሮንቶስ": "First Corinthians",
    "1ቆሮንቶስ": "First Corinthians",
    "፪ቆሮንቶስ": "Second Corinthians",
    "፪ ቆሮንቶስ": "Second Corinthians",
    "2ቆሮንቶስ": "Second Corinthians",
    "ገላትያ": "Galatians",
    "ኤፌሶን": "Ephesians",
    "ፊልጵስዩስ": "Philippians",
    "ቆላስይስ": "Colossians",
    "፩ተሰሎንቄ": "First Thessalonians",
    "፪ተሰሎንቄ": "Second Thessalonians",
    "፩ጢሞቴዎስ": "First Timothy",
    "፪ጢሞቴዎስ": "Second Timothy",
    "ቲቶ": "Titus",
    "ፊልሞና": "Philemon",
    "ዕብራውያን": "Hebrews",
    "ያዕቆብ": "James",
    "፩ጴጥሮስ": "First Peter",
    "፪ጴጥሮስ": "Second Peter",
    "፩ዮሐንስ": "First John",
    "፪ዮሐንስ": "Second John",
    "፫ዮሐንስ": "Third John",
    "ይሁዳ": "Jude",
    "ራእይ": "Revelation",
}

doc = fitz.open(PDF_PATH)
total = doc.page_count
print(f"Total pages: {total}")

# ============================================================
# STEP 1: Render all pages as JPEG images
# ============================================================
RENDER_DPI = 150  # 150 DPI gives good readability at ~800px wide
MAT = fitz.Matrix(RENDER_DPI/72, RENDER_DPI/72)

print(f"\nRendering {total} pages at {RENDER_DPI} DPI...")
for i in range(total):
    img_path = IMG_DIR / f"page_{i+1:04d}.jpg"
    if img_path.exists():
        continue  # skip already-rendered pages
    pix = doc[i].get_pixmap(matrix=MAT, alpha=False)
    pix.save(str(img_path), jpg_quality=85)
    if (i + 1) % 100 == 0:
        print(f"  Rendered {i+1}/{total} pages...")

print(f"All pages rendered to {IMG_DIR}")

# ============================================================
# STEP 2: Build verse index from page text analysis
# ============================================================
# In the garbled Geez1 text, verse references appear as digit.digit patterns
# We scan for the first verse reference on each page and track book changes

# Load page scan data if available
page_scan_path = OUT_DIR / 'page_scan.json'
if page_scan_path.exists():
    with open(page_scan_path, encoding='utf-8') as f:
        page_data = json.load(f)
else:
    # Build it
    page_data = []
    verse_ref_re = re.compile(r'(\d{1,3})\.(\d{1,3})')
    page_num_re = re.compile(r'^\s*(\d+)\s*$', re.MULTILINE)
    for i in range(total):
        text = doc[i].get_text()
        pn_matches = page_num_re.findall(text)
        verse_refs = [(int(m[0]), int(m[1])) for m in verse_ref_re.findall(text)]
        page_data.append({
            "pdf_page": i,
            "printed_page": pn_matches[0] if pn_matches else None,
            "verse_refs": verse_refs[:30],
            "has_unicode_amharic": any(0x1200 <= ord(c) <= 0x137F for c in text)
        })
    with open(page_scan_path, 'w', encoding='utf-8') as f:
        json.dump(page_data, f, ensure_ascii=False, indent=2)

# Known book boundaries from manual analysis of this commentary
# (PDF page index -> (book_num, book_name))
# This commentary follows the OT+NT canonical order
# From the text: pages 3-4 are Genesis intro (page 3 = printed p.1)
# We determine book starts by detecting Unicode Amharic book titles in the text

print("\nScanning for book title pages...")
book_page_starts = []  # list of (pdf_page, book_num, book_name)

for i, pd in enumerate(page_data):
    if pd.get('has_unicode_amharic'):
        text = doc[i].get_text()
        # Look for Amharic book names in Unicode pages
        for amh_name, eng_name in AMH_BOOK_NAMES.items():
            if amh_name in text:
                book_num = BOOK_MAP.get(eng_name)
                if book_num:
                    book_page_starts.append((i, book_num, eng_name))
                    print(f"  Found {eng_name} (book {book_num}) at PDF page {i}")
                    break

print(f"\nDetected {len(book_page_starts)} book starts from Unicode pages")

# If we didn't get enough books from Unicode pages,
# use a known distribution based on typical Bible commentary page counts
# This commentary covers all 39 OT books in order followed by NT
# We'll use a proportional estimate for missing books

# Sort by PDF page
book_page_starts.sort(key=lambda x: x[0])

# ============================================================
# STEP 3: Build verse-to-page index
# ============================================================
# For each book+chapter+verse that appears on a page, record the FIRST page it appears on
# We use the verse_refs extracted from each page and the book context from the book starts

print("\nBuilding verse-to-page index...")

# Create a mapping: pdf_page -> book_num (from book starts)
page_to_book = {}
if book_page_starts:
    for j in range(len(book_page_starts)):
        start_page = book_page_starts[j][0]
        end_page = book_page_starts[j+1][0] if j+1 < len(book_page_starts) else total
        book_num = book_page_starts[j][1]
        for pg in range(start_page, end_page):
            page_to_book[pg] = book_num

# If no Unicode amharic titles found (can happen if all commentary is in Geez1 font),
# use a fallback: estimate from a known page-to-book distribution
if not page_to_book:
    print("  Warning: No Unicode book titles found. Using proportional book assignment.")
    # This commentary is known to have ~1763 pages for 66 books
    # OT books (1-39) take up roughly the first 1100 pages, NT (40-66) the rest
    # We'll use a rough estimate based on typical commentary lengths
    # OT has ~23,000 verses, NT ~7,900 verses -> ratio ~74%:26%
    ot_pages = int(total * 0.74)
    # Distribute OT pages proportionally across 39 books
    # NT pages across 27 books
    ot_verses_per_book = [
        1533, 1213, 859, 1288, 959, 658, 618, 85, 810, 695,
        816, 719, 942, 822, 280, 406, 167, 1070, 2461, 915,
        222, 117, 1292, 1364, 154, 1273, 357, 197, 73, 146,
        21, 48, 105, 47, 56, 53, 38, 211, 55
    ]
    nt_verses_per_book = [
        1071, 678, 1151, 879, 1007, 433, 437, 256, 149, 155,
        104, 95, 89, 47, 113, 83, 46, 25, 303, 108,
        105, 61, 13, 14, 25, 404
    ]
    
    total_ot = sum(ot_verses_per_book)
    total_nt = sum(nt_verses_per_book)
    
    cur_page = 3  # start after preface
    for i, vcount in enumerate(ot_verses_per_book):
        pages_for_book = max(1, int(ot_pages * vcount / total_ot))
        end_p = min(cur_page + pages_for_book, ot_pages + 3)
        for pg in range(cur_page, end_p):
            page_to_book[pg] = i + 1
        cur_page = end_p
    
    cur_page = ot_pages + 3
    for i, vcount in enumerate(nt_verses_per_book):
        pages_for_book = max(1, int((total - ot_pages - 3) * vcount / total_nt))
        end_p = min(cur_page + pages_for_book, total)
        for pg in range(cur_page, end_p):
            page_to_book[pg] = 40 + i
        cur_page = end_p

# Build the index: key "bookNum:chapter:verse" -> {page, img}
verse_index = {}  # key -> {page, img}

# For each page, extract the verse refs and associate with book
for i, pd in enumerate(page_data):
    if i < 3:  # skip preface pages
        continue
    
    img_name = f"pages/page_{i+1:04d}.jpg"
    book_num = page_to_book.get(i)
    
    if not book_num:
        continue
    
    refs = pd.get('verse_refs', [])
    for chap, verse in refs:
        if 1 <= chap <= 150 and 1 <= verse <= 176:
            key = f"{book_num}:{chap}:{verse}"
            # Only store the FIRST page where this verse appears
            if key not in verse_index:
                verse_index[key] = {
                    "book": book_num,
                    "chapter": chap,
                    "verse": verse,
                    "page": i + 1,  # 1-indexed page number
                    "img": img_name
                }

print(f"Built index with {len(verse_index)} verse-to-page mappings")

# ============================================================
# STEP 4: Save output
# ============================================================
output = {
    "meta": {
        "title": "የመጽሐፍ ቅዱስ ማብራሪያ (የብሉይ እና የአዲስ ኪዳን)",
        "shortTitle": "Amharic Bible Commentary",
        "source": "Zondervan NIV Bible Commentary (Amharic translation)",
        "language": "am",
        "keyFormat": "bookNum:chapter:verse",
        "note": "bookNum 1=Genesis ... 66=Revelation. Each entry points to the page image containing commentary for that verse.",
        "totalPages": total,
        "imgDir": "pages/",
        "imgFormat": "jpg",
        "fontNote": "PDF uses legacy Geez1 font encoding; pages rendered as images for display"
    },
    "bookPageStarts": [
        {"pdf_page": s[0], "pdf_page_1indexed": s[0]+1, "book": s[1], "bookName": s[2]}
        for s in book_page_starts
    ],
    "entries": verse_index
}

out_path = OUT_DIR / 'amharic_commentary_index.json'
print(f"\nSaving index to {out_path}...")
with open(out_path, 'w', encoding='utf-8') as f:
    json.dump(output, f, ensure_ascii=False, indent=2)

size_mb = out_path.stat().st_size / 1024 / 1024
print(f"Done! Index: {size_mb:.1f} MB, {len(verse_index)} entries")
print(f"Images: {sum(1 for f in IMG_DIR.iterdir() if f.suffix == '.jpg')} pages in {IMG_DIR}")
