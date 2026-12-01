'use strict'
// import-json-bible.js
// Converts JSON Bible files (Somali, Guji, Wolayita, Dawro) into the app JSON format.
// Usage: node scripts/import-json-bible.js <input.json> <output.json> <translationId>
// translationId: somali | guji | wolayita | dawro

const fs   = require('fs')
const path = require('path')

const CANONICAL_CHAPTER_COUNTS = [
  50,40,27,36,34,24,21,4,31,24,22,25,29,36,10,13,10,42,150,31,12,8,66,52,
  5,48,12,14,3,9,1,4,7,3,3,3,2,14,4,
  28,16,24,21,28,16,16,13,6,6,4,4,5,3,6,4,3,1,13,5,5,3,5,1,1,1,22
]

const NT_START_INDEX = 39

function buildChaptersFromBlocks(blocks, getChapter, getVerse, getText, bookName, warnings) {
  const chapterMap = new Map()
  for (const block of blocks) {
    const chNum   = getChapter(block)
    const vNumRaw = getVerse(block)
    const text    = getText(block)
    if (chNum == null || vNumRaw == null) continue
    const vNum = parseInt(String(vNumRaw), 10)
    if (!Number.isFinite(vNum) || vNum < 1 || !chNum) continue
    if (!chapterMap.has(chNum)) chapterMap.set(chNum, [])
    chapterMap.get(chNum).push({ vNum, text: (text || '').trim() })
  }

  return [...chapterMap.keys()].sort((a, b) => a - b).map(chNum => {
    const entries = chapterMap.get(chNum).sort((a, b) => a.vNum - b.vNum)
    const verses = []
    entries.forEach(({ vNum, text }) => {
      while (verses.length < vNum - 1) {
        warnings.push(`${bookName} ${chNum}:${verses.length + 1} missing — inserting empty string`)
        verses.push('')
      }
      verses.push(text)
    })
    return { chapter: String(chNum), title: '', verses }
  })
}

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
  if (books.length !== 66) warnings.push(`Expected 66 books, found ${books.length}`)
  return { books, warnings }
}

function importGuji(raw) {
  const warnings = []
  const books = raw.books.map((book, bi) => {
    const bookName = book.title || `Book ${bi + 1}`
    const chapters = book.chapters.map((ch, ci) => {
      const chNum = ch.number != null ? ch.number : ci + 1
      const verseItems = (ch.items || []).filter(item => item.type === 'verse')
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
  if (books.length !== 66) warnings.push(`Expected 66 books, found ${books.length}`)
  return { books, warnings }
}

function importWolayita(raw) {
  const warnings = []
  const ntBooks = raw.books.map((book, bi) => {
    const globalIndex = NT_START_INDEX + bi
    const bookName = book.name || `NT Book ${bi + 1}`
    const chapters = buildChaptersFromBlocks(
      book.blocks || [],
      b => b.chapter,
      b => b.verse,
      b => b.text,
      bookName, warnings
    )
    const expected = CANONICAL_CHAPTER_COUNTS[globalIndex]
    if (expected && chapters.length !== expected) {
      warnings.push(`${bookName}: expected ${expected} chapters, found ${chapters.length}`)
    }
    return { name: bookName, abbv: '', chapters }
  })
  if (ntBooks.length !== 24) warnings.push(`Expected 24 NT books, found ${ntBooks.length}`)

  const EMPTY_OT = [
    'Genesis','Exodus','Leviticus','Numbers','Deuteronomy','Joshua','Judges','Ruth',
    '1 Samuel','2 Samuel','1 Kings','2 Kings','1 Chronicles','2 Chronicles','Ezra',
    'Nehemiah','Esther','Job','Psalms','Proverbs','Ecclesiastes','Song of Solomon',
    'Isaiah','Jeremiah','Lamentations','Ezekiel','Daniel','Hosea','Joel','Amos',
    'Obadiah','Jonah','Micah','Nahum','Habakkuk','Zephaniah','Haggai','Zechariah','Malachi'
  ]
  const otPlaceholders = EMPTY_OT.map(name => ({ name, abbv: '', chapters: [], ntOnly: true }))
  warnings.push('Wolayita: Old Testament not present. OT books are empty placeholders.')
  return { books: [...otPlaceholders, ...ntBooks], warnings }
}

function importDawro(raw) {
  // Dawro source: books[].blocks[] where type === 'text' AND verse != null AND chapter > 0
  const warnings = []
  const books = raw.books.map((book, bi) => {
    const bookName = book.name || `Book ${bi + 1}`
    const verseBlocks = (book.blocks || []).filter(
      b => b.type === 'text' && b.verse != null && b.chapter > 0
    )
    const chapters = buildChaptersFromBlocks(
      verseBlocks,
      b => b.chapter,
      b => b.verse,
      b => b.text,
      bookName, warnings
    )
    const expected = CANONICAL_CHAPTER_COUNTS[bi]
    if (expected && chapters.length !== expected) {
      warnings.push(`${bookName}: expected ${expected} chapters, found ${chapters.length}`)
    }
    return { name: bookName, abbv: '', chapters }
  })
  if (books.length !== 66) warnings.push(`Expected 66 books, found ${books.length}`)
  return { books, warnings }
}

function run() {
  const args = process.argv.slice(2)
  if (args.length < 3) {
    console.error('Usage: node import-json-bible.js <input.json> <output.json> <translationId>')
    console.error('  translationId: somali | guji | wolayita | dawro')
    process.exit(1)
  }
  const [inputPath, outputPath, translationId] = args
  const TITLES = {
    somali:   "Kitaabka Quduuska Ah (Jimale)",
    guji:     "Kitaaba Woyyuu (Guji)",
    wolayita: "Wolaytta Geeshsha Maxaafaa (NT only)",
    dawro:    "Geeshsha Mas'aafaa (Dawro)"
  }
  const translationTitle = TITLES[translationId] || translationId

  console.log(`Reading ${inputPath} ...`)
  const raw = JSON.parse(fs.readFileSync(inputPath, 'utf8').replace(/^\uFEFF/, ''))
  console.log(`Parsing as translation: ${translationId} (${translationTitle})`)

  let result
  if      (translationId === 'somali')   result = importSomali(raw)
  else if (translationId === 'guji')     result = importGuji(raw)
  else if (translationId === 'wolayita') result = importWolayita(raw)
  else if (translationId === 'dawro')    result = importDawro(raw)
  else { console.error(`Unknown translationId: ${translationId}`); process.exit(1) }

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
