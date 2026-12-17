# Code Signing Guide
**Application:** Holy Bible v1.3.0+  
**Platform:** Windows

---

## Why Code Signing Matters

Without a code-signing certificate, Windows SmartScreen displays a warning when users run the installer: "Windows protected your PC — the publisher is unknown." Users must click "More info → Run anyway" to proceed.

A valid Authenticode certificate:
- Removes the "Unknown Publisher" warning for the installer
- Shows your name as the publisher in the Windows security dialog
- Prevents SmartScreen from blocking the application
- Is required for Microsoft Store submission

**Important:** Even with a certificate, SmartScreen may still flag the application until it accumulates enough download reputation. This is normal and clears over time.

---

## Certificate Options

### Option 1 — Extended Validation (EV) Certificate (Recommended)
- Issued by a Certificate Authority (CA) after identity verification
- Immediately removes SmartScreen warnings (EV certificates get instant reputation)
- Stored on a hardware USB token (required by CA)
- Cost: approximately $300–$500 per year
- Providers: DigiCert, Sectigo, GlobalSign

### Option 2 — Standard OV Certificate
- Lower cost (~$100–$200/year)
- May still trigger SmartScreen for a period until reputation is established
- Does remove "Unknown Publisher" label

### Option 3 — Microsoft Store Distribution
- Microsoft signs the package as part of the Store submission process
- No separate certificate purchase required
- Only applies to Store-distributed copies

---

## Current Status

The application is **not digitally signed** — no certificate is configured.
Windows will show "Unknown Publisher" on first run and SmartScreen may warn.

`signAndEditExecutable` is no longer set to `false` (electron-builder default
is `true`). Without a certificate, electron-builder still runs `rcedit` to
stamp the product name, version info and custom icon into `Holy Bible.exe`,
and simply skips Authenticode signing. Never set it to `false` to work around
signing issues — that also drops the custom executable icon.

Once a certificate is obtained, signing can be added with minimal
configuration change.

---

## How to Sign (When Certificate is Available)

### Step 1 — Obtain a certificate
Purchase from DigiCert, Sectigo, or similar CA. For EV, a USB token will be mailed.

### Step 2 — Configure electron-builder

Add to the `win` section of `package.json` `build` config:

```json
"win": {
  "target": "nsis",
  "icon": "assets/icon.ico",
  "signAndEditExecutable": true,
  "certificateSubjectName": "Yisak Gezahegn",
  "signingHashAlgorithms": ["sha256"],
  "rfc3161TimeStampServer": "http://timestamp.digicert.com"
}
```

### Step 3 — Set certificate credentials in environment (NEVER in source code)

For a PFX file:
```
$env:CSC_LINK = "path\to\certificate.pfx"
$env:CSC_KEY_PASSWORD = "your-pfx-password"
```

For an EV USB token (use Windows Certificate Store):
```
$env:CSC_NAME = "Your Organization Name"
```

### Step 4 — Build
```
npm run dist
```

electron-builder will automatically sign the executable and installer.

---

## Security Rules — Never Violate These

- Never commit certificate files or passwords to the repository
- Never hardcode passwords in `package.json` or any source file
- Never disable SmartScreen or instruct users to bypass Windows security
- Store PFX passwords only in environment variables or a secrets manager
- The `.gitignore` should always exclude `*.pfx` and `*.p12`

---

## Verification After Signing

After building a signed installer, verify with:
```
signtool verify /pa "dist3\Holy Bible Setup 1.3.0.exe"
```

Or right-click the EXE → Properties → Digital Signatures tab.

---

## For Microsoft Store Distribution

Code signing for the Store is handled differently — see `WINDOWS_PACKAGING.md`.
The Store requires an MSIX package signed with a certificate that matches your
Partner Center publisher identity, not a standard Authenticode certificate.
