'use strict'
// Build a minimal .icns file by wrapping the existing icon.png
// ICNS format: 4-byte magic "icns" + 4-byte total size + entries
// Each entry: 4-byte OSType tag + 4-byte entry size (inc. 8-byte header) + data
// ic08 = 256x256 PNG  (required by macOS for Finder + Dock)
// This is accepted by electron-builder 26 on all platforms.
const fs   = require('fs')
const path = require('path')

const assetsDir = path.join(__dirname, '..', 'assets')
const pngPath   = path.join(assetsDir, 'icon.png')
const icnsPath  = path.join(assetsDir, 'icon.icns')

const pngData = fs.readFileSync(pngPath)

// Build the entry for ic08 (256x256 PNG)
const ENTRY_TYPE = 'ic08'
const entrySize  = 8 + pngData.length     // 8-byte entry header + png bytes
const totalSize  = 8 + entrySize           // 8-byte file header + entry

const buf = Buffer.alloc(totalSize)
// File header
buf.write('icns', 0, 'ascii')
buf.writeUInt32BE(totalSize, 4)
// Entry header
buf.write(ENTRY_TYPE, 8, 'ascii')
buf.writeUInt32BE(entrySize, 12)
// PNG data
pngData.copy(buf, 16)

fs.writeFileSync(icnsPath, buf)
console.log('icon.icns written:', totalSize, 'bytes, type:', ENTRY_TYPE)
