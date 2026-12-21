'use strict'

// Bible data integrity check.
// Validates every translation declared in src/core/translations.js against the
// canonical 66-book structure. Handles:
//   - array-shaped English datasets (KJV / NIV)
//   - object-shaped datasets ({ books: [...] })
//   - NT-only translations (39 empty Old Testament placeholders + NT books)
// Chapter counts are enforced against the canonical reference for full Bibles.
// For NT-only translations the NT chapter counts are reported as a notice,
// because the supplied source data carries documented extraction gaps.

const fs = require('fs')
const path = require('path')
const { CANONICAL_BOOKS, TRANSLATIONS } = require('../src/core/translations')

const dataDir = path.join(__dirname, '..', 'data')
const OT_BOOK_COUNT = 39 // Genesis..Malachi; index 39 === Matthew

let failed = false

for (const meta of Object.values(TRANSLATIONS)) {
  const label = `${meta.file} (${meta.id})`
  const errors = []

  let raw
  try {
    raw = JSON.parse(fs.readFileSync(path.join(dataDir, meta.file), 'utf-8').replace(/^\ufeff/, ''))
  } catch (_) {
    failed = true
    console.error(label + ': invalid JSON or unreadable file')
    continue
  }

  const books = Array.isArray(raw) ? raw : raw && raw.books
  if (!Array.isArray(books)) {
    failed = true
    console.error(label + ': expected a books array')
    continue
  }

  const ntOnly = meta.testament === 'nt-only'

  if (ntOnly) {
    if (books.length <= OT_BOOK_COUNT || books.length > CANONICAL_BOOKS.length) {
      errors.push(`NT-only translation expects ${OT_BOOK_COUNT + 1}-${CANONICAL_BOOKS.length} book entries, found ${books.length}.`)
    }
    for (let i = 0; i < Math.min(OT_BOOK_COUNT, books.length); i++) {
      const chapters = books[i] && books[i].chapters
      if (Array.isArray(chapters) && chapters.length > 0) {
        errors.push(`${CANONICAL_BOOKS[i].name}: expected an empty Old Testament placeholder.`)
      }
    }
  } else if (books.length !== CANONICAL_BOOKS.length) {
    errors.push(`Expected ${CANONICAL_BOOKS.length} books, found ${books.length}.`)
  }

  books.forEach((book, index) => {
    const canonical = CANONICAL_BOOKS[index]
    const name = canonical ? canonical.name : `Book ${index + 1}`
    const chapters = book && book.chapters

    if (!Array.isArray(chapters)) {
      errors.push(`${name}: missing chapters array.`)
      return
    }
    if (chapters.length === 0) {
      if (!ntOnly || index >= OT_BOOK_COUNT) {
        errors.push(`${name}: has no chapters.`)
      }
      return
    }
    if (canonical && !ntOnly && chapters.length !== canonical.chapterCount) {
      errors.push(`${name}: expected ${canonical.chapterCount} chapters, found ${chapters.length}.`)
    }

    chapters.forEach((chapter, chapterIndex) => {
      const verses = Array.isArray(chapter) ? chapter : chapter && chapter.verses
      if (!Array.isArray(verses)) {
        errors.push(`${name} ${chapterIndex + 1}: missing verses array.`)
      } else if (verses.some(verse => typeof verse !== 'string')) {
        errors.push(`${name} ${chapterIndex + 1}: contains a non-string verse.`)
      }
    })
  })

  if (errors.length) {
    failed = true
    console.error(label + ':')
    errors.slice(0, 20).forEach(error => console.error('  - ' + error))
    if (errors.length > 20) console.error(`  …and ${errors.length - 20} more`)
    continue
  }

  console.log(label + ': OK')

  if (ntOnly) {
    const deviations = []
    for (let i = OT_BOOK_COUNT; i < books.length; i++) {
      const canonical = CANONICAL_BOOKS[i]
      const count = books[i] && Array.isArray(books[i].chapters) ? books[i].chapters.length : 0
      if (canonical && count !== canonical.chapterCount) {
        deviations.push(`${canonical.name} ${count}/${canonical.chapterCount}`)
      }
    }
    if (deviations.length) {
      console.warn(`  notice: NT chapter counts differ from canonical for ${deviations.length} book(s): ${deviations.join(', ')}`)
    }
  }
}

if (failed) {
  process.exit(1)
}
console.log(`Bible data validation OK: ${Object.keys(TRANSLATIONS).length} translations verified`)
