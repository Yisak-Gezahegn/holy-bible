'use strict'
/**
 * import-xml-bible.js
 *
 * Converts a Bible in the OSIS-like XML schema used by AmharicNASV, AmharicNST,
 * OromoKitaabaWaaqaa, and Sidamo into the normalized app JSON format.
 *
 * XML schema:
 *   <bible translation="..." status="...">
 *     <testament name="Old|New">
 *       <book number="N">
 *         <chapter number="N">
 *           <verse number="N">text</verse>
 *
 * Output schema (matches normalizeAmhOrm in renderer.js):
 *   {
 *     title: string,
 *     books: [
 *       {
 *         name: string,            // from BOOK_NAMES map
 *         abbv: string,
 *         chapters: [
 *           { chapter: "N", title: "", verses: [string, ...] }
 *         ]
 *       }
 *     ]
 *   }
 *
 * Usage:
 *   node scripts/import-xml-bible.js <input.xml> <output.json> <translationId>
 *
 * Example:
 *   node scripts/import-xml-bible.js Resource1/AmharicNASVBible.xml \
 *     holy-bible-next/data/amharic_nasv.json amharic_nasv
 */

const fs   = require('fs')
const path = require('path')

// Canonical book names (English) ordered 1-66
// Used for validation output — the actual stored name comes from the XML or a
// language-specific map below.
const CANONICAL_CHAPTER_COUNTS = [
  50,40,27,36,34,24,21,4,31,24,22,25,29,36,10,13,10,42,150,31,12,8,66,52,
  5,48,12,14,3,9,1,4,7,3,3,3,2,14,4,
  28,16,24,21,28,16,16,13,6,6,4,4,5,3,6,4,3,1,13,5,5,3,5,1,1,1,22
]

// Language-specific book name maps.
// If not supplied for a translation, the XML book number is used as a fallback.
const BOOK_NAME_MAPS = {
  amharic_nasv: [
    'ዘፍጥረት','ዘጸአት','ዘሌዋውያን','ዘኁልቁ','ዘዳግም','ኢያሱ','መሳፍንት','ሩት',
    '፩ሳሙኤል','፪ሳሙኤል','፩ነገሥት','፪ነገሥት','፩ዜና መዋዕል','፪ዜና መዋዕል','ዕዝራ',
    'ነህምያ','አስቴር','ኢዮብ','መዝሙረ ዳዊት','ምሳሌ','መክብብ','መኃልየ መኃልይ',
    'ኢሳይያስ','ኤርምያስ','ሰቆቃወ ኤርምያስ','ሕዝቅኤል','ዳንኤል','ሆሴዕ','ኢዮኤል',
    'አሞጽ','ዕብዲያ','ዮናስ','ሚክያስ','ናሆም','ዕንባቆም','ሶፎንያስ','ሐጌ',
    'ዘካርያስ','ሚልክያስ',
    'ማቴዎስ','ማርቆስ','ሉቃስ','ዮሐንስ','የሐዋርያት ሥራ','ሮሜ',
    '፩ቆሮንቶስ','፪ቆሮንቶስ','ገላትያ','ኤፌሶን','ፊልጵስዩስ','ቆላስይስ',
    '፩ተሰሎንቄ','፪ተሰሎንቄ','፩ጢሞቴዎስ','፪ጢሞቴዎስ','ቲቶ','ፊልሞና',
    'ዕብራውያን','ያዕቆብ','፩ጴጥሮስ','፪ጴጥሮስ','፩ዮሐንስ','፪ዮሐንስ','፫ዮሐንስ',
    'ይሁዳ','ራዕይ'
  ],
  amharic_nst: [
    'ዘፍጥረት','ዘጸአት','ዘሌዋውያን','ዘኁልቁ','ዘዳግም','ኢያሱ','መሳፍንት','ሩት',
    '፩ሳሙኤል','፪ሳሙኤል','፩ነገሥት','፪ነገሥት','፩ዜና መዋዕል','፪ዜና መዋዕል','ዕዝራ',
    'ነህምያ','አስቴር','ኢዮብ','መዝሙረ ዳዊት','ምሳሌ','መክብብ','መኃልየ መኃልይ',
    'ኢሳይያስ','ኤርምያስ','ሰቆቃወ ኤርምያስ','ሕዝቅኤል','ዳንኤል','ሆሴዕ','ኢዮኤል',
    'አሞጽ','ዕብዲያ','ዮናስ','ሚክያስ','ናሆም','ዕንባቆም','ሶፎንያስ','ሐጌ',
    'ዘካርያስ','ሚልክያስ',
    'ማቴዎስ','ማርቆስ','ሉቃስ','ዮሐንስ','የሐዋርያት ሥራ','ሮሜ',
    '፩ቆሮንቶስ','፪ቆሮንቶስ','ገላትያ','ኤፌሶን','ፊልጵስዩስ','ቆላስይስ',
    '፩ተሰሎንቄ','፪ተሰሎንቄ','፩ጢሞቴዎስ','፪ጢሞቴዎስ','ቲቶ','ፊልሞና',
    'ዕብራውያን','ያዕቆብ','፩ጴጥሮስ','፪ጴጥሮስ','፩ዮሐንስ','፪ዮሐንስ','፫ዮሐንስ',
    'ይሁዳ','ራዕይ'
  ],
  oromo_kw: [
    'Doometsaa','Baqataa','Leewootaa','Lakkoofsa','Seera Odeeffannoo','Yoshuwaa',
    'Murtoota','Ruuta','Saamueel 1','Saamueel 2','Moototaa 1','Moototaa 2',
    'Seenaa 1','Seenaa 2','Eziraa','Nehimiyaa','Esteer','Iyyoob','Faaruu',
    'Hiika','Qarnaa','Faaruu Faaruu','Isaayyaas','Ermiyaas','Meichaa Ermiyaas',
    'Hizqel','Daaniyel','Hoshee','Yoeel','Amoos','Obadiyaas','Yoonas',
    'Miikaa','Naahuum','Habaqquuq','Zefaniyaas','Haggaai','Zakaariyaas','Malakii',
    'Maatiyoos','Maarqos','Luuqaas','Yoohannis','Hojii','Roomaa',
    'Qorontos 1','Qorontos 2','Gaalaatiyaa','Efesoos','Filiippis','Kolossees',
    'Tesaalonqee 1','Tesaalonqee 2','Xiimoteos 1','Xiimoteos 2','Tiitoos','Fiilemoon',
    'Ibrootaa','Yaaqoob','Pheexroos 1','Pheexroos 2','Yoohannis 1','Yoohannis 2',
    'Yoohannis 3','Yihuudaa','Mul\'ata'
  ],
  sidamo: [
    'Doomishsha','Mase Baizzino','Leewoonni','Paydino','Seera','Yooshuwa',
    'Mursinoha','Ruutha','Samuweeli 1','Samuweeli 2','Moote 1','Moote 2',
    'Seenima 1','Seenima 2','Ezira','Nehimiya','Esiteeri','Iyyobi',
    'Faarso','Hiikko','Layino','Faarso Faarso','Isaayaasi','Ermiyaasi',
    'Dukubbino Ermiyaasi','Hizqqiyeeli','Daaniyeeli','Hoosiyi','Yooweeli',
    'Amoosi','Obadiya','Yoonaasi','Miikaasi','Naahuumi','Habaqquuqi',
    'Sofoniyo','Haaggaai','Zakariyaasi','Malaaki',
    'Maatiyoosi','Marqqoosi','Luqaasi','Yoohaannisi','Hojja','Roomi',
    'Qorontoosi 1','Qorontoosi 2','Galatiyaa','Efesoo','Filippisiyu','Qolossee',
    'Tesalonqee 1','Tesalonqee 2','Timooti 1','Timooti 2','Tiito','Filemooni',
    'Ibiroo','Yaaqqobi','Phexiroosi 1','Phexiroosi 2','Yoohaannisi 1',
    'Yoohaannisi 2','Yoohaannisi 3','Yihuudaa','Mulata'
  ]
}

function parseXmlBible(xmlText, translationId, translationTitle) {
  const errors   = []
  const warnings = []
  const books    = []

  const bookNameMap = BOOK_NAME_MAPS[translationId] || null

  // Parse books
  const bookRegex = /<book\s+number="(\d+)">([\s\S]*?)<\/book>/g
  let bookMatch
  while ((bookMatch = bookRegex.exec(xmlText)) !== null) {
    const bookNum    = parseInt(bookMatch[1], 10)
    const bookXml    = bookMatch[2]
    const bookIndex  = bookNum - 1

    if (bookNum < 1 || bookNum > 66) {
      errors.push(`Book number out of range: ${bookNum}`)
      continue
    }

    const bookName = bookNameMap
      ? (bookNameMap[bookIndex] || `Book ${bookNum}`)
      : `Book ${bookNum}`

    const chapters = []

    // Parse chapters within this book
    const chapterRegex = /<chapter\s+number="(\d+)">([\s\S]*?)<\/chapter>/g
    let chapterMatch
    while ((chapterMatch = chapterRegex.exec(bookXml)) !== null) {
      const chNum    = parseInt(chapterMatch[1], 10)
      const chXml    = chapterMatch[2]
      const verses   = []

      // Parse verses within this chapter
      const verseRegex = /<verse\s+number="(\d+)">([\s\S]*?)<\/verse>/g
      let verseMatch
      while ((verseMatch = verseRegex.exec(chXml)) !== null) {
        const vNum = parseInt(verseMatch[1], 10)
        const text = verseMatch[2]
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&quot;/g, '"')
          .replace(/&apos;/g, "'")
          .trim()

        // Fill any gaps with empty string (preserves verse numbering)
        while (verses.length < vNum - 1) {
          warnings.push(`${bookName} ${chNum}:${verses.length + 1} is missing — inserting empty string`)
          verses.push('')
        }
        verses.push(text)
      }

      if (verses.length === 0) {
        warnings.push(`${bookName} chapter ${chNum} has no verses`)
      }

      chapters.push({
        chapter: String(chNum),
        title:   '',
        verses
      })
    }

    // Validate expected chapter count
    const expected = CANONICAL_CHAPTER_COUNTS[bookIndex]
    if (chapters.length !== expected) {
      warnings.push(`${bookName}: expected ${expected} chapters, found ${chapters.length}`)
    }

    books.push({ name: bookName, abbv: '', chapters })
  }

  if (books.length !== 66) {
    errors.push(`Expected 66 books, found ${books.length}`)
  }

  return { title: translationTitle, books, errors, warnings }
}

function run() {
  const args = process.argv.slice(2)
  if (args.length < 3) {
    console.error('Usage: node import-xml-bible.js <input.xml> <output.json> <translationId>')
    console.error('  translationId: amharic_nasv | amharic_nst | oromo_kw | sidamo')
    process.exit(1)
  }

  const [inputPath, outputPath, translationId] = args

  const TITLES = {
    amharic_nasv: 'አዲሱ መደበኛ ትርጒም (NASV)',
    amharic_nst:  'አዲሱ መደበኛ ትርጉም (NST)',
    oromo_kw:     'Kitaaba Waaqaa (KW)',
    sidamo:       'Qullaawa Maxaafa'
  }
  const translationTitle = TITLES[translationId] || translationId

  console.log(`Reading ${inputPath} ...`)
  const xmlText = fs.readFileSync(inputPath, 'utf8').replace(/^\uFEFF/, '')

  console.log(`Parsing as translation: ${translationId} (${translationTitle})`)
  const result = parseXmlBible(xmlText, translationId, translationTitle)

  if (result.errors.length > 0) {
    console.error('\n--- ERRORS ---')
    result.errors.forEach(e => console.error('  ERROR:', e))
  }
  if (result.warnings.length > 0) {
    console.warn('\n--- WARNINGS ---')
    result.warnings.forEach(w => console.warn('  WARN:', w))
  }

  // Strip errors/warnings from the output object
  const output = { title: result.title, books: result.books }

  // Count verses
  let totalVerses = 0
  output.books.forEach(b => b.chapters.forEach(c => { totalVerses += c.verses.length }))

  console.log(`\nBooks:   ${output.books.length}`)
  console.log(`Chapters: ${output.books.reduce((s, b) => s + b.chapters.length, 0)}`)
  console.log(`Verses:   ${totalVerses}`)
  console.log(`Errors:   ${result.errors.length}`)
  console.log(`Warnings: ${result.warnings.length}`)

  if (result.errors.length > 0) {
    console.error('\nAborted — errors must be resolved before import.')
    process.exit(1)
  }

  const outDir = path.dirname(outputPath)
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true })

  fs.writeFileSync(outputPath, JSON.stringify(output), 'utf8')
  console.log(`\nWritten to ${outputPath}`)
}

run()
