(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory()
  } else {
    root.HolyBibleBackup = factory()
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict'

  const BACKUP_FORMAT = 'holy-bible-user-data'
  const BACKUP_FORMAT_VERSION = 1
  const MAX_BACKUP_BYTES = 5 * 1024 * 1024

  function isObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value)
  }

  function createEnvelope(data, appVersion) {
    if (!isObject(data)) return null
    return {
      format: BACKUP_FORMAT,
      formatVersion: BACKUP_FORMAT_VERSION,
      createdAt: new Date().toISOString(),
      appVersion: typeof appVersion === 'string' ? appVersion : 'unknown',
      data
    }
  }

  function validateEnvelope(envelope, requireChecksum = true) {
    if (!isObject(envelope)) return 'Backup is not an object.'
    if (envelope.format !== BACKUP_FORMAT) return 'This is not a Holy Bible backup.'
    if (envelope.formatVersion !== BACKUP_FORMAT_VERSION) return 'This backup format is not supported.'
    if (!isObject(envelope.data)) return 'Backup personal-data section is missing.'
    if (typeof envelope.createdAt !== 'string') return 'Backup timestamp is missing.'
    if (requireChecksum && typeof envelope.checksum !== 'string') return 'Backup checksum is missing.'
    return null
  }

  return {
    BACKUP_FORMAT,
    BACKUP_FORMAT_VERSION,
    MAX_BACKUP_BYTES,
    createEnvelope,
    validateEnvelope
  }
})
