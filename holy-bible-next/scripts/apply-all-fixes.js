'use strict'
// Apply all renderer.js changes using regex (robust against formatting)
const fs = require('fs')
const filePath = 'd:/Gihon/holy-bible/holy-bible-next/src/renderer.js'
let content = fs.readFileSync(filePath, 'utf8')
let changed = 0

// ── 1. Replace the locations-mode block in renderMaps ──────────────────────
const locBlockRe = /if \(mode === 'locations' \|\| mode === 'gallery'\) \{[\s\S]*?\n  \}/
if (locBlockRe.test(content)) {
  content = content.replace(locBlockRe, `if (mode === 'locations' || mode === 'gallery') {
    status.textContent = catalog.locations.length + ' biblical locations - click to view photos & maps'
    renderLocationGrid(catalog, results)
    return
  }`)
  changed++
  console.log('OK: maps locations block replaced')
} else console.log('SKIP: locations block')

// ── 2. Replace renderLocationList function entirely ─────────────────────────
const locListStart = content.indexOf('function renderLocationList')
if (locListStart !== -1) {
  // Find the end: the closing of the function — locate "// Fullscreen image lightbox" and go back to the function's final "}"
  const fsIdx = content.indexOf('// Fullscreen image lightbox')
  if (fsIdx === -1) { console.error('FAIL: fullscreen marker'); process.exit(1) }
  // The function ends just before that comment (minus blank line)
  let endIdx = fsIdx
  // Walk back over trailing whitespace/newline
  while (endIdx > locListStart && /\s/.test(content[endIdx-1])) endIdx--
  // Now content[endIdx-1] should be '}' of the function

  const NEW_GRID = `function renderLocationGrid (catalog, container) {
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
    document.body.appendChild(overlay)
    overlay.addEventListener('click', function(e) {
      if (e.target === overlay) overlay.classList.add('hidden')
    })
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') { var o = $('locDetailOverlay'); if (o) o.classList.add('hidden') }
      if (e.key === 'ArrowLeft')  { if (_detailLocIndex > 0) { _detailLocIndex--; showLocationDetail() } }
      if (e.key === 'ArrowRight') { if (_detailLocIndex < _detailLocList.length - 1) { _detailLocIndex++; showLocationDetail() } }
    })
  }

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

`

  content = content.slice(0, locListStart) + NEW_GRID + content.slice(endIdx)
  changed++
  console.log('OK: renderLocationList replaced with grid + detail overlay')
} else console.log('SKIP: renderLocationList not found')

// ── 3. Wire language toggle buttons in INIT ─────────────────────────────────
if (content.includes('applyUserSettings()\ninitBgImage()')) {
  content = content.replace(
    'applyUserSettings()\ninitBgImage()',
    `applyUserSettings()
;(function setupLangToggle() {
  var en = $('langOptEn'), am = $('langOptAm')
  if (!en || !am) return
  function refresh() {
    var cur = window.HolyBibleI18n.getLang()
    en.classList.toggle('active', cur !== 'am')
    am.classList.toggle('active', cur === 'am')
  }
  refresh()
  en.addEventListener('click', function() { window.HolyBibleI18n.setLang('en'); refresh() })
  am.addEventListener('click', function() { window.HolyBibleI18n.setLang('am'); refresh() })
})()
initBgImage()`
  )
  changed++
  console.log('OK: language toggle wired in INIT')
} else console.log('SKIP: applyUserSettings marker')

// ── 4. Fix daily verse buttons ──────────────────────────────────────────────
const readBtnRe = /id="dvReadBtn">[^<]*/
if (readBtnRe.test(content)) {
  content = content.replace(readBtnRe, 'id="dvReadBtn">Read chapter')
  content = content.replace(/id="dvDismissBtn">[^<]*/, 'id="dvDismissBtn">Close')
  changed++
  console.log('OK: daily verse buttons fixed')
} else console.log('SKIP: daily verse buttons')

// ── 5. Fix BG_IMAGES to use IPC (bundled assets) ─────────────────────────────
const bgRe = /const BG_IMAGES = BG_IMAGE_FILENAMES\.map\(filename => \{[\s\S]*?\}\)/
if (bgRe.test(content)) {
  content = content.replace(bgRe, `const BG_IMAGES = BG_IMAGE_FILENAMES.map(function(filename) {
  if (window.holyBible && typeof window.holyBible.getPageImage === 'function') {
    var r = window.holyBible.getPageImage('bible_images', filename)
    if (r && r.ok) return r.uri
  }
  return 'assets/bible-images/' + filename
})`)
  changed++
  console.log('OK: BG_IMAGES uses IPC bundled path')
} else console.log('SKIP: BG_IMAGES')

// ── 6. Fix SHARE_BG_IMAGES to alias BG_IMAGES ────────────────────────────────
const shareRe = /const SHARE_BG_IMAGES = \[[\s\S]*?\]/
if (shareRe.test(content)) {
  content = content.replace(shareRe, 'const SHARE_BG_IMAGES = BG_IMAGES')
  changed++
  console.log('OK: SHARE_BG_IMAGES aliases BG_IMAGES')
} else console.log('SKIP: SHARE_BG_IMAGES')

fs.writeFileSync(filePath, content, 'utf8')
console.log('Total changes: ' + changed)
