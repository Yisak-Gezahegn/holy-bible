


const { app, BrowserWindow, Menu, ipcMain } = require('electron')
const { clipboard } = require('electron')
const path = require('path')
const fs   = require('fs')
const crypto = require('crypto')
const { dialog } = require('electron')
const userData = require('./src/core/user-data')
const backup = require('./src/core/backup')

const DATA_DIR = path.join(__dirname, 'data')
const ALLOWED_BIBLE_FILES = new Set([
  'en_kjv.json',
  'en_niv.json',
  'amharic_nasv.json',
  'amharic_nst.json',
  'amharic_bible.json',
  'oromo_kw.json',
  'guji.json',
  'sidamo.json',
  'somali.json',
  'wolayita.json',
  'dawro.json'
])
const STUDY_DATA_DIR = path.join(DATA_DIR, 'study')
const ALLOWED_STUDY_FILES = new Set([
  'amharic_dictionary_index.json',
  'amharic_dictionary.json',
  'amharic_commentary_index.json',
  'amharic_commentary_text.json',
  'english_commentary.json',
  'offline_maps_catalog.json',
  'cross_references.json'
])

// ── Resource image path resolution ──────────────────────────────────────────
// Works in dev (repo sibling) AND in the installed .exe (app.getAppPath()
// returns the real on-disk directory, not the asar-internal path).
// Bible images + map images are bundled in assets/ so they always work.
// Commentary/dictionary pages stay on disk at the Resource1 location.
function getAppDir () {
  try { return app.getAppPath() } catch (_) { return __dirname }
}

function resolveResourceDir () {
  const appDir  = getAppDir()
  const sibling = path.join(appDir, '..', 'Resource1')
  if (fs.existsSync(sibling)) return sibling
  try {
    const exeDir = path.dirname(process.execPath)
    const candidates = [
      path.join(exeDir, 'Resource1'),
      path.join(exeDir, '..', 'Resource1'),
      path.join(exeDir, '..', '..', 'Resource1')
    ]
    for (const c of candidates) if (fs.existsSync(c)) return c
  } catch (_) {}
  return sibling
}

const RESOURCE1_IMAGE_DIRS = {
  // All image collections are bundled in assets/ so the .exe stands alone.
  // Fallback to the Resource1 folder on disk if assets are missing (dev mode).
  'amharic_commentary': function () {
    const bundled = path.join(getAppDir(), 'assets', 'commentary-pages')
    if (fs.existsSync(path.join(bundled, 'page_0001.jpg'))) return bundled
    return path.join(resolveResourceDir(), 'Comentary', 'amharic_commentary', 'pages')
  },
  'amharic_dictionary': function () {
    const bundled = path.join(getAppDir(), 'assets', 'dictionary-pages')
    if (fs.existsSync(path.join(bundled, 'page_001.jpg'))) return bundled
    return path.join(resolveResourceDir(), 'amharic_dictionary', 'pages')
  },
  'map_image':    function () {
    const bundled = path.join(getAppDir(), 'assets', 'map-images')
    if (fs.existsSync(bundled)) return bundled
    return path.join(resolveResourceDir(), 'map_image')
  },
  'bible_images': function () {
    const bundled = path.join(getAppDir(), 'assets', 'bible-images')
    if (fs.existsSync(bundled)) return bundled
    return path.join(resolveResourceDir(), 'Images')
  }
}

function resolveIcon () {
  const candidates = [
    path.join(__dirname, 'assets', 'icon.ico'),
    path.join(__dirname, 'assets', 'icon.png')
  ]
  return candidates.find(p => fs.existsSync(p)) || undefined
}

function createWindow() {
  Menu.setApplicationMenu(null)   // remove native menu bar

  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    icon: resolveIcon(),
    title: 'Holy Bible — መጽሐፍ ቅዱስ | Macaafa Qulquulu',
    webPreferences: {
      preload: path.join(__dirname, 'src', 'preload', 'index.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      devTools: false
    }
  })

  win.loadFile('src/index.html')
}

ipcMain.on('bible:read-json', (event, filename) => {
  if (typeof filename !== 'string' || !ALLOWED_BIBLE_FILES.has(filename)) {
    event.returnValue = { ok: false, error: 'Invalid Bible data file.' }
    return
  }

  const filePath = path.join(DATA_DIR, filename)
  try {
    let text = fs.readFileSync(filePath, 'utf-8')
    if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1)
    event.returnValue = { ok: true, data: JSON.parse(text) }
  } catch (error) {
    event.returnValue = { ok: false, error: 'Bible data could not be loaded.' }
  }
})

ipcMain.on('study:read-json', (event, filename) => {
  if (typeof filename !== 'string' || !ALLOWED_STUDY_FILES.has(filename)) {
    event.returnValue = { ok: false, error: 'Invalid study resource.' }
    return
  }
  try {
    const filePath = filename === 'offline_maps_catalog.json'
      ? path.join(DATA_DIR, filename)
      : path.join(STUDY_DATA_DIR, filename)
    let text = fs.readFileSync(filePath, 'utf-8')
    if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1)
    event.returnValue = { ok: true, data: JSON.parse(text) }
  } catch (_) {
    event.returnValue = { ok: false, error: 'Study resource could not be loaded.' }
  }
})

// Page/bundled image handler
// Returns a file:// URI for an image so the renderer can display it.
ipcMain.on('resource1:page-image', (event, { collection, filename }) => {
  if (typeof collection !== 'string' || typeof filename !== 'string') {
    event.returnValue = { ok: false, error: 'Invalid request.' }
    return
  }
  const dirResolver = RESOURCE1_IMAGE_DIRS[collection]
  if (typeof dirResolver !== 'function') {
    event.returnValue = { ok: false, error: 'Unknown image collection.' }
    return
  }
  if (!/^[\w\- .]+\.(jpg|jfif|png|webp)$/i.test(filename)) {
    event.returnValue = { ok: false, error: 'Invalid image filename.' }
    return
  }
  const baseDir   = dirResolver()
  const imagePath = path.join(baseDir, filename)
  const normalBase  = path.normalize(baseDir)
  const normalImage = path.normalize(imagePath)
  if (!normalImage.startsWith(normalBase + path.sep) && normalImage !== normalBase) {
    event.returnValue = { ok: false, error: 'Path not allowed.' }
    return
  }
  if (!fs.existsSync(imagePath)) {
    event.returnValue = { ok: false, error: 'Image not found: ' + filename }
    return
  }
  event.returnValue = { ok: true, uri: 'file://' + imagePath.replace(/\\/g, '/') }
})

ipcMain.on('clipboard:write-text', (event, text) => {
  if (typeof text !== 'string' || text.length > 100000) {
    event.returnValue = { ok: false, error: 'Invalid clipboard text.' }
    return
  }
  try {
    clipboard.writeText(text)
    event.returnValue = { ok: true }
  } catch (_) {
    event.returnValue = { ok: false, error: 'The selected text could not be copied.' }
  }
})

function checksumForData(data) {
  return crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex')
}

ipcMain.on('app:get-path', (event) => {
  try { event.returnValue = app.getAppPath() } catch (_) { event.returnValue = '' }
})

ipcMain.on('backup:create', (event, envelope) => {
  const validationError = backup.validateEnvelope(envelope, false)
  if (validationError) {
    event.returnValue = { ok: false, error: validationError }
    return
  }
  if (!envelope.data || JSON.stringify(envelope).length > backup.MAX_BACKUP_BYTES) {
    event.returnValue = { ok: false, error: 'Backup is too large.' }
    return
  }

  const normalizedData = userData.migrateUserData(envelope.data)
  const completed = {
    format: backup.BACKUP_FORMAT,
    formatVersion: backup.BACKUP_FORMAT_VERSION,
    createdAt: envelope.createdAt,
    appVersion: envelope.appVersion,
    data: normalizedData,
    checksum: checksumForData(normalizedData)
  }

  const target = dialog.showSaveDialogSync({
    title: 'Create Holy Bible Backup',
    defaultPath: `holy-bible-backup-${new Date().toISOString().slice(0, 10)}.json`,
    filters: [{ name: 'Holy Bible Backup', extensions: ['json'] }]
  })
  if (!target) {
    event.returnValue = { ok: false, cancelled: true }
    return
  }

  const temporaryPath = target + '.tmp'
  try {
    fs.writeFileSync(temporaryPath, JSON.stringify(completed, null, 2), { encoding: 'utf8', mode: 0o600 })
    fs.renameSync(temporaryPath, target)
    event.returnValue = { ok: true, path: target }
  } catch (_) {
    try { fs.rmSync(temporaryPath, { force: true }) } catch (_) {}
    event.returnValue = { ok: false, error: 'Backup could not be written.' }
  }
})

ipcMain.on('backup:restore', (event) => {
  const selected = dialog.showOpenDialogSync({
    title: 'Restore Holy Bible Backup',
    filters: [{ name: 'Holy Bible Backup', extensions: ['json'] }],
    properties: ['openFile']
  })
  if (!selected || selected.length !== 1) {
    event.returnValue = { ok: false, cancelled: true }
    return
  }

  try {
    const stats = fs.statSync(selected[0])
    if (!stats.isFile() || stats.size > backup.MAX_BACKUP_BYTES) {
      event.returnValue = { ok: false, error: 'Backup file is missing or too large.' }
      return
    }
    const envelope = JSON.parse(fs.readFileSync(selected[0], 'utf8'))
    const validationError = backup.validateEnvelope(envelope)
    if (validationError) {
      event.returnValue = { ok: false, error: validationError }
      return
    }
    const normalizedData = userData.migrateUserData(envelope.data)
    if (checksumForData(normalizedData) !== envelope.checksum) {
      event.returnValue = { ok: false, error: 'Backup checksum does not match. The file may be damaged.' }
      return
    }
    event.returnValue = { ok: true, data: normalizedData }
  } catch (_) {
    event.returnValue = { ok: false, error: 'Backup could not be read or is invalid JSON.' }
  }
})

app.whenReady().then(() => {
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
