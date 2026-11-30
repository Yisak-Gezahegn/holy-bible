'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const studyDir = path.join(__dirname, '..', 'data', 'study')

test('Amharic dictionary index has valid sections and pages', () => {
  const data = JSON.parse(fs.readFileSync(path.join(studyDir, 'amharic_dictionary_index.json'), 'utf8'))
  assert.equal(data.meta.language, 'am')
  assert.equal(data.meta.totalPages, 287)
  assert.equal(data.pages.length, 287)
  assert.ok(Object.keys(data.letterSections).length > 20)
})

test('English commentary contains verse-indexed entries', () => {
  const data = JSON.parse(fs.readFileSync(path.join(studyDir, 'english_commentary.json'), 'utf8'))
  assert.equal(data.meta.language, 'en')
  assert.ok(data.entries['1:1:1'])
  assert.ok(data.entries['66:22:19'])
})

test('Amharic commentary contains book-chapter-verse page references', () => {
  const data = JSON.parse(fs.readFileSync(path.join(studyDir, 'amharic_commentary_index.json'), 'utf8'))
  assert.equal(data.meta.language, 'am')
  assert.equal(data.bookPageStarts.length, 66)
  assert.ok(Object.values(data.entries).every(entry =>
    Number.isInteger(entry.book) &&
    Number.isInteger(entry.chapter) &&
    Number.isInteger(entry.verse) &&
    typeof entry.img === 'string'
  ))
})
