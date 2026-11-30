'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

test('Gemini key IPC never exposes API key through the preload bridge', () => {
  const preload = fs.readFileSync(path.join(__dirname, '..', 'src', 'preload', 'index.js'), 'utf8')
  assert.match(preload, /aiKeyStatus/)
  assert.match(preload, /setAiKey/)
  assert.match(preload, /clearAiKey/)
  assert.match(preload, /sendAiQuestion/)
  assert.doesNotMatch(preload, /x-goog-api-key/)
})

test('Gemini network access is isolated in the main process', () => {
  const main = fs.readFileSync(path.join(__dirname, '..', 'main.js'), 'utf8')
  assert.match(main, /generativelanguage\.googleapis\.com/)
  assert.match(main, /safeStorage/)
  assert.match(main, /gemini-key\.enc/)
  assert.doesNotMatch(main, /const\s+GEMINI_API_KEY\s*=/)
})
