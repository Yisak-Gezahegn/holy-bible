"""
Analyze the Amharic PDF's text spans to understand Geez1 character mapping.
We'll look at the raw codepoints extracted by PyMuPDF for Geez1-font spans.
"""
import fitz
import collections

doc = fitz.open(r'd:\Gihon\Holy bible resource\የመፅሐፍ_ቅዱስ_ማብራሪያ_የብሉይ_እና_የአዲስ_ኪዳን_.pdf')

# Check a page that has readable amharic (page 1) alongside a corrupted one (page 3)
# Page 1 has Unicode amharic text; pages 3+ use Geez1 font
# Compare the font usage

print("=== Page 1 (Unicode Amharic) ===")
page1 = doc[1]
d1 = page1.get_text('dict')
for block in d1['blocks'][:3]:
    for line in block.get('lines', []):
        for span in line.get('spans', []):
            font = span['font']
            text = span['text']
            if 'Geez' not in font and text.strip():
                print(f"  font={font}, text={repr(text[:80])}")

print()
print("=== Page 3 (Geez1 font spans) ===")
page3 = doc[3]
d3 = page3.get_text('dict')
geez_chars = []
for block in d3['blocks']:
    for line in block.get('lines', []):
        for span in line.get('spans', []):
            font = span['font']
            text = span['text']
            if 'Geez' in font and text.strip():
                chars = [(c, ord(c)) for c in text if ord(c) > 127]
                geez_chars.extend(chars)
                if len(geez_chars) < 50:
                    print(f"  font={font}, sample={repr(text[:60])}")
                    print(f"  codepoints: {[(hex(ord(c)),c) for c in text[:20]]}")

# Count unique high codepoints used in Geez1 spans
print()
print("=== Unique non-ASCII chars in Geez1 spans on page 3 ===")
counter = collections.Counter(geez_chars)
for (char, cp), count in sorted(counter.items(), key=lambda x: x[0][1]):
    print(f"  char={repr(char)} cp=0x{cp:04X} count={count}")
