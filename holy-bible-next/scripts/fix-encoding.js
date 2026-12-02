// Reverse UTF-8 double-encoding mojibake, protecting clean multi-byte sequences.
// Strategy: temporarily replace the clean Amharic VERSION_DEFS block with a placeholder,
// reverse the mojibake (chars 128-255 are the corrupted Latin-1 remnants),
// then restore the placeholder.
const fs = require('fs')
const filePath = 'd:/Gihon/holy-bible/holy-bible-next/src/renderer.js'

let content = fs.readFileSync(filePath, 'utf8')

// 1. Protect the clean VERSION_DEFS block (contains real Amharic code points > 255)
const defsMatch = content.match(/const VERSION_DEFS = \{[\s\S]*?\n\}/)
const cleanDefs = defsMatch ? defsMatch[0] : null
if (cleanDefs) content = content.replace(cleanDefs, '__CLEAN_DEFS_PLACEHOLDER__')

// Also protect any other chars above 255 (clean Amharic elsewhere would break reversal)
// Find all runs of characters with code points > 255 that are NOT mojibake
// Mojibake chars are all in range 128-255 (â, ð, á, Ÿ, etc.)
// Clean Amharic is 0x1200-0x137F. If any exist outside placeholder, warn.
const highChars = content.match(/[\u{0121}-\u{FFFF}]/gu)
if (highChars) {
  console.log(`Note: ${highChars.length} high code-point chars outside protected block`)
}

// 2. Reverse the mojibake: chars 128-255 -> Latin-1 bytes -> UTF-8 decode
const bytes = []
for (const ch of content) {
  const code = ch.codePointAt(0)
  if (code < 128) {
    bytes.push(code)
  } else if (code < 256) {
    bytes.push(code)  // mojibake remnant byte
  } else {
    bytes.push(0x3F)  // shouldn't happen after protection
  }
}
let fixed = Buffer.from(bytes).toString('utf8')

// 3. Restore the clean block
if (cleanDefs) fixed = fixed.replace('__CLEAN_DEFS_PLACEHOLDER__', cleanDefs)

fs.writeFileSync(filePath, fixed, 'utf8')

// 4. Verify
const check = fs.readFileSync(filePath, 'utf8')
const remaining = (check.match(/â€|ðŸ|áŠ|á‹|áˆ/g) || []).length
console.log(`Remaining mojibake sequences: ${remaining}`)
console.log(remaining === 0 ? 'SUCCESS: file clean' : 'WARNING: some mojibake remains')
