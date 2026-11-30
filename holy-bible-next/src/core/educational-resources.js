(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory()
  } else {
    root.HolyBibleEducationalResources = factory()
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict'

  function buildEducationalIndex(bookName, bookNumber, chapterNumber, englishCommentary, amharicCommentary) {
    const chapterPrefix = `${bookNumber}:${chapterNumber}:`
    const englishEntries = englishCommentary && englishCommentary.entries
      ? Object.entries(englishCommentary.entries)
        .filter(([key]) => key.startsWith(chapterPrefix))
        .map(([, entry]) => entry)
      : []
    const amharicEntries = amharicCommentary && amharicCommentary.entries
      ? Object.entries(amharicCommentary.entries)
        .filter(([key]) => key.startsWith(chapterPrefix))
        .map(([, entry]) => entry)
      : []

    const amharicBookStart = amharicCommentary && Array.isArray(amharicCommentary.bookPageStarts)
      ? amharicCommentary.bookPageStarts.find(entry => entry.book === bookNumber)
      : null

    return {
      bookName,
      bookNumber,
      chapterNumber,
      bookIntroduction: amharicBookStart
        ? {
            kind: 'amharic-commentary-book-start',
            title: `Amharic commentary start: ${amharicBookStart.bookName}`,
            page: amharicBookStart.pdf_page_1indexed,
            source: 'Resource1/Comentary/amharic_commentary/amharic_commentary_index.json'
          }
        : null,
      chapter: {
        englishCount: englishEntries.length,
        amharicCount: amharicEntries.length
      },
      verseEntries: englishEntries.map(entry => ({
        verse: entry.verse,
        text: entry.text,
        source: 'English JFB Commentary'
      })),
      amharicPageEntries: amharicEntries.map(entry => ({
        verse: entry.verse,
        page: entry.page,
        image: entry.img,
        source: 'Amharic Bible Commentary'
      }))
    }
  }

  return { buildEducationalIndex }
})
