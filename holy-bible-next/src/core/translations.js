(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory()
  } else {
    root.HolyBibleTranslations = factory()
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict'

  const CANONICAL_BOOKS = [
    ['GEN', 'Genesis', 50], ['EXO', 'Exodus', 40], ['LEV', 'Leviticus', 27],
    ['NUM', 'Numbers', 36], ['DEU', 'Deuteronomy', 34], ['JOS', 'Joshua', 24],
    ['JDG', 'Judges', 21], ['RUT', 'Ruth', 4], ['1SA', '1 Samuel', 31],
    ['2SA', '2 Samuel', 24], ['1KI', '1 Kings', 22], ['2KI', '2 Kings', 25],
    ['1CH', '1 Chronicles', 29], ['2CH', '2 Chronicles', 36], ['EZR', 'Ezra', 10],
    ['NEH', 'Nehemiah', 13], ['EST', 'Esther', 10], ['JOB', 'Job', 42],
    ['PSA', 'Psalms', 150], ['PRO', 'Proverbs', 31], ['ECC', 'Ecclesiastes', 12],
    ['SNG', 'Song of Solomon', 8], ['ISA', 'Isaiah', 66], ['JER', 'Jeremiah', 52],
    ['LAM', 'Lamentations', 5], ['EZK', 'Ezekiel', 48], ['DAN', 'Daniel', 12],
    ['HOS', 'Hosea', 14], ['JOL', 'Joel', 3], ['AMO', 'Amos', 9],
    ['OBA', 'Obadiah', 1], ['JON', 'Jonah', 4], ['MIC', 'Micah', 7],
    ['NAM', 'Nahum', 3], ['HAB', 'Habakkuk', 3], ['ZEP', 'Zephaniah', 3],
    ['HAG', 'Haggai', 2], ['ZEC', 'Zechariah', 14], ['MAL', 'Malachi', 4],
    ['MAT', 'Matthew', 28], ['MRK', 'Mark', 16], ['LUK', 'Luke', 24],
    ['JHN', 'John', 21], ['ACT', 'Acts', 28], ['ROM', 'Romans', 16],
    ['1CO', '1 Corinthians', 16], ['2CO', '2 Corinthians', 13],
    ['GAL', 'Galatians', 6], ['EPH', 'Ephesians', 6], ['PHP', 'Philippians', 4],
    ['COL', 'Colossians', 4], ['1TH', '1 Thessalonians', 5],
    ['2TH', '2 Thessalonians', 3], ['1TI', '1 Timothy', 6],
    ['2TI', '2 Timothy', 4], ['TIT', 'Titus', 3], ['PHM', 'Philemon', 1],
    ['HEB', 'Hebrews', 13], ['JAS', 'James', 5], ['1PE', '1 Peter', 5],
    ['2PE', '2 Peter', 3], ['1JN', '1 John', 5], ['2JN', '2 John', 1],
    ['3JN', '3 John', 1], ['JUD', 'Jude', 1], ['REV', 'Revelation', 22]
  ].map(([id, name, chapterCount]) => ({ id, name, chapterCount }))

  const TRANSLATIONS = {
    // ── English ──────────────────────────────────────────────────────────────
    kjv: {
      id: 'kjv', name: 'King James Version', abbreviation: 'KJV',
      languageName: 'English', languageCode: 'eng', script: 'Latin',
      file: 'en_kjv.json', testament: 'full',
      verificationStatus: 'structural-validation',
      licenseStatus: 'verify-before-distribution'
    },
    niv: {
      id: 'niv', name: 'New International Version', abbreviation: 'NIV',
      languageName: 'English', languageCode: 'eng', script: 'Latin',
      file: 'en_niv.json', testament: 'full',
      verificationStatus: 'structural-validation',
      licenseStatus: 'verify-before-distribution'
    },
    // ── Amharic ───────────────────────────────────────────────────────────────
    amharic_nasv: {
      id: 'amharic_nasv', name: 'አዲሱ መደበኛ ትርጒም', abbreviation: 'NASV',
      languageName: 'Amharic', languageCode: 'amh', script: 'Ethiopic',
      file: 'amharic_nasv.json', testament: 'full',
      publisher: 'Biblica, Inc.',
      copyright: '© 2001 Biblica, Inc.',
      licenseNote: 'Used with permission. All rights reserved worldwide.',
      verificationStatus: 'structural-validation',
      licenseStatus: 'copyright-permission-required'
    },
    amharic_nst: {
      id: 'amharic_nst', name: 'አዲሱ መደበኛ ትርጉም (2005)', abbreviation: 'NST',
      languageName: 'Amharic', languageCode: 'amh', script: 'Ethiopic',
      file: 'amharic_nst.json', testament: 'full',
      publisher: 'Bible Society of Ethiopia',
      copyright: '© The Bible Society of Ethiopia, 2005',
      verificationStatus: 'structural-validation',
      licenseStatus: 'verify-before-distribution'
    },
    amh: {
      id: 'amh', name: 'መጽሐፍ ቅዱስ (ቀዳሚ ትርጉም)', abbreviation: 'AMH',
      languageName: 'Amharic', languageCode: 'amh', script: 'Ethiopic',
      file: 'amharic_bible.json', testament: 'full',
      verificationStatus: 'structural-validation',
      licenseStatus: 'verify-before-distribution'
    },
    // ── Afaan Oromo ───────────────────────────────────────────────────────────
    oromo_kw: {
      id: 'oromo_kw', name: 'Kitaaba Waaqaa (Borana)', abbreviation: 'KW',
      languageName: 'Afaan Oromo (Borana)', languageCode: 'orm', script: 'Latin',
      file: 'oromo_kw.json', testament: 'full',
      publisher: 'Bible Society of Kenya',
      copyright: '© Bible Society of Kenya, 2019',
      verificationStatus: 'structural-validation',
      licenseStatus: 'verify-before-distribution'
    },
    guji: {
      id: 'guji', name: 'Kitaaba Woyyuu (Guji)', abbreviation: 'GJI',
      languageName: 'Oromo (Guji)', languageCode: 'guj', script: 'Latin',
      file: 'guji.json', testament: 'full',
      verificationStatus: 'structural-validation-with-gaps',
      licenseStatus: 'verify-before-distribution',
      dataNote: '36 verse gaps filled with empty strings — source PDF-extracted data'
    },
    // ── Sidamo ───────────────────────────────────────────────────────────────
    sidamo: {
      id: 'sidamo', name: 'Qullaawa Maxaafa', abbreviation: 'QMX',
      languageName: 'Sidamo', languageCode: 'sid', script: 'Latin',
      file: 'sidamo.json', testament: 'full',
      publisher: 'Bible Society of Ethiopia / UBS',
      copyright: '© The Bible Society of Ethiopia; BSE-UBS 262 P 2014',
      verificationStatus: 'structural-validation',
      licenseStatus: 'verify-before-distribution'
    },
    // ── Somali ───────────────────────────────────────────────────────────────
    somali: {
      id: 'somali', name: 'Kitaabka Quduuska Ah (Jimale)', abbreviation: 'JIM',
      languageName: 'Somali', languageCode: 'som', script: 'Latin',
      file: 'somali.json', testament: 'full',
      publisher: 'Society for International Ministries – Kenya',
      copyright: '© 1979, 2008 Society for International Ministries – Kenya',
      licenseNote: 'CC BY-NC-ND 4.0 — non-commercial, no derivatives',
      verificationStatus: 'structural-validation',
      licenseStatus: 'cc-by-nc-nd-4.0'
    },
    // ── Wolayita ─────────────────────────────────────────────────────────────
    wolayita: {
      id: 'wolayita', name: 'Wolaytta Geeshsha Maxaafaa', abbreviation: 'WAL',
      languageName: 'Wolayita', languageCode: 'wal', script: 'Latin',
      file: 'wolayita.json', testament: 'nt-only',
      publisher: 'SIM / Faith Comes by Hearing',
      copyright: '© 2004 SIM',
      licenseNote: 'CC BY-NC-ND 3.0 — non-commercial, no derivatives',
      verificationStatus: 'structural-validation-with-gaps',
      licenseStatus: 'cc-by-nc-nd-3.0',
      dataNote: 'New Testament only. OT books are empty placeholders. ~180 verse gaps in source.'
    },
    // ── Dawro ────────────────────────────────────────────────────────────────
    dawro: {
      id: 'dawro', name: "Geeshsha Mas'aafaa (Dawro)", abbreviation: 'DAW',
      languageName: 'Dawro', languageCode: 'dwr', script: 'Latin',
      file: 'dawro.json', testament: 'full',
      publisher: 'The Word for the World International',
      copyright: '© 2024 The Word for the World International',
      licenseNote: 'CC BY-SA 4.0 — Attribution, ShareAlike',
      verificationStatus: 'structural-validation-with-gaps',
      licenseStatus: 'cc-by-sa-4.0',
      dataNote: '273 verse gaps (empty strings) from PDF source extraction.'
    }
  }

  function validateChapterCounts(chapters, shape) {
    const errors = []
    if (!Array.isArray(chapters) || chapters.length !== 66) {
      return ['Expected 66 books.']
    }

    for (let index = 0; index < CANONICAL_BOOKS.length; index++) {
      const canonical = CANONICAL_BOOKS[index]
      const actual = shape === 'object'
        ? chapters[index]?.chapters
        : chapters[index]?.chapters

      if (!Array.isArray(actual)) {
        errors.push(`${canonical.name}: missing chapters array`)
        continue
      }
      if (actual.length !== canonical.chapterCount) {
        errors.push(`${canonical.name}: expected ${canonical.chapterCount} chapters, found ${actual.length}`)
      }
    }
    return errors
  }

  function getTranslation(id) {
    return TRANSLATIONS[id] ? { ...TRANSLATIONS[id] } : null
  }

  return {
    CANONICAL_BOOKS,
    TRANSLATIONS,
    getTranslation,
    validateChapterCounts
  }
})
