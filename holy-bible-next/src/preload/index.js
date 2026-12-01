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
  aiKeyStatus() {
    return ipcRenderer.sendSync('ai:key-status')
  },
  setAiKey(apiKey) {
    if (typeof apiKey !== 'string') return { ok: false, error: 'Invalid API key.' }
    return ipcRenderer.sendSync('ai:key-set', apiKey)
  },
  clearAiKey() {
    return ipcRenderer.sendSync('ai:key-clear')
  },
  sendAiQuestion(request) {
    ipcRenderer.send('ai:send', request)
  },
  onAiResponse(callback) {
    if (typeof callback !== 'function') return
    ipcRenderer.on('ai:response', (_event, response) => callback(response))
  },
  getPageImage(collection, filename) {
    if (typeof collection !== 'string' || typeof filename !== 'string') {
      return { ok: false, error: 'Invalid parameters.' }
    }
    return ipcRenderer.sendSync('resource1:page-image', { collection, filename })
  }
})
