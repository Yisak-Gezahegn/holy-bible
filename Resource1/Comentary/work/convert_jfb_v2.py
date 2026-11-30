"""
Convert JFB (Jamieson-Fausset-Brown) commentary PDF to structured JSON.
Improved version with better verse parsing.

Output format:
{
  "meta": {...},
  "entries": {
    "1:1:1": {"book":1, "bookName":"Genesis", "chapter":1, "verse":1, "text":"..."},
    ...
  }
}
Key: "bookNum:chapter:verse"
"""
import fitz
import re
import json
from pathlib import Path

PDF_PATH = r'd:\Gihon\Holy bible resource\jfb.pdf'
OUT_DIR = Path(r'd:\Gihon\Holy bible resource\final out put')
OUT_DIR.mkdir(parents=True, exist_ok=True)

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

# Regex for section headers like: "Ge 1:1, 2. The Creation of Heaven and Earth."
# or "Ge 1:3-5. The First Day." or "Ge 1:1-31. ..."
SECTION_RE = re.compile(
    r'^((?:\d[A-Z]|[A-Z])[a-z]{0,3})\s+(\d{1,3}):'     # abbrev chapter:
    r'(\d{1,3})'                                           # start verse
    r'(?:[,\-]\s*\d{1,3})*'                               # optional range
    r'\.\s+(.*)$'                                          # title
)

# Section header for single-chapter books: "Phm 1-25. Title." (no chapter:verse)
SECTION_SINGLE_RE = re.compile(
    r'^((?:\d[A-Z]|[A-Z])[a-z]{0,3})\s+(\d{1,3})-(\d{1,3})\.\s+(.*)$'
)

# Verse commentary line: "1." or "1, 2." or "1-3." at start of line
VERSE_RE = re.compile(r'^(\d{1,3})(?:,\s*\d{1,3})*(?:-\d{1,3})?\.\s+(.*)$')

# Chapter heading
CHAPTER_RE = re.compile(r'^CHAPTER\s+(\d{1,3})\s*$', re.IGNORECASE)

doc = fitz.open(PDF_PATH)
total = doc.page_count
print(f"Total pages: {total}")

# Book title patterns found in JFB text
BOOK_TITLE_PATTERNS = [
    (r'THE FIRST BOOK OF MOSES', "Genesis"),
    (r'THE SECOND BOOK OF MOSES', "Exodus"),
    (r'THE THIRD BOOK OF MOSES', "Leviticus"),
    (r'THE FOURTH BOOK OF MOSES', "Numbers"),
    (r'THE FIFTH BOOK OF MOSES', "Deuteronomy"),
    (r'\bTHE BOOK OF JOSHUA\b', "Joshua"),
    (r'\bTHE BOOK OF JUDGES\b', "Judges"),
    (r'\bTHE BOOK OF RUTH\b', "Ruth"),
    (r'\bTHE FIRST BOOK OF SAMUEL\b', "First Samuel"),
    (r'\bTHE SECOND BOOK OF SAMUEL\b', "Second Samuel"),
    (r'\bTHE FIRST BOOK OF KINGS\b', "First Kings"),
    (r'\bTHE SECOND BOOK OF KINGS\b', "Second Kings"),
    (r'\bTHE FIRST BOOK OF THE CHRONICLES\b', "First Chronicles"),
    (r'\bTHE SECOND BOOK OF THE CHRONICLES\b', "Second Chronicles"),
    (r'\bEZRA\b.*Commentary', "Ezra"),
    (r'\bNEHEMIAH\b.*Commentary', "Nehemiah"),
    (r'\bESTHER\b.*Commentary', "Esther"),
    (r'\bJOB\b.*Commentary', "Job"),
    (r'\bPSALMS\b.*Commentary', "Psalms"),
    (r'\bPROVERBS\b.*Commentary', "Proverbs"),
    (r'\bECCLESIASTES\b.*Commentary', "Ecclesiastes"),
    (r'\bTHE SONG OF SOLOMON\b', "Song of Solomon"),
    (r'\bISAIAH\b.*Commentary', "Isaiah"),
    (r'\bJEREMIAH\b.*Commentary', "Jeremiah"),
    (r'\bLAMENTATIONS\b.*Commentary', "Lamentations"),
    (r'\bEZEKIEL\b.*Commentary', "Ezekiel"),
    (r'\bDANIEL\b.*Commentary', "Daniel"),
    (r'\bHOSEA\b.*Commentary', "Hosea"),
    (r'\bJOEL\b.*Commentary', "Joel"),
    (r'\bAMOS\b.*Commentary', "Amos"),
    (r'\bOBADIAH\b.*Commentary', "Obadiah"),
    (r'\bJONAH\b.*Commentary', "Jonah"),
    (r'\bMICAH\b.*Commentary', "Micah"),
    (r'\bNAHUM\b.*Commentary', "Nahum"),
    (r'\bHABAKKUK\b.*Commentary', "Habakkuk"),
    (r'\bZEPHANIAH\b.*Commentary', "Zephaniah"),
    (r'\bHAGGAI\b.*Commentary', "Haggai"),
    (r'\bZECHARIAH\b.*Commentary', "Zechariah"),
    (r'\bMALACHI\b.*Commentary', "Malachi"),
    (r'ACCORDING TO ST\. MATTHEW', "Matthew"),
    (r'ACCORDING TO ST\. MARK', "Mark"),
    (r'ACCORDING TO ST\. LUKE', "Luke"),
    (r'ACCORDING TO ST\. JOHN', "John"),
    (r'\bACTS OF THE APOSTLES\b', "Acts"),
    (r'\bROMANS\b.*Commentary', "Romans"),
    (r'\bFIRST CORINTHIANS\b.*Commentary', "First Corinthians"),
    (r'\bSECOND CORINTHIANS\b.*Commentary', "Second Corinthians"),
    (r'\bGALATIANS\b.*Commentary', "Galatians"),
    (r'\bEPHESIANS\b.*Commentary', "Ephesians"),
    (r'\bPHILIPPIANS\b.*Commentary', "Philippians"),
    (r'\bCOLOSSIANS\b.*Commentary', "Colossians"),
    (r'\bFIRST THESSALONIANS\b.*Commentary', "First Thessalonians"),
    (r'\bSECOND THESSALONIANS\b.*Commentary', "Second Thessalonians"),
    (r'\bFIRST TIMOTHY\b.*Commentary', "First Timothy"),
    (r'\bSECOND TIMOTHY\b.*Commentary', "Second Timothy"),
    (r'\bTITUS\b.*Commentary', "Titus"),
    (r'(?:^|\n)PHILEMON\s*\n', "Philemon"),
    (r'\bHEBREWS\b.*Commentary', "Hebrews"),
    (r'\bJAMES\b.*Commentary', "James"),
    (r'\bFIRST PETER\b.*Commentary', "First Peter"),
    (r'\bSECOND PETER\b.*Commentary', "Second Peter"),
    (r'\bFIRST JOHN\b.*Commentary', "First John"),
    (r'\bSECOND JOHN\b.*Commentary', "Second John"),
    (r'\bTHIRD JOHN\b.*Commentary', "Third John"),
    (r'(?:^|\n)JUDE\s*\n', "Jude"),
    (r'\bREVELATION\b.*Commentary', "Revelation"),
]
BOOK_PATTERNS = [(re.compile(p, re.IGNORECASE), name) for p, name in BOOK_TITLE_PATTERNS]

def extract_all_text():
    all_lines = []
    for i in range(total):
        text = doc[i].get_text()
        # Clean page headers/footers
        text = re.sub(r'^Robert Jamieson\s*$', '', text, flags=re.MULTILINE)
        text = re.sub(r'^JFB Commentary\s*$', '', text, flags=re.MULTILINE)
        text = re.sub(r'^The Old Testament\s*$', '', text, flags=re.MULTILINE)
        text = re.sub(r'^The New Testament\s*$', '', text, flags=re.MULTILINE)
        text = re.sub(r'^Commentary by Robert Jamieson\s*$', '', text, flags=re.MULTILINE)
        text = re.sub(r'^Commentary by A.R. Fausset\s*$', '', text, flags=re.MULTILINE)
        text = re.sub(r'^Commentary by David Brown\s*$', '', text, flags=re.MULTILINE)
        text = re.sub(r'^\d+\s*$', '', text, flags=re.MULTILINE)
        all_lines.extend(text.split('\n'))
    return all_lines

# Exact full-line book titles (short books whose title is just the name)
EXACT_LINE_BOOKS = {
    "PHILEMON": "Philemon", "JUDE": "Jude", "TITUS": "Titus", "JAMES": "James",
    "HEBREWS": "Hebrews", "REVELATION": "Revelation", "EZRA": "Ezra",
    "NEHEMIAH": "Nehemiah", "ESTHER": "Esther", "JOB": "Job", "PSALMS": "Psalms",
    "PROVERBS": "Proverbs", "ECCLESIASTES": "Ecclesiastes", "ISAIAH": "Isaiah",
    "JEREMIAH": "Jeremiah", "LAMENTATIONS": "Lamentations", "EZEKIEL": "Ezekiel",
    "DANIEL": "Daniel", "HOSEA": "Hosea", "JOEL": "Joel", "AMOS": "Amos",
    "OBADIAH": "Obadiah", "JONAH": "Jonah", "MICAH": "Micah", "NAHUM": "Nahum",
    "HABAKKUK": "Habakkuk", "ZEPHANIAH": "Zephaniah", "HAGGAI": "Haggai",
    "ZECHARIAH": "Zechariah", "MALACHI": "Malachi", "ROMANS": "Romans",
    "GALATIANS": "Galatians", "EPHESIANS": "Ephesians", "PHILIPPIANS": "Philippians",
    "COLOSSIANS": "Colossians", "PHILEMON.": "Philemon",
}

print("Extracting text...")
all_lines = extract_all_text()
print(f"Total lines: {len(all_lines)}")

entries = {}
current_book = None
current_book_num = None
current_chapter = None
current_verse = None
current_text = []
# When we see a section header "Ge 1:1, 2." this tells us the book+chapter context
section_verse_start = None  # the first verse of the current section

def save_entry():
    if current_book_num and current_chapter and current_verse:
        key = f"{current_book_num}:{current_chapter}:{current_verse}"
        text = " ".join(current_text).strip()
        # Clean up extra whitespace
        text = re.sub(r'\s+', ' ', text)
        if text:
            if key in entries:
                entries[key]["text"] += " " + text
            else:
                entries[key] = {
                    "book": current_book_num,
                    "bookName": current_book,
                    "chapter": current_chapter,
                    "verse": current_verse,
                    "text": text
                }

print("Parsing...")
i = 0
while i < len(all_lines):
    line = all_lines[i].strip()
    
    if not line:
        i += 1
        continue
    
    # Check for book title (regex patterns)
    for pattern, book_name in BOOK_PATTERNS:
        if pattern.search(line):
            save_entry()
            current_book = book_name
            current_book_num = BOOK_MAP.get(book_name)
            current_chapter = None
            current_verse = None
            current_text = []
            section_verse_start = None
            break
    
    # Check for exact-line book name (like "PHILEMON", "JUDE")
    if line.upper() in EXACT_LINE_BOOKS:
        book_name = EXACT_LINE_BOOKS[line.upper()]
        if book_name != current_book:
            save_entry()
            current_book = book_name
            current_book_num = BOOK_MAP.get(book_name)
            current_chapter = None
            current_verse = None
            current_text = []
            section_verse_start = None
    
    # Check for CHAPTER N
    ch_match = CHAPTER_RE.match(line)
    if ch_match:
        save_entry()
        current_chapter = int(ch_match.group(1))
        current_verse = None
        current_text = []
        section_verse_start = None
        i += 1
        continue
    
    # Check for section header: "Ge 1:1, 2. Title."
    sec_match = SECTION_RE.match(line)
    if sec_match:
        abbrev = sec_match.group(1)
        chap = int(sec_match.group(2))
        verse_start = int(sec_match.group(3))
        title = sec_match.group(4).strip()
        
        book_name = JFB_ABBREV.get(abbrev)
        if book_name:
            save_entry()
            current_book = book_name
            current_book_num = BOOK_MAP.get(book_name)
            current_chapter = chap
            current_verse = verse_start  # temporarily set to section start verse
            current_text = [title] if title else []
            section_verse_start = verse_start
            i += 1
            continue
        elif current_book_num and current_chapter:
            # Section header with known book context (abbrev didn't match, 
            # but chapter:verse did - use current book)
            save_entry()
            current_chapter = chap
            current_verse = verse_start
            current_text = [title] if title else []
            section_verse_start = verse_start
            i += 1
            continue
    
    # Check for single-chapter section header: "Phm 1-25. Title." 
    # (Philemon, Jude, 2Jo, 3Jo have no chapter number)
    if not sec_match:
        sec_single_match = SECTION_SINGLE_RE.match(line)
        if sec_single_match:
            abbrev = sec_single_match.group(1)
            verse_start = int(sec_single_match.group(2))
            # verse_end = int(sec_single_match.group(3))  # not needed
            title = sec_single_match.group(4).strip()
            book_name = JFB_ABBREV.get(abbrev)
            if book_name:
                save_entry()
                current_book = book_name
                current_book_num = BOOK_MAP.get(book_name)
                current_chapter = 1  # single-chapter books have chapter 1
                current_verse = verse_start
                current_text = [title] if title else []
                section_verse_start = verse_start
                i += 1
                continue

    # Check for verse commentary: "N. text..." at start
    v_match = VERSE_RE.match(line)
    if v_match and current_book_num and current_chapter:
        verse_num = int(v_match.group(1))
        text_start = v_match.group(2)
        
        # Only treat as new verse if the number is reasonable (not too big, not 0)
        # and either matches or follows the current section's verse range
        if 1 <= verse_num <= 176:  # max verses in any Bible chapter
            save_entry()
            current_verse = verse_num
            current_text = [text_start] if text_start else []
            i += 1
            continue
    
    # Continuation text
    if current_verse and current_book_num:
        current_text.append(line)
    
    i += 1

# Save last entry
save_entry()

print(f"Parsed {len(entries)} verse entries")

# Count per book
from collections import defaultdict
book_counts = defaultdict(int)
for key, entry in entries.items():
    book_counts[entry['bookName']] += 1

print("\nTop books by entry count:")
for book, count in sorted(book_counts.items(), key=lambda x: x[1], reverse=True)[:10]:
    print(f"  {book}: {count}")

missing = [b for b in BOOK_MAP if book_counts[b] == 0]
print(f"\nBooks with 0 entries: {missing}")

print("\nSample entries:")
for key in ['1:1:1', '1:1:2', '1:1:3', '19:23:1', '40:5:3', '43:3:16', '45:8:28', '66:1:1']:
    if key in entries:
        e = entries[key]
        print(f"\n{key} -> {e['bookName']} {e['chapter']}:{e['verse']}")
        print(f"  Text ({len(e['text'])} chars): {e['text'][:200]}")
    else:
        print(f"\n{key} -> NOT FOUND")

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
print(f"Done! {size_mb:.1f} MB, {len(entries)} entries")
