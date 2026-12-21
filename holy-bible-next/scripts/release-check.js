'use strict'

const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')

const root = path.join(__dirname, '..')
const requiredFiles = [
  'main.js',
  'src/index.html',
  'src/renderer.js',
  'src/style.css',
  'src/preload/index.js',
  'data/en_kjv.json',
  'data/en_niv.json',
  'data/amharic_bible.json',
  'data/oromo_kw.json',
  'data/study/amharic_commentary_index.json',
  'data/study/amharic_commentary_text.json',
  'data/study/amharic_dictionary.json',
  'data/study/english_commentary.json',
  'assets/icon.ico',
  'assets/icon.png'
]

let failed = false
for (const relativePath of requiredFiles) {
  const filePath = path.join(root, relativePath)
  if (!fs.existsSync(filePath)) {
    console.error(`Missing required release file: ${relativePath}`)
    failed = true
  }
}

// Windows exe/shortcuts/installer take their icon from assets/icon.ico.
// Fail the release check if a required resolution was dropped.
const icoPath = path.join(root, 'assets', 'icon.ico')
if (fs.existsSync(icoPath)) {
  try {
    const ico = fs.readFileSync(icoPath)
    const count = ico.readUInt16LE(4)
    const sizes = new Set()
    for (let i = 0; i < count; i++) {
      const off = 6 + i * 16
      sizes.add(`${ico[off] || 256}x${ico[off + 1] || 256}`)
    }
    for (const size of ['16x16', '32x32', '48x48', '64x64', '128x128', '256x256']) {
      if (!sizes.has(size)) {
        console.error(`assets/icon.ico is missing the ${size} frame. Run: npm run build:ico`)
        failed = true
      }
    }
  } catch (_) {
    console.error('assets/icon.ico is not a valid ICO file.')
    failed = true
  }
}

const main = fs.readFileSync(path.join(root, 'main.js'), 'utf8')
if (!main.includes('nodeIntegration: false')) {
  console.error('Renderer Node integration must remain disabled.')
  failed = true
}
if (!main.includes('contextIsolation: true')) {
  console.error('Renderer context isolation must remain enabled.')
  failed = true
}

const manifestPath = path.join(root, 'RELEASE-MANIFEST.json')
const manifest = {
  app: 'Holy Bible',
  version: require('../package.json').version,
  createdAt: new Date().toISOString(),
  requiredFiles: requiredFiles.map(relativePath => {
    const filePath = path.join(root, relativePath)
    return {
      path: relativePath,
      size: fs.existsSync(filePath) ? fs.statSync(filePath).size : null,
      sha256: fs.existsSync(filePath)
        ? crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex')
        : null
    }
  })
}
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n')

if (failed) process.exit(1)
console.log(`Release check OK: ${requiredFiles.length} required files verified`)
