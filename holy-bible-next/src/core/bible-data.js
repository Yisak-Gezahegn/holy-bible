'use strict'

function validateBibleArray(data) {
  const errors = []
  if (!Array.isArray(data)) {
    return ['Bible data must be an array.']
  }
  if (data.length !== 66) errors.push(`Expected 66 books, found ${data.length}.`)
  data.forEach((book, bookIndex) => {
    if (!book || !Array.isArray(book.chapters)) {
      errors.push(`Book ${bookIndex + 1} has no chapters array.`)
      return
    }
    book.chapters.forEach((chapter, chapterIndex) => {
      if (!Array.isArray(chapter)) {
        errors.push(`Book ${bookIndex + 1}, chapter ${chapterIndex + 1} is not an array.`)
      } else if (chapter.some(verse => typeof verse !== 'string')) {
        errors.push(`Book ${bookIndex + 1}, chapter ${chapterIndex + 1} contains a non-string verse.`)
      }
    })
  })
  return errors
}

function validateBibleObject(data) {
  const errors = []
  if (!data || !Array.isArray(data.books)) {
    return ['Bible data must contain a books array.']
  }
  if (data.books.length !== 66) errors.push(`Expected 66 books, found ${data.books.length}.`)
  data.books.forEach((book, bookIndex) => {
    if (!book || !Array.isArray(book.chapters)) {
      errors.push(`Book ${bookIndex + 1} has no chapters array.`)
      return
    }
    book.chapters.forEach((chapter, chapterIndex) => {
      if (!chapter || !Array.isArray(chapter.verses)) {
        errors.push(`Book ${bookIndex + 1}, chapter ${chapterIndex + 1} has no verses array.`)
      } else if (chapter.verses.some(verse => typeof verse !== 'string')) {
        errors.push(`Book ${bookIndex + 1}, chapter ${chapterIndex + 1} contains a non-string verse.`)
      }
    })
  })
  return errors
}

module.exports = { validateBibleArray, validateBibleObject }
