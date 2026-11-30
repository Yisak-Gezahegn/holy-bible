"""Validate JFB JSON: check coverage and content quality."""
import json
from collections import defaultdict

with open(r'd:\Gihon\Holy bible resource\final out put\jfb_commentary.json', encoding='utf-8') as f:
    data = json.load(f)

entries = data['entries']
print(f"Total entries: {len(entries)}")

# Count per book
book_counts = defaultdict(int)
book_names = {}
for key, entry in entries.items():
    book_counts[entry['book']] += 1
    book_names[entry['book']] = entry['bookName']

print("\nEntries per book (all 66):")
for bn in range(1, 67):
    name = book_names.get(bn, '???')
    count = book_counts[bn]
    status = "OK" if count > 0 else "MISSING"
    print(f"  {bn:2d}. {name:30s} {count:4d}  {status}")

# Check text quality for a few famous verses
print("\nFamous verse samples:")
famous = {
    "1:1:1": "Genesis 1:1",
    "1:1:3": "Genesis 1:3",
    "19:23:1": "Psalm 23:1",
    "40:5:3": "Matthew 5:3 (Beatitudes)",
    "40:6:9": "Matthew 6:9 (Lord's Prayer)",
    "43:3:16": "John 3:16",
    "43:11:35": "John 11:35",
    "45:8:28": "Romans 8:28",
    "45:12:1": "Romans 12:1",
    "57:1:1": "Philemon 1:1",
    "65:1:1": "Jude 1:1",
}
for key, desc in famous.items():
    if key in entries:
        text = entries[key]['text']
        print(f"\n  {desc} ({key}): {len(text)} chars")
        print(f"  {text[:180]}...")
    else:
        print(f"\n  {desc} ({key}): NOT FOUND")
