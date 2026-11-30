'use strict'
/**
 * import-json-bible.js
 *
 * Converts the JSON Bible files from Resource1 (Somali/Jimale, Guji, Wolayita)
 * into the normalized app JSON format.
 *
 * Supported source schemas:
 *
 *   "somali"   — books[].chapters[].verses[].{verse, text}
 *   "guji"     — books[].chapters[].items[] where item.type === 'verse'
 *   "wolayita" — books[].blocks[] where block.type === 'verse', chapter keyed by block.chapter
 *                (Wolayita is NT only — 24 books starting at Matthew)
 *
 * Output schema (matches normalizeAmhOrm in renderer.js):
 *   {
 *     title: string,
 *     books: [
 *       { name: string, abbv: string, chapters: [ { chapter: "N", title: "", verses: [string] } ] }
 *     ]
 *   }
 *
 * Usage:
 *   node scripts/import-json-bible.js <input.json> <output.json> <translationId>
 *
 * translationId values: somali | guji | wolayita
 */

const fs   = require('fs')
const path = require('path')

const CANONICAL_CHAPTER_COUNTS = [
  50,40,27,36,34,24,21,4,31,24,22,25,29,36,10,13,10,42,150,31,12,8,66,52,
  5,48,12,14,3,9,1,4,7,3,3,3,2,14,4,
  28,16,24,21,28,16,16,13,6,6,4,4,5,3,6,4,3,1,13,5,5,3,5,1,1,1,22
]

// NT book indices (0-based): Matthew = 39, ..., Revelation = 65
const NT_START_INDEX = 39

function importSomali(raw) {
  const warnings = []
  const books = raw.books.map((book, bi) => {
    const bookName = book.name || `Book ${bi + 1}`
    const chapters = book.chapters.map((ch, ci) => {
      const chNum = ch.chapter != null ? ch.chapter : ci + 1
      const verses = ch.verses.map(v => (v.text || '').trim())
      return { chapter: String(chNum), title: '', verses }
    })
    const expected = CANONICAL_CHAPTER_COUNTS[bi]
    if (expected && chapters.length !== expected) {
      warnings.push(`${bookName}: expected ${expected} chapters, found ${chapters.length}`)
    }
    return { name: bookName, abbv: '', chapters }
  })
  if (books.length !== 66) {
    warnings.push(`Expected 66 books, found ${books.length}`)
  }
  return { books, warnings }
}

function importGuji(raw) {
  const warnings = []
  const books = raw.books.map((book, bi) => {
    const bookName = book.title || `Book ${bi + 1}`
    const chapters = book.chapters.map((ch, ci) => {
      const chNum = ch.number != null ? ch.number : ci + 1
      const verseItems = (ch.items || []).filter(item => item.type === 'verse')

      // Build verse array — fill gaps preserving verse numbering
      const verses = []
      verseItems.forEach(item => {
        const vNum = parseInt(String(item.verse), 10)
        if (!Number.isFinite(vNum) || vNum < 1) return
        while (verses.length < vNum - 1) {
          warnings.push(`${bookName} ${chNum}:${verses.length + 1} missing — inserting empty string`)
          verses.push('')
        }
        verses.push((item.text || '').trim())
      })
      return { chapter: String(chNum), title: '', verses }
    })
    const expected = CANONICAL_CHAPTER_COUNTS[bi]
    if (expected && chapters.length !== expected) {
      warnings.push(`${bookName}: expected ${expected} chapters, found ${chapters.length}`)
    }
    return { name: bookName, abbv: '', chapters }
  })
  if (books.length !== 66) {
    warnings.push(`Expected 66 books, found ${books.length}`)
  }
  return { books, warnings }
}

function importWolayita(raw) {
  /**
   * Wolayita is NT only — 24 NT books.
   * We produce a 66-book array with empty OT books (books 1-39) and real NT books.
   * Consumers must be aware this is NT-only.
   */
  const warnings = []

  // Build NT books from raw.books
  const ntBooks = raw.books.map((book, bi) => {
    const globalIndex = NT_START_INDEX + bi
    const bookName = book.name || `NT Book ${bi + 1}`

    // Group verse blocks by chapter
    const chapterMap = new Map()
    ;(book.blocks || []).forEach(block => {
      if (block.type !== 'verse') return
      const chNum = block.chapter
      if (chNum == null) return
      if (!chapterMap.has(chNum)) chapterMap.set(chNum, [])
      const vNum = parseInt(String(block.verse), 10)
      chapterMap.get(chNum).push({ vNum, text: (block.text || '').trim() })
    })

    // Convert to sorted chapter array
    const sortedChNums = [...chapterMap.keys()].sort((a, b) => a - b)
    const chapters = sortedChNums.map(chNum => {
      const verseEntries = chapterMap.get(chNum).sort((a, b) => a.vNum - b.vNum)
      const verses = []
      verseEntries.forEach(({ vNum, text }) => {
        while (verses.length < vNum - 1) {
          warnings.push(`${bookName} ${chNum}:${verses.length + 1} missing — inserting empty string`)
          verses.push('')
        }
        verses.push(text)
      })
      return { chapter: String(chNum), title: '', verses }
    })

    const expected = CANONICAL_CHAPTER_COUNTS[globalIndex]
    if (expected && chapters.length !== expected) {
      warnings.push(`${bookName}: expected ${expected} chapters, found ${chapters.length}`)
    }

    return { name: bookName, abbv: '', chapters }
  })

  if (ntBooks.length !== 24) {
    warnings.push(`Expected 24 NT books, found ${ntBooks.length}`)
  }

  // Produce 66-book array — OT books are empty placeholders
  const EMPTY_BOOK_NAMES = [
    'Genesis','Exodus','Leviticus','Numbers','Deuteronomy','Joshua','Judges','Ruth',
    '1 Samuel','2 Samuel','1 Kings','2 Kings','1 Chronicles','2 Chronicles','Ezra',
    'Nehemiah','Esther','Job','Psalms','Proverbs','Ecclesiastes','Song of Solomon',
    'Isaiah','Jeremiah','Lamentations','Ezekiel','Daniel','Hosea','Joel','Amos',
    'Obadiah','Jonah','Micah','Nahum','Habakkuk','Zephaniah','Haggai','Zechariah',
    'Malachi'
  ]

  const otPlaceholders = EMPTY_BOOK_NAMES.map(name => ({
    name,
    abbv: '',
    chapters: [],
    ntOnly: true
  }))

  warnings.push('Wolayita: Old Testament not present in source data. OT books are empty placeholders.')

  return {
    books: [...otPlaceholders, ...ntBooks],
    warnings
  }
}

function run() {
  const args = process.argv.slice(2)
  if (args.length < 3) {
    console.error('Usage: node import-json-bible.js <input.json> <output.json> <translationId>')
    console.error('  translationId: somali | guji | wolayita')
    process.exit(1)
  }

  const [inputPath, outputPath, translationId] = args

  const TITLES = {
    somali:   'Kitaabka Quduuska Ah (Jimale)',
    guji:     'Kitaaba Woyyuu (Guji)',
    wolayita: 'Wolaytta Geeshsha Maxaafaa (NT only)'
  }
  const translationTitle = TITLES[translationId] || translationId

  console.log(`Reading ${inputPath} ...`)
  const raw = JSON.parse(fs.readFileSync(inputPath, 'utf8').replace(/^\uFEFF/, ''))

  console.log(`Parsing as translation: ${translationId} (${translationTitle})`)

  let result
  if (translationId === 'somali')   result = importSomali(raw)
  else if (translationId === 'guji') result = importGuji(raw)
  else if (translationId === 'wolayita') result = importWolayita(raw)
  else {
    console.error(`Unknown translationId: ${translationId}`)
    process.exit(1)
  }

  if (result.warnings.length > 0) {
    console.warn('\n--- WARNINGS ---')
    result.warnings.forEach(w => console.warn('  WARN:', w))
  }

  const output = { title: translationTitle, books: result.books }

  let totalVerses = 0
  output.books.forEach(b => b.chapters.forEach(c => { totalVerses += c.verses.length }))

  console.log(`\nBooks:    ${output.books.length}`)
  console.log(`Chapters: ${output.books.reduce((s, b) => s + b.chapters.length, 0)}`)
  console.log(`Verses:   ${totalVerses}`)
  console.log(`Warnings: ${result.warnings.length}`)

  const outDir = path.dirname(outputPath)
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true })

  fs.writeFileSync(outputPath, JSON.stringify(output), 'utf8')
  console.log(`\nWritten to ${outputPath}`)
}

run()
