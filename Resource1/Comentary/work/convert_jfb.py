"""
Convert JFB (Jamieson-Fausset-Brown) commentary PDF to structured JSON.

Output format:
{
  "meta": {
    "title": "Commentary Critical and Explanatory on the Whole Bible",
    "authors": "Jamieson, Fausset, Brown",
    "year": 1871
  },
  "entries": {
    "1:1:1": {
      "book": 1,
      "bookName": "Genesis",
      "chapter": 1,
      "verse": 1,
      "text": "..."
    },
    ...
  }
}

Key format: "bookNum:chapter:verse"  (e.g. "1:1:1" for Genesis 1:1)
"""
import fitz
import re
import json
from pathlib import Path

PDF_PATH = r'd:\Gihon\Holy bible resource\jfb.pdf'
OUT_DIR = Path(r'd:\Gihon\Holy bible resource\final out put')
OUT_DIR.mkdir(parents=True, exist_ok=True)

# Book name to number mapping (canonical order)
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

# Short abbreviation regex patterns used in JFB (e.g. "Ge 1:1", "Mt 5:3")
# JFB uses patterns like "Ge 1:1-2." or "GENESIS. CHAPTER 1" as section headers
# and inline refs like "Ge 1:1" 

# Pattern for inline verse reference headers: "Ge 1:1-5. Title of section."
# In JFB the structure is:
#   BOOK NAME section heading
#   CHAPTER N  
#   Ge N:N. Title.
#   N. commentary text
#   Ge N:N+1. next title
#   N+1. commentary text

doc = fitz.open(PDF_PATH)
total = doc.page_count
print(f"Total pages: {total}")

# Book name aliases for JFB text patterns
BOOK_ALIASES = {
    "THE FIRST BOOK OF MOSES, CALLED GENESIS": "Genesis",
    "THE SECOND BOOK OF MOSES, CALLED EXODUS": "Exodus",
    "THE THIRD BOOK OF MOSES, CALLED LEVITICUS": "Leviticus",
    "THE FOURTH BOOK OF MOSES, CALLED NUMBERS": "Numbers",
    "THE FIFTH BOOK OF MOSES, CALLED DEUTERONOMY": "Deuteronomy",
    "THE BOOK OF JOSHUA": "Joshua",
    "THE BOOK OF JUDGES": "Judges",
    "THE BOOK OF RUTH": "Ruth",
    "THE FIRST BOOK OF SAMUEL": "First Samuel",
    "THE SECOND BOOK OF SAMUEL": "Second Samuel",
    "THE FIRST BOOK OF KINGS": "First Kings",
    "THE SECOND BOOK OF KINGS": "Second Kings",
    "THE FIRST BOOK OF THE CHRONICLES": "First Chronicles",
    "THE SECOND BOOK OF THE CHRONICLES": "Second Chronicles",
    "EZRA": "Ezra",
    "NEHEMIAH": "Nehemiah",
    "ESTHER": "Esther",
    "JOB": "Job",
    "PSALMS": "Psalms",
    "PROVERBS": "Proverbs",
    "ECCLESIASTES": "Ecclesiastes",
    "THE SONG OF SOLOMON": "Song of Solomon",
    "ISAIAH": "Isaiah",
    "JEREMIAH": "Jeremiah",
    "LAMENTATIONS": "Lamentations",
    "EZEKIEL": "Ezekiel",
    "DANIEL": "Daniel",
    "HOSEA": "Hosea",
    "JOEL": "Joel",
    "AMOS": "Amos",
    "OBADIAH": "Obadiah",
    "JONAH": "Jonah",
    "MICAH": "Micah",
    "NAHUM": "Nahum",
    "HABAKKUK": "Habakkuk",
    "ZEPHANIAH": "Zephaniah",
    "HAGGAI": "Haggai",
    "ZECHARIAH": "Zechariah",
    "MALACHI": "Malachi",
    "THE GOSPEL ACCORDING TO ST. MATTHEW": "Matthew",
    "THE GOSPEL ACCORDING TO ST. MARK": "Mark",
    "THE GOSPEL ACCORDING TO ST. LUKE": "Luke",
    "THE GOSPEL ACCORDING TO ST. JOHN": "John",
    "THE ACTS OF THE APOSTLES": "Acts",
    "ROMANS": "Romans",
    "FIRST CORINTHIANS": "First Corinthians",
    "SECOND CORINTHIANS": "Second Corinthians",
    "GALATIANS": "Galatians",
    "EPHESIANS": "Ephesians",
    "PHILIPPIANS": "Philippians",
    "COLOSSIANS": "Colossians",
    "FIRST THESSALONIANS": "First Thessalonians",
    "SECOND THESSALONIANS": "Second Thessalonians",
    "FIRST TIMOTHY": "First Timothy",
    "SECOND TIMOTHY": "Second Timothy",
    "TITUS": "Titus",
    "PHILEMON": "Philemon",
    "HEBREWS": "Hebrews",
    "JAMES": "James",
    "FIRST PETER": "First Peter",
    "SECOND PETER": "Second Peter",
    "FIRST JOHN": "First John",
    "SECOND JOHN": "Second John",
    "THIRD JOHN": "Third John",
    "JUDE": "Jude",
    "REVELATION": "Revelation",
}

# JFB inline verse reference abbreviations -> book name
JFB_ABBREV = {
    "Ge": "Genesis", "Ex": "Exodus", "Le": "Leviticus", "Nu": "Numbers",
    "De": "Deuteronomy", "Jos": "Joshua", "Jg": "Judges", "Ru": "Ruth",
    "1Sa": "First Samuel", "2Sa": "Second Samuel", "1Ki": "First Kings",
    "2Ki": "Second Kings", "1Ch": "First Chronicles", "2Ch": "Second Chronicles",
    "Ezr": "Ezra", "Ne": "Nehemiah", "Es": "Esther", "Job": "Job",
    "Ps": "Psalms", "Pr": "Proverbs", "Ec": "Ecclesiastes", "So": "Song of Solomon",
    "Isa": "Isaiah", "Jer": "Jeremiah", "La": "Lamentations", "Eze": "Ezekiel",
    "Da": "Daniel", "Ho": "Hosea", "Joe": "Joel", "Am": "Amos",
    "Ob": "Obadiah", "Jon": "Jonah", "Mic": "Micah", "Na": "Nahum",
    "Hab": "Habakkuk", "Zep": "Zephaniah", "Hag": "Haggai", "Zec": "Zechariah",
    "Mal": "Malachi", "Mt": "Matthew", "Mr": "Mark", "Lu": "Luke",
    "Joh": "John", "Ac": "Acts", "Ro": "Romans", "1Co": "First Corinthians",
    "2Co": "Second Corinthians", "Ga": "Galatians", "Eph": "Ephesians",
    "Php": "Philippians", "Col": "Colossians", "1Th": "First Thessalonians",
    "2Th": "Second Thessalonians", "1Ti": "First Timothy", "2Ti": "Second Timothy",
    "Tit": "Titus", "Phm": "Philemon", "Heb": "Hebrews", "Jas": "James",
    "1Pe": "First Peter", "2Pe": "Second Peter", "1Jo": "First John",
    "2Jo": "Second John", "3Jo": "Third John", "Jude": "Jude", "Re": "Revelation"
}

def extract_all_text():
    """Extract all text from PDF, page by page."""
    pages = []
    for i in range(total):
        pages.append(doc[i].get_text())
    return pages

def parse_jfb(pages):
    """
    Parse JFB commentary text into structured verse entries.
    
    JFB structure per chapter:
      CHAPTER N
      AbbrN:V-V. SECTION HEADING.
      V. Commentary text for verse V
      AbbrN:V+1. SECTION HEADING.  
      V+1. Commentary text...
    """
    # Combine all text for processing
    full_text = "\n".join(pages)
    
    # Remove headers/footers that repeat ("Robert Jamieson", "JFB Commentary", page numbers)
    full_text = re.sub(r'\nRobert Jamieson\n', '\n', full_text)
    full_text = re.sub(r'\nJFB Commentary\n', '\n', full_text)
    full_text = re.sub(r'\n\d+\n', '\n', full_text)
    
    # Pattern for verse reference headers in JFB format
    # e.g. "Ge 1:1-5. THE CREATION." or "Ge 1:1, 2. The Creation"
    # The abbreviation pattern:  AbbrChap:VersePart. Title.
    verse_header_re = re.compile(
        r'^([A-Z][a-z]*(?:\d+[A-Z][a-z]*)?)\s+(\d+):(\d+)(?:[,-]\d+)*\.\s+(.+?)$',
        re.MULTILINE
    )
    
    # Pattern for commentary verse number at start of line: "1." or "1, 2."
    verse_text_re = re.compile(
        r'^(\d+)(?:,\s*\d+)*\.',
        re.MULTILINE
    )
    
    entries = {}
    current_book = None
    current_chapter = None
    current_verse = None
    current_text_parts = []
    
    def flush_current():
        if current_book and current_chapter and current_verse:
            book_num = BOOK_MAP.get(current_book)
            if book_num:
                key = f"{book_num}:{current_chapter}:{current_verse}"
                text = " ".join(current_text_parts).strip()
                if text and key not in entries:
                    entries[key] = {
                        "book": book_num,
                        "bookName": current_book,
                        "chapter": current_chapter,
                        "verse": current_verse,
                        "text": text
                    }
                elif text and key in entries:
                    # Append to existing
                    entries[key]["text"] += " " + text
    
    lines = full_text.split('\n')
    
    i = 0
    while i < len(lines):
        line = lines[i].strip()
        
        # Check for book heading
        for alias_upper, book_name in BOOK_ALIASES.items():
            if alias_upper in line.upper() and len(line) < 100:
                flush_current()
                current_book = book_name
                current_chapter = None
                current_verse = None
                current_text_parts = []
                break
        
        # Check for CHAPTER N heading
        ch_match = re.match(r'^CHAPTER\s+(\d+)\s*$', line, re.IGNORECASE)
        if ch_match:
            flush_current()
            current_chapter = int(ch_match.group(1))
            current_verse = None
            current_text_parts = []
            i += 1
            continue
        
        # Check for verse header pattern: "Ge 1:1-5. Title."
        vh_match = re.match(
            r'^([A-Z][a-z]{0,2}(?:\d[A-Z][a-z]{0,2})?)\s+(\d+):(\d+)(?:[,-]\d+)*\.\s+(.*)$',
            line
        )
        if vh_match:
            abbrev = vh_match.group(1)
            chap = int(vh_match.group(2))
            verse = int(vh_match.group(3))
            title = vh_match.group(4)
            
            # Resolve book from abbreviation
            book_name = JFB_ABBREV.get(abbrev)
            if book_name:
                flush_current()
                current_book = book_name
                current_chapter = chap
                current_verse = verse
                current_text_parts = [title] if title.strip() else []
                i += 1
                continue
        
        # Check for verse number at start of line: "1. text..."
        # This continues commentary for current book/chapter/verse
        vm_match = re.match(r'^(\d+)\.\s+(.+)$', line)
        if vm_match and current_book and current_chapter:
            verse_num = int(vm_match.group(1))
            text_start = vm_match.group(2)
            
            # Only treat as verse start if number is plausible
            if verse_num <= 200:
                flush_current()
                current_verse = verse_num
                current_text_parts = [text_start]
                i += 1
                continue
        
        # Continuation of current entry
        if current_verse and line:
            current_text_parts.append(line)
        
        i += 1
    
    # Flush last entry
    flush_current()
    
    return entries

print("Extracting text from PDF...")
pages = extract_all_text()
print(f"Extracted {len(pages)} pages")

print("Parsing JFB structure...")
entries = parse_jfb(pages)
print(f"Parsed {len(entries)} verse entries")

# Show sample entries
sample_keys = ["1:1:1", "1:1:2", "1:1:3", "40:5:3", "43:3:16"]
for k in sample_keys:
    if k in entries:
        e = entries[k]
        print(f"\n--- {k} ({e['bookName']} {e['chapter']}:{e['verse']}) ---")
        print(e['text'][:300])

# Build output
output = {
    "meta": {
        "title": "Commentary Critical and Explanatory on the Whole Bible",
        "shortTitle": "JFB Commentary",
        "authors": "Robert Jamieson, A.R. Fausset, David Brown",
        "year": 1871,
        "language": "en",
        "keyFormat": "bookNum:chapter:verse",
        "note": "bookNum 1=Genesis ... 66=Revelation"
    },
    "entries": entries
}

out_path = OUT_DIR / 'jfb_commentary.json'
print(f"\nSaving to {out_path}...")
with open(out_path, 'w', encoding='utf-8') as f:
    json.dump(output, f, ensure_ascii=False, indent=2)

size_mb = out_path.stat().st_size / 1024 / 1024
print(f"Done! File size: {size_mb:.1f} MB, entries: {len(entries)}")
