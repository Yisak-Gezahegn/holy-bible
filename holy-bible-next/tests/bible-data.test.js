'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { validateBibleArray, validateBibleObject } = require('../src/core/bible-data')

const dataDir = path.join(__dirname, '..', 'data')

// English array-format Bibles
for (const filename of ['en_kjv.json', 'en_niv.json']) {
  test(`${filename} has 66 books`, () => {
    const text = fs.readFileSync(path.join(dataDir, filename), 'utf8').replace(/^\ufeff/, '')
    const data = JSON.parse(text)
    assert.deepEqual(validateBibleArray(data), [])
  })
}

// Phase 2 object-format Bibles (amharic_bible.json and oromo_bible.json removed)
for (const filename of [
  'amharic_nasv.json',
  'amharic_nst.json',
  'oromo_kw.json',
  'sidamo.json',
  'somali.json',
  'guji.json',
  'dawro.json'
]) {
  test(`${filename} has 66 books`, () => {
    const data = JSON.parse(fs.readFileSync(path.join(dataDir, filename), 'utf8'))
    assert.deepEqual(validateBibleObject(data), [])
  })
}
