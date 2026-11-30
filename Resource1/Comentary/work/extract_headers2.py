"""
Extract all distinct running headers and map them to book numbers in order.
"""
import fitz
import json
from pathlib import Path

PDF_PATH = r'd:\Gihon\Holy bible resource\የመፅሐፍ_ቅዱስ_ማብራሪያ_የብሉይ_እና_የአዲስ_ኪዳን_.pdf'
doc = fitz.open(PDF_PATH)
total = doc.page_count

print(f"Total pages: {total}")

# Check pages 1090-1763 for more headers
print("\n=== Pages 1090-1150 headers ===")
prev = None
for i in range(1090, 1200):
    text = doc[i].get_text()
    lines = [l.strip() for l in text.split('\n') if l.strip()]
    h = lines[0] if lines else ""
    if h != prev:
        print(f"  Page {i:4d}: {repr(h[:60])}")
        prev = h

print("\n=== Pages 1200-1300 headers ===")
prev = None
for i in range(1200, 1350):
    text = doc[i].get_text()
    lines = [l.strip() for l in text.split('\n') if l.strip()]
    h = lines[0] if lines else ""
    if h != prev:
        print(f"  Page {i:4d}: {repr(h[:60])}")
        prev = h

print("\n=== Pages 1350-1763 headers ===")
prev = None
for i in range(1350, total):
    text = doc[i].get_text()
    lines = [l.strip() for l in text.split('\n') if l.strip()]
    h = lines[0] if lines else ""
    if h != prev:
        print(f"  Page {i:4d}: {repr(h[:60])}")
        prev = h
