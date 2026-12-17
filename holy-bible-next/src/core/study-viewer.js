;(function () {
  'use strict'

  // ── State ────────────────────────────────────────────────────────────────
  const sv = {
    mode:         'amharic-commentary',  // 'amharic-commentary' | 'amharic-dictionary' | 'english-commentary'
    collection:   'amharic_commentary',  // IPC collection key
    totalPages:   1763,
    currentPage:  1,
    zoom:         1.0,
    zoomStep:     0.2,
    zoomMin:      0.4,
    zoomMax:      3.0,
    naturalWidth: 0,                     // natural image width in px (set after first load)
    commentaryIndex: null,
    dictionaryIndex: null,
    englishCommentary: null,
    openedFromVerse: null                // { bookIdx, chapterIdx, verseIdx, label }
  }

  const BASE_WIDTH = 760   // display width at zoom 1.0 (px)

  // ── DOM refs ─────────────────────────────────────────────────────────────
  function $  (id) { return document.getElementById(id) }
  function $$ (sel) { return document.querySelectorAll(sel) }

  const pageViewer            = $('pageViewer')
  const pageBookFrame         = $('pageBookFrame')
  const pageScrollArea        = $('pageScrollArea')
  const pageImage             = $('pageImage')
  const pvPrevBtn             = $('pvPrevBtn')
  const pvNextBtn             = $('pvNextBtn')
  const pvPageInfo            = $('pvPageInfo')
  const pvZoomIn              = $('pvZoomIn')
  const pvZoomOut             = $('pvZoomOut')
  const pvZoomReset           = $('pvZoomReset')
  const pvZoomVal             = $('pvZoomVal')
  const studyWelcome          = $('studyWelcome')
  const englishCommentaryResults = $('englishCommentaryResults')
  const studyResults          = $('studyResults')
  const studyCurrentRef       = $('studyCurrentRef')
  const commentaryBookList    = $('commentaryBookList')
  const dictionaryLetterList  = $('dictionaryLetterList')
  const dictionaryMapList     = $('dictionaryMapList')
  const englishCommentaryList = $('englishCommentaryList')
  const studyNavCommentary    = $('studyNavCommentary')
  const studyNavDictionary    = $('studyNavDictionary')
  const studyNavEnglish       = $('studyNavEnglish')
  const studyPanelTitle       = $('studyPanelTitle')
  const studyVerseLink        = $('studyVerseLink')
  const studyEnglishSearch    = $('studyEnglishSearch')

  // Dictionary text panel refs
  const dictionaryTextPanel  = $('dictionaryTextPanel')
  const dictionaryText       = $('dictionaryText')
  const dictCurrentRef       = $('dictCurrentRef')
  const dictPageInfo         = $('dictPageInfo')
  const dictPrevBtn          = $('dictPrevBtn')
  const dictNextBtn          = $('dictNextBtn')
  const dictSearch           = $('dictSearch')

  // Dictionary state
  let _dictData         = null   // loaded amharic_dictionary.json
  let _dictCurrentPage  = 1      // currently displayed page number
  let _dictSearchActive = false  // true when showing search results

  // ── Helpers ──────────────────────────────────────────────────────────────
  function showPanel (which) {
    // which: 'viewer' | 'english' | 'welcome'
    if (pageViewer)             pageViewer.classList.toggle('hidden', which !== 'viewer')
    if (englishCommentaryResults) englishCommentaryResults.classList.toggle('hidden', which !== 'english')
    if (dictionaryTextPanel)    dictionaryTextPanel.classList.toggle('hidden', which !== 'dictionary')
    if (studyWelcome)           studyWelcome.classList.toggle('hidden', which !== 'welcome')
  }

  function showNavPanel (which) {
    // which: 'commentary' | 'dictionary' | 'english'
    if (studyNavCommentary) studyNavCommentary.classList.toggle('hidden', which !== 'commentary')
    if (studyNavDictionary) studyNavDictionary.classList.toggle('hidden', which !== 'dictionary')
    if (studyNavEnglish)    studyNavEnglish.classList.toggle('hidden', which !== 'english')
  }

  function padPage (n, width) {
    return String(n).padStart(width, '0')
  }

  function getPageFilename (collection, pageNum) {
    if (collection === 'amharic_commentary') {
      return `page_${padPage(pageNum, 4)}.jpg`
    }
    return `page_${padPage(pageNum, 3)}.jpg`
  }

  // ── Image loading ────────────────────────────────────────────────────────
  function loadPage (pageNum) {
    if (!window.holyBible || typeof window.holyBible.getPageImage !== 'function') {
      showWelcomeError('Image viewer is not available (preload bridge missing).')
      return
    }

    const filename = getPageFilename(sv.collection, pageNum)
    const result   = window.holyBible.getPageImage(sv.collection, filename)

    if (!result || !result.ok) {
      pageImage.alt = result ? result.error : 'Could not load page.'
      pageImage.src = ''
      updatePageInfo()
      return
    }

    pageImage.onload = () => {
      sv.naturalWidth = pageImage.naturalWidth
      applyZoom()
      pageScrollArea.scrollTop = 0
      pageScrollArea.scrollLeft = 0
    }
    pageImage.src = result.uri
    sv.currentPage = pageNum
    updatePageInfo()
  }

  function updatePageInfo () {
    if (pvPageInfo) pvPageInfo.textContent = `Page ${sv.currentPage} / ${sv.totalPages}`
    if (pvPrevBtn)  pvPrevBtn.disabled  = sv.currentPage <= 1
    if (pvNextBtn)  pvNextBtn.disabled  = sv.currentPage >= sv.totalPages
  }

  function applyZoom () {
    const w = Math.round(BASE_WIDTH * sv.zoom)
    pageImage.style.width = w + 'px'
    pageImage.style.height = 'auto'
    if (pvZoomVal) pvZoomVal.textContent = Math.round(sv.zoom * 100) + '%'
  }

  function zoomIn ()    { sv.zoom = Math.min(sv.zoomMax, sv.zoom + sv.zoomStep); applyZoom() }
  function zoomOut ()   { sv.zoom = Math.max(sv.zoomMin, sv.zoom - sv.zoomStep); applyZoom() }
  function zoomReset () { sv.zoom = 1.0; applyZoom() }

  function showWelcomeError (msg) {
    if (studyWelcome) {
      studyWelcome.querySelector('.study-welcome-sub').textContent = msg
      showPanel('welcome')
    }
  }

  // ── Drag to scroll ───────────────────────────────────────────────────────
  if (pageScrollArea) {
    let isDragging = false, startX = 0, startY = 0, scrollX = 0, scrollY = 0

    pageScrollArea.addEventListener('mousedown', e => {
      isDragging = true
      startX = e.clientX; startY = e.clientY
      scrollX = pageScrollArea.scrollLeft; scrollY = pageScrollArea.scrollTop
      pageScrollArea.style.cursor = 'grabbing'
      e.preventDefault()
    })
    document.addEventListener('mouseup', () => {
      isDragging = false
      if (pageScrollArea) pageScrollArea.style.cursor = 'grab'
    })
    document.addEventListener('mousemove', e => {
      if (!isDragging) return
      pageScrollArea.scrollLeft = scrollX - (e.clientX - startX)
      pageScrollArea.scrollTop  = scrollY - (e.clientY - startY)
    })

    // Pinch / ctrl+wheel zoom
    pageScrollArea.addEventListener('wheel', e => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault()
        if (e.deltaY < 0) zoomIn(); else zoomOut()
      }
    }, { passive: false })
  }

  // ── Toolbar events ────────────────────────────────────────────────────────
  if (pvPrevBtn)   pvPrevBtn.addEventListener('click',   () => { if (sv.currentPage > 1) loadPage(sv.currentPage - 1) })
  if (pvNextBtn)   pvNextBtn.addEventListener('click',   () => { if (sv.currentPage < sv.totalPages) loadPage(sv.currentPage + 1) })
  if (pvZoomIn)    pvZoomIn.addEventListener('click',    zoomIn)
  if (pvZoomOut)   pvZoomOut.addEventListener('click',   zoomOut)
  if (pvZoomReset) pvZoomReset.addEventListener('click', zoomReset)

  // Keyboard navigation when page viewer is active
  document.addEventListener('keydown', e => {
    if (sv.mode === 'english-commentary') return
    const pane = $('studyTab')
    if (pane && pane.classList.contains('hidden')) return
    if (e.target.matches('input, textarea, select')) return
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); if (sv.currentPage < sv.totalPages) loadPage(sv.currentPage + 1) }
    if (e.key === 'ArrowLeft'  || e.key === 'PageUp')   { e.preventDefault(); if (sv.currentPage > 1) loadPage(sv.currentPage - 1) }
    if (e.key === '+' || e.key === '=') zoomIn()
    if (e.key === '-')                   zoomOut()
    if (e.key === '0')                   zoomReset()
  })

  // ── Mode switching ────────────────────────────────────────────────────────
  $$('.study-mode').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.study-mode').forEach(b => b.classList.remove('active'))
      btn.classList.add('active')
      setMode(btn.dataset.studyMode)
    })
  })

  function setMode (mode) {
    sv.mode = mode
    if (mode === 'amharic-commentary') {
      sv.collection  = 'amharic_commentary'
      sv.totalPages  = 1763
      studyPanelTitle && (studyPanelTitle.textContent = 'Amharic Bible Commentary')
      showNavPanel('commentary')
      buildCommentaryBookList()
      showPanel('welcome')
    } else if (mode === 'amharic-dictionary') {
      sv.collection  = 'amharic_dictionary'
      sv.totalPages  = 287
      studyPanelTitle && (studyPanelTitle.textContent = 'Amharic Bible Dictionary')
      showNavPanel('dictionary')
      buildDictionaryLetterList()
      showPanel('welcome')
    } else if (mode === 'english-commentary') {
      studyPanelTitle && (studyPanelTitle.textContent = 'English Commentary (JFB)')
      showNavPanel('english')
      buildEnglishCommentaryList('')
      showPanel('english')
    }
  }

  // ── Commentary book list ─────────────────────────────────────────────────
  function buildCommentaryBookList () {
    if (!commentaryBookList) return
    commentaryBookList.innerHTML = ''
    const idx = loadCommentaryIndex()
    if (!idx) { commentaryBookList.innerHTML = '<div style="padding:10px;font-size:.8em;opacity:.6">Index not available</div>'; return }
    idx.bookPageStarts.forEach(entry => {
      const btn = document.createElement('button')
      btn.className   = 'study-nav-item'
      btn.textContent = entry.bookName
      btn.dataset.page = entry.pdf_page_1indexed
      btn.dataset.book = entry.book
      btn.addEventListener('click', () => {
        commentaryBookList.querySelectorAll('.study-nav-item').forEach(b => b.classList.remove('active'))
        btn.classList.add('active')
        sv.totalPages = idx.meta.totalPages
        openPageViewer(parseInt(btn.dataset.page, 10))
      })
      commentaryBookList.appendChild(btn)
    })
  }

  // ── Open commentary for a specific verse ─────────────────────────────────
  function openCommentaryForVerse (bookNum, chapterNum, verseNum, label) {
    const idx = loadCommentaryIndex()
    if (!idx) return

    const key = `${bookNum}:${chapterNum}:${verseNum}`
    let entry = idx.entries && idx.entries[key]

    if (!entry) {
      // Fall back to chapter start: find the nearest entry for this chapter
      const chapterEntries = Object.entries(idx.entries || {})
        .filter(([k]) => k.startsWith(`${bookNum}:${chapterNum}:`))
        .map(([, v]) => v)
        .sort((a, b) => a.page - b.page)
      entry = chapterEntries[0]
    }

    if (!entry) {
      // Fall back to book start
      const bookStart = idx.bookPageStarts.find(b => b.book === bookNum)
      if (bookStart) {
        entry = { page: bookStart.pdf_page_1indexed }
      }
    }

    if (!entry) return

    sv.openedFromVerse = { bookNum, chapterNum, verseNum, label }
    if (studyVerseLink) {
      studyVerseLink.textContent = label || `${bookNum}:${chapterNum}:${verseNum}`
      studyVerseLink.classList.remove('hidden')
    }

    // Switch mode to amharic-commentary
    $$('.study-mode').forEach(b => b.classList.remove('active'))
    const commentaryBtn = document.querySelector('[data-study-mode="amharic-commentary"]')
    if (commentaryBtn) commentaryBtn.classList.add('active')
    setMode('amharic-commentary')

    // Highlight the matching book in the nav list
    const bookStart = idx.bookPageStarts.find(b => b.book === bookNum)
    if (bookStart && commentaryBookList) {
      commentaryBookList.querySelectorAll('.study-nav-item').forEach(b => {
        b.classList.toggle('active', parseInt(b.dataset.book, 10) === bookNum)
      })
    }

    sv.totalPages = idx.meta.totalPages
    openPageViewer(entry.page)
  }

  // ── Dictionary letter list (text-based) ──────────────────────────────────
  function buildDictionaryLetterList () {
    if (!dictionaryLetterList) return
    dictionaryLetterList.innerHTML = ''
    const dict = loadDictionary()
    if (!dict) {
      dictionaryLetterList.innerHTML = '<div style="padding:10px;font-size:.8em;opacity:.6">Dictionary not available</div>'
      return
    }

    // Letter buttons
    Object.entries(dict.letterIndex).forEach(([letter, pages]) => {
      if (!pages.length) return
      const btn = document.createElement('button')
      btn.className     = 'study-nav-item'
      btn.textContent   = letter
      btn.dataset.pages = JSON.stringify(pages)
      btn.title         = pages.length + ' page(s)'
      btn.addEventListener('click', () => {
        dictionaryLetterList.querySelectorAll('.study-nav-item').forEach(b => b.classList.remove('active'))
        btn.classList.add('active')
        showDictionaryPage(pages[0])
      })
      dictionaryLetterList.appendChild(btn)
    })

    // Wire search input
    if (dictSearch) {
      dictSearch.addEventListener('input', () => {
        const q = dictSearch.value.trim()
        if (q.length >= 2) {
          searchDictionary(q)
        } else if (q.length === 0) {
          showPanel('welcome')
        }
      })
      dictSearch.addEventListener('keydown', e => {
        if (e.key === 'Enter' && dictSearch.value.trim()) searchDictionary(dictSearch.value.trim())
      })
    }

    // Wire prev/next page buttons
    if (dictPrevBtn) {
      dictPrevBtn.addEventListener('click', () => {
        if (_dictCurrentPage > (dict.meta.contentStartPage || 14)) showDictionaryPage(_dictCurrentPage - 1)
      })
    }
    if (dictNextBtn) {
      dictNextBtn.addEventListener('click', () => {
        if (_dictCurrentPage < dict.meta.totalPages) showDictionaryPage(_dictCurrentPage + 1)
      })
    }

    // Maps & Index section
    if (dictionaryMapList) {
      dictionaryMapList.innerHTML = ''

      const introBtn = document.createElement('button')
      introBtn.className   = 'study-nav-item'
      introBtn.textContent = '📄 መግቢያ / Introduction'
      introBtn.addEventListener('click', () => {
        dictionaryMapList.querySelectorAll('.study-nav-item').forEach(b => b.classList.remove('active'))
        introBtn.classList.add('active')
        showDictionaryPage(14)
      })
      dictionaryMapList.appendChild(introBtn)
    }
  }

  // ── English commentary list ──────────────────────────────────────────────
  function buildEnglishCommentaryList (query) {
    if (!englishCommentaryList) return
    englishCommentaryList.innerHTML = ''
    const idx = loadCommentaryIndex()
    if (!idx) return

    // Show book navigation
    idx.bookPageStarts.forEach(entry => {
      const btn = document.createElement('button')
      btn.className   = 'study-nav-item'
      btn.textContent = entry.bookName
      btn.dataset.book = entry.book
      btn.addEventListener('click', () => {
        englishCommentaryList.querySelectorAll('.study-nav-item').forEach(b => b.classList.remove('active'))
        btn.classList.add('active')
        renderEnglishCommentaryBook(parseInt(btn.dataset.book, 10), query)
      })
      englishCommentaryList.appendChild(btn)
    })
  }

  function renderEnglishCommentaryBook (bookNum, filterQuery) {
    const idx = loadEnglishCommentary()
    if (!idx || !idx.entries) {
      showPanel('welcome')
      return
    }

    const prefix    = `${bookNum}:`
    const entries   = Object.entries(idx.entries)
      .filter(([k]) => k.startsWith(prefix))
      .map(([, v]) => v)
      .slice(0, 200)  // cap for performance

    if (studyCurrentRef) {
      const bookName = idx.bookNames && idx.bookNames[bookNum] ? idx.bookNames[bookNum] : `Book ${bookNum}`
      studyCurrentRef.textContent = bookName + ' — English Commentary (JFB)'
    }

    if (studyResults) {
      studyResults.innerHTML = entries.length
        ? entries.map(e =>
          `<div class="study-result-item">
            <div class="sri-ref">${e.chapter ? e.chapter + ':' + e.verse : ''}</div>
            <div class="sri-text">${e.text || ''}</div>
          </div>`
        ).join('')
        : '<div style="padding:12px;opacity:.6">No entries found for this book.</div>'
    }

    showPanel('english')
  }

  if (studyEnglishSearch) {
    let searchTimer = null
    studyEnglishSearch.addEventListener('input', () => {
      clearTimeout(searchTimer)
      searchTimer = setTimeout(() => {
        // Filter current entries
        const q = studyEnglishSearch.value.trim().toLowerCase()
        const idx = loadEnglishCommentary()
        if (!idx || !idx.entries) return
        const entries = Object.values(idx.entries)
          .filter(e => !q || (e.text && e.text.toLowerCase().includes(q)))
          .slice(0, 100)
        if (studyResults) {
          studyResults.innerHTML = entries.length
            ? entries.map(e =>
              `<div class="study-result-item">
                <div class="sri-ref">${e.chapter ? e.chapter + ':' + e.verse : ''}</div>
                <div class="sri-text">${e.text || ''}</div>
              </div>`
            ).join('')
            : '<div style="padding:12px;opacity:.6">No results.</div>'
        }
        showPanel('english')
      }, 350)
    })
  }

  // ── Open page viewer ─────────────────────────────────────────────────────
  function openPageViewer (pageNum) {
    showPanel('viewer')
    sv.currentPage = Math.max(1, Math.min(pageNum, sv.totalPages))
    loadPage(sv.currentPage)
  }

  // ── Data loaders (cached) ─────────────────────────────────────────────────
  function loadCommentaryIndex () {
    if (sv.commentaryIndex) return sv.commentaryIndex
    if (!window.holyBible) return null
    const r = window.holyBible.readStudyJson('amharic_commentary_index.json')
    if (r && r.ok) sv.commentaryIndex = r.data
    return sv.commentaryIndex
  }

  function loadDictionaryIndex () {
    if (sv.dictionaryIndex) return sv.dictionaryIndex
    if (!window.holyBible) return null
    const r = window.holyBible.readStudyJson('amharic_dictionary_index.json')
    if (r && r.ok) sv.dictionaryIndex = r.data
    return sv.dictionaryIndex
  }

  // ── NEW: load full text dictionary ────────────────────────────────────────
  function loadDictionary () {
    if (_dictData) return _dictData
    if (!window.holyBible) return null
    const r = window.holyBible.readStudyJson('amharic_dictionary.json')
    if (r && r.ok) _dictData = r.data
    return _dictData
  }

  // Show a single dictionary page by page number
  function showDictionaryPage (pageNum) {
    const dict = loadDictionary()
    if (!dict) {
      if (dictionaryText) dictionaryText.textContent = 'Dictionary data could not be loaded.'
      showPanel('dictionary')
      return
    }
    const totalPages = dict.meta.totalPages
    const page       = dict.pages[String(pageNum)]
    _dictCurrentPage  = pageNum
    _dictSearchActive = false

    if (dictCurrentRef) dictCurrentRef.textContent = 'የመጽሐፍ ቅዱስ መዝገበ ቃሳት — ገጽ ' + pageNum
    if (dictPageInfo)   dictPageInfo.textContent   = 'Page ' + pageNum + ' / ' + totalPages
    if (dictPrevBtn)    dictPrevBtn.disabled = pageNum <= dict.meta.contentStartPage
    if (dictNextBtn)    dictNextBtn.disabled = pageNum >= totalPages

    if (dictionaryText) {
      dictionaryText.textContent = (page && page.text) ? page.text : '(ይህ ገጽ ጽሑፍ አልተገኘም)'
      dictionaryText.scrollTop = 0
    }

    // Highlight active letter in sidebar
    if (dictionaryLetterList) {
      dictionaryLetterList.querySelectorAll('.study-nav-item').forEach(b => {
        const pages = JSON.parse(b.dataset.pages || '[]')
        b.classList.toggle('active', pages.includes(pageNum))
      })
    }
    showPanel('dictionary')
  }

  // Search dictionary text across all pages
  function searchDictionary (query) {
    const dict = loadDictionary()
    if (!dict || !query.trim()) { showDictionaryPage(_dictCurrentPage); return }
    const q   = query.trim()
    const ql  = q.toLowerCase()
    _dictSearchActive = true

    const matches = []
    for (const [pn, page] of Object.entries(dict.pages)) {
      if (page.text && page.text.toLowerCase().includes(ql)) {
        matches.push({ pageNum: parseInt(pn, 10), text: page.text })
      }
    }

    if (dictCurrentRef) dictCurrentRef.textContent = 'ፍለጋ: ' + q + (matches.length ? ' — ' + matches.length + ' ገጽ' : '')
    if (dictPageInfo)   dictPageInfo.textContent   = matches.length + ' result(s)'

    if (!dictionaryText) { showPanel('dictionary'); return }

    if (!matches.length) {
      dictionaryText.innerHTML = '<div class="dict-no-result">ምንም ውጤት አልተገኘም — No results found for "' + q + '"</div>'
      showPanel('dictionary')
      return
    }

    const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    const re  = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'), 'gi')
    dictionaryText.innerHTML = matches.slice(0, 5).map(m => {
      const hi = esc(m.text).replace(re, w => '<mark>' + w + '</mark>')
      return '<div class="dict-search-result"><div class="dict-result-page">ገጽ ' + m.pageNum + '</div>' +
             '<div class="dict-text-pre">' + hi + '</div>' +
             '<button class="pv-btn dict-goto-btn" data-page="' + m.pageNum + '">ክፈት / Open page</button></div>'
    }).join('')

    dictionaryText.querySelectorAll('.dict-goto-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (dictSearch) dictSearch.value = ''
        showDictionaryPage(parseInt(btn.dataset.page, 10))
      })
    })
    showPanel('dictionary')
  }

  function loadEnglishCommentary () {
    if (sv.englishCommentary) return sv.englishCommentary
    if (!window.holyBible) return null
    const r = window.holyBible.readStudyJson('english_commentary.json')
    if (r && r.ok) sv.englishCommentary = r.data
    return sv.englishCommentary
  }

  // ── Public API (accessed from renderer.js) ────────────────────────────────
  window.StudyViewer = {
    _initialised: false,
    openCommentaryForVerse,
    setMode,
    openPageViewer
  }

  // ── Init ──────────────────────────────────────────────────────────────────
  showPanel('welcome')
  showNavPanel('commentary')
  buildCommentaryBookList()

})()
