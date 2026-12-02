// Remove the duplicated first line of main.js
const fs = require('fs')
const filePath = 'd:/Gihon/holy-bible/holy-bible-next/main.js'
let lines = fs.readFileSync(filePath, 'utf8').split('\n')
// If line 0 and line 1 are identical, drop line 1
if (lines[0] === lines[1] && lines[0].includes('require')) {
  lines.splice(1, 1)
  fs.writeFileSync(filePath, lines.join('\n'), 'utf8')
  console.log('Duplicate line removed')
} else {
  console.log('No duplicate found — lines differ')
}
