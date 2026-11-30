"""
Build the final Amharic Bible Dictionary index with accurate letter section boundaries.

All boundaries derived from visual inspection of running page headers.
"""
import json
from pathlib import Path

OUT_DIR = Path(r'd:\Gihon\Holy bible resource\final out put\amharic_dictionary')

# ============================================================
# ACCURATE letter section boundaries from header inspection
# Format: letter -> first page of that section (1-indexed)
# ============================================================
LETTER_SECTIONS = {
    # Amharic letter : first page number (1-indexed)
    "ሀ/ሁ":  {"startPage": 12,  "endPage": 16,  "note": "ሁብት is first entry"},
    "ለ":    {"startPage": 17,  "endPage": 20,  "note": "ሎ, ሌ, ሎቀ entries"},
    "ሐ":    {"startPage": 21,  "endPage": 26,  "note": "ሐና, ሐሜት, ሐሞት entries"},
    "መ":    {"startPage": 27,  "endPage": 64,  "note": "Long section: መልክት through ምሳሌ"},
    "ሠ":    {"startPage": 65,  "endPage": 65,  "note": "ሥልጣን, ሥቃይ - short section"},
    "ረ":    {"startPage": 66,  "endPage": 68,  "note": "ራሔሌ and related"},
    "ሮ":    {"startPage": 69,  "endPage": 70,  "note": "ሮዝመት, ሮም entries"},
    "ሰ":    {"startPage": 71,  "endPage": 84,  "note": "ሰለሞ through ስቅለት"},
    "ሸ":    {"startPage": 85,  "endPage": 89,  "note": "ሽማ, ሽማኤሌ entries"},
    "ቀ":    {"startPage": 90,  "endPage": 105, "note": "ቀ section including ቅዱሳት list pp.95-100"},
    "በ":    {"startPage": 106, "endPage": 118, "note": "በኤሌ, ቤት, ቤት መቅደስ entries"},
    "ተ":    {"startPage": 119, "endPage": 133, "note": "ተምስጦ through ትያጥሮን"},
    "ነ":    {"startPage": 135, "endPage": 143, "note": "ነዌ, ነፍስ entries"},
    "ሶ":    {"startPage": 138, "endPage": 143, "note": "ሶስ entries (overlaps ነ range)"},
    "አ":    {"startPage": 144, "endPage": 158, "note": "አሌፊት through አብርሃም + map pages"},
    "እ/ኤ":  {"startPage": 156, "endPage": 184, "note": "እንተጽጦሪስ, ኤያኔስ, እግር + many map pages"},
    "ከ":    {"startPage": 190, "endPage": 201, "note": "ካቡሃ, ካሬሱ entries + map pages"},
    "ወ":    {"startPage": 200, "endPage": 212, "note": "Approximate start, overlaps with maps"},
    "ዐ":    {"startPage": 205, "endPage": 212, "note": "ዉሃ ኤሮማኙ entries"},
    "ዘ":    {"startPage": 213, "endPage": 217, "note": "ዘዳምዖ entries"},
    "የ":    {"startPage": 218, "endPage": 227, "note": "የ, የዮሌቀበ entries + map pages"},
    "ፈ":    {"startPage": 224, "endPage": 230, "note": "ፈ ፣ ዳን entries"},
    "ጽ":    {"startPage": 238, "endPage": 242, "note": "ጽቅ, ጽን entries"},
    "ጋ/ጎ":  {"startPage": 243, "endPage": 248, "note": "ጎሽ, ጋሃ entries"},
    "ፐ":    {"startPage": 258, "endPage": 261, "note": "ፑ, ፐ entries"},
    "ጦ":    {"startPage": 261, "endPage": 271, "note": "ጦርኔሕ, ቆጦዑስ entries"},
}

# ============================================================
# Page classification
# ============================================================
# From header inspection:
# Pages 1-2:   cover
# Page 3:      printing history
# Pages 4-6:   preface (መግቢያ)
# Pages 7-8:   table of contents
# Pages 9-11:  continuation of TOC / intro text
# Pages 12-271: content pages (dictionary entries + inline maps)
# Pages 272-287: standalone full-page maps (ካርታ 1 - 8ሀ)

# Known full-page map locations (identified from blank headers + visual inspection)
# These pages have no running header = standalone map pages
KNOWN_MAP_PAGES = {
    # In the content section (inline maps):
    45: "image",    # Lapsley/Brooks Foundation photo (page 45 had watermark)
    # In the final map section:
    272: "map",
    273: "map",
    274: "map",
    275: "map",
    276: "map",
    277: "map",
    278: "map",
    279: "map",
    280: "ካርታ 2 - የዘጸአት ጉዞ (Exodus route)",
    281: "map",
    282: "map",
    283: "map",
    284: "map",
    285: "map",
    286: "ካርታ 8ሀ - እየሩሳሌም በብሉይ ኪዳን ዘመን",
    287: "map",
}

# Pages with blank headers (full-page images within content section)
# Identified from the header strips where headers were blank:
IMAGE_PAGES_IN_CONTENT = [
    34, 40, 46, 52, 101, 102, 103, 104, 108, 109, 110,
    134, 143, 144, 148, 155, 161, 162, 163, 164, 165, 166,
    167, 168, 169, 172, 174, 175, 176, 177, 178, 179, 180,
    181, 182, 185, 186, 187, 188, 189, 196, 197, 198, 199,
    202, 203, 204, 215, 216, 220, 221, 222, 223, 226, 227,
    230, 231, 232, 233, 240, 241, 242, 245, 246, 249, 250,
    251, 252, 253, 259, 260, 262, 268, 269
]

def classify_page(page_num):
    """Classify a page by its type."""
    if page_num <= 2:
        return "cover"
    elif page_num == 3:
        return "info"
    elif page_num <= 6:
        return "preface"
    elif page_num <= 11:
        return "toc"
    elif page_num >= 272:
        return "map"
    elif page_num in IMAGE_PAGES_IN_CONTENT:
        return "image"
    else:
        return "content"

def get_letter_for_page(page_num):
    """Return which letter section this page belongs to."""
    if page_num < 12 or page_num > 271:
        return None
    # Find the letter whose range contains this page
    # Use the last letter whose startPage <= page_num
    current_letter = None
    for letter, info in sorted(LETTER_SECTIONS.items(), key=lambda x: x[1]['startPage']):
        if info['startPage'] <= page_num:
            current_letter = letter
        else:
            break
    return current_letter

# ============================================================
# Build page list
# ============================================================
TOTAL = 287
pages_list = []

for i in range(TOTAL):
    page_num = i + 1
    img_path = f'pages/page_{page_num:03d}.jpg'
    ptype = classify_page(page_num)
    letter = get_letter_for_page(page_num) if ptype in ('content', 'image') else None
    
    entry = {
        'page': page_num,
        'img': img_path,
        'type': ptype,
    }
    if letter:
        entry['letter'] = letter
    if page_num in KNOWN_MAP_PAGES and KNOWN_MAP_PAGES[page_num] not in ('map', 'image'):
        entry['mapTitle'] = KNOWN_MAP_PAGES[page_num]
    
    pages_list.append(entry)

# ============================================================
# Build letter section index (startPage + startImg for each letter)
# ============================================================
letter_index = {}
for letter, info in LETTER_SECTIONS.items():
    sp = info['startPage']
    ep = info['endPage']
    letter_index[letter] = {
        'startPage': sp,
        'endPage': ep,
        'startImg': f'pages/page_{sp:03d}.jpg',
        'endImg': f'pages/page_{ep:03d}.jpg',
        'note': info.get('note', '')
    }

# ============================================================
# TOC word list
# From visual reading of TOC pages (pp. 7-8), the two-column
# list of all entry words. We read as many as possible:
# ============================================================
TOC_WORDS = [
    # Column 1 (left side of TOC, pp.7-8):
    "ሁብት", "ሎ ቀ", "ሌ*", "ሐካሱ", "ሉቀ", "ሐምሩስ", "ሐና", "ሐምዳ", "ሐናናኤል",
    "ሐምዶ", "ሐን ኔ", "ሐምሬ", "ሐን ናህ", "ሐምሬ ት", "ሐምሰ ብ", "ሐምሸ", "ሐቀ ም",
    "ሐቤ", "ሐሢ ቅ", "ሐሩ ፍ", "ሐን ኔሕ",
    # Column 2 (right side):
    "ዙ ሰ", "ስፍ ሱ", "ሰ ና ዶ ስ", "ናፊ ሕ", "ሰሞ ሌ ን", "ሶስ ቱ ስ", "ሰ ሚ ሳ",
    "ሶ ፊ ሶ ን ያ ስ", "ሰ ሙ ኤ ሉ", "ሶ ሉ ሞ ን", "ሰ ሙ ኤ ሉ", "ቅ ን ፃ ት",
    "ቅ ቡ ፅ", "ቀ ሒ ስ", "ቅ ዱ ሳ ት መ ጻ ሕ ፍ ት ዝ ር ዝ ር",
    "ቅ ዱ ስ ቀ ር ቦ ን", "ቀ ዳ ሚ ቱ", "ቀ ዳ ዊ ት", "ቀ ደ ቅ", "ቀ ሮ ስ",
    # More from TOC:
    "በ ኤ ሌ", "ቤ ት", "ቤ ት መ ቅ ደ ስ", "ቤ ት ሰ ዶ ም", "ቤ ት ሐ ም", "ቤ ት ኤ ሉ",
    "ብ ን ያ ም", "ተ ምስ ጦ", "ቴ ና ኒ", "ቴ ኦ ፊ ሉ ስ", "ቴ ሞ ር", "ቴ ዋ ሃ ጽ",
    "ቲ ቶ", "ቶ ቢ ት", "ቲ ሪ ሳ", "ትን ሃ ኬ", "ቻ ሬ ሳ", "ቺ ን ና ሬ ቴ",
    "ና ሆ ም", "ና ዙ ሬ ት", "ናዝ ሬ ታ ዊ", "ናፊ ሕ", "ናፊ ሉ ም", "ናፍ ና",
    "ስ ቅ ሌ ት", "ሰ ካ ር", "ሸ ኪ ና", "ሸ ቄ ም", "ሸ ቴ ም", "ሸ ቅ ሉ",
    "አ ሌ ፊ ት", "አ ምራ ው ያ ን", "አ ስ ሬ ዶ ን", "አ ሶ ር", "አ ቡ ሃ",
    "አ ቡ ን ዘ በ ሰ ማ ዮ ት", "አ ብ ርሃ ም", "አ ን ቲ ዮ ስ", "አ ፎ ን ቄ",
    "ዘ ዳ ም ዖ", "ዘ ካ ሪ ያ ስ", "ዘ ካ ሬ ዎ ስ", "ዘ ካ ሬ ዎ ስ",
    "የ ሩ ሳ ሌ ም", "የ ሱ ስ", "የ ሱ ስ ና ዌ", "የ ሱ ስ ሲ ር ቃ ስ",
    "ፈ ሪ ሳ ዊ ያ ን", "ፌ ስ ቱ ስ", "ፌ ሉ ቄ",
    "ጽ ዮ ን", "ጽ ና ና", "ጽ ፋ ት",
    "ጋ ብ ሪ ኤ ሉ", "ጋ ዝ ቄ", "ጋ ዶ", "ጎ ሼ ን", "ጎ ሊ አ ት",
    "ፑ ብ ሉ ዮ ስ", "ፑ ቲ ዮ ሊ", "ፑ ሬ", "ፑ ሬ ም",
    "ጦ ርኔ ሕ", "ጣ ርሱ ስ", "ጢ ሞ ቴ ዎ ስ", "ጢ ሮ ስ",
]

# ============================================================
# Output
# ============================================================
output = {
    "meta": {
        "title": "የመጽሐፍ ቅዱስ መዝገበ ቃላት",
        "titleEnglish": "Amharic Bible Dictionary",
        "publisher": "የኢትዮጵያ መጽሐፍ ቅዱስ ማኅበር (Ethiopian Bible Society)",
        "printingHistory": "1st: 1972 E.C. | 2nd: 1980 | 3rd: 1984 | 4th: 1987 | 5th: 1989 | 6th: 2000 (10M copies)",
        "language": "am",
        "totalPages": TOTAL,
        "imgDir": "pages/",
        "imgFormat": "jpg",
        "imgDPI": 200,
        "pageTypes": {
            "cover": "pages 1-2",
            "info": "page 3 (printing history)",
            "preface": "pages 4-6 (መግቢያ)",
            "toc": "pages 7-11 (table of contents)",
            "content": "pages 12-271 (dictionary entries)",
            "image": "full-page illustrations/maps within content section",
            "map": "pages 272-287 (standalone maps ካርታ 1-8ሀ)"
        },
        "keyFormat": "page number (1-indexed)",
        "howToUse": "1. Find the target letter in letterSections to get its startPage. 2. Display page images from startPage forward until you reach the entry. 3. For word lookup, use tocWords list to identify approximate page range."
    },
    "letterSections": letter_index,
    "pages": pages_list,
    "tocWords": TOC_WORDS
}

out_path = OUT_DIR / 'amharic_dictionary_index.json'
print(f'Saving to {out_path}...')
with open(out_path, 'w', encoding='utf-8') as f:
    json.dump(output, f, ensure_ascii=False, indent=2)

size = out_path.stat().st_size / 1024
print(f'Saved: {size:.1f} KB')
print(f'Pages classified:')
from collections import Counter
counts = Counter(p['type'] for p in pages_list)
for t, c in sorted(counts.items()):
    print(f'  {t}: {c}')

print(f'\nLetter sections ({len(letter_index)}):')
for letter, info in sorted(letter_index.items(), key=lambda x: x[1]['startPage']):
    print(f'  {letter}: pages {info["startPage"]}-{info["endPage"]}')
