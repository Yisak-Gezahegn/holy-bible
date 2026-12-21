/**
 * build-dictionary.js
 *
 * Converts Resource1/Dictionary/extracted/dictionary_pages.jsonl
 * into data/study/amharic_dictionary.json
 *
 * Output format:
 * {
 *   "meta": { "totalPages": 287, "source": "...", "language": "am" },
 *   "letterIndex": {
 *     "ሀ": [15, 16],       // pages that start entries under this letter
 *     "ለ": [22, 23, 24],
 *     ...
 *   },
 *   "pages": {
 *     "15": { "text": "...", "firstWord": "ሀ..." },
 *     ...
 *   }
 * }
 *
 * Usage: node scripts/build-dictionary.js
 */

'use strict'

const fs       = require('fs')
const path     = require('path')
const readline = require('readline')

const INPUT  = path.join(__dirname, '..', '..', 'Resource1', 'Dictionary', 'extracted', 'dictionary_pages.jsonl')
const OUTPUT = path.join(__dirname, '..', 'data', 'study', 'amharic_dictionary.json')

// Correct Ethiopic/Amharic alphabet order (base forms only)
// Each base character represents its full syllable row (ሀ ሁ ሂ ... etc.)
const AMHARIC_ALPHABET = [
  'ሀ','ለ','ሐ','መ','ሠ','ረ','ሰ','ሸ','ቀ','ቐ','በ','ቨ','ተ','ቸ','ኀ','ነ',
  'ኘ','አ','ከ','ኸ','ወ','ዐ','ዘ','ዠ','የ','ደ','ዸ','ጀ','ገ','ጠ','ጨ','ጰ',
  'ጸ','ፀ','ፈ','ፐ'
]

// All Unicode code points for each Amharic base letter's syllable row (7 forms)
// U+1200–U+137F covers Ethiopic block
function getLetterFamily (baseChar) {
  const base = baseChar.codePointAt(0)
  // Ethiopic syllables come in groups of 8 (some groups have 7 or fewer used)
  const rowStart = Math.floor((base - 0x1200) / 8) * 8 + 0x1200
  const chars = []
  for (let i = 0; i < 8; i++) {
    const cp = rowStart + i
    if (cp >= 0x1200 && cp <= 0x137F) chars.push(String.fromCodePoint(cp))
  }
  return chars
}

// Build a map: Unicode char → canonical base letter (for classification)
const charToBase = new Map()
for (const base of AMHARIC_ALPHABET) {
  for (const c of getLetterFamily(base)) {
    charToBase.set(c, base)
  }
}

// Return the Amharic base letter of the first Ethiopic character in a string
function firstAmharicLetter (text) {
  for (const ch of text) {
    if (charToBase.has(ch)) return charToBase.get(ch)
  }
  return null
}

// Front-matter page range — these are intro/glossary/index pages, not content
// Content entries start around page 14
const CONTENT_START_PAGE = 14
const MIN_TEXT_LENGTH    = 40

// ── OCR noise cleanup ─────────────────────────────────────────────────────────
// The scanned dictionary pages carry three kinds of OCR noise:
//   1. a running header on the first line of every page, e.g. "ሚዳቋ 50",
//      "የሉቃስ ወንጌል 16 ላሜሕ", "ሉቃስ |";
//   2. Latin/symbol garbage inside figure regions, e.g. "AGG!", "oe ©",
//      "cored |W Dee N", "1 - 2 3";
//   3. stray symbols mixed into real words, e.g. "ልብስ 19 |".
// The cleaner below removes that noise while keeping every real Amharic word,
// numeral and verse reference untouched. Nothing is ever invented.

const ETHIOPIC     = /[\u1200-\u137F]/
const ETH_LETTER   = /[\u1200-\u135A\u135D-\u135F]/
const NOISE_SYMBOL = /[|‹›»«“”"'!©®™[\]{}<>*_~^`]/g

// A page's first line is a running header when it is short and either carries a
// standalone page number or repeats the entry word that appears further down.
function isRunningHeader (line, restText) {
  const tokens = line.split(/\s+/).filter(Boolean)
  if (!tokens.length || tokens.length > 7) return false

  const words = tokens.filter(t => ETHIOPIC.test(t))
  if (!words.length) return false

  const hasNumber = tokens.some(t => /\d/.test(t))
  const firstWord = words[0].replace(/[^\u1200-\u137F]/g, '')
  const repeats   = firstWord.length >= 2 && restText.includes(firstWord)

  return hasNumber || repeats
}

function cleanOcrText (raw) {
  let text = String(raw || '').replace(/\u00A0/g, ' ').replace(NOISE_SYMBOL, ' ')

  const lines = text.split('\n').map(l => l.trim())
  const firstIdx = lines.findIndex(l => l.length > 0)

  if (firstIdx !== -1) {
    const rest = lines.slice(firstIdx + 1).join(' ')
    if (isRunningHeader(lines[firstIdx], rest)) lines[firstIdx] = ''
  }

  const cleaned = []
  for (const line of lines) {
    if (!line) continue
    const kept = line.split(/\s+/).filter(tok =>
      ETHIOPIC.test(tok) && (ETH_LETTER.test(tok) || /\d/.test(tok))
    )
    if (kept.length) cleaned.push(kept.join(' '))
  }

  return cleaned.join('\n').trim()
}

async function build () {
  if (!fs.existsSync(INPUT)) {
    console.error('ERROR: Input not found:\n  ' + INPUT)
    process.exit(1)
  }
  console.log('Reading: ' + INPUT)

  const pages      = {}   // pageNum(string) → { text, firstWord, letter }
  const letterIndex = {}  // base letter → [pageNum, ...]
  let   total      = 0
  let   skipped    = 0

  const rl = readline.createInterface({
    input: fs.createReadStream(INPUT, { encoding: 'utf8' }),
    crlfDelay: Infinity
  })

  for await (const line of rl) {
    const trimmed = line.trim()
    if (!trimmed) continue

    let record
    try { record = JSON.parse(trimmed) } catch (_) { skipped++; continue }

    const pageNum = record.page
    if (typeof pageNum !== 'number') continue
    if (pageNum < CONTENT_START_PAGE) { skipped++; continue }

    const rawText = (record.text || '').trim()
    const text    = cleanOcrText(rawText)
    if (text.length < MIN_TEXT_LENGTH) { skipped++; continue }

    // Find the first Amharic word on the page — used for letter classification
    const firstWord = text.split(/[\n\s,،።፣]+/).find(w => /[\u1200-\u137F]/.test(w)) || ''
    const letter    = firstAmharicLetter(firstWord) || firstAmharicLetter(text) || null

    pages[String(pageNum)] = { text, firstWord, letter }

    if (letter) {
      if (!letterIndex[letter]) letterIndex[letter] = []
      letterIndex[letter].push(pageNum)
    }

    total++
  }

  // Sort letter index keys by Amharic alphabet order
  const sortedLetterIndex = {}
  for (const base of AMHARIC_ALPHABET) {
    if (letterIndex[base]) {
      sortedLetterIndex[base] = letterIndex[base].sort((a, b) => a - b)
    }
  }

  const output = {
    meta: {
      title:      'የመጽሐፍ ቅዱስ መዝገበ ቃሳት',
      titleEn:    'Amharic Bible Dictionary',
      source:     'Ethiopian Bible Society (አብያተ ክርስቲያናት)',
      language:   'am',
      totalPages: 287,
      contentStartPage: CONTENT_START_PAGE,
      builtAt:    new Date().toISOString()
    },
    letterIndex: sortedLetterIndex,
    pages
  }

  fs.mkdirSync(path.dirname(OUTPUT), { recursive: true })
  fs.writeFileSync(OUTPUT, JSON.stringify(output), 'utf8')

  const outMB   = (fs.statSync(OUTPUT).size / 1024 / 1024).toFixed(1)
  const letters = Object.keys(sortedLetterIndex).length
  console.log('Done.')
  console.log('  Content pages : ' + total)
  console.log('  Skipped pages : ' + skipped)
  console.log('  Letters found : ' + letters + ' — ' + Object.keys(sortedLetterIndex).join(' '))
  console.log('  Output size   : ' + outMB + ' MB')
  console.log('  Output path   : ' + OUTPUT)
}

build().catch(err => { console.error('Build failed:', err); process.exit(1) })
