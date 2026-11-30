"""
Extract running headers (book names in garbled Geez1) from each page.
Books appear in canonical order, so the Nth distinct header = the Nth book.
"""
import fitz
import json
from pathlib import Path

PDF_PATH = r'd:\Gihon\Holy bible resource\የመፅሐፍ_ቅዱስ_ማብራሪያ_የብሉይ_እና_የአዲስ_ኪዳን_.pdf'
doc = fitz.open(PDF_PATH)

headers = []
for i in range(doc.page_count):
    text = doc[i].get_text()
    lines = [l.strip() for l in text.split('\n') if l.strip()]
    header = lines[0] if lines else ""
    headers.append((i, header))

# Print the sequence of distinct headers
print("Sequence of distinct running headers:")
prev = None
distinct = []
for i, h in headers:
    if h != prev and h:
        distinct.append((i, h))
        prev = h

for i, (page, h) in enumerate(distinct):
    print(f"  [{i:2d}] first at PDF page {page:4d}: {repr(h[:50])}")

print(f"\nTotal distinct header transitions: {len(distinct)}")
