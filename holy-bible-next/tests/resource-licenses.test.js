'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

test('license documentation exists for Resource1 translations', () => {
  const catalog = fs.readFileSync(
    path.join(__dirname, '..', '..', 'docs', 'DATA_SOURCES_AND_LICENSES.md'),
    'utf8'
  )
  for (const name of ['Dawro', 'Wolaytta', 'Somali Jimale', 'Guji', 'Amharic NASV']) {
    assert.ok(catalog.includes(name), `Missing license entry: ${name}`)
  }
})

test('restricted resources are not exported into app data', () => {
  const dataDir = path.join(__dirname, '..', 'data')
  assert.equal(fs.existsSync(path.join(dataDir, 'nasv_bible.json')), false)
  assert.equal(fs.existsSync(path.join(dataDir, 'nst_bible.json')), false)
  assert.equal(fs.existsSync(path.join(dataDir, 'sidamo_bible.json')), false)
  assert.equal(fs.existsSync(path.join(dataDir, 'guji_bible.json')), false)
})
