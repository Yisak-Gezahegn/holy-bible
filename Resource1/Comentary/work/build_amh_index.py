"""
Build a page index for the Amharic commentary PDF.
Since the font encoding is legacy (Geez1), we render pages as images and
build an index of book/chapter starts from the page number pattern and
any recognizable ASCII patterns in the garbled text.

We look for patterns like:
  - ²õ N.N  or  kC N.N  (verse refs in garbled text)
  - Page numbers embedded as '\n<number>\n'
  - Book titles in the Unicode pages (pages 1-2 have unicode)

Output:
  amharic_commentary_index.json  - maps pages to structure
  pages/*.jpg                     - rendered page images
"""
import fitz
import re
import json
import os
from pathlib import Path

PDF_PATH = r'd:\Gihon\Holy bible resource\የመፅሐፍ_ቅዱስ_ማብራሪያ_የብሉይ_እና_የአዲስ_ኪዳን_.pdf'
OUT_DIR = Path(r'd:\Gihon\Holy bible resource\final out put\amharic_commentary')
IMG_DIR = OUT_DIR / 'pages'

IMG_DIR.mkdir(parents=True, exist_ok=True)

doc = fitz.open(PDF_PATH)
total = doc.page_count
print(f"Total pages: {total}")

# We'll scan ALL pages for text patterns to build book/chapter index
# In garbled Geez1 text, verse references appear as digit patterns
# Pattern like "1.1" "12.3" etc. with surrounding garbled chars

# Also scan for the page number line '\nN\n' at top of page
page_num_re = re.compile(r'^\s*(\d+)\s*$', re.MULTILINE)
verse_ref_re = re.compile(r'(\d{1,3})\.(\d{1,3})')

page_data = []
print("Scanning pages for structure...")
for i in range(total):
    text = doc[i].get_text()
    
    # Extract embedded page number (the printed page number inside the PDF text)
    pn_matches = page_num_re.findall(text)
    printed_page_num = pn_matches[0] if pn_matches else None
    
    # Extract all verse-style references
    verse_refs = [(int(m[0]), int(m[1])) for m in verse_ref_re.findall(text)]
    
    page_data.append({
        "pdf_page": i,
        "printed_page": printed_page_num,
        "verse_refs": verse_refs[:20]  # first 20 for indexing
    })

# Save page scan data
with open(OUT_DIR / 'page_scan.json', 'w', encoding='utf-8') as f:
    json.dump(page_data, f, ensure_ascii=False, indent=2)

print(f"Saved page_scan.json with {len(page_data)} entries")
print("Sample pages 3-15:")
for d in page_data[3:15]:
    print(f"  pdf_page={d['pdf_page']}, printed={d['printed_page']}, refs={d['verse_refs'][:5]}")
