"""Verify JFB output and check parsing coverage."""
import json
from collections import defaultdict

with open(r'd:\Gihon\Holy bible resource\final out put\jfb_commentary.json', encoding='utf-8') as f:
    data = json.load(f)

entries = data['entries']
print(f"Total entries: {len(entries)}")

# Count per book
book_counts = defaultdict(int)
for key, entry in entries.items():
    book_counts[entry['bookName']] += 1

print("\nEntries per book:")
for book, count in sorted(book_counts.items(), key=lambda x: x[1], reverse=True)[:20]:
    print(f"  {book}: {count}")

# Check which books have 0 entries
expected_books = [
    "Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy", "Joshua", 
    "Judges", "Ruth", "First Samuel", "Second Samuel", "First Kings", "Second Kings",
    "First Chronicles", "Second Chronicles", "Ezra", "Nehemiah", "Esther", "Job",
    "Psalms", "Proverbs", "Ecclesiastes", "Song of Solomon", "Isaiah", "Jeremiah",
    "Lamentations", "Ezekiel", "Daniel", "Hosea", "Joel", "Amos", "Obadiah",
    "Jonah", "Micah", "Nahum", "Habakkuk", "Zephaniah", "Haggai", "Zechariah",
    "Malachi", "Matthew", "Mark", "Luke", "John", "Acts", "Romans",
    "First Corinthians", "Second Corinthians", "Galatians", "Ephesians",
    "Philippians", "Colossians", "First Thessalonians", "Second Thessalonians",
    "First Timothy", "Second Timothy", "Titus", "Philemon", "Hebrews", "James",
    "First Peter", "Second Peter", "First John", "Second John", "Third John",
    "Jude", "Revelation"
]

missing = [b for b in expected_books if book_counts[b] == 0]
print(f"\nBooks with 0 entries: {missing}")

# Sample some entries
print("\nSample entries:")
for key in ['1:1:1', '1:1:2', '1:3:1', '19:23:1', '40:5:3', '43:3:16', '45:8:28']:
    if key in entries:
        e = entries[key]
        print(f"\n{key} -> {e['bookName']} {e['chapter']}:{e['verse']}")
        print(f"  Text ({len(e['text'])} chars): {e['text'][:200]}...")
    else:
        print(f"\n{key} -> NOT FOUND")
