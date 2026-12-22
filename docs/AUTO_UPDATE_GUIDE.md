# Auto-Update Guide
**Application:** Holy Bible v1.3.0+

---

## How It Works

The update system is **optional and user-controlled**. It never forces an update
and never downloads anything without the user's explicit approval. It uses only
Node.js built-ins — no additional runtime dependency is shipped.

### Update Flow

1. App starts normally.
2. After 4 seconds (non-blocking), it queries the GitHub Releases API over HTTPS.
3. If offline or the API is unreachable — silently skipped, app continues normally.
4. If the latest release tag is newer than the installed version:
   - An **announcement modal** appears showing the new version, the release notes,
     and the download size.
   - The user chooses: **⬇ Download & Install**, **Open download page**, or close.
5. On **Download & Install** the installer is downloaded *in-app* with a live
   progress bar, then its **SHA-256 is verified** before it is trusted.
6. Once verified, the button becomes **↻ Restart & Install**. Clicking it launches
   the installer and closes the app so the files can be replaced; the installer
   relaunches the app when finished.
7. Closing the modal makes no changes and the app continues normally.

### What It Does NOT Do

- Does not download anything without an explicit user click.
- Does not install anything automatically.
- Does not run unverified code — a download is discarded if the checksum fails.
- Does not send any user data to any server.
- Does not interrupt normal use if offline.

---

## Technical Details

**API endpoint:** `https://api.github.com/repos/Yisak-Gezahegn/holy-bible/releases/latest`

**Coordinates:** owner `Yisak-Gezahegn`, repo `holy-bible` (see constants in `main.js`).

**Version comparison:** Semantic `major.minor.patch`. The app only notifies if the
latest release tag is strictly greater than the installed version.

**Timeouts:** 10 s for the release metadata request, 30 s for the download. On any
network error the check is silently abandoned (or the download reports an error in
the modal).

**Integrity verification (SHA-256):**
1. Preferred source is GitHub's own per-asset `digest` field (`sha256:<hex>`),
   which GitHub computes on upload — no extra step for the owner.
2. Fallback: if the release also ships a `SHA256SUMS.txt` (or `checksums.txt` /
   `sha256*.txt`) asset, the matching hash line is used.
3. The downloaded file is hashed while streaming. If the computed hash does not
   match, the file is **deleted and never launched**.
4. If no hash is available for a release, the modal warns that integrity cannot be
   verified and the user is told to download from the release page instead.

**Safety limits:** downloads are HTTPS-only, capped at 600 MB, follow at most 5
redirects, and only `.exe` release assets are eligible.

**File location:** the installer is saved to
`%TEMP%/holy-bible-update/` and removed/replaced on the next attempt.

**Installer launch:** the verified installer is spawned detached and the app quits
so the NSIS installer can replace the running build; the installer restarts the app
on completion.

---

## How to Publish a New Release (Owner Instructions)

When v1.3.1 or v1.4.0 is ready:

### Step 1 — Bump the version
Edit `holy-bible-next/package.json`:
```json
"version": "1.3.1"
```
Also update the About section in `src/index.html`.

### Step 2 — Build the installer
```
cd holy-bible-next
npm run dist
```
This produces `dist3/Holy Bible Setup 1.3.1.exe`.

### Step 3 — Create a GitHub Release
1. Go to https://github.com/Yisak-Gezahegn/holy-bible/releases/new
2. Tag: `v1.3.1` (must match the version exactly, with `v` prefix)
3. Title: `Holy Bible v1.3.1`
4. Description: paste the release notes (these are shown inside the app's modal)
5. Upload `Holy Bible Setup 1.3.1.exe` as a release asset
6. Click **Publish release**

### Step 4 — (Recommended) publish a checksum
The app prefers GitHub's automatic asset `digest`, so a checksum file is optional.
To be explicit, also attach a `SHA256SUMS.txt`:
```
certutil -hashfile "dist3\Holy Bible Setup 1.3.1.exe" SHA256
```
Then upload a `SHA256SUMS.txt` containing a line:
```
<64-char-hash>  Holy Bible Setup 1.3.1.exe
```

### Step 5 — Verify
Install the older build on a test machine and launch it. Within a few seconds the
update announcement should appear with the new version and release notes. Run the
download and confirm the progress bar completes and the app restarts into the new
version.

---

## No Backend Required

The update system uses only the public GitHub Releases API — no server, no
backend, no hosting cost, no API key. GitHub provides this API for free for
public repositories. The only requirement is that new releases are published to
GitHub with a matching version tag and the installer attached as an asset.
