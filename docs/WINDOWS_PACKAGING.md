# Windows Packaging Guide
**Application:** Holy Bible v1.3.0  
**Current packaging:** NSIS installer via electron-builder

---

## Current Build Configuration

| Setting | Value |
|---|---|
| App ID | `com.holybible.app` |
| Product Name | `Holy Bible` |
| Version | `1.3.0` |
| Installer format | NSIS (.exe) |
| Output directory | `holy-bible-next/dist3/` |
| Icon | `assets/icon.ico` (16, 32, 48, 64, 128, 256 px — generated from `assets/icon.png` by `npm run build:ico`) |
| asar | false (all files unpacked) |
| Executable resources | Edited by electron-builder/rcedit (`signAndEditExecutable` is default `true`; the previous `false` was the icon bug) |
| Code signing | Not configured — ready for certificate |

---

## Icon Pipeline (fixed)

The Windows icon is generated from one source file: `assets/icon.png` (the
original 256×256 Bible logo).

`scripts/build-ico.js` writes `assets/icon.ico` with six frames:

| Size | Format | Used for |
|---|---|---|
| 16×16 | 32bpp BMP/DIB | Window title bar, small list views |
| 32×32 | 32bpp BMP/DIB | Desktop, taskbar, Start Menu |
| 48×48 | 32bpp BMP/DIB | Explorer large icons, Alt+Tab |
| 64×64 | 32bpp BMP/DIB | Extra-large icons |
| 128×128 | 32bpp BMP/DIB | Explorer thumbnails / high-DPI |
| 256×256 | PNG | High-DPI, Windows Vista+ standard |

`npm run build:ico` regenerates the ICO from `icon.png`. `npm run release`
runs `build:resources` (including `build:ico`) before `electron-builder`, so
every future release embeds the current logo automatically.

### Why the Electron icon appeared before

- `win.signAndEditExecutable` was `false`. That option gates `rcedit`, which
  stamps the icon and version metadata into `Holy Bible.exe`. Skipping it left
  the raw `electron.exe` resources (`ProductName: Electron`, Electron icon).
- NSIS creates Desktop and Start Menu shortcuts with `IconLocation` pointing
  at `Holy Bible.exe`, index 0, so every shortcut also showed the Electron
  icon. Taskbar, Alt+Tab, Explorer/search and pinned items read the same exe
  resources.
- `assets/icon.ico` only had 16/32/48/256 frames, missing 64 and 128.
- The main process did not set the Windows AppUserModelID, so taskbar grouping
  could diverge from the `com.holybible.app` AUMID written on the shortcuts.

The NSIS installer (`Holy Bible Setup x.y.z.exe`) already used the app ICO as
`MUI_ICON`; it is unaffected by `signAndEditExecutable`.

### Windows icon cache

Windows Explorer caches shell icons per executable path. After reinstalling an
updated build, the old icon can remain until the cache is refreshed. This does
not require editing shortcuts:

```powershell
# Close the app first, then refresh the icon cache (Windows 10/11, no admin)
ie4uinit.exe -show
```

If an old icon still lingers (for example after installing over a previous
version), restart Explorer once:

```powershell
taskkill /f /im explorer.exe
start explorer.exe
```

Installing with a new version number (e.g. 1.3.1) creates a new executable
path and avoids stale cache entries entirely.

### Verify the built artifacts (PowerShell)

```powershell
# Executable metadata should say "Holy Bible", not "Electron"
(Get-Item "dist3\win-unpacked\Holy Bible.exe").VersionInfo |
  Select-Object ProductName, FileDescription, CompanyName, FileVersion, OriginalFilename

# Extract the icon embedded in the exe to inspect it
Add-Type -AssemblyName System.Drawing
$ico = [System.Drawing.Icon]::ExtractAssociatedIcon((Resolve-Path "dist3\win-unpacked\Holy Bible.exe"))
$ico.ToBitmap().Save("$env:TEMP\holy-bible-exe-icon.png")

# After installing: verify Desktop / Start Menu shortcut target, icon and AUMID
$ws = New-Object -ComObject WScript.Shell
$paths = @(
  Join-Path ([Environment]::GetFolderPath('Desktop')) 'Holy Bible.lnk',
  Join-Path ([Environment]::GetFolderPath('Programs')) 'Holy Bible.lnk'
)
foreach ($p in $paths) {
  if (Test-Path $p) {
    $sc = $ws.CreateShortcut($p)
    [pscustomobject]@{ Shortcut = $p; Target = $sc.TargetPath; Icon = $sc.IconLocation }
  }
}
```

---

## Building the Installer

```
cd holy-bible-next

# Full release: regenerates icon.ico from icon.png, then builds resources + installer
npm run release

# Or, if assets/icon.ico is already up to date:
npm run dist
```

Output: `dist3/Holy Bible Setup 1.3.0.exe`

### Build troubleshooting: winCodeSign symlink error

With `signAndEditExecutable` enabled, electron-builder downloads `winCodeSign`
(rcedit) on the first build. On Windows without Developer Mode or admin rights,
unpacking its archive can fail with:

```
ERROR: Cannot create symbolic link : A required privilege is not held by the client
... \winCodeSign\<temp>\darwin\10.12\lib\libcrypto.dylib
```

Those two files are macOS-only symlinks and are not used on Windows. Enable
Windows Developer Mode (Settings → Privacy & security → For developers) or run
the build once from an elevated terminal so electron-builder can populate
`%LOCALAPPDATA%\electron-builder\Cache\winCodeSign\winCodeSign-2.6.0`. After
that, normal builds reuse the cache.

---

## Expected Installer Size (v1.3.0)

The `package.json` build files config now **excludes**:
- `assets/commentary-pages/` — 793 MB (replaced by text in v1.3.0)
- `assets/dictionary-pages/` — 164 MB (replaced by text in v1.3.0)

**Estimated v1.3.0 installer size: 300–400 MB** (down from ~1.3 GB)

Main remaining size contributors:
- Electron runtime: ~200 MB
- Bible translation JSONs: ~60 MB
- Commentary text JSON: ~16 MB
- Map images: ~26 MB
- Dictionary text JSON: ~1.5 MB

---

## Microsoft Store Preparation

### Current Status
The application is built as a standard NSIS installer. For Microsoft Store submission,
it needs to be repackaged as MSIX.

### Recommended Path: electron-builder MSIX target

electron-builder supports MSIX natively. Add to `package.json`:

```json
"win": {
  "target": ["nsis", "appx"],
  "icon": "assets/icon.ico"
},
"appx": {
  "applicationId": "HolyBible",
  "backgroundColor": "#4a2000",
  "displayName": "Holy Bible",
  "identityName": "YisakGezahegn.HolyBible",
  "publisher": "CN=YOUR_PUBLISHER_ID",
  "publisherDisplayName": "Yisak Gezahegn",
  "languages": ["en-US", "am-ET"]
}
```

### Requirements from Owner (Only You Can Provide These)

The following cannot be generated by a developer — they require your Microsoft account:

| Item | Where to Get It |
|---|---|
| Microsoft Partner Center account | https://partner.microsoft.com |
| Publisher identity string (`CN=...`) | Partner Center → Account settings → Legal info |
| Package Identity Name | Chosen during app submission |
| Store listing text, screenshots | Prepared by you |
| Privacy policy URL | Your website or GitHub Pages |
| Support contact email | Your email address |

### Steps for Store Submission

1. Create a Microsoft Partner Center account (free)
2. Register the app name "Holy Bible" in Partner Center
3. Get your Publisher CN= string from Account settings
4. Add `appx` target to `package.json` with your real publisher values
5. Build: `npm run dist`
6. Upload the `.appx` file to Partner Center
7. Complete store listing (description, screenshots, age rating, privacy policy)
8. Submit for Microsoft review (~3–5 business days)

**Do not submit without owner approval.**

---

## NSIS Installer Behavior

The current NSIS installer:
- Installs to `%LOCALAPPDATA%\Programs\Holy Bible\` (per-user, no admin required)
- Creates Desktop and Start Menu shortcuts
- Stores user data in `%APPDATA%\holy-bible\` (bookmarks, notes, settings)
- Uninstaller is registered in Windows Add/Remove Programs

### User Data Preservation on Update

User data lives in Electron's `app.getPath('userData')` which is separate from the
installation directory. Uninstalling the app does NOT delete user data. This means:
- Bookmarks, highlights, notes, reading history, and settings persist across updates
- A fresh reinstall restores all user data automatically

---

## Icon Requirements Met

`assets/icon.ico` contains:
- 16×16 px (title bar, small icons)
- 32×32 px (taskbar, standard icons)
- 48×48 px (Windows Explorer large icons, Alt+Tab)
- 64×64 px (extra-large icons)
- 128×128 px (high-DPI / thumbnails)
- 256×256 px (high-DPI displays, Windows 10/11 tile)

Frames below 256px are 32bpp Windows DIB bitmaps; the 256px frame is PNG, per
the Windows Vista+ icon standard. The main process sets
`app.setAppUserModelId('com.holybible.app')` on Windows to match the AUMID
that NSIS writes on the Desktop and Start Menu shortcuts.
