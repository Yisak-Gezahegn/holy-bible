import json
import os
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPOSITORY = os.path.dirname(ROOT)
RESOURCE_ROOT = os.path.join(REPOSITORY, "Resource1")
OUTPUT_ROOT = os.path.join(ROOT, "data")


def import_dawro():
    source = os.path.join(RESOURCE_ROOT, "Dawro_Bible.json")
    with open(source, "r", encoding="utf-8-sig") as handle:
        raw = json.load(handle)

    books = []
    for raw_book in raw["books"]:
        chapter_numbers = sorted({
            int(block["chapter"])
            for block in raw_book["blocks"]
            if block.get("chapter") is not None
        })
        chapters = []
        for chapter_number in chapter_numbers:
            verses = []
            for block in raw_book["blocks"]:
                if block.get("chapter") != chapter_number or block.get("verse") is None:
                    continue
                verse_number = int(str(block["verse"]).split("-")[0])
                text = block.get("text", "").strip()
                while len(verses) < verse_number - 1:
                    verses.append("")
                if len(verses) == verse_number - 1:
                    verses.append(text)
                elif verses[verse_number - 1] == "":
                    verses[verse_number - 1] = text
            chapters.append({
                "chapter": str(chapter_number),
                "title": "",
                "verses": verses,
            })

        books.append({
            "title": raw_book["name"],
            "abbv": "",
            "chapters": chapters,
        })

    return {
        "title": "Geeshsha Mas'aafaa",
        "language": "Dawro",
        "source": "Resource1/Dawro_Bible.json",
        "license": "CC BY-SA 4.0",
        "copyright": "copyright (c) 2024 The Word for the World International",
        "books": books,
    }


def import_xml(filename):
    source = os.path.join(RESOURCE_ROOT, filename)
    root = ET.parse(source).getroot()
    books = []
    for book_element in root.iter("book"):
        chapters = []
        for chapter_element in book_element.findall("chapter"):
            verses = []
            for verse_element in chapter_element.findall("verse"):
                verse_number = int(verse_element.attrib["number"])
                while len(verses) < verse_number - 1:
                    verses.append("")
                text = (verse_element.text or "").strip()
                if len(verses) == verse_number - 1:
                    verses.append(text)
                elif verses[verse_number - 1] == "":
                    verses[verse_number - 1] = text
            chapters.append({
                "chapter": chapter_element.attrib["number"],
                "title": "",
                "verses": verses,
            })
        books.append({
            "title": "",
            "abbv": str(book_element.attrib["number"]),
            "chapters": chapters,
        })
    return {
        "title": root.attrib.get("translation", root.attrib.get("language", filename)),
        "license": "restricted-review-required",
        "source": "Resource1/" + filename,
        "books": books,
    }


def validate_normalized(data, expected_books=66):
    books = data["books"]
    if len(books) != expected_books:
        raise ValueError("Expected %d books, found %d" % (expected_books, len(books)))
    for index, book in enumerate(books, 1):
        if not book["chapters"]:
            raise ValueError("Book %d has no chapters" % index)
        for chapter in book["chapters"]:
            if not chapter["verses"]:
                raise ValueError("Book %d, chapter %s has no verses" % (index, chapter["chapter"]))
    return True


def main():
    dawro = import_dawro()
    gap_count = 0
    affected_chapters = set()
    for book_index, book in enumerate(dawro["books"], 1):
        for chapter in book["chapters"]:
            gaps = chapter["verses"].count("")
            if gaps:
                gap_count += gaps
                affected_chapters.add((book_index, chapter["chapter"]))
    print("Dawro licensed resource: 66 books; validation BLOCKED (%d empty verse positions across %d chapters)" % (
        gap_count,
        len(affected_chapters),
    ))

    for filename in [
        "AmharicNASVBible.xml",
        "AmharicNSTBible.xml",
        "OromoKitaabaWaaqaBible.xml",
        "SidamoBible.xml",
    ]:
        data = import_xml(filename)
        validate_normalized(data)
        print("Probed restricted XML %s: %d books; not exported" % (filename, len(data["books"])))


if __name__ == "__main__":
    main()
