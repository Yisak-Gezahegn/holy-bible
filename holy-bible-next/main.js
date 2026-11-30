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
  'amharic_bible.json',
  'en_kjv.json',
  'en_niv.json',
  'oromo_bible.json'
])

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
