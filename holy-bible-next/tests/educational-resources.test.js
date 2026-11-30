'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { buildEducationalIndex } = require('../src/core/educational-resources')

const studyDir = path.join(__dirname, '..', 'data', 'study')

test('builds a source-grounded Genesis chapter educational index', () => {
  const english = JSON.parse(fs.readFileSync(path.join(studyDir, 'english_commentary.json'), 'utf8'))
  const amharic = JSON.parse(fs.readFileSync(path.join(studyDir, 'amharic_commentary_index.json'), 'utf8'))
  const index = buildEducationalIndex('Genesis', 1, 1, english, amharic)

  assert.equal(index.bookName, 'Genesis')
  assert.equal(index.chapterNumber, 1)
  assert.ok(index.bookIntroduction)
  assert.ok(index.verseEntries.length > 0)
  assert.equal(index.bookIntroduction.source.includes('amharic_commentary'), true)
})

test('does not invent educational content for missing references', () => {
  const index = buildEducationalIndex('Test Book', 99, 1, { entries: {} }, { entries: {}, bookPageStarts: [] })
  assert.equal(index.bookIntroduction, null)
  assert.equal(index.chapter.englishCount, 0)
  assert.equal(index.chapter.amharicCount, 0)
  assert.deepEqual(index.verseEntries, [])
  assert.deepEqual(index.amharicPageEntries, [])
})
