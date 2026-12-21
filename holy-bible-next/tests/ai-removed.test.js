'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const root = path.join(__dirname, '..')

test('AI assistant module is removed', () => {
  assert.equal(fs.existsSync(path.join(root, 'src', 'core', 'ai-context.js')), false)
})

test('no AI integration remains in main, preload, renderer or i18n', () => {
  for (const rel of ['main.js', 'src/preload/index.js', 'src/renderer.js', 'src/core/i18n.js', 'src/index.html']) {
    const content = fs.readFileSync(path.join(root, rel), 'utf8')
    assert.doesNotMatch(content, /generativelanguage\.googleapis\.com|gemini-key|GEMINI_API_KEY|ai:key-|ai:send|aiWelcome|sendToGemini|Explain passage/i, rel)
    assert.doesNotMatch(content, /Gemini/i, rel)
  }
})

test('preload does not expose AI bridge methods', () => {
  const preload = fs.readFileSync(path.join(root, 'src', 'preload', 'index.js'), 'utf8')
  for (const method of ['aiKeyStatus', 'setAiKey', 'clearAiKey', 'sendAiQuestion']) {
    assert.equal(preload.includes(method), false, method)
  }
})
