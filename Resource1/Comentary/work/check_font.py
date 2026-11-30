from fontTools.ttLib import TTFont

font = TTFont(r'd:\Gihon\Holy bible resource\final out put\work\Geez1Normal_tt.ttf')
cmap = font.getBestCmap()
# Print all cmap mappings sorted by codepoint
for cp, name in sorted(cmap.items()):
    ch = chr(cp) if cp < 65536 else "?"
    print(f"  0x{cp:04X} ({ch}) -> {name}")
