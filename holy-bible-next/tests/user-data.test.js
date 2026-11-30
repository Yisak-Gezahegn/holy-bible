'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const userData = require('../src/core/user-data')

test('migrates v1 personal data without dropping valid entries', () => {
  const migrated = userData.migrateUserData({
    highlights: {
      'kjv|0|0|0': { color: 3, ts: 100 }
    },
    notes: {
      'kjv|0|0|0': { text: '  A note  ', edited: 200 }
    },
    bookmarks: {
      'kjv|0|0|0': { ts: 300 }
    }
  })

  assert.equal(migrated.storageVersion, 2)
  assert.equal(migrated.highlights['kjv|0|0|0'].color, 3)
  assert.equal(migrated.notes['kjv|0|0|0'].text, 'A note')
  assert.equal(migrated.bookmarks['kjv|0|0|0'].ts, 300)
})

test('rejects malformed and out-of-range personal data', () => {
  const migrated = userData.migrateUserData({
    highlights: {
      badColor: { color: 9, ts: 100 },
      badEntry: null
    },
    notes: {
      empty: { text: '   ', edited: 200 },
      invalid: { text: 42, edited: 200 }
    },
    bookmarks: {
      valid: { ts: 300 }
    }
  })

  assert.deepEqual(migrated.highlights, {})
  assert.deepEqual(migrated.notes, {})
  assert.deepEqual(migrated.bookmarks, { valid: { ts: 300 } })
})

test('recovers safely from invalid JSON', () => {
  assert.deepEqual(
    userData.parseUserData('{invalid'),
    userData.createEmptyData()
  )
})

test('serializes a normalized storage envelope', () => {
  const serialized = userData.serializeUserData({
    highlights: {},
    notes: {},
    bookmarks: {}
  })
  const parsed = JSON.parse(serialized)
  assert.equal(parsed.storageVersion, 2)
  assert.deepEqual(parsed.highlights, {})
  assert.deepEqual(parsed.notes, {})
  assert.deepEqual(parsed.bookmarks, {})
})

test('preserves and validates settings', () => {
  const migrated = userData.migrateUserData({
    settings: { fontSize: 24, nightMode: true }
  })
  assert.equal(migrated.settings.fontSize, 24)
  assert.equal(migrated.settings.nightMode, true)

  const invalid = userData.migrateUserData({
    settings: { fontSize: 99, nightMode: 'yes' }
  })
  assert.equal(invalid.settings.fontSize, 18)
  assert.equal(invalid.settings.nightMode, false)
})

test('AI personal-context sharing defaults to enabled', () => {
  const migrated = userData.migrateUserData({})
  assert.equal(migrated.settings.aiEnabled, true)
  assert.equal(migrated.settings.sharePersonalContext, true)
})
