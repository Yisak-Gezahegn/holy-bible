"""Render the first page of each header section as PNG for visual identification."""
import fitz
from pathlib import Path

PDF_PATH = r'd:\Gihon\Holy bible resource\የመፅሐፍ_ቅዱስ_ማብራሪያ_የብሉይ_እና_የአዲስ_ኪዳን_.pdf'
OUT = Path(r'd:\Gihon\Holy bible resource\final out put\work\header_pages')
OUT.mkdir(parents=True, exist_ok=True)

doc = fitz.open(PDF_PATH)

# Header transition pages (0-indexed)
pages = [3, 41, 91, 124, 159, 160, 188, 218, 225, 266, 302, 337, 369, 402, 438,
         456, 474, 491, 509, 520, 552, 655, 716, 727, 738, 817, 894, 902, 968,
         998, 1013, 1020, 1033, 1038, 1043, 1053, 1060, 1067, 1072, 1077, 1098,
         # also check the page before each (title pages often precede running headers)
         302, 726, 737]

MAT = fitz.Matrix(2, 2)
for p in sorted(set(pages)):
    pix = doc[p].get_pixmap(matrix=MAT, alpha=False)
    out_path = OUT / f"p{p:04d}.png"
    pix.save(str(out_path))
    print(f"saved {out_path.name}")

# Also render a few NT image pages to see what books they contain
for p in [1103, 1104, 1105, 1120, 1150, 1200, 1300, 1400, 1500, 1600, 1700, 1760]:
    pix = doc[p].get_pixmap(matrix=MAT, alpha=False)
    out_path = OUT / f"nt_p{p:04d}.png"
    pix.save(str(out_path))
    print(f"saved {out_path.name}")
