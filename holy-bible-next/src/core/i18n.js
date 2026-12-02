;(function () {
  'use strict'

  // ── Bilingual strings (English / Amharic) ─────────────────────────────────
  const STRINGS = {
    en: {
      // Topbar
      searchPlaceholder: 'Search verses...',
      searchBtn: 'Search',
      singleView: 'Single',
      parallelView: 'Parallel',
      library: 'My Library',
      history: 'Reading History',
      plans: 'Reading Plans',
      prayer: 'Prayer Journal',
      study: 'Study Resources',
      maps: 'Maps and Locations',
      ai: 'AI Bible Assistant',
      settings: 'Settings',
      language: 'Language',
      // Testament
      oldTestament: 'Old Testament',
      newTestament: 'New Testament',
      // Search scope
      scopeAll: 'All',
      scopeOT: 'OT',
      scopeNT: 'NT',
      scopeBook: 'Book',
      // Reader
      prevChapter: 'Prev',
      nextChapter: 'Next',
      // Daily verse
      dvReadChapter: 'Read chapter',
      dvClose: 'Close',
      // Verse context menu
      selectVerse: 'Select verse',
      copyVerse: 'Copy verse',
      copySelected: 'Copy selected verses',
      crossRefs: 'Cross-references',
      shareImage: 'Share as Image',
      clearSelection: 'Clear selection',
      // Study
      commentary: 'Commentary',
      dictionary: 'Dictionary',
      englishNotes: 'English Notes',
      selectBook: 'Select Book',
      browseLetter: 'Browse by Letter',
      mapsAndIndex: 'Maps & Index',
      englishCommentary: 'English Commentary (JFB)',
      searchVerses: 'Search verses...',
      welcomeStudyTitle: 'Study Resources',
      welcomeStudySub: 'Select a book or letter from the left panel to open commentary or dictionary pages.',
      // Maps
      locations: 'Locations',
      onlineMaps: 'Online Maps',
      clickToView: 'Click any location to see its photos and maps',
      map: 'Map',
      photo: 'Photo',
      otGroup: 'Old Testament',
      ntGroup: 'New Testament',
      bothGroup: 'Both Testaments',
      // Plans
      todayReading: 'Today\'s reading',
      readNow: 'Read now',
      markDone: 'Mark done',
      todayDone: 'Today done',
      stop: 'Stop',
      startPlan: 'Start Plan',
      complete: 'complete',
      day: 'Day',
      of: 'of',
      // Prayer
      prayerTitle: 'Prayer title (optional)...',
      prayerText: 'Write your prayer...',
      savePrayer: 'Save Prayer',
      noPrayers: 'No prayers yet. Write your first prayer above.',
      delete: 'Delete',
      // Settings
      fontSize: 'Font Size',
      nightMode: 'Night Mode',
      appLanguage: 'App Language',
      personalData: 'Personal Data',
      createBackup: 'Create Backup',
      restoreBackup: 'Restore Backup',
      aboutApp: 'About This App',
      // Toasts
      verseCopied: 'Verse copied.',
      copyFailed: 'Copy failed.',
      imageSaved: 'Image saved.',
      prayerSaved: 'Prayer saved.',
      writePrayerFirst: 'Write a prayer before saving.',
      backupCreated: 'Backup created successfully.',
      backupFailed: 'Backup failed.',
      restoreSuccess: 'Backup restored successfully.',
      restoreFailed: 'Restore failed.',
      // AI
      aiWelcome: 'Configure a Gemini API key, then ask any Bible study question.',
      sendToGemini: 'Send to Gemini',
      explainPassage: 'Explain passage',
      historicalContext: 'Historical context',
      keyThemes: 'Key themes',
      studyQuestions: 'Study questions',
      prayerPoints: 'Prayer points',
      sermonOutline: 'Sermon outline',
      // Share overlay
      shareVerseImage: 'Share Verse as Image',
      backgroundImage: 'Background image:',
      copyImage: 'Copy image',
      saveImage: 'Save image',
      cancel: 'Cancel',
      // Cross refs
      noCrossRefs: 'No cross-references indexed for this verse.',
      // Library
      all: 'All',
      highlights: 'Highlights',
      bookmarks: 'Bookmarks',
      notes: 'Notes',
      backToReader: 'Back to Reader',
      // History
      noHistory: 'No reading history yet.',
      // No data
      otNotAvailable: 'Old Testament not available in this translation.',
      noDataAvailable: 'No data available.'
    },
    am: {
      // Topbar
      searchPlaceholder: 'ጥቅስ ፈልግ...',
      searchBtn: 'ፍለግ',
      singleView: 'ነጠላ',
      parallelView: 'ትርኩብ',
      library: 'ቤተ መጻሕፍቴ',
      history: 'የንባብ ታሪክ',
      plans: 'የንባብ ዕቅዶች',
      prayer: 'የጸሎት መዝገብ',
      study: 'የጥናት ሀብቶች',
      maps: 'ካርታዎችና ቦታዎች',
      ai: 'የመጽሐፍ ቅዱስ ረዳት',
      settings: 'ማስተካከያ',
      language: 'ቋንቋ',
      // Testament
      oldTestament: 'ብሉይ ኪዳን',
      newTestament: 'አዲስ ኪዳን',
      // Search scope
      scopeAll: 'ሁሉም',
      scopeOT: 'ብሉይ',
      scopeNT: 'አዲስ',
      scopeBook: 'መጽሐፍ',
      // Reader
      prevChapter: 'ተመለስ',
      nextChapter: 'ቀጣይ',
      // Daily verse
      dvReadChapter: 'ምዕራፉን ክፈት',
      dvClose: 'ዝጋ',
      // Verse context menu
      selectVerse: 'ጥቅሱን ምረጥ',
      copyVerse: 'ጥቅሱን ቅዳ',
      copySelected: 'የተመረጡ ጥቅሶችን ቅዳ',
      crossRefs: 'ተዛማጅ ጥቅሶች',
      shareImage: 'እንደ ምስል አጋራ',
      clearSelection: 'ምርጫ አጽዳ',
      // Study
      commentary: 'ማብራሪያ',
      dictionary: 'መዝገበ ቃላት',
      englishNotes: 'የእንግሊዝኛ ማስታወሻዎች',
      selectBook: 'መጽሐፍ ምረጥ',
      browseLetter: 'በፊደል አስስ',
      mapsAndIndex: 'ካርታዎችና ማውጫ',
      englishCommentary: 'የእንግሊዝኛ ማብራሪያ (JFB)',
      searchVerses: 'ጥቅሶችን ፈልግ...',
      welcomeStudyTitle: 'የጥናት ሀብቶች',
      welcomeStudySub: 'ማብራሪያ ወይም መዝገበ ቃላት ለመክፈት መጽሐፍ ወይም ፊደል ከግራ ክፍል ምረጥ።',
      // Maps
      locations: 'ቦታዎች',
      onlineMaps: 'የመስመር ላይ ካርታዎች',
      clickToView: 'ፎቶዎችና ካርታዎችን ለማየት ማንኛውንም ቦታ ንኩ',
      map: 'ካርታ',
      photo: 'ፎቶ',
      otGroup: 'ብሉይ ኪዳን',
      ntGroup: 'አዲስ ኪዳን',
      bothGroup: 'ሁለቱም ኪዳናት',
      // Plans
      todayReading: 'የዛሬ ንባብ',
      readNow: 'አሁን አንብብ',
      markDone: 'ተከናውኗል በል',
      todayDone: 'የዛሬው ተጠናቋል',
      stop: 'አቁም',
      startPlan: 'ዕቅዱን ጀምር',
      complete: 'ተጠናቋል',
      day: 'ቀን',
      of: 'ከ',
      // Prayer
      prayerTitle: 'የጸሎት ርዕስ (አማራጭ)...',
      prayerText: 'ጸሎትህን ጻፍ...',
      savePrayer: 'ጸሎት አስቀምጥ',
      noPrayers: 'እስካሁን ጸሎት የለም። የመጀመሪያ ጸሎትህን ከላይ ጻፍ።',
      delete: 'ሰርዝ',
      // Settings
      fontSize: 'የፊደል መጠን',
      nightMode: 'ማታ ሁነታ',
      appLanguage: 'የመተግበሪያ ቋንቋ',
      personalData: 'የግል መረጃ',
      createBackup: 'ከረጂዝ አድርግ',
      restoreBackup: 'ከረጂዝ መልስ',
      aboutApp: 'ስለ መተግበሪያው',
      // Toasts
      verseCopied: 'ጥቅሱ ተቀድቷል።',
      copyFailed: 'መቅዳት አልተሳካም።',
      imageSaved: 'ምስሉ ተቀምጧል።',
      prayerSaved: 'ጸሎት ተቀምጧል።',
      writePrayerFirst: 'ከማስቀመጥ በፊት ጸሎት ጻፍ።',
      // AI
      aiWelcome: 'የGemini ቁልፍ ካዋቀሩ በኋላ ማንኛውንም የመጽሐፍ ቅዱስ ጥያቄ ጠይቅ።',
      sendToGemini: 'ወደ Gemini ላክ',
      explainPassage: 'ክፍሉን አስረዳ',
      historicalContext: 'ታሪካዊ ዳራ',
      keyThemes: 'ዋና ርዕሶች',
      studyQuestions: 'የጥናት ጥያቄዎች',
      prayerPoints: 'የጸሎት ነጥቦች',
      sermonOutline: 'የስበከ ዝግጅት',
      // Share overlay
      shareVerseImage: 'ጥቅሱን እንደ ምስል አጋራ',
      backgroundImage: 'የጀርባ ምስል:',
      copyImage: 'ምስሉን ቅዳ',
      saveImage: 'ምስሉን አስቀምጥ',
      cancel: 'ሰርዝ',
      // Cross refs
      noCrossRefs: 'ለዚህ ጥቅስ ተዛማጅ ጥቅስ አልተገኘም።',
      // Library
      all: 'ሁሉም',
      highlights: 'ምልዓሞች',
      bookmarks: 'ምልክቶች',
      notes: 'ማስታወሻዎች',
      backToReader: 'ወደ ንባቢ ተመለስ',
      // History
      noHistory: 'እስካሁን የንባብ ታሪክ የለም።',
      // No data
      otNotAvailable: 'ብሉይ ኪዳን በዚህ ትርጉም አይገኝም።',
      noDataAvailable: 'መረጃ አይገኝም።'
    }
  }

  const STORAGE_KEY = 'hb_app_language'

  let currentLang = 'en'
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'am' || saved === 'en') currentLang = saved
  } catch (_) {}

  function t (key) {
    const table = STRINGS[currentLang] || STRINGS.en
    return table[key] || STRINGS.en[key] || key
  }

  function setLang (lang) {
    if (lang !== 'en' && lang !== 'am') lang = 'en'
    currentLang = lang
    try { localStorage.setItem(STORAGE_KEY, lang) } catch (_) {}
  }

  function getLang () { return currentLang }

  window.HolyBibleI18n = { t, setLang, getLang, STRINGS }
})()
