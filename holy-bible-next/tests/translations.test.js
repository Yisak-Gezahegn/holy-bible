'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const {
  CANONICAL_BOOKS,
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
  const amharic = getTranslation('amh')
  assert.equal(amharic.languageCode, 'amh')
  assert.equal(amharic.script, 'Ethiopic')
  assert.equal(amharic.file, 'amharic_bible.json')
})

test('English datasets match canonical chapter counts', () => {
  for (const filename of ['en_kjv.json', 'en_niv.json']) {
    const data = JSON.parse(fs.readFileSync(path.join(dataDir, filename), 'utf8').replace(/^\ufeff/, ''))
    assert.deepEqual(validateChapterCounts(data, 'array'), [])
  }
})

test('Amharic and Oromo datasets match canonical chapter counts', () => {
  for (const filename of ['amharic_bible.json', 'oromo_bible.json']) {
    const data = JSON.parse(fs.readFileSync(path.join(dataDir, filename), 'utf8'))
    assert.deepEqual(validateChapterCounts(data.books, 'object'), [])
  }
})
