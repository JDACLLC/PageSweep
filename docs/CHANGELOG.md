# Changelog

All notable changes to this project are documented here. The project uses semantic versioning.

## [Unreleased]

### Planned; not shipped

- Investigate standard-page pixelation after zoom beyond 100% (issue #9); screenshot evidence from Fox News. Native-resolution multipart output (#6), capture/time ceiling (#13), and footer contact email (#15) are pending, not implemented.

## [1.3.1] — Embedded-frame capture release (2026-12-12)

### Validation

- Jon confirmed a complete live capture of the muse.ai Notion-to-Web share link in desktop Chrome on macOS with 1.3.1 (2026-12-12), after 1.3.0 had ended before the footer.
- Fox News, Base44 and ChatGPT regressions have not been rerun on 1.3.1; ordinary-page regression is covered by the fixture harness only.

### Fixed

- Embedded-frame captures ended before the page footer when lazy-loaded images grew the page past the growth allowance (Jon's first muse.ai test on 1.3.0). The frame is now walked until its height is stable before capture; see 1.3.0 notes below.
- The frame's own scrollbar strip is no longer exported beside full-width frame content.

## [1.3.0-test] — Embedded-frame capture (2026-12-12, development only)

### Added

- Capture pages whose content scrolls inside one full-viewport embedded frame, such as muse.ai share links. Previously the top page reported one screen of height and PageSweep exported only the first screen, silently missing the rest.
- One-time, per-site access prompt in the popup when that frame comes from another website: **Allow & capture** asks Chrome for access to that site only; **Visible area only** keeps the previous behavior.
- Embedded-frame captures first walk the frame top to bottom until its height stops changing, so lazy-loaded images are in place before the capture boundary is fixed. Jon's first live muse.ai test (2026-12-12) captured the frame but ended before the page footer; a fixture that grows 6x while scrolling reproduced it (1265 x 6660 of 12060) and now captures completely. Bounded to 45 seconds and six passes; endless growth reports an incomplete capture instead of a truncated PNG. Ordinary pages do not take this step.
- If Chrome's permission prompt closes the popup, the service worker continues the approved capture for that tab (two-minute window, exact site only).
- Optional host permissions (`http://*/*`, `https://*/*`). Nothing is granted at install; Chrome grants a single site only after the user clicks **Allow & capture** and approves Chrome's prompt.
- Tests: `tests/embedded-frame.test.cjs` (detection, unchanged standard paths, frame lookup, document/panel mapping, stitch coverage) and `tests/frame-permission-popup.test.cjs` (allow, decline, visible-area-only).

### Changed

- A read-only preflight runs before each capture. Scrollable pages exit it on the first measurement and keep the established document and nested-panel paths unchanged. `capture.js` and `stitch.js` are unchanged; the frame capture reuses the existing nested-panel stitching contract.

### Validation and limitations

- Detection verified live on the reported muse.ai page (one cross-origin frame, 1,066 x 1,263 at top 60) and confirmed to leave a long Wikipedia article on the standard path.
- End-to-end capture passed in Chrome for Testing 158 (Linux) with the unpacked extension on a muse-style fixture: a one-screen wrapper with a 60px header and a cross-origin frame holding 6,000px of numbered bands. 1.2.25 exported 1280 x 720 (first screen only); 1.3.0 exported 1265 x 6060 with all 20 bands in order, aligned seams, the header once, and the frame scrollbar excluded. A 25-section ordinary page exported 1265 x 8000 on the unchanged path. The harness granted host access in place of the toolbar click and Allow prompt.
- Lazy-growth fixture (20 bands expanding from 100px to 600px when scrolled into view): 1265 x 12060, all bands in order.
- **Still required before release:** the real muse.ai link and Fox News, Base44 and ChatGPT regressions in desktop Chrome on macOS.
- Collapsed sections inside the frame are captured as shown; PageSweep does not expand them.
- Pre-existing harness failures on `main` are unchanged: `dynamic-stabilization` (fixture lacks `scrollSurface`) and `welcome-license` (license text assertion).

## [1.2.25] — Adaptive history reliability and license viewer (2026-10-12)

### Changed

- Adaptive, bounded oldest-history probing extends beyond the ordinary 16-second window only while a nested conversation genuinely loads older history, with a maximum 90-second progression allowance.
- Enhanced phase-specific capture failure diagnostics and frame-stability counters without changing the underlying ordinary-page capture mechanism.
- Updated welcome-page mascot and beta license viewer presentation; legal terms retained.

### Validation and limitations

- Live consecutive Chrome/macOS checks: Fox News twice, Base44 long, Fox News after Base44, ChatGPT 92 frames; user confirmed successful stitches and original scroll restoration on Base44 and ChatGPT.
- Significant PNG pixelation remains even for shorter Fox News captures when zoomed; multipart native-resolution files and 300-screen limit are not included.


## [1.2.24] — Nested-scrolling release and icon alignment (2026-10-12)

- Primary support for nested and reverse-scrolling long pages, including bounded history discovery and verified initial-view restoration.
- Ordinary document footer coverage guard retains strict PNG stitching frame checks.
- Change Chrome extension listing/manager icon to the **existing mascot-glyph robot icon** at 16, 32, 48 and 128 px; toolbar animated icons are unchanged.
- Keep existing single-PNG `hostname_YYYY-MM-DD_HH-MM-SS.png` naming and behavior; multipart output is deferred to another project/release.
- Tester reported successful Fox News 1.2.23 capture and Base44 1.2.22 restoration. The 1.2.23 Base44 167-screen run was in progress at last report; Chrome Web Store upload and external user validation are separate requirements.


## [1.2.23-test] — Ordinary-page end coverage (2026-10-12)

- Fox News Chrome 154 macOS 1.2.22 incident: 15 frames, last frame at y=18,326, viewport height 1,323, reported page height 20,972. Stitcher rejected a last-frame unique height of 2,646; 1,323px were not represented.
- Re-measure page height before declaring capture complete, and enforce final-frame coverage against the declared output extent. Continue if accessible; otherwise reject as incomplete *before* stitching rather than silently truncate.
- Preserve strict stitch safety check, existing nested/restoration paths, mascot and download behavior.
- Six focused source tests pass under isolated JS harness, including a Fox News arithmetic regression. **No live Chrome validation yet.**


## [1.2.22-test] — Verified nested panel restoration (2026-10-12)

- Restore original nested-panel viewing content using a visual anchor, with bounded reattempts after layout shifts.
- Fall back to raw initial panel coordinate when content nodes are replaced; preserve CSS declarations and priorities after restoration.
- Explicit incomplete-capture error if original position cannot be verified rather than claiming success.
- Added deterministic restoration cases for shifted content, detached nodes, and scroll refusal.
- **Not Chrome end-to-end tested; hold production and draft PR pending live Base44/ChatGPT, conventional-page and Windows regressions.**


## [1.2.21-test] — Oldest-history discovery (2026-10-12)

- Primary nested-scroll release candidate now probes the oldest reachable scroll boundary before the first frame, repeats after async growth and requires a quiet period.
- Bounded to 16 seconds / 25 probes with a finite maximum expansion; unresolved history shows an incomplete-capture error instead of silently delivering a truncated PNG.
- Conventional document capture bypasses history discovery. Embedded code/prompt expansion remains deferred.
- Isolated simulations passed for delayed older content, stable content and never-settling history. **Real Chrome full-history capture, regular-page regression and Windows checks are still required.**
- GitHub issues: #3 (primary history loading), #4 (embedded code/prompt follow-up).


## [1.2.20-test] — Development only (2026-10-12)

### In progress

- Added general-purpose primary scroll-surface discovery for conventional and internal panels, including negative scroll coordinates.
- Added nested viewport strip compositing to the existing PNG stitcher, preserving surrounding interface chrome once.
- Embedded code/prompt expansion **excluded from this RC**; reserved for the follow-up development branch.
- Preserved the existing toolbar/popup mascot code, automatic PNG download, offscreen compatibility fallbacks, and conventional capture path.
- Added deterministic scroll/embedded fixtures and regression tests.

### Verification needed before release

- **Not Chrome end-to-end validated.** Recheck complete ChatGPT and Base44 captures, including negative scrolling, growth, accurate PNG content and restoration.
- Validate embedded code/prompt expansion on a real conversation; inspect final PNG and verify no clipped surrounding content.
- Re-run Fox News/static pages, mascot, automatic download and Windows smoke tests.
- Measure performance against production 0.2.18, resolve failures, and merge only after approval.
- This version label identifies an isolated development test; production remains 0.2.18.


## [0.2.18] — 2026-09-16

### Changed

- Version 0.2.18 simplifies the verified toolbar animation to white and purple eyes, removing the dark phase.

- Version 0.2.16 uses white eyes for the idle toolbar icon as well as the first capture frame, making the loaded artwork directly verifiable before capture. Capture continues white, purple, dark, then white.

- Version 0.2.15 keeps toolbar eyes full size and cycles white, purple, and dark at 450 ms per state for a clearer capture indicator.

- Version 0.2.14 alternates visibly dim, narrow eyes with bright full-height eyes every 450 ms in the toolbar, and halves the unfinished progress track opacity.

- Across versions 0.2.4–0.2.9, completed the small-size cape refinement, removed the redundant numeric toolbar badge, and replaced the toolbar arrow with a higher-contrast, edge-filling transparent robot glyph whose larger eyes pulse through three brightness levels during capture while retaining the final success or error symbol.

- User approved the working white/purple toolbar pulse in 0.2.18 on 2026-09-16. Bottom-start capture passed the earlier 0.2.13 user retest. These changes are consolidated into main for v0.2.18; the v0.2.3 release and guides remain preserved.

### Fixed

- Version 0.2.17 preloads toolbar frames into ImageData, applies them to the default action and captured tab, serializes animation updates, and reports accepted frames and errors instead of silently discarding icon-update failures. User verified the live toolbar animation on 2026-09-16.

- Version 0.2.13 adds a persistent pastel-amber popup failure state with refresh-and-retry guidance. A 60-second popup inactivity watchdog resets on progress and reports a stalled connection without claiming the background operation was cancelled. The toolbar failure badge also uses amber.

- Version 0.2.12 explicitly requests instant scrolling, verifies the reachable scroll position before screenshots, rejects noncontiguous frames, and sends failures to the popup instead of leaving it on Preparing PNG. Bottom-start capture passed user retesting; middle-start and exact scroll-restoration checks remain pending.
- Version 0.2.11 closes the browser-owned popup 1.7 seconds after success and adds console timing fields for viewport capture and elapsed time until download; capture pacing remains unchanged.
- Bumped the extension version to 0.2.10 and moved hover motion to a shared robot-and-plume wrapper so the mascot no longer floats independently into or away from its booster plume.

### Validation

- Release checks passed on 2026-09-16: JavaScript syntax, scroll-position regression, manifest asset references, and diff whitespace.
- No new full Chrome end-to-end run was performed for publication. Remaining manual checks are recorded in E2E_SMOKE_PROTOCOL.md.

## [0.2.3] — 2026-09-15

### Added

- Added a browser-owned toolbar-popup prototype that carries the mascot progress card outside captured webpage pixels.
- Added baseline progress-card visibility diagnostics with per-frame and aggregate measurements for hide preparation, hidden repaint, Chrome capture, and return-fade timing.
- Failure diagnostics now report the PageSweep version, browser version and user-agent details, operating system and architecture, and relevant Chrome API availability.
- Capture completion now identifies **Full resolution** or **Reduced to fit Chrome limits**, while console diagnostics report source scale, output scale, final dimensions, and whether downscaling occurred.
- A four-step visual GitHub installation guide displayed prominently in the README and user guide.
- A limited beta evaluation license and private Google Forms feedback link available from the About page and an invitation after the third successful capture.
- A one-time first-install welcome page with download-location guidance, current limitations, privacy information, and a permanently available extension-options entry.
- An animated PageSweep capture overlay, toolbar-arrow animation, percentage badge, and success or failure status.
- Stage-specific error reporting for page capture, image stitching, and download failures.
- Bounded layout stabilization and visible-image decoding before each viewport capture.
- Manifest V3 extension shell and toolbar action.
- Active-tab logging and injected page measurement.
- Single visible-viewport PNG capture and filename generation.
- Controlled full-page scrolling with original-position restoration.
- Rate-limited multi-frame capture with frame diagnostics.
- Offscreen canvas stitching and automatic PNG download.
- Project documentation protocol, work tracking, architecture, decisions, smoke testing, and optional user guide.
- A real-world test matrix that separates verified results, qualified passes, and unrun cases.
- Final installation, usage, permission, debugging, testing, and known-limitation documentation.

### Changed

- Bumped the extension version to 0.2.3, enlarged the tightly framed plume by 25 percent, and raised the early flight path by 6 pixels to preserve clearance above the progress track.
- Bumped the extension version to 0.2.2 and replaced the padded plume sprite with a verified transparent, tightly framed flame positioned lower beneath the robot body for better visibility.
- Bumped the extension version to 0.2.1, restored the animated blue-to-purple text gradient from the approved in-page card, and enlarged the popup plume by approximately 55 percent with a stronger glow and subtle pulse.
- Promoted the persistent browser-owned mascot progress experience to version 0.2.0 after successful short- and long-page validation, and removed temporary visibility-timing instrumentation.
- Bumped the extension version to 0.1.12 for the isolated popup-progress experiment; the in-page card is disabled on this branch while the approved 0.1.10 milestone remains preserved.
- Bumped the extension version to 0.1.11 for the measurement-only flashing baseline; capture transitions remain unchanged.
- Bumped the extension version to 0.1.10 and raised the completion check by 8 pixels to balance its clearance between the mascot and progress track.
- Bumped the extension version to 0.1.9, protected the mascot's upper-right destination with an end-state-only two-line text boundary, and flipped the mascot at completion so it faces the success message while hovering.
- Bumped the extension version to 0.1.8 and raised the mascot's starting flight path by 12 pixels so the robot and booster plume begin visibly above the progress track.
- Bumped the extension version to 0.1.7, moved the completion check to the lower-right above the progress track, and extended the mascot's climb into the freed upper-right area without increasing the card height.
- Synchronized the user guide, architecture, smoke-test protocol, decision log, TODO, and triage records with the approved PageSweep 0.1.6 mascot motion.
- Bumped the extension version to 0.1.6 and revised the mascot path to use the existing card height for a continuous, more visible ascent throughout capture.
- Bumped the extension version to 0.1.5, added a gentle progress-driven flight path from lower-left to upper-right, moved the completion check beside the status text, and extended the completed-state hold to 1.7 seconds.
- Bumped the extension version to 0.1.4 and replaced the dotted progress treatment with a clean illuminated scan track.
- Bumped the extension version to 0.1.3 for reliable long-page completion delivery.
- Bumped the extension version to 0.1.2 for the robot-progress and long-page termination test build.
- Revised the beta invitation copy and reminder cadence to prompt at successful-capture totals 3, 9, 18, 30, and 45 before stopping automatically.
- Reworded capture completion as **Download started** so the status remains accurate for default folders, custom download locations, and save-location prompts.
- Smoothed the progress overlay's frame-capture transition with a short fade out and fade in instead of an abrupt flash.
- Added first-page GitHub ZIP installation instructions for unpacked friend testing.
- Rebranded the extension as **PageSweep — Capture the whole page**, with a new toolbar and store-ready icon set.
- The finite capture boundary can grow by up to 20 percent or 5,000 CSS pixels, whichever is smaller, when lazy-loaded content modestly expands the page.
- Fixed and sticky elements remain visible for their first captured occurrence, then use temporary layout-preserving suppression in later frames.
- Each captured frame now contributes only the vertical region not covered by the next frame. The final frame is cropped exactly at the fixed document boundary.
- Viewport frames are transferred to the offscreen stitcher one at a time to stay below Chrome's 64 MiB extension-message limit.
- Exceptionally tall pages are uniformly downscaled to the highest safe canvas resolution while preserving the complete page.

### Fixed

- Delivered page-capture completion details through runtime messaging, with the injected-script return retained as a fallback, so long captures can proceed to stitching when Chrome omits the file-injection result.
- Kept reachable-end trimming separate from lazy-load boundary growth in capture diagnostics and stopped displaying an unattempted final frame while confirming the page endpoint.
- Treat a page that has already scrolled through multiple frames and can no longer advance as having reached its browser-accessible end, preventing duplicate final frames and allowing the captured frames to proceed to stitching.
- Preserve injected page-script failures instead of replacing them with a misleading claim that captured frames were unusable.
- Offscreen stitching now supports browsers without `runtime.getContexts()` through the documented service-worker client fallback, and locks document creation to prevent concurrent setup attempts.
- Capture frames now wait for the progress overlay to be hidden and repainted so PageSweep's own interface is excluded from downloaded PNGs.
- Allowed explicitly user-triggered capture of local `file:` test pages when Chrome's file-URL access toggle is enabled.
- Guaranteed independent cleanup attempts for scroll position, smooth scrolling, scroll anchoring, fixed-element styles, frame memory, Blob URLs, and offscreen documents.
- Protected browser-controlled pages now fail cleanly with an actionable console message.
- Prevented lazy-load layout shifts and Chrome scroll anchoring from leaving the page at the bottom after capture.
- Prevented standard and macOS overlay scrollbar thumbs from repeating along the stitched image edge.
- Prevented fixed navigation, sticky headers, floating controls, and similar elements from repeating throughout the stitched PNG.
- Removed duplicated bottom content and overdraw caused by a partially overlapping final viewport.
- Prevented oversized multi-frame messages from aborting stitching.
- Prevented PNG export failure when a page exceeds Chrome's native canvas limits.

### Validated

- Confirmed protected Chrome pages fail cleanly without scrolling or downloading.
- Completed the ten-category real-world capture matrix, including static, article, marketing, documentation, sticky, lazy-loaded, floating-control, exceptionally tall, short, and responsive-app pages.

### Known limitations

- Exceptionally tall captures may have reduced resolution.
- Capture progress is visible only through scrolling and service-worker console messages.
