'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const { buildLocalContext } = require('../src/core/ai-context')

test('builds Scripture grounding without personal context when disabled', () => {
  const context = buildLocalContext({
    bible: [{ title: 'Genesis', chapters: [['In the beginning']] }],
    bookIndex: 0,
    chapterIndex: 0,
    versionId: 'kjv',
    versionLabel: 'KJV',
    sharePersonalContext: false,
    personalContext: {
      notes: { 'kjv|0|0|0': { text: 'private note' } }
    }
  })
  assert.match(context, /SCRIPTURE \(KJV\): Genesis 1/)
  assert.match(context, /1\. In the beginning/)
  assert.doesNotMatch(context, /private note/)
})

test('includes only relevant chapter personal context when enabled', () => {
  const context = buildLocalContext({
    bible: [{ title: 'Genesis', chapters: [['In the beginning']] }],
    bookIndex: 0,
    chapterIndex: 0,
    versionId: 'kjv',
    versionLabel: 'KJV',
    sharePersonalContext: true,
    personalContext: {
      notes: {
        'kjv|0|0|0': { text: 'my note' },
        'kjv|0|1|0': { text: 'other chapter note' }
      }
    }
  })
  assert.match(context, /Note: my note/)
  assert.doesNotMatch(context, /other chapter note/)
})
