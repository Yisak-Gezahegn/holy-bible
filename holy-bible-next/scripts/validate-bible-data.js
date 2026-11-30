'use strict'

const fs = require('fs')
const path = require('path')
const { validateBibleArray, validateBibleObject } = require('../src/core/bible-data')
const { validateChapterCounts, getTranslation } = require('../src/core/translations')

const root = path.join(__dirname, '..', 'data')
const validators = [
  ['kjv', 'en_kjv.json', validateBibleArray, 'array'],
  ['niv', 'en_niv.json', validateBibleArray, 'array'],
  ['amh', 'amharic_bible.json', validateBibleObject, 'object'],
  ['orm', 'oromo_bible.json', validateBibleObject, 'object']
]

let failed = false
for (const [translationId, filename, validate, shape] of validators) {
  const filePath = path.join(root, filename)
  try {
    const data = JSON.parse(fs.readFileSync(filePath, 'utf-8').replace(/^\ufeff/, ''))
    const errors = validate(data)
    const books = shape === 'object' ? data.books : data
    errors.push(...validateChapterCounts(books, shape))
    if (errors.length) {
      failed = true
      const metadata = getTranslation(translationId)
      console.error(`${filename}${metadata ? ` (${metadata.name})` : ''}:`)
      errors.forEach(error => console.error(`  - ${error}`))
    } else {
      console.log(`${filename}: OK`)
    }
  } catch (error) {
    failed = true
    console.error(`${filename}: invalid JSON or unreadable file`)
  }
}

if (failed) process.exit(1)
