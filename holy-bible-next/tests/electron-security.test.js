'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const root = path.join(__dirname, '..')

test('main process disables renderer Node integration', () => {
  const main = fs.readFileSync(path.join(root, 'main.js'), 'utf8')
  assert.match(main, /nodeIntegration:\s*false/)
  assert.match(main, /contextIsolation:\s*true/)
  assert.match(main, /sandbox:\s*true/)
  assert.match(main, /preload:\s*path\.join/)
})

test('renderer CSP disallows remote connections and unsafe scripts', () => {
  const html = fs.readFileSync(path.join(root, 'src', 'index.html'), 'utf8')
  assert.match(html, /Content-Security-Policy/)
  assert.match(html, /script-src 'self'/)
  assert.match(html, /connect-src 'self'/)
  assert.doesNotMatch(html, /unsafe-inline/)
})
