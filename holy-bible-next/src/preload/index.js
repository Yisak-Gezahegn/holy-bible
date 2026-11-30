const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('holyBible', {
  readJson(filename) {
    if (typeof filename !== 'string') {
      return { ok: false, error: 'Invalid Bible data filename.' }
    }
    return ipcRenderer.sendSync('bible:read-json', filename)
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
  }
})
