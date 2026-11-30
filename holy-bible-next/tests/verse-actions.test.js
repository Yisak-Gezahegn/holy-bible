'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const { formatVerseSelection } = require('../src/core/verse-actions')

test('formats a single verse with reference and translation', () => {
  const result = formatVerseSelection([{
    versionId: 'kjv',
    verseNumber: 1,
    reference: 'Genesis 1:1 (KJV)',
    text: 'In the beginning'
  }])
  assert.equal(result, '"1 In the beginning" - Genesis 1:1 (KJV)')
})

test('formats a verse range with one reference', () => {
  const result = formatVerseSelection([
    { versionId: 'kjv', verseNumber: 1, reference: 'Genesis 1:1 (KJV)', text: 'Beginning' },
    { versionId: 'kjv', verseNumber: 2, reference: 'Genesis 1:2 (KJV)', text: 'Earth' }
  ])
  assert.equal(result, '"1 Beginning 2 Earth" - Genesis 1:1-2 (KJV)')
})
