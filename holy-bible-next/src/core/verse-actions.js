(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory()
  } else {
    root.HolyBibleVerseActions = factory()
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict'

  function formatVerseSelection(verses) {
    if (!Array.isArray(verses) || !verses.length) return ''
    const first = verses[0]
    const last = verses[verses.length - 1]
    const version = first.versionLabel || (first.versionId || '').toUpperCase()
    const baseReference = first.reference.replace(/\s*\([^)]*\)\s*$/, '')
    const colonIndex = baseReference.lastIndexOf(':')
    const reference = verses.length === 1
      ? baseReference
      : (colonIndex >= 0
        ? baseReference.slice(0, colonIndex + 1) + first.verseNumber + '-' + last.verseNumber
        : baseReference)
    const text = verses.map(verse => verse.verseNumber + ' ' + verse.text).join(' ')
    return '"' + text + '" - ' + reference + ' (' + version + ')'
  }

  return { formatVerseSelection }
})
