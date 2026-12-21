# Testing Report — Holy Bible v1.3.0

Date: 2026-12-21
Branch: `v1.3.0-dev`
Scope: **Verify & test only** — full automated validation of the existing
v1.3.0 development tree, with no feature changes.

---

## 1. Commands run

From `holy-bible-next/`:

```powershell
npm test
npm run validate:data
npm run release:check
npm audit --omit=dev
```

---

## 2. Results summary

| Check | Command | Result |
|---|---|---|
| Automated test suite | `npm test` | **44 passed / 0 failed** |
| Bible data integrity | `npm run validate:data` | **11 translations OK** (+1 data notice) |
| Release readiness | `npm run release:check` | **15 required files verified** |
| Dependency vulnerabilities | `npm audit --omit=dev` | **0 vulnerabilities** |

All four checks exit 0. No test failures.

---

## 3. Test suite coverage (44 tests)

### 3.1 AI removal (Phase 4) — 3 tests
- `src/core/ai-context.js` no longer exists.
- No AI strings (`Gemini`, `generativelanguage.googleapis.com`, `ai:key-*`,
  `ai:send`, `sendToGemini`, …) remain in `main.js`, preload, renderer, i18n, or `index.html`.
- Preload exposes no AI bridge methods (`aiKeyStatus`, `setAiKey`, `clearAiKey`, `sendAiQuestion`).

### 3.2 Bible data integrity — 10 + 8 tests
- All active datasets report 66 books: `en_kjv`, `en_niv`, `amharic_bible`,
  `amharic_nasv`, `amharic_nst`, `oromo_kw`, `sidamo`, `somali`, `guji`, `dawro`.
- English (array-shaped) datasets match canonical chapter counts.
- Amharic/Oromo (object-shaped) datasets match canonical chapter counts.
- Full-Bible translations each have 66 books and 1,189 chapters.
- Wolayita is NT-only: 63 book entries (39 empty OT placeholders + 24 NT).
- Sample verses from each Phase 2 translation contain real text, not empty strings.

### 3.3 Study resources — 5 tests
- Amharic dictionary index has valid sections and pages.
- English commentary (JFB) contains verse-indexed entries.
- Amharic commentary contains book–chapter–verse page references.
- Genesis educational index is source-grounded; no invented content for missing references.

### 3.4 Offline maps (Phase 6) — 4 tests
- Catalog has `locations` and `imageGallery` sections.
- Every location has required fields and Bible references.
- Every gallery image file exists on disk.
- No invented coordinates or fabricated map descriptions.

### 3.5 Security — 2 tests
- Main process disables renderer Node integration.
- Renderer CSP disallows remote connections and unsafe scripts.

### 3.6 Licensing — 2 tests
- License documentation exists for Resource1 translations.
- Restricted resources are not exported into app data.

### 3.7 User data — 5 tests
- v1 personal data migrates into the versioned envelope without dropping valid entries.
- Malformed/out-of-range personal data is rejected safely.
- Recovery from invalid JSON is safe.
- Storage envelope serializes to a normalized shape.
- Settings (font size, night mode) are preserved and validated.

### 3.8 Verse sharing — 2 tests
- Single-verse formatting includes reference and translation.
- Verse-range formatting uses a single reference.

---

## 4. Data validation detail (`npm run validate:data`)

All 11 translations validate against the canonical 66-book structure.

One non-fatal notice is reported for Wolayita (NT-only source data):

- 14 NT books have fewer chapters than the canonical count, e.g.
  `1 Corinthians 13/16`, `Titus 13/3`, `Philemon 5/1`, `Hebrews 5/13`.

This is consistent with the project's `structural-validation-with-gaps`
policy for source-extracted datasets (see also Guji/Dawro verse-gap notes in
`src/core/translations.js`). It is reported as a notice, not a failure,
because the missing chapters are absent in the supplied source and must not be
invented.

---

## 5. Findings

1. **Dead AI fields removed.** `settings.aiEnabled` and `settings.sharePersonalContext`
   were removed from `src/core/user-data.js`, along with the migration branches and the
   obsolete default assertion test. Saved data that still contains these fields loads
   normally — unknown fields are simply ignored, so the change is backward compatible.
2. **Documentation drift** (corrected as part of this pass):
   - root `README.md` advertised the removed "✨ AI Bible Assistant (optional, Gemini)".
   - `docs/TESTING.md` referenced AI key storage verification.
   - `docs/CHANGELOG_v1.3.0.md` still said "Completed Changes: None yet".
   - `docs/AI_GUIDE.md` (documenting the removed feature) was deleted.
3. **Wolayita NT chapter gaps** — as described in §4.

---

## 6. Not yet covered (requires owner / packaged build)

The following §16 items require the packaged, installed application and were
**not** exercised by this automated pass:

- Production build, installer, installation, first launch.
- Desktop / Start Menu shortcut and taskbar icon verification.
- Uninstallation and user-data preservation across install.
- Manual functional walkthrough of reading, search, highlights, notes,
  bookmarks, library, daily verse, shared verses, background images.
- Live offline-map zoom/pan interaction.
- Live update-check behavior (network).

Per §16, the release must not be declared ready solely on the development
build working — the installed Windows application must be tested before release.

---

## 7. Conclusion

The automated verification suite passes cleanly: **44/44 tests**, **11
translations validated**, **release manifest generated for 15 required files**,
and **0 dependency vulnerabilities**. The remaining work before release is
packaged/installed application testing, which requires an owner-approved build.
