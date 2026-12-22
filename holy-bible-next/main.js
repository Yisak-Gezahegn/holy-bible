


const { app, BrowserWindow, Menu, ipcMain } = require('electron')
const { clipboard, shell, dialog } = require('electron')
const path = require('path')
const fs   = require('fs')
const https = require('https')
const crypto = require('crypto')
const { spawn } = require('child_process')
const userData = require('./src/core/user-data')
const backup = require('./src/core/backup')

// Must match build.appId so the running process groups with the NSIS
// shortcuts (which set this same AppUserModelID) on the Windows taskbar.
const APP_USER_MODEL_ID = 'com.holybible.app'

if (process.platform === 'win32') {
  app.setAppUserModelId(APP_USER_MODEL_ID)
}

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
  // Bundled in assets/ so the .exe stands alone.
  // Fallback to the Resource1 folder on disk if assets are missing (dev mode).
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

ipcMain.on('app:get-version', (event) => {
  try { event.returnValue = app.getVersion() } catch (_) { event.returnValue = 'unknown' }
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

// ── In-app auto-update ───────────────────────────────────────────────────────
// Checks GitHub Releases once at startup, announces a newer version to the user,
// and only on their explicit action downloads the installer, verifies its
// integrity (SHA-256), then launches it and restarts. Updates are never forced.
// Uses only Node built-ins — no additional runtime dependency.
const GITHUB_OWNER     = 'Yisak-Gezahegn'
const GITHUB_REPO      = 'holy-bible'
const GITHUB_RELEASES_API = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest`
const GITHUB_RELEASES_URL = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases`
const CURRENT_VERSION  = app.getVersion()          // from package.json
const MAX_UPDATE_BYTES = 600 * 1024 * 1024         // ~600 MB safety cap on downloads
const USER_AGENT       = 'HolyBible/' + CURRENT_VERSION

let _pendingUpdate      = null   // metadata for the announced release
let _downloadedInstaller = null  // absolute path of a verified installer, if any

function compareVersions (a, b) {
  // Returns positive if a > b, negative if a < b, 0 if equal
  const pa = a.replace(/^v/, '').split('.').map(Number)
  const pb = b.replace(/^v/, '').split('.').map(Number)
  for (let i = 0; i < 3; i++) {
    const diff = (pa[i] || 0) - (pb[i] || 0)
    if (diff !== 0) return diff
  }
  return 0
}

// Fetch a URL as a string, following redirects, with a byte cap. HTTPS only.
function fetchText (url, maxBytes, redirectsLeft) {
  if (redirectsLeft === undefined) redirectsLeft = 5
  return new Promise((resolve, reject) => {
    if (!/^https:\/\//i.test(url)) { reject(new Error('insecure url')); return }
    const req = https.get(url, { headers: { 'User-Agent': USER_AGENT, Accept: 'application/vnd.github+json' } }, (res) => {
      const code = res.statusCode || 0
      if (code >= 300 && code < 400 && res.headers.location) {
        res.resume()
        if (redirectsLeft <= 0) { reject(new Error('too many redirects')); return }
        resolve(fetchText(new URL(res.headers.location, url).href, maxBytes, redirectsLeft - 1))
        return
      }
      if (code !== 200) { res.resume(); reject(new Error('HTTP ' + code)); return }
      let body = ''
      let bytes = 0
      res.on('data', (chunk) => {
        bytes += chunk.length
        if (bytes > maxBytes) { req.destroy(new Error('response too large')); return }
        body += chunk
      })
      res.on('end', () => resolve(body))
      res.on('error', reject)
    })
    req.setTimeout(10000, () => req.destroy(new Error('timeout')))
    req.on('error', reject)
  })
}

// Stream a URL to disk while hashing it with SHA-256. Reports progress.
// Resolves with { sha256, size }; follows redirects; enforces MAX_UPDATE_BYTES.
function downloadToFile (url, dest, onProgress, redirectsLeft) {
  if (redirectsLeft === undefined) redirectsLeft = 5
  return new Promise((resolve, reject) => {
    if (!/^https:\/\//i.test(url)) { reject(new Error('insecure url')); return }
    const req = https.get(url, { headers: { 'User-Agent': USER_AGENT } }, (res) => {
      const code = res.statusCode || 0
      if (code >= 300 && code < 400 && res.headers.location) {
        res.resume()
        if (redirectsLeft <= 0) { reject(new Error('too many redirects')); return }
        resolve(downloadToFile(new URL(res.headers.location, url).href, dest, onProgress, redirectsLeft - 1))
        return
      }
      if (code !== 200) { res.resume(); reject(new Error('HTTP ' + code)); return }

      const total = parseInt(res.headers['content-length'] || '0', 10)
      if (total && total > MAX_UPDATE_BYTES) { res.destroy(); reject(new Error('file too large')); return }

      const hash = crypto.createHash('sha256')
      const out  = fs.createWriteStream(dest)
      let received = 0

      res.on('data', (chunk) => {
        received += chunk.length
        if (received > MAX_UPDATE_BYTES) { res.destroy(new Error('file too large')); out.destroy(); return }
        hash.update(chunk)
        if (onProgress) onProgress(received, total)
      })
      res.pipe(out)
      out.on('finish', () => out.close(() => resolve({ sha256: hash.digest('hex'), size: received })))
      out.on('error', reject)
      res.on('error', reject)
    })
    req.setTimeout(30000, () => req.destroy(new Error('timeout')))
    req.on('error', reject)
  })
}

// Normalise a GitHub asset "digest" field (e.g. "sha256:abc…") to a bare hash.
function digestToSha256 (digest) {
  if (typeof digest !== 'string') return null
  const m = digest.match(/^sha256:([a-f0-9]{64})$/i)
  return m ? m[1].toLowerCase() : null
}

// Parse a SHA256SUMS-style file for the hash of a specific file name.
function hashFromSums (body, fileName) {
  const lines = String(body || '').split(/\r?\n/)
  for (const line of lines) {
    const m = line.match(/^([a-f0-9]{64})\s+\*?(.+)$/i)
    if (m && m[2].trim() === fileName) return m[1].toLowerCase()
  }
  return null
}

async function checkForUpdates () {
  try {
    const release = JSON.parse(await fetchText(GITHUB_RELEASES_API, 2 * 1024 * 1024))
    const latest  = String(release.tag_name || '').replace(/^v/, '')
    if (!latest || compareVersions(latest, CURRENT_VERSION) <= 0) return  // up to date

    const assets    = release.assets || []
    const installer = assets.find((a) => /\.exe$/i.test(a.name))
    if (!installer) return

    // Prefer GitHub's own SHA-256 digest; fall back to a published checksums asset.
    let expected = digestToSha256(installer.digest)
    if (!expected) {
      const sums = assets.find((a) => /^(sha256sums|checksums|sha256).*\.txt$/i.test(a.name))
      if (sums) {
        try { expected = hashFromSums(await fetchText(sums.browser_download_url, 256 * 1024), installer.name) }
        catch (_) { /* checksums optional */ }
      }
    }

    _pendingUpdate = {
      newVersion:     latest,
      notes:          String(release.body || '').slice(0, 4000),
      assetName:      installer.name,
      assetUrl:       installer.browser_download_url,
      size:           installer.size || 0,
      expectedSha256: expected || null,   // null => integrity cannot be auto-verified
      htmlUrl:        release.html_url || GITHUB_RELEASES_URL
    }

    const win = BrowserWindow.getAllWindows()[0]
    if (!win) return
    win.webContents.send('update:event', {
      type:           'available',
      currentVersion: CURRENT_VERSION,
      newVersion:     latest,
      notes:          _pendingUpdate.notes,
      size:           _pendingUpdate.size,
      verifiable:     !!_pendingUpdate.expectedSha256,
      htmlUrl:        _pendingUpdate.htmlUrl
    })
  } catch (_) { /* offline or unreachable — silent, not critical */ }
}

// IPC: user accepted — download + verify the installer.
ipcMain.on('update:download', async (event) => {
  const send = (payload) => { try { event.sender.send('update:event', payload) } catch (_) {} }
  if (!_pendingUpdate) { send({ type: 'error', message: 'No update is available.' }); return }

  const { assetName, assetUrl, size, expectedSha256, newVersion } = _pendingUpdate
  const updateDir = path.join(app.getPath('temp'), 'holy-bible-update')
  const dest      = path.join(updateDir, assetName)

  try {
    fs.mkdirSync(updateDir, { recursive: true })
    send({ type: 'progress', received: 0, total: size || 0, percent: 0 })

    let lastPct = -1
    const { sha256, size: got } = await downloadToFile(assetUrl, dest, (received, total) => {
      const t   = total || size || 0
      const pct = t ? Math.min(100, Math.floor((received * 100) / t)) : 0
      if (pct !== lastPct) { lastPct = pct; send({ type: 'progress', received, total: t, percent: pct }) }
    })

    if (expectedSha256) {
      if (expectedSha256 !== sha256) {
        try { fs.rmSync(dest) } catch (_) {}
        send({ type: 'error', message: 'Downloaded file failed integrity verification and was deleted. Please try again.' })
        return
      }
    }

    _downloadedInstaller = dest
    send({ type: 'downloaded', version: newVersion, verified: !!expectedSha256, size: got })
  } catch (e) {
    try { fs.rmSync(dest) } catch (_) {}
    send({ type: 'error', message: 'Download failed. Check your internet connection and try again.' })
  }
})

// IPC: user accepted — launch the (already verified) installer and restart.
ipcMain.on('update:install', () => {
  if (!_downloadedInstaller || !fs.existsSync(_downloadedInstaller)) return
  try {
    const child = spawn(_downloadedInstaller, [], { detached: true, stdio: 'ignore' })
    child.unref()
  } catch (_) { return }
  app.quit()   // release file locks so the installer can replace this build
})

// IPC: user asked to open the release page in the browser instead.
ipcMain.on('update:open-download', (event, url) => {
  const target = (typeof url === 'string' && /^https:\/\/github\.com\//i.test(url)) ? url : GITHUB_RELEASES_URL
  shell.openExternal(target)
})

app.whenReady().then(() => {
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
  // Check for updates 4 s after launch — non-blocking, skipped if offline
  setTimeout(() => checkForUpdates(), 4000)
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
