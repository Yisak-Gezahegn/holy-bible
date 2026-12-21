;(function () {
  'use strict'

  // ── State ────────────────────────────────────────────────────────────────
  const sv = {
    mode: 'amharic-commentary',   // 'amharic-commentary' | 'amharic-dictionary' | 'english-commentary'
    commentaryIndex: null,
    commentaryText: null,
    englishCommentary: null
  }

  // Shared text panel currently shows one of these datasets
  let _textKind = 'commentary'   // 'commentary' | 'dictionary'
  let _textPage = 1              // page number currently displayed in the text panel

  // ── DOM refs ─────────────────────────────────────────────────────────────
  function $  (id) { return document.getElementById(id) }
  function $$ (sel) { return document.querySelectorAll(sel) }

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
  const studyEnglishSearch    = $('studyEnglishSearch')

  // Shared text panel (commentary + dictionary)
  const textPanel            = $('dictionaryTextPanel')
  const textBody             = $('dictionaryText')
  const textRef              = $('dictCurrentRef')
  const textPageInfo         = $('dictPageInfo')
  const textPrevBtn          = $('dictPrevBtn')
  const textNextBtn          = $('dictNextBtn')
  const dictSearch           = $('dictSearch')

  let _dictData = null   // loaded amharic_dictionary.json

  // ── Helpers ──────────────────────────────────────────────────────────────
  // which: 'text' | 'english' | 'welcome'
  function showPanel (which) {
    if (textPanel)                textPanel.classList.toggle('hidden', which !== 'text')
    if (englishCommentaryResults) englishCommentaryResults.classList.toggle('hidden', which !== 'english')
    if (studyWelcome)             studyWelcome.classList.toggle('hidden', which !== 'welcome')
  }

  // which: 'commentary' | 'dictionary' | 'english'
  function showNavPanel (which) {
    if (studyNavCommentary) studyNavCommentary.classList.toggle('hidden', which !== 'commentary')
    if (studyNavDictionary) studyNavDictionary.classList.toggle('hidden', which !== 'dictionary')
    if (studyNavEnglish)    studyNavEnglish.classList.toggle('hidden', which !== 'english')
  }

  function setActive (listEl, activeBtn) {
    if (!listEl) return
    listEl.querySelectorAll('.study-nav-item').forEach(b => b.classList.remove('active'))
    if (activeBtn) activeBtn.classList.add('active')
  }

  // ── Text panel rendering ─────────────────────────────────────────────────
  function showTextPage (pageNum) {
    if (_textKind === 'commentary') showCommentaryPage(pageNum)
    else                            showDictionaryPage(pageNum)
  }

  function stepTextPage (delta) {
    showTextPage(_textPage + delta)
  }

  // ── Commentary (text-based) ──────────────────────────────────────────────
  function commentaryPagesMeta () {
    const text = loadCommentaryText()
    const total = (text && text.meta && text.meta.totalPages) || 1763
    let min = 4
    const idx = loadCommentaryIndex()
    if (idx && Array.isArray(idx.bookPageStarts) && idx.bookPageStarts.length) {
      min = Math.min(...idx.bookPageStarts.map(b => b.pdf_page_1indexed))
    }
    return { min, total }
  }

  function buildCommentaryBookList () {
    if (!commentaryBookList) return
    commentaryBookList.innerHTML = ''
    const idx = loadCommentaryIndex()
    if (!idx || !Array.isArray(idx.bookPageStarts)) {
      commentaryBookList.innerHTML = '<div style="padding:10px;font-size:.8em;opacity:.6">Index not available</div>'
      return
    }
    idx.bookPageStarts.forEach(entry => {
      const btn = document.createElement('button')
      btn.className    = 'study-nav-item'
      btn.textContent  = entry.bookName
      btn.dataset.page = entry.pdf_page_1indexed
      btn.dataset.book = entry.book
      btn.addEventListener('click', () => {
        setActive(commentaryBookList, btn)
        showCommentaryPage(parseInt(btn.dataset.page, 10), entry.bookName)
      })
      commentaryBookList.appendChild(btn)
    })
  }

  function showCommentaryPage (pageNum, bookName) {
    const text = loadCommentaryText()
    const { min, total } = commentaryPagesMeta()
    _textKind = 'commentary'
    _textPage = Math.max(min, Math.min(pageNum, total))

    if (textRef)      textRef.textContent      = (bookName ? bookName + ' — ' : '') + 'Amharic Bible Commentary'
    if (textPageInfo) textPageInfo.textContent = 'Page ' + _textPage + ' / ' + total
    if (textPrevBtn)  textPrevBtn.disabled     = _textPage <= min
    if (textNextBtn)  textNextBtn.disabled     = _textPage >= total

    const page = text && text.pages && text.pages[String(_textPage)]
    if (textBody) {
      textBody.textContent = (page && page.text) ? page.text : '(ይህ ገጽ ጽሑፍ አልተገኘም)'
      textBody.scrollTop = 0
    }
    showPanel('text')
  }

  // ── Dictionary (text-based) ──────────────────────────────────────────────
  function buildDictionaryLetterList () {
    if (!dictionaryLetterList) return
    dictionaryLetterList.innerHTML = ''
    const dict = loadDictionary()
    if (!dict || !dict.letterIndex) {
      dictionaryLetterList.innerHTML = '<div style="padding:10px;font-size:.8em;opacity:.6">Dictionary not available</div>'
      return
    }

    Object.entries(dict.letterIndex).forEach(([letter, pages]) => {
      if (!pages || !pages.length) return
      const btn = document.createElement('button')
      btn.className    = 'study-nav-item'
      btn.textContent  = letter
      btn.dataset.pages = JSON.stringify(pages)
      btn.title        = pages.length + ' page(s)'
      btn.addEventListener('click', () => {
        setActive(dictionaryLetterList, btn)
        showDictionaryPage(pages[0])
      })
      dictionaryLetterList.appendChild(btn)
    })

    // Maps & Index section
    if (dictionaryMapList) {
      dictionaryMapList.innerHTML = ''
      const introBtn = document.createElement('button')
      introBtn.className   = 'study-nav-item'
      introBtn.textContent = '📄 መግቢያ / Introduction'
      introBtn.addEventListener('click', () => {
        setActive(dictionaryMapList, introBtn)
        showDictionaryPage(14)
      })
      dictionaryMapList.appendChild(introBtn)
    }
  }

  function showDictionaryPage (pageNum) {
    const dict = loadDictionary()
    if (!dict) {
      if (textBody) textBody.textContent = 'Dictionary data could not be loaded.'
      showPanel('text')
      return
    }
    const total = dict.meta.totalPages
    const min   = dict.meta.contentStartPage || 14
    _textKind = 'dictionary'
    _textPage = Math.max(min, Math.min(pageNum, total))

    const page = dict.pages[String(_textPage)]

    if (textRef)      textRef.textContent      = 'የመጽሐፍ ቅዱስ መዝገበ ቃሳት — ገጽ ' + _textPage
    if (textPageInfo) textPageInfo.textContent = 'Page ' + _textPage + ' / ' + total
    if (textPrevBtn)  textPrevBtn.disabled     = _textPage <= min
    if (textNextBtn)  textNextBtn.disabled     = _textPage >= total

    if (textBody) {
      textBody.textContent = (page && page.text) ? page.text : '(ይህ ገጽ ጽሑፍ አልተገኘም)'
      textBody.scrollTop = 0
    }

    if (dictionaryLetterList) {
      dictionaryLetterList.querySelectorAll('.study-nav-item').forEach(b => {
        const pages = JSON.parse(b.dataset.pages || '[]')
        b.classList.toggle('active', pages.includes(_textPage))
      })
    }
    showPanel('text')
  }

  function searchDictionary (query) {
    const dict = loadDictionary()
    if (!dict || !query.trim()) { showDictionaryPage(_textPage); return }
    const q  = query.trim()
    const ql = q.toLowerCase()
    _textKind = 'dictionary'

    const matches = []
    for (const [pn, page] of Object.entries(dict.pages)) {
      if (page.text && page.text.toLowerCase().includes(ql)) {
        matches.push({ pageNum: parseInt(pn, 10), text: page.text })
      }
    }

    if (textRef)      textRef.textContent      = 'ፍለጋ: ' + q + (matches.length ? ' — ' + matches.length + ' ገጽ' : '')
    if (textPageInfo) textPageInfo.textContent = matches.length + ' result(s)'

    if (!textBody) { showPanel('text'); return }

    if (!matches.length) {
      textBody.innerHTML = '<div class="dict-no-result">ምንም ውጤት አልተገኘም — No results found for "' + q + '"</div>'
      showPanel('text')
      return
    }

    const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    const re  = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
    textBody.innerHTML = matches.slice(0, 5).map(m => {
      const hi = esc(m.text).replace(re, w => '<mark>' + w + '</mark>')
      return '<div class="dict-search-result"><div class="dict-result-page">ገጽ ' + m.pageNum + '</div>' +
             '<div class="dict-text-pre">' + hi + '</div>' +
             '<button class="pv-btn dict-goto-btn" data-page="' + m.pageNum + '">ክፈት / Open page</button></div>'
    }).join('')

    textBody.querySelectorAll('.dict-goto-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (dictSearch) dictSearch.value = ''
        showDictionaryPage(parseInt(btn.dataset.page, 10))
      })
    })
    showPanel('text')
  }

  // ── English commentary ───────────────────────────────────────────────────
  function buildEnglishCommentaryList () {
    if (!englishCommentaryList) return
    englishCommentaryList.innerHTML = ''
    const idx = loadCommentaryIndex()
    if (!idx || !Array.isArray(idx.bookPageStarts)) return

    idx.bookPageStarts.forEach(entry => {
      const btn = document.createElement('button')
      btn.className    = 'study-nav-item'
      btn.textContent  = entry.bookName
      btn.dataset.book = entry.book
      btn.addEventListener('click', () => {
        setActive(englishCommentaryList, btn)
        renderEnglishCommentaryBook(parseInt(btn.dataset.book, 10))
      })
      englishCommentaryList.appendChild(btn)
    })
  }

  function renderEnglishCommentaryBook (bookNum) {
    const data = loadEnglishCommentary()
    if (!data || !data.entries) { showPanel('welcome'); return }

    const prefix  = `${bookNum}:`
    const entries = Object.entries(data.entries)
      .filter(([k]) => k.startsWith(prefix))
      .map(([, v]) => v)
      .slice(0, 200)

    if (studyCurrentRef) {
      const bookName = data.bookNames && data.bookNames[bookNum] ? data.bookNames[bookNum] : `Book ${bookNum}`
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
        const q   = studyEnglishSearch.value.trim().toLowerCase()
        const data = loadEnglishCommentary()
        if (!data || !data.entries) return
        const entries = Object.values(data.entries)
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

  // ── Text panel toolbar ───────────────────────────────────────────────────
  if (textPrevBtn) textPrevBtn.addEventListener('click', () => stepTextPage(-1))
  if (textNextBtn) textNextBtn.addEventListener('click', () => stepTextPage(+1))

  if (dictSearch) {
    dictSearch.addEventListener('input', () => {
      const q = dictSearch.value.trim()
      if (q.length >= 2) searchDictionary(q)
      else if (q.length === 0) showPanel('welcome')
    })
    dictSearch.addEventListener('keydown', e => {
      if (e.key === 'Enter' && dictSearch.value.trim()) searchDictionary(dictSearch.value.trim())
    })
  }

  // ── Data loaders (cached) ─────────────────────────────────────────────────
  function loadCommentaryIndex () {
    if (sv.commentaryIndex) return sv.commentaryIndex
    if (!window.holyBible) return null
    const r = window.holyBible.readStudyJson('amharic_commentary_index.json')
    if (r && r.ok) sv.commentaryIndex = r.data
    return sv.commentaryIndex
  }

  function loadCommentaryText () {
    if (sv.commentaryText) return sv.commentaryText
    if (!window.holyBible) return null
    const r = window.holyBible.readStudyJson('amharic_commentary_text.json')
    if (r && r.ok) sv.commentaryText = r.data
    return sv.commentaryText
  }

  function loadDictionary () {
    if (_dictData) return _dictData
    if (!window.holyBible) return null
    const r = window.holyBible.readStudyJson('amharic_dictionary.json')
    if (r && r.ok) _dictData = r.data
    return _dictData
  }

  function loadEnglishCommentary () {
    if (sv.englishCommentary) return sv.englishCommentary
    if (!window.holyBible) return null
    const r = window.holyBible.readStudyJson('english_commentary.json')
    if (r && r.ok) sv.englishCommentary = r.data
    return sv.englishCommentary
  }

  // ── Mode switching ────────────────────────────────────────────────────────
  function setMode (mode) {
    sv.mode = mode
    $$('.study-mode').forEach(b => b.classList.toggle('active', b.dataset.studyMode === mode))

    if (mode === 'amharic-dictionary') {
      studyPanelTitle && (studyPanelTitle.textContent = 'Amharic Bible Dictionary')
      showNavPanel('dictionary')
      buildDictionaryLetterList()
      showPanel('welcome')
    } else if (mode === 'english-commentary') {
      studyPanelTitle && (studyPanelTitle.textContent = 'English Commentary (JFB)')
      showNavPanel('english')
      buildEnglishCommentaryList()
      showPanel('english')
    } else {
      studyPanelTitle && (studyPanelTitle.textContent = 'Amharic Bible Commentary')
      showNavPanel('commentary')
      buildCommentaryBookList()
      showPanel('welcome')
    }
  }

  $$('.study-mode').forEach(btn => {
    btn.addEventListener('click', () => setMode(btn.dataset.studyMode))
  })

  // ── Public API (accessed from renderer.js) ────────────────────────────────
  window.StudyViewer = {
    _initialised: false,
    setMode
  }

  // ── Init ──────────────────────────────────────────────────────────────────
  showPanel('welcome')
  showNavPanel('commentary')
  buildCommentaryBookList()

})()
