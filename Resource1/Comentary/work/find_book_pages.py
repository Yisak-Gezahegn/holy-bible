"""
Find where each Bible book starts in the Amharic commentary PDF.
Books in this PDF are the 66 canonical books.
We look for:
1. Unusual chapter/verse patterns that indicate a fresh start (chapter 1, verse 1)
2. The TOC on early pages to map book -> page number
"""
import fitz
import re
import json
from pathlib import Path

PDF_PATH = r'd:\Gihon\Holy bible resource\የመፅሐፍ_ቅዱስ_ማብራሪያ_የብሉይ_እና_የአዲስ_ኪዳን_.pdf'
OUT_DIR = Path(r'd:\Gihon\Holy bible resource\final out put\amharic_commentary')

doc = fitz.open(PDF_PATH)

# Load page scan
with open(OUT_DIR / 'page_scan.json', encoding='utf-8') as f:
    page_data = json.load(f)

# Look for pages that contain "1.1" or "1.1-" at the start (book chapter 1 start)
# Also look for unusual jumps in chapter numbers that indicate a new book

# Check printed page number gaps - book starts often reset the page numbering scheme
# or have only "1" references at the top

# More importantly, let's check for the TOC/index pages
# In Amharic PDFs the TOC usually lists book names

# Check pages 0-4 for any table of contents in readable form
print("=== Checking first 5 pages for structure ===")
for i in range(5):
    text = doc[i].get_text()
    print(f"-- PDF page {i} --")
    print(text[:800])
    print()

# Check if there's a table of contents page with book listings (might be near end)
# Look at last 50 pages
print("\n=== Last 20 pages ===")
for i in range(doc.page_count - 20, doc.page_count):
    text = doc[i].get_text()
    if text.strip():
        print(f"-- PDF page {i}, printed={page_data[i]['printed_page']} --")
        print(text[:300])
        print()
