'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const {
  CANONICAL_BOOKS,
  TRANSLATIONS,
  getTranslation,
  validateChapterCounts
} = require('../src/core/translations')

const dataDir = path.join(__dirname, '..', 'data')

test('canonical references contain 66 unique books', () => {
  assert.equal(CANONICAL_BOOKS.length, 66)
  assert.equal(new Set(CANONICAL_BOOKS.map(book => book.id)).size, 66)
  assert.equal(CANONICAL_BOOKS[0].name, 'Genesis')
  assert.equal(CANONICAL_BOOKS[65].name, 'Revelation')
})

test('translation metadata identifies language and source file', () => {
  const nasv = getTranslation('amharic_nasv')
  assert.equal(nasv.languageCode, 'amh')
  assert.equal(nasv.script, 'Ethiopic')
  assert.equal(nasv.file, 'amharic_nasv.json')
  const oromo = getTranslation('oromo_kw')
  assert.equal(oromo.languageCode, 'orm')
  assert.equal(oromo.file, 'oromo_kw.json')
  const amh = getTranslation('amh')
  assert.equal(amh.languageCode, 'amh')
  assert.equal(amh.file, 'amharic_bible.json')
})

test('all translation metadata entries have required fields', () => {
  for (const [id, t] of Object.entries(TRANSLATIONS)) {
    assert.ok(t.id,           `${id}: missing id`)
    assert.ok(t.languageName, `${id}: missing languageName`)
    assert.ok(t.languageCode, `${id}: missing languageCode`)
    assert.ok(t.file,         `${id}: missing file`)
    assert.ok(t.testament,    `${id}: missing testament`)
  }
})

test('English datasets match canonical chapter counts', () => {
  for (const filename of ['en_kjv.json', 'en_niv.json']) {
    const data = JSON.parse(fs.readFileSync(path.join(dataDir, filename), 'utf8').replace(/^\ufeff/, ''))
    assert.deepEqual(validateChapterCounts(data, 'array'), [])
  }
})

test('Amharic and Oromo datasets match canonical chapter counts', () => {
  for (const filename of ['amharic_nasv.json', 'amharic_nst.json', 'oromo_kw.json']) {
    const data = JSON.parse(fs.readFileSync(path.join(dataDir, filename), 'utf8'))
    assert.deepEqual(validateChapterCounts(data.books, 'object'), [],
      `${filename} failed chapter count validation`)
  }
})

test('Phase 2 full-Bible translations have 66 books and 1189 chapters', () => {
  const fullBibles = ['amharic_nasv.json', 'amharic_nst.json', 'oromo_kw.json', 'sidamo.json', 'somali.json', 'guji.json']
  for (const filename of fullBibles) {
    const filePath = path.join(dataDir, filename)
    assert.ok(fs.existsSync(filePath), `${filename} does not exist`)
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'))
    assert.equal(data.books.length, 66, `${filename}: expected 66 books`)
    const totalChapters = data.books.reduce((s, b) => s + b.chapters.length, 0)
    assert.equal(totalChapters, 1189, `${filename}: expected 1189 chapters, got ${totalChapters}`)
  }
})

test('Wolayita is NT-only with 24 NT books', () => {
  const filePath = path.join(dataDir, 'wolayita.json')
  assert.ok(fs.existsSync(filePath), 'wolayita.json does not exist')
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'))
  assert.equal(data.books.length, 63, 'wolayita.json should have 63 books (39 OT empty + 24 NT)')
  const meta = getTranslation('wolayita')
  assert.equal(meta.testament, 'nt-only')
  // NT books should have content
  const ntBooks = data.books.slice(39)
  const ntWithContent = ntBooks.filter(b => b.chapters && b.chapters.length > 0)
  assert.ok(ntWithContent.length > 0, 'No NT books with content found')
})

test('Phase 2 translations have verse text (not just empty strings)', () => {
  const samples = [
    { file: 'amharic_nasv.json', book: 0, chapter: 0, verse: 0 },
    { file: 'amharic_nst.json',  book: 0, chapter: 0, verse: 0 },
    { file: 'oromo_kw.json',     book: 0, chapter: 0, verse: 0 },
    { file: 'sidamo.json',       book: 0, chapter: 0, verse: 0 },
    { file: 'somali.json',       book: 0, chapter: 0, verse: 0 },
    { file: 'guji.json',         book: 0, chapter: 0, verse: 0 }
  ]
  for (const s of samples) {
    const data = JSON.parse(fs.readFileSync(path.join(dataDir, s.file), 'utf8'))
    const verse = data.books[s.book].chapters[s.chapter].verses[s.verse]
    assert.ok(typeof verse === 'string' && verse.trim().length > 0,
      `${s.file}: Genesis 1:1 is empty or missing`)
  }
})
