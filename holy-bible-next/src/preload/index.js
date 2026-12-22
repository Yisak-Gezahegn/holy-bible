const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('holyBible', {
  readJson(filename) {
    if (typeof filename !== 'string') {
      return { ok: false, error: 'Invalid Bible data filename.' }
    }
    return ipcRenderer.sendSync('bible:read-json', filename)
  },
  readStudyJson(filename) {
    if (typeof filename !== 'string') {
      return { ok: false, error: 'Invalid study resource filename.' }
    }
    return ipcRenderer.sendSync('study:read-json', filename)
  },
  createBackup(envelope) {
    if (!envelope || typeof envelope !== 'object') {
      return { ok: false, error: 'Invalid backup content.' }
    }
    return ipcRenderer.sendSync('backup:create', envelope)
  },
  restoreBackup() {
    return ipcRenderer.sendSync('backup:restore')
  },
  copyText(text) {
    if (typeof text !== 'string') {
      return { ok: false, error: 'Invalid clipboard text.' }
    }
    return ipcRenderer.sendSync('clipboard:write-text', text)
  },
  getPageImage(collection, filename) {
    if (typeof collection !== 'string' || typeof filename !== 'string') {
      return { ok: false, error: 'Invalid parameters.' }
    }
    return ipcRenderer.sendSync('resource1:page-image', { collection, filename })
  },
  getAppPath() {
    return ipcRenderer.sendSync('app:get-path')
  },
  getVersion() {
    return ipcRenderer.sendSync('app:get-version')
  },
  // Receive update lifecycle events: { type: 'available'|'progress'|'downloaded'|'error', ... }
  onUpdateEvent (callback) {
    if (typeof callback !== 'function') return
    ipcRenderer.on('update:event', (_event, payload) => callback(payload))
  },
  downloadUpdate () {
    ipcRenderer.send('update:download')
  },
  installUpdate () {
    ipcRenderer.send('update:install')
  },
  openDownloadPage (url) {
    if (typeof url !== 'string') return
    ipcRenderer.send('update:open-download', url)
  }
})
