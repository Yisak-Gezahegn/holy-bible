"""Render page header strips grouped for visual inspection."""
import fitz
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

doc = fitz.open(r'd:\Gihon\Holy bible resource\የመጽሐፍ_ቅዱስ_መዝገበ_ቃላት.pdf')
out = Path(r'd:\Gihon\Holy bible resource\final out put\work\dict_headers')
out.mkdir(parents=True, exist_ok=True)

mat = fitz.Matrix(2.5, 2.5)
pages_range = list(range(8, 272))  # content pages (0-indexed)

all_strips = []
for i in pages_range:
    page = doc[i]
    rect = page.rect
    clip = fitz.Rect(rect.x0, rect.y0, rect.x1, rect.y0 + rect.height * 0.075)
    pix = page.get_pixmap(matrix=mat, clip=clip, alpha=False)
    img = Image.frombytes('RGB', [pix.width, pix.height], pix.samples)
    all_strips.append((i + 1, img))  # 1-indexed page number

# Save in groups of 25
GROUP = 25
for g in range(0, len(all_strips), GROUP):
    group = all_strips[g:g + GROUP]
    w = max(img.width for _, img in group) + 60  # space for page label
    h_per = max(img.height for _, img in group)
    total_h = h_per * len(group)
    
    combined = Image.new('RGB', (w, total_h), (255, 255, 255))
    draw = ImageDraw.Draw(combined)
    
    y = 0
    for pg, img in group:
        combined.paste(img, (60, y))
        draw.text((2, y + 2), f'{pg:3d}', fill=(200, 0, 0))
        y += h_per
    
    p_start = group[0][0]
    p_end = group[-1][0]
    fname = out / f'hdr_{p_start:03d}_{p_end:03d}.png'
    combined.save(str(fname))
    print(f'Saved {fname.name}')

print('Done')
