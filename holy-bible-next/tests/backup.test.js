'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const backup = require('../src/core/backup')
const userData = require('../src/core/user-data')

test('creates a versioned backup envelope', () => {
  const envelope = backup.createEnvelope(userData.createEmptyData(), '1.1.0')
  assert.equal(envelope.format, 'holy-bible-user-data')
  assert.equal(envelope.formatVersion, 1)
  assert.equal(envelope.appVersion, '1.1.0')
  assert.equal(envelope.data.storageVersion, 2)
  assert.equal(backup.validateEnvelope(envelope, false), null)
})

test('requires an unambiguous backup format', () => {
  assert.equal(
    backup.validateEnvelope({ format: 'other', formatVersion: 1, data: {}, createdAt: 'now' }, false),
    'This is not a Holy Bible backup.'
  )
  assert.equal(
    backup.validateEnvelope({
      format: backup.BACKUP_FORMAT,
      formatVersion: 99,
      data: {},
      createdAt: 'now'
    }, false),
    'This backup format is not supported.'
  )
})

test('requires checksum for restore validation', () => {
  const envelope = backup.createEnvelope(userData.createEmptyData(), '1.1.0')
  assert.equal(backup.validateEnvelope(envelope, true), 'Backup checksum is missing.')
  envelope.checksum = 'abc'
  assert.equal(backup.validateEnvelope(envelope, true), null)
})
