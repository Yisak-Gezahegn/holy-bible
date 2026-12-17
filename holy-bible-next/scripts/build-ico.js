/**
 * build-ico.js
 *
 * Builds assets/icon.ico from assets/icon.png (the original 256x256 logo).
 *
 * The ICO file contains 6 entries:
 *   16x16, 32x32, 48x48, 64x64, 128x128, 256x256
 *
 * Frames below 256px are 32bpp BMP (DIB) for maximum compatibility with the
 * Windows shell, GDI+, NSIS and rcedit. The 256x256 frame is stored as PNG,
 * which is the Windows Vista+ standard for large icons.
 *
 * Uses only Node.js built-ins — no npm packages required.
 *
 * Usage: node scripts/build-ico.js
 */

'use strict'

const fs   = require('fs')
const path = require('path')
const zlib = require('zlib')

const SRC = path.join(__dirname, '..', 'assets', 'icon.png')
const OUT = path.join(__dirname, '..', 'assets', 'icon.ico')

// Target sizes for the ICO — covers all Windows icon display contexts:
// 16=small taskbar/list, 32=standard, 48=large icons, 64=extra large,
// 128=thumbnail, 256=high-DPI/Vista+ stored as PNG
const SIZES = [16, 32, 48, 64, 128, 256]

// ── Pure-JS PNG decoder (handles standard RGBA PNGs) ──────────────────────
// Reads IHDR, reads all IDAT chunks, inflates, reconstructs pixels.

function readUInt32BE (buf, offset) {
  return ((buf[offset] << 24) | (buf[offset+1] << 16) | (buf[offset+2] << 8) | buf[offset+3]) >>> 0
}

function parsePNG (buf) {
  // Validate signature
  const SIG = [0x89,0x50,0x4E,0x47,0x0D,0x0A,0x1A,0x0A]
  for (let i = 0; i < 8; i++) {
    if (buf[i] !== SIG[i]) throw new Error('Not a valid PNG file')
  }

  let pos = 8
  let width = 0, height = 0, bitDepth = 0, colorType = 0
  const idatChunks = []

  while (pos < buf.length) {
    const length = readUInt32BE(buf, pos);        pos += 4
    const type   = buf.slice(pos, pos + 4).toString('ascii'); pos += 4
    const data   = buf.slice(pos, pos + length);  pos += length
    pos += 4 // skip CRC

    if (type === 'IHDR') {
      width     = readUInt32BE(data, 0)
      height    = readUInt32BE(data, 4)
      bitDepth  = data[8]
      colorType = data[9]
    } else if (type === 'IDAT') {
      idatChunks.push(data)
    } else if (type === 'IEND') {
      break
    }
  }

  if (width === 0 || height === 0) throw new Error('Could not read PNG dimensions')
  if (bitDepth !== 8) throw new Error('Only 8-bit PNG supported, got bit depth ' + bitDepth)
  // colorType: 2=RGB, 6=RGBA
  if (colorType !== 2 && colorType !== 6) throw new Error('Only RGB/RGBA PNG supported, got colorType ' + colorType)

  const channels = colorType === 6 ? 4 : 3
  const compressed = Buffer.concat(idatChunks)
  const raw = zlib.inflateSync(compressed)

  // Reconstruct pixels using PNG filter algorithms
  const bytesPerPixel = channels
  const stride = width * bytesPerPixel
  const pixels = Buffer.alloc(height * stride)

  let rawPos = 0
  for (let y = 0; y < height; y++) {
    const filterType = raw[rawPos++]
    const rowData    = raw.slice(rawPos, rawPos + stride)
    rawPos += stride
    const out = pixels.slice(y * stride, (y + 1) * stride)

    for (let x = 0; x < stride; x++) {
      const a = x >= bytesPerPixel ? out[x - bytesPerPixel] : 0
      const b = y > 0 ? pixels[(y - 1) * stride + x] : 0
      const c = (x >= bytesPerPixel && y > 0) ? pixels[(y - 1) * stride + x - bytesPerPixel] : 0
      const raw_ = rowData[x]
      switch (filterType) {
        case 0: out[x] = raw_; break
        case 1: out[x] = (raw_ + a) & 0xFF; break
        case 2: out[x] = (raw_ + b) & 0xFF; break
        case 3: out[x] = (raw_ + Math.floor((a + b) / 2)) & 0xFF; break
        case 4: out[x] = (raw_ + paethPredictor(a, b, c)) & 0xFF; break
        default: throw new Error('Unknown PNG filter type: ' + filterType)
      }
    }
  }

  return { width, height, channels, pixels }
}

function paethPredictor (a, b, c) {
  const p  = a + b - c
  const pa = Math.abs(p - a)
  const pb = Math.abs(p - b)
  const pc = Math.abs(p - c)
  if (pa <= pb && pa <= pc) return a
  if (pb <= pc) return b
  return c
}

// ── Bilinear resize RGBA ──────────────────────────────────────────────────
function resizeRGBA (src, sw, sh, dw, dh) {
  const dst = Buffer.alloc(dw * dh * 4)
  const sx  = sw / dw
  const sy  = sh / dh
  for (let dy = 0; dy < dh; dy++) {
    for (let dx = 0; dx < dw; dx++) {
      const srcX = dx * sx
      const srcY = dy * sy
      const x0   = Math.floor(srcX)
      const y0   = Math.floor(srcY)
      const x1   = Math.min(x0 + 1, sw - 1)
      const y1   = Math.min(y0 + 1, sh - 1)
      const fx   = srcX - x0
      const fy   = srcY - y0

      for (let c = 0; c < 4; c++) {
        const srcChannels = src.channels
        const getPixel = (px, py, ch) => {
          const idx = (py * src.width + px) * srcChannels
          return srcChannels === 4 ? src.pixels[idx + ch]
               : ch === 3 ? 255
               : src.pixels[idx + ch]
        }
        const tl = getPixel(x0, y0, c)
        const tr = getPixel(x1, y0, c)
        const bl = getPixel(x0, y1, c)
        const br = getPixel(x1, y1, c)
        const top    = tl + (tr - tl) * fx
        const bottom = bl + (br - bl) * fx
        dst[(dy * dw + dx) * 4 + c] = Math.round(top + (bottom - top) * fy)
      }
    }
  }
  return dst
}

// ── Build PNG bytes for a given size (original bytes reused for source size) ─
function buildPNGForSize (src, srcBuf, size) {
  if (size === src.width && src.height === size) {
    return srcBuf
  }

  // Resize and re-encode as PNG
  const rgba   = resizeRGBA(src, src.width, src.height, size, size)
  return encodePNG(rgba, size, size)
}

// ── BMP (DIB) icon image for sizes below 256 ─────────────────────────────
// 32bpp BGRA XOR bitmap + 1bpp AND mask, bottom-up rows.
function encodeBMPForICO (rgba, width, height) {
  const header = Buffer.alloc(40)
  header.writeUInt32LE(40, 0)                  // biSize
  header.writeInt32LE(width, 4)                // biWidth
  header.writeInt32LE(height * 2, 8)           // biHeight (XOR + AND)
  header.writeUInt16LE(1, 12)                  // biPlanes
  header.writeUInt16LE(32, 14)                 // biBitCount
  header.writeUInt32LE(0, 16)                  // BI_RGB
  header.writeUInt32LE(width * height * 4, 20) // biSizeImage

  const xor = Buffer.alloc(width * height * 4)
  for (let y = 0; y < height; y++) {
    const srcRow = (height - 1 - y) * width * 4
    const dstRow = y * width * 4
    for (let x = 0; x < width; x++) {
      const s = srcRow + x * 4
      const d = dstRow + x * 4
      xor[d]     = rgba[s + 2] // B
      xor[d + 1] = rgba[s + 1] // G
      xor[d + 2] = rgba[s]     // R
      xor[d + 3] = rgba[s + 3] // A
    }
  }

  const maskStride = Math.ceil(width / 32) * 4
  const and = Buffer.alloc(maskStride * height)
  for (let y = 0; y < height; y++) {
    const srcY = height - 1 - y
    const rowOff = y * maskStride
    for (let x = 0; x < width; x++) {
      if (rgba[(srcY * width + x) * 4 + 3] === 0) {
        and[rowOff + (x >> 3)] |= 0x80 >> (x & 7)
      }
    }
  }

  return Buffer.concat([header, xor, and])
}

// ── Minimal PNG encoder (RGBA, no filtering for simplicity) ──────────────
function encodePNG (rgba, width, height) {
  function crc32 (buf) {
    const table = crc32.table || (crc32.table = (() => {
      const t = new Uint32Array(256)
      for (let i = 0; i < 256; i++) {
        let c = i
        for (let j = 0; j < 8; j++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1)
        t[i] = c
      }
      return t
    })())
    let c = 0xFFFFFFFF
    for (const b of buf) c = table[(c ^ b) & 0xFF] ^ (c >>> 8)
    return (c ^ 0xFFFFFFFF) >>> 0
  }

  function chunk (type, data) {
    const typeBuf = Buffer.from(type, 'ascii')
    const lenBuf  = Buffer.alloc(4)
    const crcBuf  = Buffer.alloc(4)
    lenBuf.writeUInt32BE(data.length, 0)
    const crcData = Buffer.concat([typeBuf, data])
    crcBuf.writeUInt32BE(crc32(crcData), 0)
    return Buffer.concat([lenBuf, typeBuf, data, crcBuf])
  }

  // IHDR
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width,  0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8]  = 8   // bit depth
  ihdr[9]  = 6   // color type: RGBA
  ihdr[10] = 0   // compression
  ihdr[11] = 0   // filter
  ihdr[12] = 0   // interlace

  // IDAT: build raw scanlines (filter byte 0 = None per row)
  const scanlines = Buffer.alloc(height * (1 + width * 4))
  for (let y = 0; y < height; y++) {
    const rowStart = y * (1 + width * 4)
    scanlines[rowStart] = 0  // filter type None
    rgba.copy(scanlines, rowStart + 1, y * width * 4, (y + 1) * width * 4)
  }
  const compressed = zlib.deflateSync(scanlines, { level: 6 })

  const sig  = Buffer.from([0x89,0x50,0x4E,0x47,0x0D,0x0A,0x1A,0x0A])
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', compressed),
    chunk('IEND', Buffer.alloc(0))
  ])
}

// ── ICO builder ───────────────────────────────────────────────────────────
// ICO format:
//   ICONDIR        header  (6 bytes)
//   ICONDIRENTRY[n] (n × 16 bytes)
//   image data for each entry (DIB for <256px, PNG for 256px)

function buildICO (entries) {
  const count = entries.length
  // ICONDIR
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0,     0) // reserved
  header.writeUInt16LE(1,     2) // type: 1 = ICO
  header.writeUInt16LE(count, 4)

  const dirEntries = []
  let dataOffset = 6 + count * 16

  for (let i = 0; i < count; i++) {
    const { size, data } = entries[i]
    const entry = Buffer.alloc(16)
    // Width/height: 0 means 256 in ICO spec
    entry[0] = size >= 256 ? 0 : size
    entry[1] = size >= 256 ? 0 : size
    entry[2] = 0           // color count (0 = no palette)
    entry[3] = 0           // reserved
    entry.writeUInt16LE(1, 4)  // color planes
    entry.writeUInt16LE(32, 6) // bits per pixel
    entry.writeUInt32LE(data.length, 8)
    entry.writeUInt32LE(dataOffset, 12)
    dirEntries.push(entry)
    dataOffset += data.length
  }

  return Buffer.concat([header, ...dirEntries, ...entries.map(e => e.data)])
}

// ── Main ──────────────────────────────────────────────────────────────────
async function main () {
  if (!fs.existsSync(SRC)) {
    console.error('Source not found: ' + SRC)
    process.exit(1)
  }

  console.log('Parsing source PNG: ' + SRC)
  const srcBuf = fs.readFileSync(SRC)
  const src    = parsePNG(srcBuf)
  console.log('  Source: ' + src.width + 'x' + src.height + ' (' + src.channels + ' channels)')

  console.log('Building ICO with sizes: ' + SIZES.join(', '))
  const entries = SIZES.map(size => {
    process.stdout.write('  Encoding ' + size + 'x' + size + '... ')
    let data
    if (size >= 256) {
      data = buildPNGForSize(src, srcBuf, size)
      console.log(data.length + ' bytes (PNG)')
    } else {
      data = encodeBMPForICO(resizeRGBA(src, src.width, src.height, size, size), size, size)
      console.log(data.length + ' bytes (BMP)')
    }
    return { size, data }
  })

  const ico = buildICO(entries)
  fs.writeFileSync(OUT, ico)
  console.log('Written: ' + OUT)
  console.log('  ICO size: ' + (ico.length / 1024).toFixed(1) + ' KB')
  console.log('  Entries: ' + SIZES.map(s => s + 'x' + s).join(', '))
}

main().catch(err => { console.error(err); process.exit(1) })
