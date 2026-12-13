# PageSweep

PageSweep is a Chrome Manifest V3 extension that captures an entire scrollable webpage and automatically downloads it as one PNG.

**PageSweep — Capture the whole page.**

> **Beta software:** PageSweep is currently available for testing under the [PageSweep Beta Evaluation License](LICENSE). It may not be redistributed, sold, monetized, modified, or used to create a competing product.

One toolbar click measures a finite page boundary, scrolls through the page, captures each viewport, removes overlap, stitches the frames, downloads the PNG, and restores the original page state.

## Official supported download

**[Download PageSweep v1.2.25 (GitHub Release)](https://github.com/JDACLLC/PageSweep/releases/tag/v1.2.25)**

PageSweep **v1.2.25 is the currently supported public download**. Do not install development branch ZIPs or older tags. The GitHub release provides the fixed-version **Source code (zip)** archive; unpack it before installing. This is a GitHub-distributed Chrome extension, not yet a Chrome Web Store listing.

![Four-step visual guide for installing PageSweep from GitHub](docs/images/pagesweep-github-install.png)

1. Open the [official v1.2.25 release](https://github.com/JDACLLC/PageSweep/releases/tag/v1.2.25) and under **Assets** select **Source code (zip)**.
2. Extract the ZIP.
3. Open `chrome://extensions` in Google Chrome and enable **Developer mode**.
4. Click **Load unpacked** and choose the extracted project folder that contains `manifest.json`.
5. Pin **PageSweep** to the toolbar.

When updating a previously installed development copy, remove or disable the old version before loading v1.2.25. The extension should display **PageSweep**, version **1.2.25**.

## Features

- One-click full-page capture with no manual scrolling.
- One automatically downloaded PNG named `hostname_YYYY-MM-DD_HH-MM-SS.png`.
- Accurate high-DPI, zoom, fractional-scroll, and final-viewport handling.
- First-occurrence handling for fixed and sticky interface elements.
- Bounded settling for lazy-loaded images and modest page growth, with adaptive history discovery when older conversation content is actively loading.
- Restoration of scroll position and temporary page styles after success or failure.
- Persistent browser-popup progress that stays out of the downloaded PNG, with a transparent robot toolbar icon whose eyes pulse white and purple during capture.
- Pastel-amber retry guidance for failures or prolonged inactivity.
- Full capture of pages whose content scrolls inside one full-screen embedded frame (for example muse.ai share links), after a one-time per-site approval.
- No persistent website access granted at install and no required `<all_urls>` permission.

## Install a local development copy

1. Open `chrome://extensions` in Chrome.
2. Turn on **Developer mode** in the upper-right corner.
3. Click **Load unpacked**.
4. Select this project directory.
5. Confirm that **PageSweep** appears in the extensions list.
6. Use Chrome's extensions menu to pin **PageSweep** to the toolbar.

For local HTML files, open the extension's **Details** page and enable **Allow access to file URLs**.

## Usage

1. Open an `http`, `https`, or enabled local `file` page.
2. Click the **PageSweep** toolbar icon once.
3. Keep the PageSweep popup open and follow the flying robot while the page scrolls.
4. Wait for **Download started**, then open the PNG that Chrome downloads automatically.

PageSweep uses Chrome's configured download location—normally the **Downloads** folder. If Chrome's **Ask where to save each file before downloading** setting is enabled, Chrome may ask where to save the PNG. PageSweep does not choose or create a separate folder.

The toolbar eyes are white when idle and alternate white and purple during capture. The green completion popup closes after about 1.7 seconds. An amber warning offers retry guidance; an inactivity warning does not cancel the background capture.

Do not interact with or switch away from the target tab until the page returns to its original position.

## Project structure

```text
GoFullPage_ReplacementTool/
├── manifest.json
├── offscreen.html
├── docs/
│   ├── ARCHITECTURE.md
│   ├── CHANGELOG.md
│   ├── DECISION_LOG.md
│   ├── DOC_PROTOCOL.md
│   ├── E2E_SMOKE_PROTOCOL.md
│   ├── REAL_WORLD_TEST_MATRIX.md
│   ├── TODO.md
│   ├── TRIAGE.md
│   └── USER_GUIDE.md
├── src/
│   ├── background.js
│   ├── capture.js
│   └── stitch.js
├── tests/
│   └── fixtures/
│       └── fixed-elements.html
├── README.md
└── .gitignore
```

## Documentation

- [`docs/USER_GUIDE.md`](docs/USER_GUIDE.md) explains installation, usage, and current limitations.
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) describes the capture and stitching design.
- [`docs/E2E_SMOKE_PROTOCOL.md`](docs/E2E_SMOKE_PROTOCOL.md) defines browser acceptance tests.
- [`docs/REAL_WORLD_TEST_MATRIX.md`](docs/REAL_WORLD_TEST_MATRIX.md) records Stage 11 page-by-page results.
- [`docs/TODO.md`](docs/TODO.md) and [`docs/TRIAGE.md`](docs/TRIAGE.md) track current and planned work.
- [`docs/CHANGELOG.md`](docs/CHANGELOG.md) and [`docs/DECISION_LOG.md`](docs/DECISION_LOG.md) record what changed and why.
- [`docs/DOC_PROTOCOL.md`](docs/DOC_PROTOCOL.md) defines how these documents stay current.

Controlled browser fixtures live under `tests/fixtures/`.

## Send beta feedback

Use the About page's **Send feedback** link or open the [private PageSweep beta feedback form](https://forms.gle/f7kgk5EchbeFDP9K8). PageSweep first offers this form after the third successful capture. Selecting **Maybe later** schedules reminders after 6, 9, 12, and 15 additional successful captures, then PageSweep stops asking.

No GitHub account is required to download PageSweep or use the feedback form.

## License

PageSweep is proprietary beta software, not open source. It may be downloaded, installed, and run only for personal or internal evaluation, testing, and feedback under the [PageSweep Beta Evaluation License](LICENSE).

## Permissions

- `activeTab`: Grants temporary access to the current page only after the user clicks the extension.
- `scripting`: Injects the page-measurement logic into that temporarily authorized tab.
- `offscreen`: Provides an invisible extension document with the image and canvas APIs needed to stitch captured frames. A Manifest V3 service worker does not provide those DOM APIs. The document exists only during stitching.
- `downloads`: Saves the finished PNG automatically. Chrome provides no narrower permission for initiating a download.
- `storage`: Keeps the successful-capture count and feedback-prompt preference locally in Chrome. This information is not transmitted by PageSweep.
- Optional host access (`http://*/*`, `https://*/*`): Not granted at install. Used only when a page's content scrolls inside a full-screen frame from another website; PageSweep then asks, from a popup click, for that one site. Remove a site any time under the extension's **Site access** details.

The extension does not request persistent host access at install. `activeTab` grants temporary access only after the user clicks the toolbar icon. Embedded-frame access is granted per site only when you approve it.

## Supported pages

- Normal `http://` and `https://` webpages.
- Local `file://` pages when Chrome's file-URL access toggle is enabled.

Chrome prevents extensions from accessing browser-controlled surfaces such as `chrome://` pages, Chrome Web Store pages, DevTools, settings, and some built-in viewers. The extension reports these pages cleanly in its service-worker console.

## Development

This project uses plain JavaScript and native Chrome APIs; there is no dependency installation or build step.

After changing extension files, open `chrome://extensions`, click the reload button on the extension card, and refresh the target webpage.

### Debugging

- **Service-worker console:** Open `chrome://extensions`, select **PageSweep**, then click **service worker**. Capture progress, dimensions, cleanup status, and errors are logged here.
- **Webpage console:** Use the target tab's DevTools console for rare page-side cleanup warnings.
- **Extension errors:** Inspect the **Errors** button on the extension card if Chrome reports a loading or runtime problem.

### Smoke test

1. Open `chrome://extensions`.
2. Find **PageSweep** and click its **service worker** link to open DevTools.
3. Open a normal webpage in another tab.
4. Click the **PageSweep** toolbar icon.
5. Return to the service worker DevTools console.
6. Confirm that a `PageSweep triggered` message includes the tab ID, URL, and title.
7. Watch the page scroll automatically from top to bottom and return to its starting position.
8. Confirm that one PNG downloads automatically after the final frame.
9. Open the PNG and verify that its pixel width and height match the values in `PageSweep stitched PNG downloaded`.
10. Check the image from top to bottom for missing regions, blank gaps, and obvious seams.
11. Inspect `PageSweep multi-frame capture complete`; verify `captureCount` matches `framesStoredInMemory` and `cleanupErrors` is empty.

Use [`docs/E2E_SMOKE_PROTOCOL.md`](docs/E2E_SMOKE_PROTOCOL.md) for the complete checks and [`docs/REAL_WORLD_TEST_MATRIX.md`](docs/REAL_WORLD_TEST_MATRIX.md) for recorded results.

## Known limitations

- Long captures (sometimes even around 16 screens on high-DPI displays) may be downscaled and become difficult or impossible to read when exported as one PNG. Native-resolution multipart output is planned but **not yet included** in v1.2.25. The extension logs source and output scale when this happens.
- Infinite or continuously growing feeds are limited by bounded discovery rules. The planned 300-screen hard capture cap is **not yet implemented**.
- Content that takes longer than the bounded render timeout may not appear fully loaded.
- Chrome-protected pages cannot be captured.

## About and first-run guide

PageSweep opens its welcome and limitations guide once after first installation. Select **Got it** to dismiss it. To review it later, open PageSweep's extension options from Chrome's extension controls.
