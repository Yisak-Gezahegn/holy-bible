(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory()
  } else {
    root.HolyBibleAIContext = factory()
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict'

  function buildLocalContext(options) {
    const bible = options.bible
    const bookIndex = options.bookIndex
    const chapterIndex = options.chapterIndex
    const book = bible && bible[bookIndex]
    const chapter = book && book.chapters ? book.chapters[chapterIndex] : null
    const lines = []

    if (book && Array.isArray(chapter)) {
      lines.push(`SCRIPTURE (${options.versionLabel || 'Local translation'}): ${book.title} ${chapterIndex + 1}`)
      chapter.forEach((verse, index) => {
        if (verse && verse.trim()) lines.push(`${index + 1}. ${verse.trim()}`)
      })
    }

    const commentary = options.englishCommentary
    if (commentary && commentary.entries) {
      const prefix = `${bookIndex + 1}:${chapterIndex + 1}:`
      const entries = Object.entries(commentary.entries)
        .filter(([key]) => key.startsWith(prefix))
        .slice(0, 40)
        .map(([, entry]) => `English commentary ${entry.chapter}:${entry.verse}: ${entry.text}`)
      if (entries.length) {
        lines.push('', 'SUPPLIED COMMENTARY:')
        lines.push(...entries)
      }
    }

    if (options.sharePersonalContext && options.personalContext) {
      const personal = options.personalContext
      const prefix = `${options.versionId || ''}|${bookIndex}|${chapterIndex}|`
      const notes = Object.entries(personal.notes || {})
        .filter(([id]) => id.startsWith(prefix))
        .slice(0, 20)
        .map(([, entry]) => `Note: ${entry.text}`)
      const highlights = Object.keys(personal.highlights || {})
        .filter(id => id.startsWith(prefix))
        .slice(0, 20)
        .map(id => `Highlight: ${id}`)
      const bookmarks = Object.keys(personal.bookmarks || {})
        .filter(id => id.startsWith(prefix))
        .slice(0, 20)
        .map(id => `Bookmark: ${id}`)
      if (notes.length || highlights.length || bookmarks.length) {
        lines.push('', 'RELEVANT LOCAL PERSONAL CONTEXT:')
        lines.push(...notes, ...highlights, ...bookmarks)
      }
    }

    return lines.join('\n').slice(0, 50000)
  }

  return { buildLocalContext }
})
