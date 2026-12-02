// One-time fix: replace mojibake VERSION_DEFS labels with clean text
const fs = require('fs')
const filePath = 'd:/Gihon/holy-bible/holy-bible-next/src/renderer.js'

let content = fs.readFileSync(filePath, 'utf8')

const newBlock = `const VERSION_DEFS = {
  eng: [
    { id: 'kjv',  label: 'KJV - King James Version',       file: 'en_kjv.json',       norm: normalizeEng,    meta: window.HolyBibleTranslations.getTranslation('kjv') },
    { id: 'niv',  label: 'NIV - New International Version', file: 'en_niv.json',        norm: normalizeEng,    meta: window.HolyBibleTranslations.getTranslation('niv') }
  ],
  amh: [
    { id: 'amharic_nasv', label: 'NASV - አዲሱ መደበኛ ትርጒም',  file: 'amharic_nasv.json', norm: normalizeAmhOrm, meta: window.HolyBibleTranslations.getTranslation('amharic_nasv') },
    { id: 'amharic_nst',  label: 'NST - አዲሱ መደበኛ ትርጉም (2005)', file: 'amharic_nst.json',  norm: normalizeAmhOrm, meta: window.HolyBibleTranslations.getTranslation('amharic_nst') },
    { id: 'amh',          label: 'AMH - መጽሐፍ ቅዱስ (ቀዳሚ)',     file: 'amharic_bible.json',norm: normalizeAmhOrm, meta: window.HolyBibleTranslations.getTranslation('amh') }
  ],
  orm: [
    { id: 'oromo_kw', label: 'KW - Kitaaba Waaqaa (Borana)', file: 'oromo_kw.json',    norm: normalizeAmhOrm, meta: window.HolyBibleTranslations.getTranslation('oromo_kw') },
    { id: 'guji',     label: 'GJI - Kitaaba Woyyuu (Guji)',  file: 'guji.json',         norm: normalizeAmhOrm, meta: window.HolyBibleTranslations.getTranslation('guji') }
  ],
  sid: [
    { id: 'sidamo',   label: 'QMX - Qullaawa Maxaafa',       file: 'sidamo.json',       norm: normalizeAmhOrm, meta: window.HolyBibleTranslations.getTranslation('sidamo') }
  ],
  som: [
    { id: 'somali',   label: 'JIM - Kitaabka Quduuska Ah',   file: 'somali.json',       norm: normalizeAmhOrm, meta: window.HolyBibleTranslations.getTranslation('somali') }
  ],
  wal: [
    { id: 'wolayita', label: 'WAL - Wolaytta (NT only)',      file: 'wolayita.json',     norm: normalizeAmhOrm, meta: window.HolyBibleTranslations.getTranslation('wolayita') }
  ],
  dwr: [
    { id: 'dawro',    label: 'DAW - Geeshsha Masaafee',       file: 'dawro.json',        norm: normalizeAmhOrm, meta: window.HolyBibleTranslations.getTranslation('dawro') }
  ]
}`

const match = content.match(/const VERSION_DEFS = \{[\s\S]*?\n\}/)
if (match) {
  content = content.replace(match[0], newBlock)
  fs.writeFileSync(filePath, content, 'utf8')
  console.log('OK: VERSION_DEFS replaced with clean labels')
} else {
  console.log('ERROR: VERSION_DEFS block not found')
}
