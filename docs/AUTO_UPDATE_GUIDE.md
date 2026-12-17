# Auto-Update Guide
**Application:** Holy Bible v1.3.0+

---

## How It Works

The update system is **optional and user-controlled**. It never forces an update
and never downloads anything without the user's explicit approval.

### Update Flow

1. App starts normally
2. After 4 seconds (non-blocking), it queries GitHub Releases API over HTTPS
3. If offline or the API is unreachable — silently skipped, app continues normally
4. If the latest release tag is newer than the installed version:
   - A green notification banner appears at the top of the app
   - It shows the new version number
5. The user clicks **⬇ Download** → their browser opens the GitHub release page
6. The user downloads and runs the new installer manually
7. If the user clicks ✕ — the banner is dismissed and the app continues normally

### What It Does NOT Do

- Does not download the installer automatically
- Does not modify any files on the user's system
- Does not run any code from the internet
- Does not send any user data to any server
- Does not interrupt normal use if offline

---

## Technical Details

**API endpoint:** `https://api.github.com/repos/Yisak-Gezahegn/holy-bible/releases/latest`

**Version comparison:** Semantic versioning (major.minor.patch). The app only
notifies if the latest release tag is strictly greater than the installed version.

**Timeout:** 8 seconds. If GitHub does not respond within 8 seconds, the check
is silently abandoned.

**Security:** The download URL is validated to ensure it starts with
`https://github.com/` before the browser is opened. No arbitrary URLs are opened.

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
4. Description: paste the release notes
5. Upload: `Holy Bible Setup 1.3.1.exe` as a release asset
6. Click **Publish release**

### Step 4 — Verify
Install the app on a test machine and wait a few seconds after launch.
The green update banner should appear if the installed version is older.

---

## No Backend Required

The update system uses only the public GitHub Releases API — no server, no
backend, no hosting cost, no API key. GitHub provides this API for free for
public repositories.

The only requirement is that new releases are published to the GitHub repository
with a matching version tag.

---

## Future Enhancement (Optional)

If you later want automatic download + install, `electron-updater` (part of
electron-builder) can be added. It supports:
- Automatic download in the background
- Delta updates (only downloads what changed)
- Integrity verification via code-signing
- Auto-restart after install

This would require hosting the update feed (GitHub Releases works as the feed
when configured correctly). It is not implemented in v1.3.0 to keep the system
simple and avoid requiring a signed certificate for update delivery.
