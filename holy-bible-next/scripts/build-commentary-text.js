/**
 * build-commentary-text.js
 *
 * Converts Resource1/commentary-prepared/amharic_commentary_records.jsonl
 * into a compact runtime lookup: data/study/amharic_commentary_text.json
 *
 * Output format:
 * {
 *   "meta": { "totalPages": 1763, "otSource": "...", "ntSource": "..." },
 *   "pages": {
 *     "4":  { "text": "...", "source": "OT" },
 *     "5":  { "text": "...", "source": "OT" },
 *     ...
 *     "1105": { "text": "...", "source": "NT" }
 *   }
 * }
 *
 * OT pages  = 4   – 1104  (Zondervan NIV Bible Commentary, Amharic translation)
 * NT pages  = 1105 – 1763 (Applied NT Commentary by Thomas Hale, Amharic translation)
 *
 * Usage:  node scripts/build-commentary-text.js
 */

'use strict'

const fs   = require('fs')
const path = require('path')
const readline = require('readline')

const INPUT  = path.join(__dirname, '..', '..', 'Resource1', 'commentary-prepared', 'amharic_commentary_records.jsonl')
const OUTPUT = path.join(__dirname, '..', 'data', 'study', 'amharic_commentary_text.json')

// Page boundaries from the existing index metadata
const OT_PAGE_END = 1104   // pages 4-1104 = OT
const NT_PAGE_START = 1105 // pages 1105-1763 = NT

// Minimum meaningful text length — skip near-empty pages (front matter, etc.)
const MIN_TEXT_LENGTH = 30

async function build() {
  if (!fs.existsSync(INPUT)) {
    console.error('ERROR: Input file not found:\n  ' + INPUT)
    process.exit(1)
  }

  console.log('Reading: ' + INPUT)

  const pages = {}
  let total = 0
  let skipped = 0

  const rl = readline.createInterface({
    input: fs.createReadStream(INPUT, { encoding: 'utf8' }),
    crlfDelay: Infinity
  })

  for await (const line of rl) {
    const trimmed = line.trim()
    if (!trimmed) continue

    let record
    try {
      record = JSON.parse(trimmed)
    } catch (e) {
      console.warn('  Skipping unparseable line (page ~' + total + ')')
      continue
    }

    const pageNum = record.page
    if (!pageNum || typeof pageNum !== 'number') continue

    const text = (record.text || '').trim()
    if (text.length < MIN_TEXT_LENGTH) {
      skipped++
      continue
    }

    const source = pageNum <= OT_PAGE_END ? 'OT' : 'NT'

    pages[String(pageNum)] = { text, source }
    total++
  }

  const output = {
    meta: {
      totalPages: 1763,
      otSource: 'Zondervan NIV Bible Commentary (Amharic translation, 2003)',
      ntSource: 'Applied New Testament Commentary — Thomas Hale (Amharic translation, 1995)',
      language: 'am',
      builtAt: new Date().toISOString()
    },
    pages
  }

  fs.mkdirSync(path.dirname(OUTPUT), { recursive: true })
  fs.writeFileSync(OUTPUT, JSON.stringify(output), 'utf8')

  const outSize = (fs.statSync(OUTPUT).size / 1024 / 1024).toFixed(1)
  console.log('Done.')
  console.log('  Pages written : ' + total)
  console.log('  Pages skipped : ' + skipped + ' (front matter / too short)')
  console.log('  Output size   : ' + outSize + ' MB')
  console.log('  Output path   : ' + OUTPUT)
}

build().catch(err => {
  console.error('Build failed:', err)
  process.exit(1)
})
