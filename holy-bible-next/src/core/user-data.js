(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory()
  } else {
    root.HolyBibleUserData = factory()
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict'

  const STORAGE_VERSION = 2

  function createEmptyData() {
    return {
      storageVersion: STORAGE_VERSION,
      highlights: {},
      notes: {},
      bookmarks: {},
      settings: {
        fontSize: 18,
        nightMode: false,
        aiEnabled: true,
        sharePersonalContext: true
      }
    }
  }

  function isObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value)
  }

  function finiteTimestamp(value) {
    return Number.isFinite(value) ? value : Date.now()
  }

  function migrateUserData(raw) {
    if (!isObject(raw)) return createEmptyData()

    const result = createEmptyData()

    if (isObject(raw.highlights)) {
      for (const [id, entry] of Object.entries(raw.highlights)) {
        if (!isObject(entry)) continue
        const color = Number.isInteger(entry.color) ? entry.color : 0
        if (color < 0 || color > 5) continue
        result.highlights[id] = {
          color,
          ts: finiteTimestamp(entry.ts)
        }
      }
    }

    if (isObject(raw.notes)) {
      for (const [id, entry] of Object.entries(raw.notes)) {
        if (!isObject(entry) || typeof entry.text !== 'string') continue
        const text = entry.text.trim()
        if (text) {
          result.notes[id] = {
            text,
            edited: finiteTimestamp(entry.edited)
          }
        }
      }
    }

    if (isObject(raw.bookmarks)) {
      for (const [id, entry] of Object.entries(raw.bookmarks)) {
        if (!isObject(entry)) continue
        result.bookmarks[id] = { ts: finiteTimestamp(entry.ts) }
      }
    }

    if (isObject(raw.settings)) {
      const fontSize = Number(raw.settings.fontSize)
      if (Number.isInteger(fontSize) && fontSize >= 14 && fontSize <= 32) {
        result.settings.fontSize = fontSize
      }
      if (typeof raw.settings.nightMode === 'boolean') {
        result.settings.nightMode = raw.settings.nightMode
      }
      if (typeof raw.settings.aiEnabled === 'boolean') {
        result.settings.aiEnabled = raw.settings.aiEnabled
      }
      if (typeof raw.settings.sharePersonalContext === 'boolean') {
        result.settings.sharePersonalContext = raw.settings.sharePersonalContext
      }
    }

    return result
  }

  function parseUserData(serialized) {
    if (typeof serialized !== 'string' || !serialized.trim()) {
      return createEmptyData()
    }
    try {
      return migrateUserData(JSON.parse(serialized))
    } catch (_) {
      return createEmptyData()
    }
  }

  function serializeUserData(data) {
    return JSON.stringify(migrateUserData(data))
  }

  return {
    STORAGE_VERSION,
    createEmptyData,
    migrateUserData,
    parseUserData,
    serializeUserData
  }
})
