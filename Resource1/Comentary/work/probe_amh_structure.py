"""
Probe the Amharic commentary PDF to understand how it's structured:
- Find where each Bible book's commentary starts
- Identify verse reference patterns
- Map page numbers to book/chapter/verse
"""
import fitz
import re

doc = fitz.open(r'd:\Gihon\Holy bible resource\የመፅሐፍ_ቅዱስ_ማብራሪያ_የብሉይ_እና_የአዲስ_ኪዳን_.pdf')
print(f"Total pages: {doc.page_count}")

# Check pages around page 1-3 (we know page 1 has unicode amharic in preface)
# Let's look for the actual commentary start
for i in range(0, 30):
    text = doc[i].get_text()
    # Look for Genesis in Amharic or book patterns
    if text.strip():
        print(f"Page {i}: text_len={len(text)}, sample={repr(text[:150])}")
