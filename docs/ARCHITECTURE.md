# Architecture

## System overview

```text
Toolbar click
    |
    v
Background service worker
    |-- injects page capture logic
    |-- receives one frame request at a time
    |-- receives explicit capture-completion details
    |-- calls captureVisibleTab
    |-- coordinates stitching and download
    |
    +--> Page capture script
    |      |-- measures a finite document boundary
    |      |-- records original scroll state
    |      |-- scrolls and requests frames
    |      |-- restores the original position and styles
    |      `-- sends completion details through runtime messaging
    |
    `--> Offscreen stitch document
           |-- receives and draws frames individually
           |-- applies a safe output scale
           `-- exports a temporary PNG Blob URL
```

## Components

### `manifest.json`

Declares Manifest V3, the toolbar action, service worker, and five narrowly scoped permissions:

- `activeTab` for user-triggered access to the current tab.
- `scripting` to inject page capture logic.
- `offscreen` to provide temporary canvas and image APIs.
- `downloads` to save the final PNG automatically.
- `storage` to retain the successful-capture count and feedback-prompt preference locally.

No persistent host permission or `<all_urls>` access is requested. Version 1.3.0 declares `http://*/*` and `https://*/*` as **optional** host permissions only. Chrome grants none at install; PageSweep requests one embedded frame's exact origin from a popup click, and only when that frame owns the viewport.

Normal `http`, `https`, and explicitly enabled local `file` pages are supported. Browser-controlled schemes remain blocked.

The manifest also registers `about.html` as the extension's options page. The background worker opens it only when Chrome reports a first installation; Chrome keeps it available later through the extension's options entry.

### `src/background.js`

Owns Chrome API calls and capture-session coordination. It prevents concurrent captures, rejects unsupported browser-controlled URLs, stores viewport frames in memory, receives explicit page-capture completion details with the injected-script result retained as a fallback, reads PNG dimensions, animates the toolbar action and displays terminal status badges, controls the offscreen stitch session, downloads the result, and logs failures by stage. After successful captures it updates a local counter and may display the beta feedback invitation. Its final cleanup clears frame memory, restores the toolbar action, removes the page overlay, and closes temporary documents even after an earlier operation fails.

Toolbar frames are decoded once into ImageData through OffscreenCanvas, then applied sequentially to both default and captured-tab actions every 450 ms. The active sequence is white/purple; completion stops updates, waits for an outstanding update, and restores the white-eye idle glyph. Console diagnostics summarize applied frames and failures. No percentage badge is displayed.

### Embedded-frame capture (1.3.0)

Some share pages are a one-screen wrapper whose content scrolls inside a full-viewport iframe from another origin. Before each capture the service worker runs a read-only top-frame probe (`probeEmbeddedFrameCandidates`). The frame path is selected (`selectDominantEmbeddedFrame`) only when the top document cannot scroll, no prominent top-level scrolling panel exists, and one fully visible `http(s)` frame covers at least half the viewport with no similar-sized rival. Otherwise the standard path runs unchanged.

For a cross-origin frame without granted access, the start request returns `needsFramePermission` and the popup offers **Allow & capture** or **Visible area only**. Because Chrome's prompt can close the popup, `permissions.onAdded` continues an approved capture for the waiting tab within two minutes. With access, the worker finds the frame's `frameId` by origin and viewport size (`matchEmbeddedFrameTarget`) and injects the unchanged `capture.js` into that frame only. Before capture.js runs, the worker sets a one-time `__pageSweepCaptureOptions.embeddedFrame` flag in that frame; for a document-scrolling frame capture.js then walks the content until its height is stable (`discoverFullDocumentLength`) and starts its normal growth budget from that height. `mapEmbeddedFrameCaptureDetails` converts the frame's results to tab coordinates as a nested panel (frame content rectangle, or an inner panel offset by it), so `stitch.js` draws the surrounding page once and the frame content in strips.

### `popup.html`, `popup.js`, and `popup.css`

The browser-owned popup renders the robot and plume in one hover wrapper, shows runtime progress, and closes 1.7 seconds after success. Confirmed failures use persistent pastel-amber guidance. A resettable 60-second inactivity timer shows a stall warning without cancelling background work; later progress can recover the UI. The unfinished track uses 7% white opacity.

### `src/capture.js`

Runs in the active webpage. It measures document and viewport geometry, establishes a bounded capture boundary, visits each target position using instant scrolling and verifies the reachable position before capture, waits for layout and visible images to settle, requests a frame, and restores the original scroll position and page styles in `finally` cleanup. Version 0.2.0 displays progress in the Chrome-owned action popup, so no progress card is inserted into captured webpage pixels. The earlier in-page implementation remains in source as a fallback. Fixed and sticky elements remain visible for their first on-screen capture and are then hidden with `visibility`, preserving page layout while preventing repeated appearances.

### `offscreen.html` and `src/stitch.js`

Provide a temporary DOM environment for image decoding and canvas composition. Frames arrive one at a time to avoid message-size failures. Normal pages retain source resolution; exceptionally tall pages use a uniform safe scale. The result is exposed through a temporary Blob URL and released after the download begins.

## Capture data flow

1. The user clicks the extension icon.
2. The service worker opens a capture session and injects `capture.js`.
3. The page script establishes dimensions and scroll targets.
4. At each target, the page settles and requests a visible-tab capture.
   The browser-owned popup remains outside captured pixels. Only the retained in-page fallback requires hiding its overlay for screenshot capture.
5. The service worker stores the PNG data URL and frame metadata.
6. After page cleanup, the service worker opens the offscreen document.
7. The stitcher receives frames individually and draws only each frame's unique region, ending the final frame at the fixed document boundary.
8. The stitcher exports a PNG Blob URL.
9. The service worker starts the download using a sanitized timestamped filename, constrains completion copy to two lines on the left, flips the mascot artwork to face that message, displays the check in the lower-right space between the mascot and progress track, and holds the completed state for 1.7 seconds while the mascot hovers in the protected upper-right.
10. The temporary Blob URL and offscreen document are released.

## Current boundaries

- V1 captures one active tab after an explicit toolbar click.
- The initial document height establishes a finite boundary. Modest lazy-load growth is accepted up to 20 percent or 5,000 CSS pixels, whichever is smaller; infinite feeds are not followed indefinitely.
- Page manipulation and output file management are intentionally separate, allowing future capture metadata to be routed elsewhere without changing page logic.
