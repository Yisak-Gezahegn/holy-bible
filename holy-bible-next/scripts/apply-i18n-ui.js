'use strict'
// Adds the applyAppLanguage() UI translation function to renderer.js
const fs = require('fs')
const filePath = 'd:/Gihon/holy-bible/holy-bible-next/src/renderer.js'
let content = fs.readFileSync(filePath, 'utf8')

if (content.includes('function applyAppLanguage')) {
  console.log('SKIP: already present')
  process.exit(0)
}

const FN = `
// == APP LANGUAGE - translate visible UI text ==
function applyAppLanguage () {
  if (!window.HolyBibleI18n) return
  var t = function(k) { return window.HolyBibleI18n.t(k) }
  var set = function(id, txt) { var el = $(id); if (el) el.textContent = txt }
  var setPh = function(id, txt) { var el = $(id); if (el) el.placeholder = txt }

  // Topbar
  setPh('searchInput', t('searchPlaceholder'))
  set('searchBtn', t('searchBtn'))
  set('singleViewBtn', t('singleView'))
  set('parallelViewBtn', t('parallelView'))
  set('otBtn', t('oldTestament'))
  set('ntBtn', t('newTestament'))
  set('prevChapter', t('prevChapter'))
  set('nextChapter', t('nextChapter'))
  set('contextSelectBtn', t('selectVerse'))
  set('contextCopyBtn', t('copyVerse'))
  set('contextCopySelectedBtn', t('copySelected'))
  set('contextCrossRefBtn', t('crossRefs'))
  set('contextShareBtn', t('shareImage'))
  set('contextClearSelectionBtn', t('clearSelection'))

  // Study modes
  var modes = document.querySelectorAll('.study-mode')
  var modeKeys = ['commentary', 'dictionary', 'englishNotes']
  modes.forEach(function(btn, i) { if (modeKeys[i]) btn.textContent = t(modeKeys[i]) })
  var mapsModes = document.querySelectorAll('.maps-mode')
  if (mapsModes[0]) mapsModes[0].textContent = t('locations')
  if (mapsModes[1]) mapsModes[1].textContent = t('onlineMaps')

  // Library
  var libs = document.querySelectorAll('.lib-filter')
  var libKeys = ['all', 'highlights', 'bookmarks', 'notes']
  libs.forEach(function(btn, i) { if (libKeys[i]) btn.textContent = t(libKeys[i]) })

  // Prayer
  setPh('prayerTitleInput', t('prayerTitle'))
  setPh('prayerTextInput', t('prayerText'))
  set('prayerSaveBtn', t('savePrayer'))

  // Settings
  set('fontSizeLabel', t('fontSize'))
  set('nightModeLabel', t('nightMode'))
  set('appLanguageLabel', t('appLanguage'))
  set('backupBtn', t('createBackup'))
  set('restoreBtn', t('restoreBackup'))

  // Back buttons
  set('libraryBackBtn', t('backToReader'))
  set('studyBackBtn', t('backToReader'))
  set('mapsBackBtn', t('backToReader'))
  set('aiBackBtn', t('backToReader'))

  // Study nav labels
  var navs = document.querySelectorAll('.study-nav-label')
  var navKeys = [t('selectBook'), t('browseLetter'), t('mapsAndIndex')]
  navs.forEach(function(n, i) { if (navKeys[i]) n.textContent = navKeys[i] })
}
`

// Insert right before "// == APP LANGUAGE" marker - append before the INIT banner
const initMarker = content.lastIndexOf('// ═══════════════════════════════════════════════════════════════════════════\n// INIT')
if (initMarker === -1) {
  console.error('FAIL: INIT marker not found')
  process.exit(1)
}
content = content.slice(0, initMarker) + FN + '\n' + content.slice(initMarker)

// Add the call in INIT after the language toggle setup
content = content.replace(
  '})()\ninitBgImage()',
  '})()\napplyAppLanguage()\ninitBgImage()'
)
// Also re-apply on every toggle click
content = content.replace(
  "en.addEventListener('click', function() { window.HolyBibleI18n.setLang('en'); refresh() })",
  "en.addEventListener('click', function() { window.HolyBibleI18n.setLang('en'); refresh(); applyAppLanguage() })"
)
content = content.replace(
  "am.addEventListener('click', function() { window.HolyBibleI18n.setLang('am'); refresh() })",
  "am.addEventListener('click', function() { window.HolyBibleI18n.setLang('am'); refresh(); applyAppLanguage() })"
)

fs.writeFileSync(filePath, content, 'utf8')
console.log('OK: applyAppLanguage added and wired')
