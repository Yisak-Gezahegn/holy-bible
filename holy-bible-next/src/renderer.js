'use strict'
// ═══════════════════════════════════════════════════════════════════════════
// Holy Bible Foundation — renderer.js
// ═══════════════════════════════════════════════════════════════════════════

function loadJSON (filename) {
  if (!window.holyBible || typeof window.holyBible.readJson !== 'function') {
    throw new Error('Holy Bible preload bridge is unavailable.')
  }
  const result = window.holyBible.readJson(filename)
  if (!result || !result.ok) throw new Error(result?.error || 'Bible data could not be loaded.')
  return result.data
}

// ── Book names ────────────────────────────────────────────────────────────────
const BOOK_NAMES_ENG = [
  'Genesis','Exodus','Leviticus','Numbers','Deuteronomy','Joshua','Judges','Ruth',
  '1 Samuel','2 Samuel','1 Kings','2 Kings','1 Chronicles','2 Chronicles','Ezra',
  'Nehemiah','Esther','Job','Psalms','Proverbs','Ecclesiastes','Song of Solomon',
  'Isaiah','Jeremiah','Lamentations','Ezekiel','Daniel','Hosea','Joel','Amos',
  'Obadiah','Jonah','Micah','Nahum','Habakkuk','Zephaniah','Haggai','Zechariah',
  'Malachi','Matthew','Mark','Luke','John','Acts','Romans','1 Corinthians',
  '2 Corinthians','Galatians','Ephesians','Philippians','Colossians',
  '1 Thessalonians','2 Thessalonians','1 Timothy','2 Timothy','Titus','Philemon',
  'Hebrews','James','1 Peter','2 Peter','1 John','2 John','3 John','Jude','Revelation'
]
const OT_END = 39   // books 0-38 = OT, 39-65 = NT

// ── Normalizers ───────────────────────────────────────────────────────────────
function normalizeEng (raw) {
  return raw.map((book, i) => ({
    title: BOOK_NAMES_ENG[i] || ('Book ' + (i + 1)),
    abbv: book.abbrev || '',
    chapters: book.chapters
  }))
}

function normalizeAmhOrm (raw) {
  return raw.books.map(book => ({
    title: book.name || book.title || '',
    abbv:  book.abbv || '',
    chapters: book.chapters.map(ch => ch.verses)
  }))
}

// ── Bible data cache ──────────────────────────────────────────────────────────
const BIBLE_CACHE = {}

const VERSION_DEFS = {
  eng: [
    { id: 'kjv',  label: 'KJV — King James Version',       file: 'en_kjv.json',       norm: normalizeEng,    meta: window.HolyBibleTranslations.getTranslation('kjv') },
    { id: 'niv',  label: 'NIV — New International Version', file: 'en_niv.json',        norm: normalizeEng,    meta: window.HolyBibleTranslations.getTranslation('niv') }
  ],
  amh: [
    { id: 'amharic_nasv', label: 'NASV — አዲሱ መደበኛ ትርጒም',          file: 'amharic_nasv.json', norm: normalizeAmhOrm, meta: window.HolyBibleTranslations.getTranslation('amharic_nasv') },
    { id: 'amharic_nst',  label: 'NST — አዲሱ መደበኛ ትርጉም (2005)',     file: 'amharic_nst.json',  norm: normalizeAmhOrm, meta: window.HolyBibleTranslations.getTranslation('amharic_nst') },
    { id: 'amh',          label: 'AMH — መጽሐፍ ቅዱስ (ቀዳሚ ትርጉም)',      file: 'amharic_bible.json',norm: normalizeAmhOrm, meta: window.HolyBibleTranslations.getTranslation('amh') }
  ],
  orm: [
    { id: 'oromo_kw', label: 'KW — Kitaaba Waaqaa (Borana)', file: 'oromo_kw.json',    norm: normalizeAmhOrm, meta: window.HolyBibleTranslations.getTranslation('oromo_kw') },
    { id: 'guji',     label: 'GJI — Kitaaba Woyyuu (Guji)',  file: 'guji.json',         norm: normalizeAmhOrm, meta: window.HolyBibleTranslations.getTranslation('guji') }
  ],
  sid: [
    { id: 'sidamo',   label: 'QMX — Qullaawa Maxaafa',       file: 'sidamo.json',       norm: normalizeAmhOrm, meta: window.HolyBibleTranslations.getTranslation('sidamo') }
  ],
  som: [
    { id: 'somali',   label: 'JIM — Kitaabka Quduuska Ah',   file: 'somali.json',       norm: normalizeAmhOrm, meta: window.HolyBibleTranslations.getTranslation('somali') }
  ],
  wal: [
    { id: 'wolayita', label: 'WAL — Wolaytta (NT only)',      file: 'wolayita.json',     norm: normalizeAmhOrm, meta: window.HolyBibleTranslations.getTranslation('wolayita') }
  ],
  dwr: [
    { id: 'dawro',    label: "DAW — Geeshsha Mas'aafaa",      file: 'dawro.json',        norm: normalizeAmhOrm, meta: window.HolyBibleTranslations.getTranslation('dawro') }
  ]
}

// Flat lookup: versionId → definition
const VERSION_BY_ID = {}
for (const defs of Object.values(VERSION_DEFS)) {
  for (const v of defs) VERSION_BY_ID[v.id] = v
}

// Language code → default version
const LANG_DEFAULT_VERSION = {
  eng: 'kjv',
  amh: 'amharic_nasv',
  orm: 'oromo_kw',
  sid: 'sidamo',
  som: 'somali',
  wal: 'wolayita',
  dwr: 'dawro'
}

function getBible (versionId) {
  if (BIBLE_CACHE[versionId]) return BIBLE_CACHE[versionId]
  const v = VERSION_BY_ID[versionId]
  if (!v || !v.file) return null
  try {
    BIBLE_CACHE[versionId] = v.norm(loadJSON(v.file))
  } catch (e) {
    console.error('Failed to load Bible:', versionId, e)
    return null
  }
  return BIBLE_CACHE[versionId]
}

// ── Parallel view state ───────────────────────────────────────────────────────
// Default columns: KJV | NASV | Kitaaba Waaqaa
const parallelState = {
  col1: 'kjv',
  col2: 'amharic_nasv',
  col3: 'oromo_kw'
}

// Build all-translations flat list for parallel selectors (grouped by language)
function buildParallelOptions (selectEl, currentId) {
  selectEl.innerHTML = ''
  for (const [langKey, defs] of Object.entries(VERSION_DEFS)) {
    const group = document.createElement('optgroup')
    // Label the group by the first translation's language name
    const meta = defs[0].meta
    group.label = meta ? meta.languageName : langKey
    defs.forEach(v => {
      const opt = document.createElement('option')
      opt.value = v.id
      // Shorter label for the parallel column header
      opt.textContent = v.label.split(' — ')[0] + ' — ' + (v.meta ? v.meta.name : v.id)
      if (v.id === currentId) opt.selected = true
      group.appendChild(opt)
    })
    selectEl.appendChild(group)
  }
}

function initParallelSelects () {
  const s1 = $('parallelSelect1')
  const s2 = $('parallelSelect2')
  const s3 = $('parallelSelect3')
  if (!s1 || !s2 || !s3) return

  buildParallelOptions(s1, parallelState.col1)
  buildParallelOptions(s2, parallelState.col2)
  buildParallelOptions(s3, parallelState.col3)

  s1.addEventListener('change', () => { parallelState.col1 = s1.value; renderParallel() })
  s2.addEventListener('change', () => { parallelState.col2 = s2.value; renderParallel() })
  s3.addEventListener('change', () => { parallelState.col3 = s3.value; renderParallel() })
}
// initParallelSelects() is called in the INIT section below, after $ is defined

// Pre-load the two main bibles on startup (also needed for daily verse popup)
;['kjv', 'amharic_nasv'].forEach(getBible)

// ═══════════════════════════════════════════════════════════════════════════
// PERSISTENCE — localStorage
// ═══════════════════════════════════════════════════════════════════════════
const STORAGE_KEY = 'hb_userdata_v1'

function loadUserData () {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw && window.HolyBibleUserData) {
      const migrated = window.HolyBibleUserData.parseUserData(raw)
      if (migrated.storageVersion === window.HolyBibleUserData.STORAGE_VERSION) {
        return migrated
      }
    }
  } catch (_) {}
  if (window.HolyBibleUserData) return window.HolyBibleUserData.createEmptyData()
  return { highlights: {}, notes: {}, bookmarks: {} }
}

function saveUserData () {
  try {
    const serialized = window.HolyBibleUserData
      ? window.HolyBibleUserData.serializeUserData(userData)
      : JSON.stringify(userData)
    localStorage.setItem(STORAGE_KEY, serialized)
  } catch (_) {}
}

let userData = loadUserData()

function applyUserSettings() {
  if (!window.HolyBibleUserData) return
  const settings = userData.settings || { fontSize: 18, nightMode: false }
  fontSizeSlider.value = String(settings.fontSize)
  fontSizeValue.textContent = settings.fontSize + 'px'
  versesContainer.style.fontSize = settings.fontSize + 'px'
  nightModeToggle.checked = settings.nightMode
  document.body.classList.toggle('night', settings.nightMode)
}

// verseId: "versionId|bookIdx|chapterIdx|verseIdx"
function vid (versionId, bi, ci, vi) {
  return versionId + '|' + bi + '|' + ci + '|' + vi
}

function setHighlight (id, colorIdx) {
  userData.highlights[id] = { color: colorIdx, ts: Date.now() }
  saveUserData()
}
function clearHighlight (id) {
  delete userData.highlights[id]
  saveUserData()
}
function setNote (id, text) {
  if (!text || !text.trim()) { delete userData.notes[id] }
  else { userData.notes[id] = { text: text.trim(), edited: Date.now() } }
  saveUserData()
}
function toggleBookmark (id) {
  if (userData.bookmarks[id]) { delete userData.bookmarks[id] }
  else { userData.bookmarks[id] = { ts: Date.now() } }
  saveUserData()
}

// ── Highlight colors ──────────────────────────────────────────────────────────
const COLORS     = ['#FFD700','#90EE90','#87CEEB','#FFB6C1','#FFA500','#DDA0DD']
const COLORS_BG  = ['#FFD70044','#90EE9044','#87CEEB44','#FFB6C144','#FFA50044','#DDA0DD44']


// ═══════════════════════════════════════════════════════════════════════════
// APP STATE
// ═══════════════════════════════════════════════════════════════════════════
const state = {
  lang:         'eng',
  version:      'kjv',
  bookIdx:      0,
  chapterIdx:   0,
  testament:    'ot',
  view:         'single',   // 'single' | 'parallel'
  activeTab:    'reader',   // 'reader' | 'library'
  libFilter:    'all',
  searchOpen:   false
}

// ── DOM refs ──────────────────────────────────────────────────────────────────
const $ = id => document.getElementById(id)

const bookListEl       = $('bookList')
const chapterGridEl    = $('chapterGrid')
const chapterPanelTitle= $('chapterPanelTitle')
const chapterHeader    = $('chapterHeader')
const versesContainer  = $('versesContainer')
const singleView       = $('singleView')
const parallelView     = $('parallelView')
const searchResults    = $('searchResults')
const searchInput      = $('searchInput')
const settingsPanel    = $('settingsPanel')
const fontSizeSlider   = $('fontSizeSlider')
const fontSizeValue    = $('fontSizeValue')
const nightModeToggle  = $('nightModeToggle')
const otBtn            = $('otBtn')
const ntBtn            = $('ntBtn')
const singleViewBtn    = $('singleViewBtn')
const parallelViewBtn  = $('parallelViewBtn')
const prevBtn          = $('prevChapter')
const nextBtn          = $('nextChapter')
const versionSelect    = $('versionSelect')
const colorPicker      = $('colorPicker')
const libraryList      = $('libraryList')
const readerTab        = $('readerTab')
const libraryTab       = $('libraryTab')
const studyTab         = $('studyTab')
const mapsTab          = $('mapsTab')

let pickerTargetVid = null   // verse id currently targeted by color picker
const selectedVerseIds = new Set()
let contextTargetVid = null

// ── Toast notification ────────────────────────────────────────────────────────
function showToast (msg, duration) {
  duration = duration || 3000
  const toast = $('toast')
  toast.textContent = msg
  toast.classList.remove('hidden')
  clearTimeout(toast._timer)
  toast._timer = setTimeout(() => toast.classList.add('hidden'), duration)
}


// ═══════════════════════════════════════════════════════════════════════════
// VERSION SELECT
// ═══════════════════════════════════════════════════════════════════════════
function populateVersionSelect () {
  versionSelect.innerHTML = ''
  const defs = VERSION_DEFS[state.lang] || []
  defs.forEach(v => {
    const opt = document.createElement('option')
    opt.value = v.id
    const meta = v.meta || {}
    const ntOnly = meta.testament === 'nt-only' ? ' (NT)' : ''
    opt.textContent = v.label + ntOnly
    versionSelect.appendChild(opt)
  })
  // Keep current version if it exists in this language group, else pick first
  const current = defs.find(v => v.id === state.version)
  const first   = defs.find(v => v.file)
  if (current) {
    versionSelect.value = state.version
  } else if (first) {
    state.version = first.id
    versionSelect.value = first.id
  }
}

versionSelect.addEventListener('change', () => {
  const chosen = VERSION_BY_ID[versionSelect.value]
  if (!chosen || !chosen.file) {
    showToast('⏳ This version is not yet available.')
    versionSelect.value = state.version
    return
  }
  state.version = versionSelect.value
  // For NT-only translations, switch to NT testament view automatically
  const meta = chosen.meta || {}
  if (meta.testament === 'nt-only' && state.testament === 'ot') {
    state.testament = 'nt'
    otBtn.classList.remove('active'); ntBtn.classList.add('active')
  }
  renderBookList()
  renderChapterGrid()
  render()
})

// ═══════════════════════════════════════════════════════════════════════════
// SIDEBAR — book list
// ═══════════════════════════════════════════════════════════════════════════
function renderBookList () {
  const bible = getBible(state.version)
  bookListEl.innerHTML = ''
  if (!bible) { bookListEl.innerHTML = '<p class="no-data">No data available.</p>'; return }

  const vDef   = VERSION_BY_ID[state.version]
  const ntOnly = vDef && vDef.meta && vDef.meta.testament === 'nt-only'

  const start = state.testament === 'ot' ? 0 : OT_END
  const end   = state.testament === 'ot' ? OT_END : bible.length

  for (let i = start; i < end; i++) {
    const book = bible[i]
    const hasContent = book.chapters && book.chapters.length > 0
    if (ntOnly && !hasContent) continue   // hide empty OT placeholders for NT-only translations

    const div = document.createElement('div')
    div.className = 'book-item' + (i === state.bookIdx ? ' active' : '')
    div.innerHTML = '<span class="book-num">' + (i + 1) + '</span>' + book.title
    div.addEventListener('click', () => selectBook(i))
    bookListEl.appendChild(div)
  }

  if (ntOnly && state.testament === 'ot') {
    bookListEl.innerHTML = '<p class="no-data" style="padding:1rem;opacity:.7;">Old Testament not available in this translation.</p>'
    return
  }

  const active = bookListEl.querySelector('.book-item.active')
  if (active) active.scrollIntoView({ block: 'nearest' })
}

function selectBook (idx) {
  state.bookIdx   = idx
  state.chapterIdx = 0
  renderBookList()
  renderChapterGrid()
  render()
}

// ── Chapter grid ──────────────────────────────────────────────────────────────
function renderChapterGrid () {
  const bible = getBible(state.version)
  if (!bible) return
  const book = bible[state.bookIdx]
  chapterPanelTitle.textContent = book.title
  chapterGridEl.innerHTML = ''

  book.chapters.forEach((_, i) => {
    const btn = document.createElement('button')
    btn.className   = 'ch-btn' + (i === state.chapterIdx ? ' active' : '')
    btn.textContent = i + 1
    btn.addEventListener('click', () => {
      state.chapterIdx = i
      renderChapterGrid()
      render()
    })
    chapterGridEl.appendChild(btn)
  })
}


// ═══════════════════════════════════════════════════════════════════════════
// VERSE RENDERING
// ═══════════════════════════════════════════════════════════════════════════
function buildVerseEl (text, verseNum, verseVid) {
  const hl = userData.highlights[verseVid]
  const bm = userData.bookmarks[verseVid]
  const nt = userData.notes[verseVid]

  const wrap = document.createElement('div')
  wrap.className = 'verse-block' + (hl ? ' highlighted' : '') + (bm ? ' bookmarked' : '')
  if (selectedVerseIds.has(verseVid)) wrap.className += ' selected'
  wrap.dataset.vid = verseVid
  if (hl) wrap.style.background = COLORS_BG[hl.color]

  // verse number + text
  const numSpan = document.createElement('span')
  numSpan.className   = 'verse-num'
  numSpan.textContent = verseNum

  const txtSpan = document.createElement('span')
  txtSpan.className   = 'verse-text'
  txtSpan.textContent = text

  // action buttons
  const actions = document.createElement('span')
  actions.className = 'verse-actions'

  const hlBtn = document.createElement('button')
  hlBtn.className = 'va-btn' + (hl ? ' active' : '')
  hlBtn.title     = 'Highlight'
  hlBtn.innerHTML = '🖊'
  hlBtn.addEventListener('click', e => {
    e.stopPropagation()
    openColorPicker(verseVid, hlBtn)
  })

  const bmBtn = document.createElement('button')
  bmBtn.className = 'va-btn' + (bm ? ' active' : '')
  bmBtn.title     = 'Bookmark'
  bmBtn.innerHTML = '🔖'
  bmBtn.addEventListener('click', e => {
    e.stopPropagation()
    toggleBookmark(verseVid)
    renderVerses()
    if (state.activeTab === 'library') renderLibrary()
  })

  const ntBtn2 = document.createElement('button')
  ntBtn2.className = 'va-btn' + (nt ? ' active' : '')
  ntBtn2.title     = 'Note'
  ntBtn2.innerHTML = '📝'
  ntBtn2.addEventListener('click', e => {
    e.stopPropagation()
    toggleNoteArea(wrap, verseVid)
  })

  actions.appendChild(hlBtn)
  actions.appendChild(bmBtn)
  actions.appendChild(ntBtn2)

  // Commentary shortcut button (opens Amharic commentary for this verse)
  const commentaryBtn = document.createElement('button')
  commentaryBtn.className   = 'va-btn'
  commentaryBtn.title       = 'Open commentary for this verse'
  commentaryBtn.innerHTML   = '📖'
  commentaryBtn.addEventListener('click', e => {
    e.stopPropagation()
    const parts      = verseVid.split('|')
    const bookIdx    = parseInt(parts[1], 10)
    const chapterIdx = parseInt(parts[2], 10)
    const verseIdx   = parseInt(parts[3], 10)
    const bookNum    = bookIdx + 1
    const chapter    = chapterIdx + 1
    const verse      = verseIdx + 1
    const bible      = getBible(state.version)
    const bookTitle  = (bible && bible[bookIdx]) ? bible[bookIdx].title : ('Book ' + bookNum)
    const verseLabel = bookTitle + ' ' + chapter + ':' + verse
    toggleInlineCommentary(wrap, verseVid, bookNum, chapter, verse, verseLabel)
  })
  actions.appendChild(commentaryBtn)

  wrap.appendChild(numSpan)
  wrap.appendChild(txtSpan)
  wrap.appendChild(actions)

  wrap.addEventListener('click', e => {
    if (e.target.closest('.verse-actions') || e.target.closest('.note-area')) return
    if (e.ctrlKey || e.metaKey) {
      if (selectedVerseIds.has(verseVid)) selectedVerseIds.delete(verseVid)
      else selectedVerseIds.add(verseVid)
      wrap.classList.toggle('selected')
    }
  })
  wrap.addEventListener('contextmenu', e => {
    e.preventDefault()
    openVerseContextMenu(verseVid, e.clientX, e.clientY)
  })

  // existing note preview
  if (nt) {
    const notePreview = document.createElement('div')
    notePreview.className = 'note-preview'
    notePreview.textContent = '📝 ' + nt.text
    wrap.appendChild(notePreview)
  }

  return wrap
}

function toggleNoteArea (wrap, verseVid) {
  let area = wrap.querySelector('.note-area')
  if (area) { area.remove(); return }

  area = document.createElement('div')
  area.className = 'note-area'

  const ta = document.createElement('textarea')
  ta.className   = 'note-textarea'
  ta.placeholder = 'Write a note…'
  ta.value       = (userData.notes[verseVid] && userData.notes[verseVid].text) || ''

  let saveTimer = null
  ta.addEventListener('input', () => {
    clearTimeout(saveTimer)
    saveTimer = setTimeout(() => {
      setNote(verseVid, ta.value)
      // update preview
      const preview = wrap.querySelector('.note-preview')
      if (ta.value.trim()) {
        if (preview) { preview.textContent = '📝 ' + ta.value.trim() }
        else {
          const p = document.createElement('div')
          p.className   = 'note-preview'
          p.textContent = '📝 ' + ta.value.trim()
          wrap.insertBefore(p, area)
        }
      } else {
        if (preview) preview.remove()
      }
      if (state.activeTab === 'library') renderLibrary()
    }, 600)
  })

  const closeBtn = document.createElement('button')
  closeBtn.className   = 'note-close'
  closeBtn.textContent = 'Done'
  closeBtn.addEventListener('click', () => area.remove())

  area.appendChild(ta)
  area.appendChild(closeBtn)
  wrap.appendChild(area)
  ta.focus()
}

function renderVerses () {
  searchResults.classList.add('hidden')
  closeInlineCommentary()
  if (state.view === 'parallel') { renderParallel(); return }

  singleView.classList.remove('hidden')
  parallelView.classList.add('hidden')

  const bible = getBible(state.version)
  if (!bible) { versesContainer.innerHTML = '<p class="no-data">Version data not available.</p>'; return }

  const book    = bible[state.bookIdx]
  const chapter = book.chapters[state.chapterIdx] || []

  chapterHeader.textContent = book.title + '  —  Chapter ' + (state.chapterIdx + 1)
  versesContainer.innerHTML = ''
  versesContainer.style.fontSize = fontSizeSlider.value + 'px'

  chapter.forEach((text, vi) => {
    if (!text || !text.trim()) return
    const verseVid = vid(state.version, state.bookIdx, state.chapterIdx, vi)
    const el = buildVerseEl(text, vi + 1, verseVid)
    versesContainer.appendChild(el)
  })

  versesContainer.scrollTop = 0
}

function renderParallel () {
  singleView.classList.add('hidden')
  parallelView.classList.remove('hidden')
  searchResults.classList.add('hidden')

  const cols = [
    { stateKey: 'col1', colId: 'parallelCol1' },
    { stateKey: 'col2', colId: 'parallelCol2' },
    { stateKey: 'col3', colId: 'parallelCol3' }
  ]

  cols.forEach(({ stateKey, colId }) => {
    const vId   = parallelState[stateKey]
    const col   = $(colId)
    const bible = getBible(vId)
    col.innerHTML = ''
    if (!bible) { col.innerHTML = '<p class="no-data">N/A</p>'; return }

    const book    = bible[state.bookIdx]
    const chapter = (book && book.chapters[state.chapterIdx]) || []

    chapter.forEach((text, vi) => {
      if (!text || !text.trim()) return
      const verseVid = vid(vId, state.bookIdx, state.chapterIdx, vi)
      const el = buildVerseEl(text, vi + 1, verseVid)
      col.appendChild(el)
    })
    col.scrollTop = 0
  })

  // Show current passage in the chapter header using whichever col1 Bible has the name
  const refBible = getBible(parallelState.col1) || getBible('kjv')
  if (refBible && refBible[state.bookIdx]) {
    chapterHeader.textContent = refBible[state.bookIdx].title + '  —  Chapter ' + (state.chapterIdx + 1)
  }
}

function render () {
  searchResults.classList.add('hidden')
  renderVerses()
  pushReadingHistory(state.version, state.bookIdx, state.chapterIdx)
}

// ═══════════════════════════════════════════════════════════════════════════
// COLOR PICKER
// ═══════════════════════════════════════════════════════════════════════════
function openColorPicker (verseVid, anchorEl) {
  pickerTargetVid = verseVid
  const rect = anchorEl.getBoundingClientRect()
  colorPicker.style.top  = (rect.bottom + 6) + 'px'
  colorPicker.style.left = Math.min(rect.left, window.innerWidth - 220) + 'px'
  colorPicker.classList.remove('hidden')
}

function closeColorPicker () {
  colorPicker.classList.add('hidden')
  pickerTargetVid = null
}

document.querySelectorAll('.cp-color').forEach(btn => {
  btn.addEventListener('click', () => {
    if (!pickerTargetVid) return
    setHighlight(pickerTargetVid, parseInt(btn.dataset.color))
    closeColorPicker()
    renderVerses()
    if (state.activeTab === 'library') renderLibrary()
  })
})

$('cpClear').addEventListener('click', () => {
  if (!pickerTargetVid) return
  clearHighlight(pickerTargetVid)
  closeColorPicker()
  renderVerses()
  if (state.activeTab === 'library') renderLibrary()
})

document.addEventListener('click', e => {
  if (!colorPicker.classList.contains('hidden') &&
      !colorPicker.contains(e.target) &&
      !e.target.classList.contains('va-btn')) {
    closeColorPicker()
  }
})

// ═══════════════════════════════════════════════════════════════════════════
// LIBRARY TAB
// ═══════════════════════════════════════════════════════════════════════════
function parseVid (verseVid) {
  const parts = verseVid.split('|')
  return { versionId: parts[0], bi: +parts[1], ci: +parts[2], vi: +parts[3] }
}

function getVerseText (verseVid) {
  const { versionId, bi, ci, vi } = parseVid(verseVid)
  const bible = getBible(versionId)
  if (!bible) return ''
  const book = bible[bi]
  if (!book) return ''
  const chapter = book.chapters[ci]
  if (!chapter) return ''
  return chapter[vi] || ''
}

function getVerseRef (verseVid) {
  const { versionId, bi, ci, vi } = parseVid(verseVid)
  const bible = getBible(versionId)
  if (!bible) return verseVid
  const book = bible[bi]
  if (!book) return verseVid
  return book.title + ' ' + (ci + 1) + ':' + (vi + 1) + ' (' + versionId.toUpperCase() + ')'
}

function openVerseContextMenu (verseVid, x, y) {
  contextTargetVid = verseVid
  if (!selectedVerseIds.has(verseVid)) selectedVerseIds.add(verseVid)
  document.querySelectorAll('.verse-block').forEach(el => {
    el.classList.toggle('selected', selectedVerseIds.has(el.dataset.vid))
  })

  const menu = $('verseContextMenu')
  menu.classList.remove('hidden')
  menu.style.left = Math.min(x, window.innerWidth - 210) + 'px'
  menu.style.top = Math.min(y, window.innerHeight - 180) + 'px'
  $('contextSelectBtn').focus()
}

function closeVerseContextMenu () {
  $('verseContextMenu').classList.add('hidden')
  contextTargetVid = null
}

function getSelectionData () {
  const ids = Array.from(selectedVerseIds)
  if (!ids.length && contextTargetVid) ids.push(contextTargetVid)
  return ids
    .map(id => {
      const parsed = parseVid(id)
      const bible = getBible(parsed.versionId)
      if (!bible) return null
      const book = bible[parsed.bi]
      const text = book && book.chapters[parsed.ci] ? book.chapters[parsed.ci][parsed.vi] : ''
      if (!text) return null
      return {
        id,
        versionId: parsed.versionId,
        verseNumber: parsed.vi + 1,
        reference: getVerseRef(id),
        text
      }
    })
    .filter(Boolean)
    .sort((a, b) => {
      if (a.versionId !== b.versionId) return a.versionId.localeCompare(b.versionId)
      const pa = parseVid(a.id)
      const pb = parseVid(b.id)
      return pa.bi - pb.bi || pa.ci - pb.ci || pa.vi - pb.vi
    })
}

function copyVerseText (ids) {
  if (!window.holyBible || typeof window.holyBible.copyText !== 'function') return
  const verses = (ids || []).map(id => {
    const parsed = parseVid(id)
    const bible = getBible(parsed.versionId)
    const book = bible && bible[parsed.bi]
    const text = book && book.chapters[parsed.ci] ? book.chapters[parsed.ci][parsed.vi] : ''
    if (!text) return null
    return {
      versionId: parsed.versionId,
      verseNumber: parsed.vi + 1,
      reference: getVerseRef(id),
      text
    }
  }).filter(Boolean).sort((a, b) => a.verseNumber - b.verseNumber)

  const formatted = window.HolyBibleVerseActions.formatVerseSelection(verses)
  const result = window.holyBible.copyText(formatted)
  showToast(result.ok ? '✅ Verse copied.' : '❌ ' + (result.error || 'Copy failed.'), 3000)
}

$('contextSelectBtn').addEventListener('click', () => {
  if (contextTargetVid) selectedVerseIds.add(contextTargetVid)
  document.querySelectorAll('.verse-block').forEach(el => {
    el.classList.toggle('selected', selectedVerseIds.has(el.dataset.vid))
  })
  closeVerseContextMenu()
})

$('contextCopyBtn').addEventListener('click', () => {
  copyVerseText(contextTargetVid ? [contextTargetVid] : [])
  closeVerseContextMenu()
})

$('contextCopySelectedBtn').addEventListener('click', () => {
  copyVerseText(getSelectionData().map(verse => verse.id))
  closeVerseContextMenu()
})

$('contextShareBtn').addEventListener('click', async () => {
  const verses = getSelectionData()
  closeVerseContextMenu()
  if (!verses.length) return
  openVerseShareOverlay(verses)
})

$('contextClearSelectionBtn').addEventListener('click', () => {
  selectedVerseIds.clear()
  document.querySelectorAll('.verse-block').forEach(el => el.classList.remove('selected'))
  closeVerseContextMenu()
})

document.addEventListener('click', e => {
  if (!$('verseContextMenu').classList.contains('hidden') &&
      !$('verseContextMenu').contains(e.target)) {
    closeVerseContextMenu()
  }
})

function renderLibrary () {
  libraryList.innerHTML = ''
  const filter = state.libFilter

  // Collect all entries
  const entries = []

  Object.entries(userData.highlights).forEach(([id, data]) => {
    if (filter === 'all' || filter === 'highlight') {
      entries.push({ type: 'highlight', id, ts: data.ts, color: data.color })
    }
  })
  Object.entries(userData.bookmarks).forEach(([id, data]) => {
    if (filter === 'all' || filter === 'bookmark') {
      entries.push({ type: 'bookmark', id, ts: data.ts })
    }
  })
  Object.entries(userData.notes).forEach(([id, data]) => {
    if (filter === 'all' || filter === 'note') {
      entries.push({ type: 'note', id, ts: data.edited, noteText: data.text })
    }
  })

  // Sort newest first
  entries.sort((a, b) => b.ts - a.ts)

  if (!entries.length) {
    libraryList.innerHTML = '<p class="no-data">No saved items yet. Highlight, bookmark, or note a verse to see it here.</p>'
    return
  }

  entries.forEach(entry => {
    const text = getVerseText(entry.id)
    const ref  = getVerseRef(entry.id)

    const card = document.createElement('div')
    card.className = 'lib-card'
    if (entry.type === 'highlight') card.style.borderLeft = '4px solid ' + COLORS[entry.color]

    const badge = document.createElement('span')
    badge.className = 'lib-badge lib-badge-' + entry.type
    badge.textContent = entry.type === 'highlight' ? '🖊 Highlight'
                      : entry.type === 'bookmark'  ? '🔖 Bookmark'
                      : '📝 Note'

    const refEl = document.createElement('div')
    refEl.className   = 'lib-ref'
    refEl.textContent = ref

    const textEl = document.createElement('div')
    textEl.className   = 'lib-text'
    textEl.textContent = text

    card.appendChild(badge)
    card.appendChild(refEl)
    card.appendChild(textEl)

    if (entry.type === 'note' && entry.noteText) {
      const noteEl = document.createElement('div')
      noteEl.className   = 'lib-note-text'
      noteEl.textContent = '📝 ' + entry.noteText
      card.appendChild(noteEl)
    }

    // Click to navigate
    card.addEventListener('click', () => {
      const { bi, ci } = parseVid(entry.id)
      state.bookIdx   = bi
      state.chapterIdx = ci
      state.testament  = bi < OT_END ? 'ot' : 'nt'
      otBtn.classList.toggle('active', state.testament === 'ot')
      ntBtn.classList.toggle('active', state.testament === 'nt')
      switchTab('reader')
      renderBookList()
      renderChapterGrid()
      render()
      // scroll to verse
      setTimeout(() => {
        const { vi } = parseVid(entry.id)
        const verseEl = versesContainer.querySelector('[data-vid="' + entry.id + '"]')
        if (verseEl) verseEl.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }, 100)
    })

    libraryList.appendChild(card)
  })
}


// ═══════════════════════════════════════════════════════════════════════════


// ═══════════════════════════════════════════════════════════════════════════
// SEARCH ENGINE
// ═══════════════════════════════════════════════════════════════════════════
function doSearch () {
  const query = searchInput.value.trim()
  if (!query) return
  const q = query.toLowerCase()

  const scopeEl = document.querySelector('input[name="scope"]:checked')
  const scope   = scopeEl ? scopeEl.value : 'all'
  const bible   = getBible(state.version)
  if (!bible) return

  let startBook = 0
  let endBook   = bible.length
  if (scope === 'ot')   { startBook = 0;             endBook = OT_END }
  else if (scope === 'nt')   { startBook = OT_END;        endBook = bible.length }
  else if (scope === 'book') { startBook = state.bookIdx; endBook = state.bookIdx + 1 }

  const results = []
  for (let bi = startBook; bi < endBook; bi++) {
    const book = bible[bi]
    book.chapters.forEach((chapter, ci) => {
      chapter.forEach((verse, vi) => {
        if (verse && verse.toLowerCase().includes(q)) {
          results.push({ book, bi, ci, vi, verse })
        }
      })
    })
  }

  singleView.classList.add('hidden')
  parallelView.classList.add('hidden')
  searchResults.classList.remove('hidden')

  const scopeLabel = scope === 'all' ? 'Entire Bible'
    : scope === 'ot'   ? 'Old Testament'
    : scope === 'nt'   ? 'New Testament'
    : bible[state.bookIdx].title

  searchResults.innerHTML =
    '<div class="search-results-header">' +
    results.length + ' result(s) for "<strong>' + query + '</strong>" in ' + scopeLabel +
    '</div>'

  if (!results.length) {
    searchResults.innerHTML += '<p style="color:var(--text-light);padding:16px 0">No results found.</p>'
    return
  }

  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const regex   = new RegExp(escaped, 'gi')

  results.slice(0, 200).forEach(r => {
    const div = document.createElement('div')
    div.className = 'search-result-item'
    const hl = r.verse.replace(regex, m => '<mark>' + m + '</mark>')
    div.innerHTML =
      '<div class="search-ref">' + r.book.title + ' ' + (r.ci + 1) + ':' + (r.vi + 1) + '</div>' +
      '<div class="search-text">' + hl + '</div>'

    div.addEventListener('click', () => {
      state.bookIdx    = r.bi
      state.chapterIdx = r.ci
      state.testament  = r.bi < OT_END ? 'ot' : 'nt'
      otBtn.classList.toggle('active', state.testament === 'ot')
      ntBtn.classList.toggle('active', state.testament === 'nt')
      state.view = 'single'
      singleViewBtn.classList.add('active')
      parallelViewBtn.classList.remove('active')
      renderBookList()
      renderChapterGrid()
      render()
      setTimeout(() => {
        const verseEl = versesContainer.querySelector('[data-vid*="|' + r.bi + '|' + r.ci + '|' + r.vi + '"]')
        if (verseEl) verseEl.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }, 80)
    })
    searchResults.appendChild(div)
  })
}

// ═══════════════════════════════════════════════════════════════════════════
// NAVIGATION — prev / next chapter
// ═══════════════════════════════════════════════════════════════════════════
function prevChapter () {
  const bible = getBible(state.version)
  if (!bible) return
  if (state.chapterIdx > 0) {
    state.chapterIdx--
  } else if (state.bookIdx > 0) {
    state.bookIdx--
    state.chapterIdx = bible[state.bookIdx].chapters.length - 1
    if (state.bookIdx < OT_END && state.testament !== 'ot') {
      state.testament = 'ot'
      otBtn.classList.add('active'); ntBtn.classList.remove('active')
    }
    renderBookList()
  }
  renderChapterGrid()
  render()
}

function nextChapter () {
  const bible = getBible(state.version)
  if (!bible) return
  const book = bible[state.bookIdx]
  if (state.chapterIdx < book.chapters.length - 1) {
    state.chapterIdx++
  } else if (state.bookIdx < bible.length - 1) {
    state.bookIdx++
    state.chapterIdx = 0
    if (state.bookIdx >= OT_END && state.testament !== 'nt') {
      state.testament = 'nt'
      ntBtn.classList.add('active'); otBtn.classList.remove('active')
    }
    renderBookList()
  }
  renderChapterGrid()
  render()
}

// ═══════════════════════════════════════════════════════════════════════════
// TAB SWITCHING
// ═══════════════════════════════════════════════════════════════════════════
const STUDY_CACHE = {}

function loadStudyJson(filename) {
  if (STUDY_CACHE[filename]) return STUDY_CACHE[filename]
  if (!window.holyBible || typeof window.holyBible.readStudyJson !== 'function') return null
  const result = window.holyBible.readStudyJson(filename)
  if (!result || !result.ok) return null
  STUDY_CACHE[filename] = result.data
  return result.data
}

// ── Inline Commentary ─────────────────────────────────────────────────────────
// Loads the page-keyed Amharic commentary text and the verse→page index.
// Returns { text, source } for a given bookNum/chapter/verse, or null.
function getAmharicCommentaryForVerse (bookNum, chapter, verse) {
  const index = loadStudyJson('amharic_commentary_index.json')
  if (!index || !index.entries) return null
  const key   = bookNum + ':' + chapter + ':' + verse
  const entry = index.entries[key]
  if (!entry) return null

  const textData = loadStudyJson('amharic_commentary_text.json')
  if (!textData || !textData.pages) return null
  const pageEntry = textData.pages[String(entry.page)]
  if (!pageEntry) return null

  return {
    text:       pageEntry.text,
    source:     pageEntry.source === 'NT' ? textData.meta.ntSource : textData.meta.otSource,
    page:       entry.page,
    totalPages: textData.meta.totalPages
  }
}

function getEnglishCommentaryForVerse (bookNum, chapter, verse) {
  const data = loadStudyJson('english_commentary.json')
  if (!data || !data.entries) return null
  const key   = bookNum + ':' + chapter + ':' + verse
  const entry = data.entries[key]
  if (!entry) return null
  return {
    text:   entry.text,
    source: (data.meta && data.meta.shortTitle) || 'JFB Commentary'
  }
}

// Opens or closes the inline commentary panel for a verse element.
// Only one panel is open at a time.
let _openCommentaryVid = null

function toggleInlineCommentary (verseEl, verseVid, bookNum, chapter, verse, verseLabel) {
  // If this verse's panel is already open, close it
  if (_openCommentaryVid === verseVid) {
    closeInlineCommentary()
    return
  }
  // Close any other open panel first
  closeInlineCommentary()
  _openCommentaryVid = verseVid

  const amh = getAmharicCommentaryForVerse(bookNum, chapter, verse)
  const eng = getEnglishCommentaryForVerse(bookNum, chapter, verse)

  const panel = document.createElement('div')
  panel.className = 'inline-commentary'
  panel.dataset.vid = verseVid

  // Header
  const header = document.createElement('div')
  header.className = 'ic-header'
  header.innerHTML = '<span class="ic-title">📖 Commentary — ' + verseLabel + '</span>'
  const closeBtn = document.createElement('button')
  closeBtn.className = 'ic-close'
  closeBtn.textContent = '✕'
  closeBtn.title = 'Close commentary'
  closeBtn.addEventListener('click', closeInlineCommentary)
  header.appendChild(closeBtn)
  panel.appendChild(header)

  // Amharic commentary section
  const amhSection = document.createElement('div')
  amhSection.className = 'ic-section'
  if (amh) {
    const amhLabel = document.createElement('div')
    amhLabel.className = 'ic-section-label'
    amhLabel.textContent = 'አማርኛ ትርጓሜ'
    const amhText = document.createElement('div')
    amhText.className = 'ic-text ic-amharic'
    amhText.textContent = amh.text
    const amhSource = document.createElement('div')
    amhSource.className = 'ic-source'
    amhSource.textContent = amh.source
    amhSection.appendChild(amhLabel)
    amhSection.appendChild(amhText)
    amhSection.appendChild(amhSource)
  } else {
    amhSection.innerHTML = '<div class="ic-unavailable">ለዚህ ጥቅስ ትርጓሜ አልተገኘም።</div>'
  }
  panel.appendChild(amhSection)

  // English commentary section
  const engSection = document.createElement('div')
  engSection.className = 'ic-section ic-section-eng'
  if (eng) {
    const engLabel = document.createElement('div')
    engLabel.className = 'ic-section-label'
    engLabel.textContent = 'English Commentary (JFB)'
    const engText = document.createElement('div')
    engText.className = 'ic-text'
    engText.textContent = eng.text
    const engSource = document.createElement('div')
    engSource.className = 'ic-source'
    engSource.textContent = eng.source
    engSection.appendChild(engLabel)
    engSection.appendChild(engText)
    engSection.appendChild(engSource)
  } else {
    engSection.innerHTML = '<div class="ic-unavailable">No English commentary available for this verse.</div>'
  }
  panel.appendChild(engSection)

  // Insert panel directly after the verse element in the DOM
  verseEl.insertAdjacentElement('afterend', panel)

  // Smooth scroll so the panel is visible
  setTimeout(() => panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50)
}

function closeInlineCommentary () {
  _openCommentaryVid = null
  document.querySelectorAll('.inline-commentary').forEach(el => el.remove())
}

function getCurrentBibleReference() {
  const bible = getBible(state.version)
  if (!bible) return { book: state.bookIdx + 1, chapter: state.chapterIdx + 1, label: '' }
  const book = bible[state.bookIdx]
  return {
    book: state.bookIdx + 1,
    chapter: state.chapterIdx + 1,
    label: book.title + ' ' + (state.chapterIdx + 1)
  }
}

function renderStudyCard(title, text, source) {
  const card = document.createElement('article')
  card.className = 'study-card'
  const titleEl = document.createElement('div')
  titleEl.className = 'study-card-title'
  titleEl.textContent = title
  const textEl = document.createElement('div')
  textEl.textContent = text
  card.appendChild(titleEl)
  card.appendChild(textEl)
  if (source) {
    const sourceEl = document.createElement('div')
    sourceEl.className = 'study-source'
    sourceEl.textContent = source
    card.appendChild(sourceEl)
  }
  return card
}

function loadMapsCatalog() {
  if (!window.holyBible || typeof window.holyBible.readStudyJson !== 'function') return null
  const result = window.holyBible.readStudyJson('offline_maps_catalog.json')
  return result && result.ok ? result.data : null
}

// ── Maps catalog cache ───────────────────────────────────────────────────────
let _mapsLocationOpen = null   // currently open location id

function renderMaps (mode) {
  document.querySelectorAll('.maps-mode').forEach(button => {
    button.classList.toggle('active', button.dataset.mapsMode === mode)
  })

  const catalog = loadMapsCatalog()
  const status  = $('mapsStatus')
  const results = $('mapsResults')
  results.innerHTML = ''
  results.style.display = ''

  if (!catalog) {
    status.textContent = 'Offline map catalog could not be loaded.'
    return
  }

  if (mode === 'locations' || mode === 'gallery') {
    status.textContent = catalog.locations.length + ' biblical locations - click to view photos & maps'
    renderLocationGrid(catalog, results)
    return
  }

  if (mode === 'online') {
    status.textContent = 'Google Maps — not yet enabled'
    const card = document.createElement('div')
    card.className = 'study-card'
    card.innerHTML = '<p style="margin-bottom:8px"><strong>Google Maps integration</strong> requires a developer-configured API key and billing approval.</p><p>All offline features work without it. This will be enabled in a future phase after approval.</p>'
    results.appendChild(card)
  }
}

function renderLocationGrid (catalog, container) {
  // Simple grid - every location is a card with a preview image.
  // Click opens a full detail overlay. PC-friendly for all users.
  const groups = { OT: [], NT: [], both: [] }
  catalog.locations.forEach(function(loc) {
    var g = groups[loc.testament] || groups.both
    g.push(loc)
  })

  function getFirstFile(loc) {
    var all = (loc.maps || []).concat(loc.images || [])
    return all.length ? all[0] : null
  }

  function renderGroup(label, locs) {
    if (!locs.length) return
    var header = document.createElement('div')
    header.className = 'loc-group-header'
    header.textContent = label
    container.appendChild(header)

    var grid = document.createElement('div')
    grid.className = 'loc-grid'

    locs.forEach(function(loc) {
      var firstFile = getFirstFile(loc)
      if (!firstFile) return
      var res = window.holyBible && window.holyBible.getPageImage('map_image', firstFile)
      var uri = (res && res.ok) ? res.uri : ''

      var card = document.createElement('button')
      card.className = 'loc-grid-card'
      var imgHtml = uri
        ? ('<img class="loc-grid-img" src="' + uri + '" alt="' + loc.name + '" loading="lazy" />')
        : '<div class="loc-grid-noimg">MAP</div>'
      card.innerHTML = '<div class="loc-grid-img-wrap">' + imgHtml + '</div>' +
        '<div class="loc-grid-name">' + loc.name + '</div>' +
        '<div class="loc-grid-region">' + loc.region + (loc.bibleRefs && loc.bibleRefs[0] ? ' - ' + loc.bibleRefs[0] : '') + '</div>'
      card.addEventListener('click', function() { openLocationDetail(loc) })
      grid.appendChild(card)
    })
    container.appendChild(grid)
  }

  renderGroup('Old Testament', groups.OT)
  renderGroup('New Testament', groups.NT)
  renderGroup('Both Testaments', groups.both)
}

var _detailLocIndex = -1
var _detailLocList  = []

function openLocationDetail(loc) {
  var catalog = loadMapsCatalog()
  if (!catalog) return
  _detailLocList = catalog.locations.filter(function(l) {
    var all = (l.maps || []).concat(l.images || [])
    return all.length > 0
  })
  _detailLocIndex = _detailLocList.findIndex(function(l) { return l.id === loc.id })
  showLocationDetail()
}

function showLocationDetail() {
  var loc = _detailLocList[_detailLocIndex]
  if (!loc) return

  var overlay = $('locDetailOverlay')
  if (!overlay) {
    overlay = document.createElement('div')
    overlay.id = 'locDetailOverlay'
    overlay.className = 'loc-detail-overlay hidden'
    overlay.addEventListener('click', function(e) {
      if (e.target === overlay) overlay.classList.add('hidden')
    })
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') { var o = $('locDetailOverlay'); if (o) o.classList.add('hidden') }
      if (e.key === 'ArrowLeft')  { if (_detailLocIndex > 0) { _detailLocIndex--; showLocationDetail() } }
      if (e.key === 'ArrowRight') { if (_detailLocIndex < _detailLocList.length - 1) { _detailLocIndex++; showLocationDetail() } }
    })
  }
  // Always move to end of body so it paints above all other layers
  document.body.appendChild(overlay)

  var allFiles = (loc.maps || []).concat(loc.images || [])
  var galleryHTML = allFiles.map(function(filename) {
    var res = window.holyBible && window.holyBible.getPageImage('map_image', filename)
    if (!res || !res.ok) return ''
    var isMap = filename.toLowerCase().indexOf('map') !== -1
    var badge = isMap ? 'Map' : 'Photo'
    return '<div class="loc-detail-thumb"><img class="loc-detail-img" src="' + res.uri + '" alt="' + loc.name + '" loading="lazy" /><span class="loc-detail-badge">' + badge + '</span></div>'
  }).filter(Boolean).join('')

  var prevDis = _detailLocIndex <= 0 ? ' disabled' : ''
  var nextDis = _detailLocIndex >= _detailLocList.length - 1 ? ' disabled' : ''
  var refs = (loc.bibleRefs || []).join(' | ')

  overlay.innerHTML = '<div class="loc-detail-inner">' +
    '<div class="loc-detail-topbar">' +
      '<button class="loc-detail-nav" id="locPrevBtn"' + prevDis + '>&#8249;</button>' +
      '<div class="loc-detail-title"><div class="loc-detail-name">' + loc.name + '</div>' +
      '<div class="loc-detail-region">' + loc.region + (refs ? ' | ' + refs : '') + '</div></div>' +
      '<button class="loc-detail-nav" id="locNextBtn"' + nextDis + '>&#8250;</button>' +
      '<button class="loc-detail-close" id="locCloseBtn">X</button>' +
    '</div>' +
    '<div class="loc-detail-desc">' + (loc.description || '') + '</div>' +
    '<div class="loc-detail-gallery">' + galleryHTML + '</div>' +
  '</div>'

  overlay.classList.remove('hidden')

  var closeBtn = $('locCloseBtn')
  if (closeBtn) closeBtn.addEventListener('click', function() { overlay.classList.add('hidden') })
  var prevBtn = $('locPrevBtn')
  if (prevBtn) prevBtn.addEventListener('click', function() { if (_detailLocIndex > 0) { _detailLocIndex--; showLocationDetail() } })
  var nextBtn = $('locNextBtn')
  if (nextBtn) nextBtn.addEventListener('click', function() { if (_detailLocIndex < _detailLocList.length - 1) { _detailLocIndex++; showLocationDetail() } })
  overlay.querySelectorAll('.loc-detail-img').forEach(function(img) {
    img.addEventListener('click', function() { openFullscreenImage(img.src, loc.name) })
  })
}



// Fullscreen image lightbox with zoom + pan
function pinchDist (touches) {
  var dx = touches[0].clientX - touches[1].clientX
  var dy = touches[0].clientY - touches[1].clientY
  return Math.hypot(dx, dy)
}

function openFullscreenImage (uri, title) {
  let lb = $('imgLightbox')
  if (!lb) {
    lb = document.createElement('div')
    lb.id = 'imgLightbox'
    lb.className = 'img-lightbox'
    lb.innerHTML = `<div class="lb-backdrop"></div>
      <div class="lb-content">
        <button class="lb-close">✕</button>
        <div class="lb-title"></div>
        <div class="lb-stage">
          <img class="lb-img" src="" alt="" draggable="false" />
        </div>
        <div class="lb-zoom-controls">
          <button class="lb-zoom-out"   title="Zoom out">−</button>
          <button class="lb-zoom-reset" title="Reset zoom">⟲</button>
          <button class="lb-zoom-in"    title="Zoom in">+</button>
        </div>
      </div>`
    document.body.appendChild(lb)

    var stage = lb.querySelector('.lb-stage')
    var img   = lb.querySelector('.lb-img')
    var view  = { scale: 1, tx: 0, ty: 0, dragging: false, startX: 0, startY: 0, baseTx: 0, baseTy: 0 }

    function apply () {
      img.style.transform = 'translate(' + view.tx + 'px,' + view.ty + 'px) scale(' + view.scale + ')'
      img.style.cursor = view.scale > 1 ? (view.dragging ? 'grabbing' : 'grab') : 'zoom-in'
    }
    function reset () { view.scale = 1; view.tx = 0; view.ty = 0; apply() }
    function clampPan () {
      var limitX = (stage.clientWidth  * (view.scale - 1)) / 2 + 40
      var limitY = (stage.clientHeight * (view.scale - 1)) / 2 + 40
      view.tx = Math.max(-limitX, Math.min(limitX, view.tx))
      view.ty = Math.max(-limitY, Math.min(limitY, view.ty))
    }
    function zoomAt (factor, clientX, clientY) {
      var next = Math.min(8, Math.max(1, view.scale * factor))
      var rect = stage.getBoundingClientRect()
      var cx = (clientX == null ? rect.left + rect.width  / 2 : clientX) - (rect.left + rect.width  / 2)
      var cy = (clientY == null ? rect.top  + rect.height / 2 : clientY) - (rect.top  + rect.height / 2)
      var ratio = next / view.scale
      view.tx = cx - (cx - view.tx) * ratio
      view.ty = cy - (cy - view.ty) * ratio
      view.scale = next
      if (view.scale === 1) { view.tx = 0; view.ty = 0 } else { clampPan() }
      apply()
    }
    function close () {
      lb.classList.add('hidden')
      document.body.classList.remove('lb-open')
      reset()
    }

    lb.querySelector('.lb-backdrop').addEventListener('click', close)
    lb.querySelector('.lb-close').addEventListener('click', close)
    lb.querySelector('.lb-zoom-in').addEventListener('click',    function(e){ e.stopPropagation(); zoomAt(1.4, null, null) })
    lb.querySelector('.lb-zoom-out').addEventListener('click',   function(e){ e.stopPropagation(); zoomAt(1 / 1.4, null, null) })
    lb.querySelector('.lb-zoom-reset').addEventListener('click', function(e){ e.stopPropagation(); reset() })

    document.addEventListener('keydown', function (e) {
      if (lb.classList.contains('hidden')) return
      if (e.key === 'Escape') close()
      else if (e.key === '+' || e.key === '=') zoomAt(1.4, null, null)
      else if (e.key === '-') zoomAt(1 / 1.4, null, null)
      else if (e.key === '0') reset()
    })

    // Wheel zoom, anchored at the cursor; never scrolls the page behind it.
    stage.addEventListener('wheel', function (e) {
      e.preventDefault()
      zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX, e.clientY)
    }, { passive: false })

    // Double-click to toggle zoom.
    img.addEventListener('dblclick', function (e) {
      e.preventDefault()
      zoomAt(view.scale > 1 ? 1 / view.scale : 2.5, e.clientX, e.clientY)
    })

    // Drag to pan (mouse).
    img.addEventListener('mousedown', function (e) {
      if (view.scale <= 1) return
      e.preventDefault()
      view.dragging = true
      view.startX = e.clientX; view.startY = e.clientY
      view.baseTx = view.tx;   view.baseTy = view.ty
      apply()
    })
    window.addEventListener('mousemove', function (e) {
      if (!view.dragging) return
      view.tx = view.baseTx + (e.clientX - view.startX)
      view.ty = view.baseTy + (e.clientY - view.startY)
      clampPan(); apply()
    })
    window.addEventListener('mouseup', function () {
      if (!view.dragging) return
      view.dragging = false
      apply()
    })

    // Touch: pinch to zoom, one finger to pan.
    var pinchStart = null
    stage.addEventListener('touchstart', function (e) {
      if (e.touches.length === 2) {
        pinchStart = { d: pinchDist(e.touches), scale: view.scale }
      } else if (e.touches.length === 1 && view.scale > 1) {
        view.dragging = true
        view.startX = e.touches[0].clientX; view.startY = e.touches[0].clientY
        view.baseTx = view.tx; view.baseTy = view.ty
      }
    }, { passive: true })
    stage.addEventListener('touchmove', function (e) {
      if (e.touches.length === 2 && pinchStart) {
        e.preventDefault()
        var factor = pinchDist(e.touches) / pinchStart.d
        view.scale = Math.min(8, Math.max(1, pinchStart.scale * factor))
        if (view.scale === 1) { view.tx = 0; view.ty = 0 } else { clampPan() }
        apply()
      } else if (view.dragging && e.touches.length === 1) {
        view.tx = view.baseTx + (e.touches[0].clientX - view.startX)
        view.ty = view.baseTy + (e.touches[0].clientY - view.startY)
        clampPan(); apply()
      }
    }, { passive: false })
    stage.addEventListener('touchend', function () { pinchStart = null; view.dragging = false; apply() })

    lb._reset = reset
  }

  lb.querySelector('.lb-img').src = uri
  lb.querySelector('.lb-title').textContent = title
  if (lb._reset) lb._reset()
  lb.classList.remove('hidden')
  document.body.classList.add('lb-open')   // lock background scroll
}

function renderStudy (mode) {
  // StudyViewer (study-viewer.js) handles all Study tab rendering.
  if (window.StudyViewer) window.StudyViewer.setMode(mode)
}

function switchTab (tab) {
  state.activeTab = tab
  readerTab.classList.toggle('hidden', tab !== 'reader')
  readerTab.classList.toggle('active', tab === 'reader')
  libraryTab.classList.toggle('hidden', tab !== 'library')
  studyTab.classList.toggle('hidden', tab !== 'study')
  mapsTab.classList.toggle('hidden', tab !== 'maps')
  if (tab === 'library') renderLibrary()
  if (tab === 'study') {
    if (window.StudyViewer && !window.StudyViewer._initialised) {
      window.StudyViewer._initialised = true
      renderStudy('amharic-commentary')
    }
  }
  if (tab === 'maps') renderMaps('locations')
}

// ═══════════════════════════════════════════════════════════════════════════
// EVENT LISTENERS
// ═══════════════════════════════════════════════════════════════════════════

// Language dropdown
const langSelect = $('langSelect')
if (langSelect) {
  langSelect.addEventListener('change', () => {
    state.lang       = langSelect.value
    state.bookIdx    = 0
    state.chapterIdx = 0
    state.testament  = 'ot'
    if (otBtn) { otBtn.classList.add('active'); ntBtn.classList.remove('active') }
    const defaultVersion = LANG_DEFAULT_VERSION[state.lang]
    if (defaultVersion) state.version = defaultVersion
    populateVersionSelect()
    renderBookList()
    renderChapterGrid()
    render()
  })
}

// History button
const historyBtn = $('historyBtn')
const historyPanel = $('historyPanel')
const closeHistoryBtn = $('closeHistoryBtn')
if (historyBtn && historyPanel) {
  historyBtn.addEventListener('click', (e) => {
    e.stopPropagation()
    renderReadingHistoryMenu()
    historyPanel.classList.toggle('hidden')
  })
}
if (closeHistoryBtn && historyPanel) {
  closeHistoryBtn.addEventListener('click', () => historyPanel.classList.add('hidden'))
}
document.addEventListener('click', (e) => {
  if (historyPanel && !historyPanel.classList.contains('hidden') &&
      !historyPanel.contains(e.target) && e.target.id !== 'historyBtn') {
    historyPanel.classList.add('hidden')
  }
})

// Testament tabs
otBtn.addEventListener('click', () => {
  state.testament = 'ot'
  otBtn.classList.add('active'); ntBtn.classList.remove('active')
  renderBookList()
})
ntBtn.addEventListener('click', () => {
  state.testament = 'nt'
  ntBtn.classList.add('active'); otBtn.classList.remove('active')
  renderBookList()
})

// View mode (original topbar design)
singleViewBtn.addEventListener('click', () => {
  state.view = 'single'
  singleViewBtn.classList.add('active'); parallelViewBtn.classList.remove('active')
  render()
})
parallelViewBtn.addEventListener('click', () => {
  state.view = 'parallel'
  parallelViewBtn.classList.add('active'); singleViewBtn.classList.remove('active')
  render()
})

// Prev / Next
prevBtn.addEventListener('click', prevChapter)
nextBtn.addEventListener('click', nextChapter)

// Search — show scope row on focus, keep visible while interacting
searchInput.addEventListener('focus', () => {
  $('searchScopeWrap').classList.remove('hidden')
})
// Don't hide on blur — user needs to click radio buttons after focusing input
// Hide only when clicking outside the entire search area
document.addEventListener('click', e => {
  const scopeWrap = $('searchScopeWrap')
  if (!scopeWrap.classList.contains('hidden')) {
    const searchArea = scopeWrap.closest('.topbar-right') || scopeWrap.parentElement
    if (!searchArea.contains(e.target) && e.target !== searchInput && e.target.id !== 'searchBtn') {
      scopeWrap.classList.add('hidden')
    }
  }
})
$('searchBtn').addEventListener('click', doSearch)
searchInput.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch() })

// Library button
$('libraryBtn').addEventListener('click', () => switchTab('library'))
$('libraryBackBtn').addEventListener('click', () => switchTab('reader'))
$('studyBtn').addEventListener('click', () => switchTab('study'))
$('studyBackBtn').addEventListener('click', () => switchTab('reader'))
$('mapsBtn').addEventListener('click', () => switchTab('maps'))
$('mapsBackBtn').addEventListener('click', () => switchTab('reader'))

// Study mode buttons are handled entirely by study-viewer.js
// renderer.js does not add extra listeners to .study-mode buttons

document.querySelectorAll('.maps-mode').forEach(button => {
  button.addEventListener('click', () => renderMaps(button.dataset.mapsMode))
})

// studySearchInput removed — search is handled by StudyViewer (study-viewer.js)

// Settings
$('settingsBtn').addEventListener('click', () => settingsPanel.classList.toggle('hidden'))
$('closeSettings').addEventListener('click', () => settingsPanel.classList.add('hidden'))

fontSizeSlider.addEventListener('input', () => {
  fontSizeValue.textContent = fontSizeSlider.value + 'px'
  versesContainer.style.fontSize = fontSizeSlider.value + 'px'
  if (window.HolyBibleUserData) {
    userData.settings.fontSize = parseInt(fontSizeSlider.value, 10)
    saveUserData()
  }
})

nightModeToggle.addEventListener('change', () => {
  document.body.classList.toggle('night', nightModeToggle.checked)
  if (window.HolyBibleUserData) {
    userData.settings.nightMode = nightModeToggle.checked
    saveUserData()
  }
})

$('backupBtn').addEventListener('click', () => {
  if (!window.HolyBibleBackup || !window.holyBible) return
  const envelope = window.HolyBibleBackup.createEnvelope(userData, window.holyBible.getVersion())
  const result = window.holyBible.createBackup(envelope)
  if (result.cancelled) return
  showToast(result.ok ? '✅ Backup created successfully.' : '❌ ' + (result.error || 'Backup failed.'), 4000)
})

$('restoreBtn').addEventListener('click', () => {
  if (!window.holyBible) return
  const result = window.holyBible.restoreBackup()
  if (result.cancelled) return
  if (!result.ok) {
    showToast('❌ ' + (result.error || 'Restore failed.'), 4000)
    return
  }
  userData = window.HolyBibleUserData.parseUserData(JSON.stringify(result.data))
  saveUserData()
  applyUserSettings()
  renderVerses()
  renderLibrary()
  showToast('✅ Backup restored successfully.', 4000)
})

// Library filters
document.querySelectorAll('.lib-filter').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.lib-filter').forEach(b => b.classList.remove('active'))
    btn.classList.add('active')
    state.libFilter = btn.dataset.filter
    renderLibrary()
  })
})

// Keyboard shortcuts
document.addEventListener('keydown', e => {
  if (e.ctrlKey && e.key === 'f') {
    e.preventDefault()
    searchInput.focus()
  }
  if (!e.target.matches('input, textarea')) {
    if (e.key === 'ArrowRight') nextChapter()
    if (e.key === 'ArrowLeft')  prevChapter()
  }
})

// Close settings when clicking outside
document.addEventListener('click', e => {
  if (!settingsPanel.classList.contains('hidden') &&
      !settingsPanel.contains(e.target) &&
      e.target.id !== 'settingsBtn') {
    settingsPanel.classList.add('hidden')
  }
})

// ═══════════════════════════════════════════════════════════════════════════
// PHASE 3 — DAILY VERSE
// A new verse is shown each day, chosen deterministically from KJV.
// ═══════════════════════════════════════════════════════════════════════════
const DAILY_VERSE_POOL = [
  [42,2,3],[0,0,0],[1,3,15],[1,3,16],[1,3,17],[4,5,8],[23,40,30],[23,40,31],
  [19,22,0],[19,22,1],[19,118,105],[18,13,14],[18,19,13],[24,29,10],[24,29,11],
  [19,45,0],[19,45,1],[3,19,17],[4,8,7],[19,27,0],[19,27,13],[19,90,1],[19,90,2],
  [19,46,0],[19,46,1],[12,8,23],[28,4,6],[19,55,21],[19,55,22],[19,91,0],[19,91,1],
  [19,37,3],[19,37,4],[1,15,0],[3,26,11],[3,26,12],[4,31,5],[4,31,6],[43,13,33],
  [43,13,34],[43,14,5],[43,14,6],[43,15,4],[43,15,5],[43,16,32],[43,16,33],
  [44,0,7],[44,0,8],[44,1,37],[44,1,38],[45,0,16],[45,8,27],[45,8,28],[46,12,12],
  [46,12,13],[48,5,21],[48,5,22],[48,5,23],[49,2,7],[49,2,8],[49,6,10],[49,6,11],
  [50,4,4],[50,4,5],[50,4,6],[50,4,7],[50,4,13],[51,3,14],[51,3,15],[51,3,16],
  [52,5,15],[52,5,16],[52,5,17],[52,5,18],[53,0,6],[53,0,7],[54,6,5],[54,6,6],
  [57,4,12],[57,4,13],[61,0,2],[61,0,3],[61,0,4],[62,3,7],[62,3,8],[63,0,3],[65,21,20]
]

function initDailyVerse () {
  const popup    = $('dailyVersePopup')
  const inner    = $('dvInner')
  const closeBtn = $('dvCloseBtn')
  const fill     = $('dvCountdownFill')
  if (!popup || !inner) return

  const kjvBible = getBible('kjv')
  const amhBible = getBible('amharic_nasv')
  if (!kjvBible) return

  const today    = new Date()
  const dayIndex = Math.floor(today.getTime() / 86400000)
  const ref      = DAILY_VERSE_POOL[dayIndex % DAILY_VERSE_POOL.length]
  const [bi, ci, vi] = ref

  try {
    // English text
    const kjvBook    = kjvBible[bi]
    const kjvChapter = kjvBook.chapters[ci]
    const kjvText    = kjvChapter[vi]
    if (!kjvText || !kjvText.trim()) return

    // Amharic text — same book/chapter/verse index
    let amhText = ''
    let amhBookName = ''
    if (amhBible) {
      try {
        const amhBook    = amhBible[bi]
        const amhChapter = amhBook.chapters[ci]
        amhText    = (amhChapter && amhChapter[vi]) ? amhChapter[vi].trim() : ''
        amhBookName = amhBook.title || ''
      } catch (_) {}
    }

    const dateStr  = today.toLocaleDateString(undefined, { weekday:'long', month:'long', day:'numeric' })
    const refLabel = `${kjvBook.title} ${ci + 1}:${vi + 1}`

    inner.innerHTML = `
      <div class="dv-date">${dateStr}</div>
      <div class="dv-cross">✝</div>
      <div class="dv-text-en">"${kjvText.trim()}"</div>
      <div class="dv-ref-en">${refLabel} — KJV</div>
      ${amhText ? `
        <hr class="dv-divider">
        <div class="dv-text-am">"${amhText}"</div>
        <div class="dv-ref-am">${amhBookName} ${ci + 1}:${vi + 1} — NASV</div>
      ` : ''}
      <div class="dv-actions">
        <button class="dv-btn primary" id="dvReadBtn">Read chapter</button>
        <button class="dv-btn" id="dvDismissBtn">Close</button>
      </div>
    `

    // Show popup
    popup.classList.remove('hidden')

    // Apply background immediately if already resolved (async initBgImage may have finished)
    // The initBgImage onload callback also sets this, but set it here too for reliability
    const card = popup.querySelector('.dv-card')
    if (card) {
      const currentBg = document.documentElement.style.getPropertyValue('--daily-bg')
      if (currentBg && currentBg !== 'none') {
        card.style.backgroundImage = `${currentBg}, linear-gradient(160deg, #3a1a00 0%, #1a0a00 100%)`
      }
    }

    // Countdown — 20 seconds
    const DURATION = 20000
    let start = Date.now()
    let timer = null

    function closePop () {
      clearInterval(timer)
      popup.classList.add('hidden')
    }

    // Animate countdown bar
    timer = setInterval(() => {
      const elapsed  = Date.now() - start
      const fraction = Math.max(0, 1 - elapsed / DURATION)
      if (fill) fill.style.transform = `scaleX(${fraction})`
      if (elapsed >= DURATION) closePop()
    }, 100)

    // Manual close
    if (closeBtn) closeBtn.addEventListener('click', closePop)
    popup.querySelector('.dv-backdrop').addEventListener('click', closePop)
    document.addEventListener('keydown', function escHandler (e) {
      if (e.key === 'Escape') { closePop(); document.removeEventListener('keydown', escHandler) }
    })

    // Dismiss button
    const dismissBtn = $('dvDismissBtn')
    if (dismissBtn) dismissBtn.addEventListener('click', closePop)

    // Read chapter button
    const readBtn = $('dvReadBtn')
    if (readBtn) readBtn.addEventListener('click', () => {
      closePop()
      state.bookIdx    = bi
      state.chapterIdx = ci
      state.version    = 'kjv'
      state.lang       = 'eng'
      if ($('langSelect')) $('langSelect').value = 'eng'
      populateVersionSelect()
      renderBookList()
      renderChapterGrid()
      render()
      switchTab('reader')
    })

  } catch (_) {
    // silently skip — never crash the app for a verse popup
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// PHASE 3 — ROTATING BACKGROUND IMAGE
// Images served via IPC from assets/bible-images/.
// URI is resolved lazily inside initBgImage() so the preload bridge is
// guaranteed to be ready when it is called.
// ═══════════════════════════════════════════════════════════════════════════

const BG_IMAGE_FILENAMES = [
  'bible1.jpg','bible2.jpg','bible3.jpg','bible4.jpg','bible5.jpg',
  'bible6.jpg','bible7.jpg','bible8.jpg','bible9.jpg','bible10.jpg'
]

// Resolved lazily on first call — stored here so SHARE_BG_IMAGES can reuse them
let BG_IMAGES = null

function resolveBgImages () {
  if (BG_IMAGES) return BG_IMAGES
  BG_IMAGES = BG_IMAGE_FILENAMES.map(function (filename) {
    if (window.holyBible && typeof window.holyBible.getPageImage === 'function') {
      var r = window.holyBible.getPageImage('bible_images', filename)
      if (r && r.ok) return r.uri
    }
    // Absolute fallback using appPath so the path works from src/index.html
    var appPath = (window.holyBible && window.holyBible.getAppPath && window.holyBible.getAppPath()) || ''
    if (appPath) {
      return 'file:///' + appPath.replace(/\\/g, '/').replace(/^\/+/, '') + '/assets/bible-images/' + filename
    }
    return null
  }).filter(Boolean)
  return BG_IMAGES
}

function initBgImage () {
  var images  = resolveBgImages()
  if (!images.length) return
  var dayIndex = Math.floor(Date.now() / 86400000)
  var imgUri   = images[dayIndex % images.length]
  if (!imgUri) return

  var img = new Image()
  img.onload = function () {
    try {
      var canvas  = document.createElement('canvas')
      var maxW    = 1200
      var scale   = Math.min(1, maxW / (img.naturalWidth || img.width || maxW))
      canvas.width  = Math.round((img.naturalWidth  || img.width)  * scale)
      canvas.height = Math.round((img.naturalHeight || img.height) * scale)
      var ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      var dataUri = canvas.toDataURL('image/jpeg', 0.82)
      document.documentElement.style.setProperty('--daily-bg', 'url("' + dataUri + '")')
      // Belt-and-suspenders: also set directly on the card element
      var card = document.querySelector('.dv-card')
      if (card) card.style.backgroundImage = 'url("' + dataUri + '"), linear-gradient(160deg, #3a1a00 0%, #1a0a00 100%)'
    } catch (_) {
      document.documentElement.style.setProperty('--daily-bg', 'none')
    }
  }
  img.onerror = function () {
    document.documentElement.style.setProperty('--daily-bg', 'none')
  }
  img.src = imgUri
}

// ═══════════════════════════════════════════════════════════════════════════
// PHASE 3 — READING HISTORY
// Stores the last 20 unique passages opened, persisted in localStorage.
// ═══════════════════════════════════════════════════════════════════════════
const HISTORY_KEY  = 'hb_reading_history_v1'
const HISTORY_MAX  = 20

function loadReadingHistory () {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    return raw ? JSON.parse(raw) : []
  } catch (_) { return [] }
}

function saveReadingHistory (history) {
  try { localStorage.setItem(HISTORY_KEY, JSON.stringify(history)) } catch (_) {}
}

function pushReadingHistory (versionId, bi, ci) {
  const entry  = { versionId, bi, ci, ts: Date.now() }
  let history  = loadReadingHistory()
  // Remove duplicate of same passage
  history = history.filter(h => !(h.versionId === versionId && h.bi === bi && h.ci === ci))
  history.unshift(entry)
  if (history.length > HISTORY_MAX) history = history.slice(0, HISTORY_MAX)
  saveReadingHistory(history)
  renderReadingHistoryMenu()
}

function getBookTitle (versionId, bi) {
  const bible = getBible(versionId)
  if (!bible || !bible[bi]) return `Book ${bi + 1}`
  return bible[bi].title || `Book ${bi + 1}`
}

function renderReadingHistoryMenu () {
  const el = $('readingHistoryList')
  if (!el) return
  const history = loadReadingHistory()
  if (!history.length) {
    el.innerHTML = '<li class="hist-empty">No reading history yet.</li>'
    return
  }
  el.innerHTML = history.slice(0, 10).map((h, i) => {
    const bookTitle = getBookTitle(h.versionId, h.bi)
    const abbr      = (VERSION_BY_ID[h.versionId] && VERSION_BY_ID[h.versionId].label.split(' — ')[0]) || h.versionId
    return `<li class="hist-item" data-idx="${i}">
      <span class="hist-book">${bookTitle}</span>
      <span class="hist-ch">Ch. ${h.ci + 1}</span>
      <span class="hist-ver">${abbr}</span>
    </li>`
  }).join('')

  el.querySelectorAll('.hist-item').forEach(item => {
    item.addEventListener('click', () => {
      const idx = parseInt(item.dataset.idx, 10)
      const h   = history[idx]
      if (!h) return
      state.versionId   = h.versionId
      state.version     = h.versionId
      state.bookIdx     = h.bi
      state.chapterIdx  = h.ci
      // Set language dropdown
      const vDef = VERSION_BY_ID[h.versionId]
      if (vDef) {
        const langCode = vDef.meta && vDef.meta.languageCode
        const langMap  = { amh:'amh', eng:'eng', orm:'orm', guj:'orm', dwr:'dwr', sid:'sid', som:'som', wal:'wal' }
        // find which langGroup key this version belongs to
        for (const [lk, defs] of Object.entries(VERSION_DEFS)) {
          if (defs.find(d => d.id === h.versionId)) {
            state.lang = lk
            if ($('langSelect')) $('langSelect').value = lk
            break
          }
        }
      }
      populateVersionSelect()
      renderBookList()
      renderChapterGrid()
      render()
      switchTab('reader')
      $('historyPanel') && $('historyPanel').classList.add('hidden')
    })
  })
}

// ═══════════════════════════════════════════════════════════════════════════
// VERSE IMAGE SHARE
// Renders selected verse(s) onto a canvas with a Bible image background,
// then lets the user copy or save the resulting PNG.
// ═══════════════════════════════════════════════════════════════════════════

let _shareBgIndex = 0   // currently selected background index
let _shareVerses  = []  // verses being shared

function openVerseShareOverlay (verses) {
  _shareVerses = verses
  const imgs = resolveBgImages()
  _shareBgIndex = Math.floor(Date.now() / 86400000) % (imgs.length || 1)

  const overlay = $('verseShareOverlay')
  if (!overlay) return
  overlay.classList.remove('hidden')

  buildShareBgPicker()
  drawVerseImage(_shareBgIndex)
}

function buildShareBgPicker () {
  const picker = $('vsoBgPicker')
  if (!picker) return
  const imgs = resolveBgImages()
  picker.innerHTML = ''
  imgs.forEach((src, i) => {
    const thumb = document.createElement('img')
    thumb.src = src
    thumb.alt = `Background ${i + 1}`
    thumb.className = 'vso-thumb' + (i === _shareBgIndex ? ' selected' : '')
    thumb.addEventListener('click', () => {
      _shareBgIndex = i
      picker.querySelectorAll('.vso-thumb').forEach((t, ti) =>
        t.classList.toggle('selected', ti === i))
      drawVerseImage(i)
    })
    picker.appendChild(thumb)
  })
}

function drawVerseImage (bgIndex) {
  const canvas = $('verseShareCanvas')
  if (!canvas) return
  const ctx = canvas.getContext('2d')

  // Canvas size: 1080×1080 (Instagram square — sharp on all screens)
  const W = 1080, H = 1080
  canvas.width  = W
  canvas.height = H

  const bgSrc = resolveBgImages()[bgIndex]
  const bgImg = new Image()
  bgImg.onload = () => {
    // ── Background ────────────────────────────────────────────────────────
    // Draw image, cover-fit
    const scale = Math.max(W / bgImg.width, H / bgImg.height)
    const dw = bgImg.width * scale, dh = bgImg.height * scale
    ctx.drawImage(bgImg, (W - dw) / 2, (H - dh) / 2, dw, dh)

    // Dark semi-transparent overlay for text legibility
    const gradient = ctx.createLinearGradient(0, 0, 0, H)
    gradient.addColorStop(0,   'rgba(0,0,0,0.25)')
    gradient.addColorStop(0.4, 'rgba(0,0,0,0.60)')
    gradient.addColorStop(1,   'rgba(0,0,0,0.80)')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, W, H)

    // ── Cross symbol ─────────────────────────────────────────────────────
    ctx.fillStyle = 'rgba(255,220,100,0.90)'
    ctx.font      = 'bold 56px serif'
    ctx.textAlign = 'center'
    ctx.fillText('✝', W / 2, 110)

    // ── Verse text ────────────────────────────────────────────────────────
    const verse     = _shareVerses[0]
    const extraText = _shareVerses.length > 1
      ? _shareVerses.slice(1).map(v => v.text).join(' ')
      : ''
    const fullText  = verse.text + (extraText ? ' ' + extraText : '')
    const reference = verse.reference

    ctx.fillStyle   = '#ffffff'
    ctx.textAlign   = 'center'

    // Wrap text into lines
    function wrapText (text, maxWidth, fontSize, fontFace) {
      ctx.font = `${fontSize}px ${fontFace}`
      const words = text.split(' ')
      const lines = []
      let line = ''
      words.forEach(word => {
        const test = line ? line + ' ' + word : word
        if (ctx.measureText(test).width > maxWidth) {
          if (line) lines.push(line)
          line = word
        } else {
          line = test
        }
      })
      if (line) lines.push(line)
      return lines
    }

    // Choose font size so lines fit: start large, reduce if needed
    const padding    = 90
    const maxWidth   = W - padding * 2
    let fontSize     = 52
    let lines        = []
    const fontFace   = "'Noto Sans', 'Segoe UI', Arial, sans-serif"
    while (fontSize >= 28) {
      lines = wrapText('"' + fullText + '"', maxWidth, fontSize, fontFace)
      if (lines.length <= 7) break
      fontSize -= 4
    }

    const lineHeight = fontSize * 1.42
    const totalH     = lines.length * lineHeight
    // Centre vertically in lower 60% of canvas
    let y = Math.max(200, (H - totalH) / 2 + 60)

    // Subtle text shadow
    ctx.shadowColor   = 'rgba(0,0,0,0.7)'
    ctx.shadowBlur    = 10
    ctx.font          = `italic ${fontSize}px ${fontFace}`
    lines.forEach(line => {
      ctx.fillText(line, W / 2, y)
      y += lineHeight
    })

    // ── Reference ─────────────────────────────────────────────────────────
    ctx.shadowBlur  = 6
    ctx.font        = `bold ${Math.round(fontSize * 0.52)}px ${fontFace}`
    ctx.fillStyle   = 'rgba(255,215,80,0.95)'
    ctx.fillText('— ' + reference, W / 2, y + 24)

    // ── Branding footer ───────────────────────────────────────────────────
    ctx.shadowBlur  = 0
    ctx.font        = `${Math.round(fontSize * 0.36)}px ${fontFace}`
    ctx.fillStyle   = 'rgba(255,255,255,0.4)'
    ctx.fillText('Holy Bible — ✝ — መጽሐፍ ቅዱስ', W / 2, H - 36)
  }
  bgImg.onerror = () => {
    // Fallback: solid dark background
    ctx.fillStyle = '#1a0a00'
    ctx.fillRect(0, 0, W, H)
    bgImg.onload({ target: bgImg })
  }
  bgImg.src = bgSrc
}

// Close share overlay
function closeShareOverlay () {
  const overlay = $('verseShareOverlay')
  if (overlay) overlay.classList.add('hidden')
}

// Wire up share overlay buttons — called in INIT after $ is defined
function setupShareOverlay () {
  const closeBtn  = $('vsoCloseBtn')
  const cancelBtn = $('vsoCancelBtn')
  const copyBtn   = $('vsoCopyBtn')
  const saveBtn   = $('vsoSaveBtn')
  const backdrop  = $('verseShareOverlay') && $('verseShareOverlay').querySelector('.vso-backdrop')

  if (closeBtn)  closeBtn.addEventListener('click',  closeShareOverlay)
  if (cancelBtn) cancelBtn.addEventListener('click', closeShareOverlay)
  if (backdrop)  backdrop.addEventListener('click',  closeShareOverlay)

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      const overlay = $('verseShareOverlay')
      if (overlay && !overlay.classList.contains('hidden')) closeShareOverlay()
    }
  })

  if (copyBtn) copyBtn.addEventListener('click', async () => {
    const canvas = $('verseShareCanvas')
    if (!canvas) return
    try {
      canvas.toBlob(async blob => {
        if (!blob) { showToast('❌ Could not create image.', 3000); return }
        try {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
          showToast('✅ Verse image copied to clipboard.', 3000)
        } catch (_) {
          showToast('❌ Clipboard image copy not supported on this system.', 3000)
        }
      }, 'image/png')
    } catch (_) {
      showToast('❌ Could not copy image.', 3000)
    }
  })

  if (saveBtn) saveBtn.addEventListener('click', () => {
    const canvas = $('verseShareCanvas')
    if (!canvas) return
    const verse = _shareVerses[0]
    const safeName = (verse ? verse.reference : 'verse')
      .replace(/[^a-zA-Z0-9 :]/g, '').replace(/\s+/g, '_').slice(0, 40)
    const link  = document.createElement('a')
    link.href   = canvas.toDataURL('image/png')
    link.download = `HolyBible_${safeName}.png`
    link.click()
    showToast('✅ Image saved.', 3000)
  })
}

// ═══════════════════════════════════════════════════════════════════════════
// CROSS-REFERENCES
// ═══════════════════════════════════════════════════════════════════════════
let _crossRefData = null

function loadCrossRefs () {
  if (_crossRefData) return _crossRefData
  if (!window.holyBible) return null
  const r = window.holyBible.readStudyJson('cross_references.json')
  if (r && r.ok) _crossRefData = r.data
  return _crossRefData
}

function openCrossRefs (verseVid) {
  const panel = $('crossRefPanel')
  const list  = $('crossRefList')
  const title = $('crossRefTitle')
  if (!panel || !list) return

  const parts = verseVid.split('|')
  const bi = parseInt(parts[1], 10)
  const ci = parseInt(parts[2], 10)
  const vi = parseInt(parts[3], 10)

  const bible   = getBible('kjv')
  const book    = bible && bible[bi]
  const refLabel = book ? `${book.title} ${ci + 1}:${vi + 1}` : `${bi + 1}:${ci + 1}:${vi + 1}`
  if (title) title.textContent = `🔗 Cross-references — ${refLabel}`

  const data = loadCrossRefs()
  const key  = `${bi}:${ci}:${vi}`
  const refs  = (data && data.refs && data.refs[key]) || []

  if (!refs.length) {
    list.innerHTML = `<div class="crossref-empty">No cross-references indexed for this verse.</div>`
  } else {
    list.innerHTML = refs.map(r => {
      const refBible = getBible('kjv')
      const refBook  = refBible && refBible[r.b]
      if (!refBook) return ''
      const chapterArr = refBook.chapters[r.c]
      const text = chapterArr ? chapterArr[r.v] : ''
      const label = `${refBook.title} ${r.c + 1}:${r.v + 1}`
      return `<div class="crossref-item" data-b="${r.b}" data-c="${r.c}" data-v="${r.v}">
        <div class="crossref-item-ref">${label}</div>
        <div class="crossref-item-text">${text || '(text not available)'}</div>
      </div>`
    }).filter(Boolean).join('')

    // Click to navigate to that verse
    list.querySelectorAll('.crossref-item').forEach(item => {
      item.addEventListener('click', () => {
        state.bookIdx    = parseInt(item.dataset.b, 10)
        state.chapterIdx = parseInt(item.dataset.c, 10)
        state.version    = 'kjv'
        state.lang       = 'eng'
        if ($('langSelect')) $('langSelect').value = 'eng'
        populateVersionSelect()
        renderBookList()
        renderChapterGrid()
        render()
        panel.classList.add('hidden')
      })
    })
  }

  // Position near the context menu area
  panel.classList.remove('hidden')
}

// Context menu cross-ref button
const contextCrossRefBtn = $('contextCrossRefBtn')
if (contextCrossRefBtn) {
  contextCrossRefBtn.addEventListener('click', () => {
    const vid = contextTargetVid
    closeVerseContextMenu()
    if (vid) openCrossRefs(vid)
  })
}

// Close cross-ref panel
const crossRefCloseBtn = $('crossRefCloseBtn')
const crossRefPanel    = $('crossRefPanel')
if (crossRefCloseBtn) crossRefCloseBtn.addEventListener('click', () => crossRefPanel && crossRefPanel.classList.add('hidden'))
document.addEventListener('click', e => {
  if (crossRefPanel && !crossRefPanel.classList.contains('hidden') &&
      !crossRefPanel.contains(e.target) &&
      !e.target.closest('#verseContextMenu')) {
    crossRefPanel.classList.add('hidden')
  }
})

// ═══════════════════════════════════════════════════════════════════════════
// PRAYER JOURNAL
// Personal prayer entries stored in localStorage, optionally linked to a verse.
// ═══════════════════════════════════════════════════════════════════════════
const PRAYER_KEY = 'hb_prayer_journal_v1'

function loadPrayerData () {
  try { return JSON.parse(localStorage.getItem(PRAYER_KEY) || '[]') } catch (_) { return [] }
}
function savePrayerData (entries) {
  try { localStorage.setItem(PRAYER_KEY, JSON.stringify(entries)) } catch (_) {}
}

function getCurrentVerseRef () {
  // Return current passage as a tag for new prayer entries
  const bible = getBible(state.version)
  if (!bible || !bible[state.bookIdx]) return null
  const book = bible[state.bookIdx]
  return `${book.title} ${state.chapterIdx + 1}`
}

function renderPrayerList () {
  const list = $('prayerList')
  if (!list) return
  const entries = loadPrayerData()
  if (!entries.length) {
    list.innerHTML = '<div class="prayer-empty">No prayers yet. Write your first prayer above.</div>'
    return
  }
  list.innerHTML = entries.slice().reverse().map((e, ri) => {
    const i     = entries.length - 1 - ri   // actual index for delete
    const date  = new Date(e.ts).toLocaleDateString(undefined, { weekday:'short', month:'short', day:'numeric' })
    const verse = e.verseRef ? `<span class="prayer-entry-verse">${e.verseRef}</span>` : ''
    const title = e.title ? `<div class="prayer-entry-title">${e.title}</div>` : ''
    return `<div class="prayer-entry" data-idx="${i}">
      <div class="prayer-entry-header">
        ${title}
        <div class="prayer-entry-meta">
          <span class="prayer-entry-date">${date}</span>
          ${verse}
        </div>
      </div>
      <div class="prayer-entry-text">${e.text.replace(/\n/g,'<br>')}</div>
      <div class="prayer-entry-actions">
        <button class="prayer-del-btn" data-idx="${i}" title="Delete">🗑 Delete</button>
      </div>
    </div>`
  }).join('')

  // Wire delete buttons
  list.querySelectorAll('.prayer-del-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation()
      const idx = parseInt(btn.dataset.idx, 10)
      const entries = loadPrayerData()
      entries.splice(idx, 1)
      savePrayerData(entries)
      renderPrayerList()
    })
  })
}

function openPrayerPanel () {
  const panel = $('prayerPanel')
  if (!panel) return

  // Show current passage as the verse tag for the new entry
  const ref = getCurrentVerseRef()
  const tag  = $('prayerVerseTag')
  if (tag) {
    if (ref) { tag.textContent = '📖 ' + ref; tag.classList.remove('hidden') }
    else       tag.classList.add('hidden')
  }

  renderPrayerList()
  panel.classList.toggle('hidden')
}

// Save prayer button
const prayerSaveBtn = document.getElementById('prayerSaveBtn')
if (prayerSaveBtn) {
  prayerSaveBtn.addEventListener('click', () => {
    const textEl  = $('prayerTextInput')
    const titleEl = $('prayerTitleInput')
    const text    = textEl ? textEl.value.trim() : ''
    if (!text) { showToast('Write a prayer before saving.', 2500); return }

    const entry = {
      id:       Date.now(),
      ts:       Date.now(),
      title:    titleEl ? titleEl.value.trim() : '',
      text,
      verseRef: getCurrentVerseRef()
    }
    const entries = loadPrayerData()
    entries.push(entry)
    savePrayerData(entries)

    // Clear form
    if (textEl)  textEl.value  = ''
    if (titleEl) titleEl.value = ''
    renderPrayerList()
    showToast('🙏 Prayer saved.', 2500)
  })
}

// Prayer button in topbar
const prayerBtn    = document.getElementById('prayerBtn')
const prayerPanel  = document.getElementById('prayerPanel')
const closePrayerBtn = document.getElementById('closePrayerBtn')
if (prayerBtn)      prayerBtn.addEventListener('click', e => { e.stopPropagation(); openPrayerPanel() })
if (closePrayerBtn) closePrayerBtn.addEventListener('click', () => prayerPanel && prayerPanel.classList.add('hidden'))
document.addEventListener('click', e => {
  if (prayerPanel && !prayerPanel.classList.contains('hidden') &&
      !prayerPanel.contains(e.target) && e.target.id !== 'prayerBtn') {
    prayerPanel.classList.add('hidden')
  }
})

// ═══════════════════════════════════════════════════════════════════════════
// READING PLANS
// ═══════════════════════════════════════════════════════════════════════════
const PLANS_KEY = 'hb_reading_plans_v1'

const BUILT_IN_PLANS = [
  {
    id: 'nt-30',
    name: 'New Testament in 30 Days',
    nameAm: 'አዲስ ኪዳን በ30 ቀናት',
    description: 'Read the entire New Testament in one month.',
    days: (function () {
      // NT books: Matthew(39) through Revelation(65), 260 chapters total
      // Distribute 260 chapters across 30 days (8-9 ch/day)
      const NT_BOOKS = [
        [39,28],[40,16],[41,24],[42,21],[43,28],[44,16],[45,16],[46,13],
        [47,6],[48,6],[49,4],[50,4],[51,5],[52,3],[53,6],[54,4],[55,3],
        [56,1],[57,13],[58,5],[59,5],[60,3],[61,5],[62,1],[63,1],[64,1],[65,22]
      ]
      const days = []
      let readings = []
      NT_BOOKS.forEach(([bi, chCount]) => {
        for (let ci = 0; ci < chCount; ci++) readings.push({ bi, ci })
      })
      const perDay = Math.ceil(readings.length / 30)
      for (let d = 0; d < 30; d++) {
        days.push(readings.slice(d * perDay, (d + 1) * perDay))
      }
      return days
    }())
  },
  {
    id: 'psalms-30',
    name: 'Psalms in 30 Days',
    nameAm: 'መዝሙረ ዳዊት በ30 ቀናት',
    description: 'Read all 150 Psalms in one month — 5 Psalms per day.',
    days: (function () {
      const days = []
      for (let d = 0; d < 30; d++) {
        const batch = []
        for (let j = 0; j < 5 && d * 5 + j < 150; j++) batch.push({ bi: 18, ci: d * 5 + j })
        if (batch.length) days.push(batch)
      }
      return days
    }())
  },
  {
    id: 'gospels-28',
    name: 'The Four Gospels in 28 Days',
    nameAm: 'አራቱ ወንጌሎች በ28 ቀናት',
    description: 'Matthew, Mark, Luke and John — one week each.',
    days: (function () {
      const books = [[39,28],[40,16],[41,24],[42,21]]
      const all = []
      books.forEach(([bi, chCount]) => {
        for (let ci = 0; ci < chCount; ci++) all.push({ bi, ci })
      })
      const days = []
      const perDay = Math.ceil(all.length / 28)
      for (let d = 0; d < 28; d++) days.push(all.slice(d * perDay, (d + 1) * perDay).filter(Boolean))
      return days.filter(d => d.length > 0)
    }())
  },
  {
    id: 'bible-1year',
    name: 'Bible in One Year',
    nameAm: 'መጽሐፍ ቅዱስ በ1 ዓመት',
    description: 'Read the entire Bible in 365 days — about 3–4 chapters per day.',
    days: (function () {
      const all = []
      const CHAPTER_COUNTS = [
        50,40,27,36,34,24,21,4,31,24,22,25,29,36,10,13,10,42,150,31,12,8,66,52,
        5,48,12,14,3,9,1,4,7,3,3,3,2,14,4,
        28,16,24,21,28,16,16,13,6,6,4,4,5,3,6,4,3,1,13,5,5,3,5,1,1,1,22
      ]
      CHAPTER_COUNTS.forEach((chCount, bi) => {
        for (let ci = 0; ci < chCount; ci++) all.push({ bi, ci })
      })
      const days = []
      const perDay = Math.ceil(all.length / 365)
      for (let d = 0; d < 365; d++) {
        const batch = all.slice(d * perDay, (d + 1) * perDay)
        if (batch.length) days.push(batch)
      }
      return days
    }())
  }
]

function loadPlansData () {
  try { return JSON.parse(localStorage.getItem(PLANS_KEY) || '{}') } catch (_) { return {} }
}
function savePlansData (data) {
  try { localStorage.setItem(PLANS_KEY, JSON.stringify(data)) } catch (_) {}
}

function getBookTitle (bi) {
  const bible = getBible('kjv')
  return (bible && bible[bi]) ? bible[bi].title : 'Book ' + (bi + 1)
}

function renderPlansPanel () {
  const list     = $('plansList')
  const progress = $('plansProgress')
  if (!list) return
  const data = loadPlansData()
  list.innerHTML = ''
  progress.innerHTML = ''

  BUILT_IN_PLANS.forEach(plan => {
    const active   = data[plan.id]
    const card     = document.createElement('div')
    card.className = 'plan-card' + (active ? ' active' : '')

    if (!active) {
      // Show plan option — not started
      card.innerHTML = `
        <div class="plan-title">${plan.name}</div>
        <div class="plan-title-am">${plan.nameAm}</div>
        <div class="plan-desc">${plan.description}</div>
        <button class="plan-start-btn" data-plan="${plan.id}">▶ Start Plan</button>
      `
      card.querySelector('.plan-start-btn').addEventListener('click', () => {
        const d = loadPlansData()
        d[plan.id] = { startDate: Date.now(), completedDays: [] }
        savePlansData(d)
        renderPlansPanel()
      })
    } else {
      // Plan is active — show progress and today's reading
      const daysSince  = Math.floor((Date.now() - active.startDate) / 86400000)
      const todayDay   = Math.min(daysSince, plan.days.length - 1)
      const completed  = active.completedDays || []
      const todayDone  = completed.includes(todayDay)
      const todayRead  = plan.days[todayDay] || []
      const pct        = Math.round((completed.length / plan.days.length) * 100)

      const readingText = todayRead.slice(0, 3).map(r =>
        `${getBookTitle(r.bi)} ${r.ci + 1}`
      ).join(' · ') + (todayRead.length > 3 ? ` +${todayRead.length - 3} more` : '')

      card.innerHTML = `
        <div class="plan-title">${plan.name}</div>
        <div class="plan-progress-bar"><div class="plan-progress-fill" style="width:${pct}%"></div></div>
        <div class="plan-pct">${pct}% complete — Day ${todayDay + 1} of ${plan.days.length}</div>
        <div class="plan-today-label">Today's reading:</div>
        <div class="plan-today-reading">${readingText || 'Plan complete!'}</div>
        <div class="plan-actions">
          ${!todayDone && todayRead.length > 0 ? `<button class="plan-read-btn" data-plan="${plan.id}" data-day="${todayDay}" data-bi="${todayRead[0].bi}" data-ci="${todayRead[0].ci}">📖 Read now</button>` : ''}
          ${!todayDone ? `<button class="plan-done-btn" data-plan="${plan.id}" data-day="${todayDay}">${todayDone ? '✅ Done' : '✓ Mark done'}</button>` : '<span class="plan-done-label">✅ Today done</span>'}
          <button class="plan-stop-btn" data-plan="${plan.id}">✕ Stop</button>
        </div>
      `
      // Read now
      const readBtn = card.querySelector('.plan-read-btn')
      if (readBtn) readBtn.addEventListener('click', () => {
        const bi = parseInt(readBtn.dataset.bi, 10)
        const ci = parseInt(readBtn.dataset.ci, 10)
        state.bookIdx    = bi
        state.chapterIdx = ci
        state.version    = 'kjv'
        state.lang       = 'eng'
        if ($('langSelect')) $('langSelect').value = 'eng'
        populateVersionSelect()
        renderBookList()
        renderChapterGrid()
        render()
        $('plansPanel').classList.add('hidden')
      })
      // Mark done
      const doneBtn = card.querySelector('.plan-done-btn')
      if (doneBtn) doneBtn.addEventListener('click', () => {
        const d   = loadPlansData()
        const day = parseInt(doneBtn.dataset.day, 10)
        if (!d[plan.id].completedDays.includes(day)) d[plan.id].completedDays.push(day)
        savePlansData(d)
        renderPlansPanel()
      })
      // Stop
      const stopBtn = card.querySelector('.plan-stop-btn')
      if (stopBtn) stopBtn.addEventListener('click', () => {
        const d = loadPlansData()
        delete d[plan.id]
        savePlansData(d)
        renderPlansPanel()
      })
    }
    list.appendChild(card)
  })
}

// Plans button
const plansBtn   = $('plansBtn')
const plansPanel = $('plansPanel')
const closePlansBtn = $('closePlansBtn')
if (plansBtn && plansPanel) {
  plansBtn.addEventListener('click', e => {
    e.stopPropagation()
    renderPlansPanel()
    plansPanel.classList.toggle('hidden')
  })
}
if (closePlansBtn) closePlansBtn.addEventListener('click', () => plansPanel.classList.add('hidden'))
document.addEventListener('click', e => {
  if (plansPanel && !plansPanel.classList.contains('hidden') &&
      !plansPanel.contains(e.target) && e.target.id !== 'plansBtn') {
    plansPanel.classList.add('hidden')
  }
})

// ═══════════════════════════════════════════════════════════════════════════
// APP LANGUAGE — translate visible UI text
// ═══════════════════════════════════════════════════════════════════════════
function applyAppLanguage () {
  if (!window.HolyBibleI18n) return
  var t = function(k) { return window.HolyBibleI18n.t(k) }
  function set (id, txt) { var el = $(id); if (el) el.textContent = txt }
  function setPh (id, txt) { var el = $(id); if (el) el.placeholder = txt }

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

  var modes = document.querySelectorAll('.study-mode')
  var modeKeys = ['commentary', 'dictionary', 'englishNotes']
  modes.forEach(function(btn, i) { if (modeKeys[i]) btn.textContent = t(modeKeys[i]) })

  var mapsModes = document.querySelectorAll('.maps-mode')
  if (mapsModes[0]) mapsModes[0].textContent = t('locations')
  if (mapsModes[1]) mapsModes[1].textContent = t('onlineMaps')

  document.querySelectorAll('.lib-filter').forEach(function(btn, i) {
    var keys = ['all', 'highlights', 'bookmarks', 'notes']
    if (keys[i]) btn.textContent = t(keys[i])
  })

  set('libraryBackBtn', t('backToReader'))
  set('studyBackBtn', t('backToReader'))
  set('mapsBackBtn', t('backToReader'))

  setPh('prayerTitleInput', t('prayerTitle'))
  setPh('prayerTextInput', t('prayerText'))
  set('prayerSaveBtn', t('savePrayer'))
  set('fontSizeLabel', t('fontSize'))
  set('nightModeLabel', t('nightMode'))
  set('appLanguageLabel', t('appLanguage'))
  set('backupBtn', t('createBackup'))
  set('restoreBtn', t('restoreBackup'))

  var navs = document.querySelectorAll('.study-nav-label')
  var navVals = [t('selectBook'), t('browseLetter'), t('mapsAndIndex')]
  navs.forEach(function(n, i) { if (navVals[i]) n.textContent = navVals[i] })
}

// ═══════════════════════════════════════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════════════════════════════════════
initParallelSelects()   // needs $ — must come after DOM refs are defined above
setupShareOverlay()     // needs $ — must come after DOM refs are defined above
populateVersionSelect()
renderBookList()
renderChapterGrid()
render()
applyUserSettings()
;(function setupLangToggle() {
  var en = $('langOptEn'), am = $('langOptAm')
  if (!en || !am) return
  function refresh() {
    var cur = window.HolyBibleI18n.getLang()
    en.classList.toggle('active', cur !== 'am')
    am.classList.toggle('active', cur === 'am')
  }
  refresh()
  en.addEventListener('click', function() { window.HolyBibleI18n.setLang('en'); refresh(); applyAppLanguage() })
  am.addEventListener('click', function() { window.HolyBibleI18n.setLang('am'); refresh(); applyAppLanguage() })
})()
applyAppLanguage()      // translate UI to saved language
initBgImage()           // loads background image async — runs first so it's ready for popup
initDailyVerse()        // shows popup — background may already be loaded if fast
loadReadingHistory()
renderReadingHistoryMenu()

// ── Update announcement modal ─────────────────────────────────────────────
;(function setupUpdateModal () {
  if (!window.holyBible || typeof window.holyBible.onUpdateEvent !== 'function') return

  var modal     = $('updateModal')
  var msgEl     = $('updateModalMsg')
  var notesEl   = $('updateNotes')
  var progWrap  = $('updateProgressWrap')
  var progBar   = $('updateProgressBar')
  var progText  = $('updateProgressText')
  var statusEl  = $('updateStatus')
  var actionBtn = $('updateActionBtn')
  var pageBtn   = $('updatePageBtn')
  var closeBtn  = $('updateModalClose')
  if (!modal || !actionBtn) return

  var state = { phase: 'available', htmlUrl: '' }

  function fmtSize (bytes) {
    if (!bytes) return ''
    var mb = bytes / (1024 * 1024)
    return mb >= 1 ? (Math.round(mb * 10) / 10) + ' MB' : Math.round(bytes / 1024) + ' KB'
  }
  function show () { modal.classList.remove('hidden') }
  function hide () { modal.classList.add('hidden') }
  function setStatus (text, kind) {
    if (!text) { statusEl.classList.add('hidden'); statusEl.textContent = ''; return }
    statusEl.textContent = text
    statusEl.className = 'um-status' + (kind ? ' ' + kind : '')
  }

  closeBtn.addEventListener('click', hide)
  pageBtn.addEventListener('click', function () {
    if (window.holyBible.openDownloadPage) window.holyBible.openDownloadPage(state.htmlUrl)
  })

  actionBtn.addEventListener('click', function () {
    if (state.phase === 'available') {
      state.phase = 'downloading'
      actionBtn.disabled = true
      actionBtn.textContent = 'Downloading…'
      pageBtn.disabled = true
      progWrap.classList.remove('hidden')
      progBar.style.width = '0%'
      progText.textContent = '0%'
      setStatus('', '')
      if (window.holyBible.downloadUpdate) window.holyBible.downloadUpdate()
    } else if (state.phase === 'downloaded') {
      if (window.holyBible.installUpdate) window.holyBible.installUpdate()
    }
  })

  window.holyBible.onUpdateEvent(function (payload) {
    if (!payload || !payload.type) return

    if (payload.type === 'available') {
      state.phase = 'available'
      state.htmlUrl = payload.htmlUrl || ''
      msgEl.textContent = 'Holy Bible v' + payload.newVersion + ' is available — you have v' + payload.currentVersion + '.'
      notesEl.textContent = payload.notes || ''
      actionBtn.disabled = false
      actionBtn.textContent = '⬇ Download & Install'
      pageBtn.disabled = false
      progWrap.classList.add('hidden')
      var sz = fmtSize(payload.size)
      if (payload.verifiable) {
        setStatus('Download integrity will be verified (SHA-256) before installing.' + (sz ? '  Size: ' + sz + '.' : ''), '')
      } else {
        setStatus('This release has no published checksum, so integrity cannot be verified automatically.' + (sz ? '  Size: ' + sz + '.' : ''), 'warn')
      }
      show()
    } else if (payload.type === 'progress') {
      var pct = payload.percent || 0
      progBar.style.width = pct + '%'
      progText.textContent = pct + '%'
    } else if (payload.type === 'downloaded') {
      state.phase = 'downloaded'
      actionBtn.disabled = false
      actionBtn.textContent = '↻ Restart & Install'
      pageBtn.disabled = false
      setStatus(payload.verified
        ? 'Download verified. The app will close, install, and restart.'
        : 'Download complete. The app will close, install, and restart.',
      payload.verified ? 'ok' : 'warn')
    } else if (payload.type === 'error') {
      state.phase = 'available'
      actionBtn.disabled = false
      actionBtn.textContent = '⬇ Retry download'
      pageBtn.disabled = false
      progWrap.classList.add('hidden')
      setStatus(payload.message || 'Something went wrong. Please try again.', 'error')
    }
  })
})()
