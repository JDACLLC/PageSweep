# End-to-End Smoke-Test Protocol

## Purpose

Use this checklist before declaring a capture stage complete and before a release. Record the page category, result, observed issue, expected behavior, and fix when applicable. Do not record a pass when a required check was skipped.

## Test environment

- Current stable Google Chrome with Developer mode enabled.
- Extension loaded unpacked from the repository root.
- Extension reloaded after every code change.
- Service-worker DevTools console open for diagnostics.
- Test begins on a normal `http` or `https` page unless testing unsupported-page behavior.

## Core happy path

1. Open a test page and note the starting scroll position.
2. Click the **PageSweep** toolbar icon once.
3. Confirm the page scrolls automatically without manual input.
4. Confirm the PageSweep toolbar popup remains open, its mascot moves forward and upward with a gentle hover, and its progress advances.
5. If PageSweep is pinned, confirm its white idle eyes alternate white/purple during capture without displaying a numeric badge.
6. Confirm exactly one PNG downloads.
7. Confirm the filename follows `hostname_YYYY-MM-DD_HH-MM-SS.png`.
8. Confirm the page returns to its exact starting position.
9. Confirm the overlay reports **Download started** in no more than two lines on the left, the mascot turns to face the message and hovers without overlapping it in the upper-right, and the completion check appears above the track for about 1.7 seconds before the card disappears.
10. Open the PNG and inspect it from top to bottom.
11. Confirm the PageSweep overlay does not appear anywhere in the PNG.
12. Confirm major content is present without blank gaps or missing regions.
13. Confirm the console contains a completion message and no uncaught error.

**Progress UI validation:** Passed 2026-08-12. The in-page card, animated arrow, progress bar, toolbar animation, and completion state appeared correctly. The eased frame transition was visually acceptable, and the PageSweep interface did not appear in the downloaded PNG.

**Mascot motion validation:** Passed 2026-09-13 on short and long webpages with PageSweep 0.1.6. The mascot rose throughout capture without moving backward, and its separate subtle bob and rotation retained the approved hovering feel.

## Progress-card visibility timing

1. Reload the measurement build and open the service-worker console.
2. Capture one short page and one approximately 20-frame page without switching tabs.
3. After each capture, expand **PageSweep progress-card visibility baseline**.
4. Record `frameCount` and the average and maximum values under `summary`.
5. Confirm the downloaded PNG contains no PageSweep interface before accepting the baseline.

Use the same pages and browser window for the optimized retest. Compare `hidePreparationMs`, `hiddenUntilFadeMs`, and `totalUntilFadeMs`; treat `captureApiMs` as Chrome-controlled time rather than transition time.

**Persistent popup validation — 2026-09-14:** Passed on short and long pages. The Chrome-owned mascot card remained visible and updated throughout capture without repeated disappearance, and both captures completed successfully. Version 0.2.0 removes temporary measurement instrumentation; final clean-build regression remains pending.

## First-run guide checks

- A new installation opens the PageSweep welcome guide once.
- The guide states that Chrome controls the download location and may show a save prompt depending on Chrome settings.
- The guide lists protected pages, exceptionally tall pages, infinite feeds, and slow-loading content as current limitations.
- The guide states that captured webpage content is processed locally and is not sent to an external server.
- **Got it** closes the guide.
- Reloading or updating PageSweep does not automatically reopen the guide.
- PageSweep's extension-options entry reopens the guide on demand.

**First-run guide visual validation:** Passed 2026-08-12. Card order, version display, **Got it** action, JDAC.ai footer link, limitations, privacy language, and Chrome-controlled download guidance were approved.

## Beta feedback invitation checks

- The first two successful captures do not show a feedback invitation.
- The third successful capture shows the invitation only after capture cleanup and download initiation.
- **Give feedback** opens `https://forms.gle/f7kgk5EchbeFDP9K8` in a new tab and suppresses future invitations.
- The invitation reads **Feedback Requested** and asks for three minutes to complete the survey.
- **Maybe later** closes the invitation and schedules later prompts after 6, 9, 12, and 15 additional successful captures.
- Invitations therefore occur at successful-capture totals 3, 9, 18, 30, and 45, then stop.
- Failed capture attempts do not increase the successful-capture count.
- An ignored invitation is removed before a later capture and never appears in the PNG.
- The About page's **Send feedback** link opens the same Google Form.

**Beta feedback validation:** Passed 2026-08-12. The Google Form opened correctly, the post-capture invitation appeared, the approved copy and actions were displayed, and the progressive reminder schedule was verified.

## Stage 6 regression checks

- Shorter-than-viewport page: one frame, valid PNG, no extra blank height.
- Several-screen static page: all frames captured and stitched.
- Non-zero starting position: exact restoration after capture.
- High-DPI display: captured frame dimensions agree with viewport size and device-pixel scale.
- Long page with more than 64 MiB of combined frame data: stitching succeeds through individual frame transfer.
- Page beyond canvas limits: one complete downscaled PNG downloads and the console emits the expected warning.

## Stage 7 acceptance checks

- Page height evenly divisible by the viewport height.
- Page height not evenly divisible by the viewport height. **Passed 2026-08-12 on a very long page.**
- Final remaining region smaller than half a viewport.
- Page shorter than one viewport.
- No duplicated bottom content, missing strip, blank gap, or visible overlap seam. **Passed in the recorded very-long-page test.**

## Stage 8 acceptance checks

- Fixed navigation appears once and its original visibility is restored afterward. **Passed 2026-08-12.**
- Sticky header appears once rather than in every viewport frame. **Passed 2026-08-12.**
- Floating chat control or action button appears once.
- Fixed footer appears once.
- Sticky sidebar that first becomes visible below the first viewport appears once at its first visible location. **Passed 2026-08-12.**
- Suppressed elements do not cause content to shift or collapse.
- Browser scrollbar thumbs do not repeat along the stitched image edge, including macOS overlay scrollbars.
- A capture started partway down the page still restores the exact scroll position and all temporary visibility changes.

## Stage 9 acceptance checks

- Images that normally lazy-load when scrolled into view appear in the final PNG. **Passed 2026-08-12 on a 100-image native lazy-loading demo.**
- A modest increase in document height is included and reported as `boundaryGrowth`.
- An infinite or continuously growing page stops at the bounded capture limit.
- A slow or animated viewport does not wait longer than the per-frame hard timeout.
- `stabilizationTimeouts` reports viewports that reached the hard timeout.
- The extension still respects Chrome's screenshot rate limit. **Passed without rate-limit errors.**
- Short static pages do not incur an unbounded wait.
- Lazy-load layout shifts do not override restoration of the original scroll position. **Passed after the scroll-anchoring correction.**

## Stage 10 acceptance checks

- Clicking the extension on `chrome://extensions` logs a clean unsupported-page message and does not scroll or download. **Passed 2026-08-12.**
- A successful capture reports an empty `cleanupErrors` array.
- Starting from a non-zero position restores the exact X and Y coordinates.
- Smooth-scrolling and scroll-anchoring inline styles match their original values after capture.
- Fixed and sticky element visibility matches its original state after capture.
- Temporary scrollbar suppression is removed after capture.
- A failed capture does not prevent the next toolbar click from starting a new capture.
- Frame memory and the temporary offscreen document are released after success and failure.
- Errors identify whether failure occurred during page capture, image stitching, or PNG download.

## Full V1 test matrix

Detailed evidence and remaining steps are maintained in `REAL_WORLD_TEST_MATRIX.md`.

The controlled fixed-element regression fixture is `tests/fixtures/fixed-elements.html`.

| Category | Result | Observed issue | Expected behavior | Fix |
|---|---|---|---|---|
| Simple static page | Pass | — | Complete PNG | Example Domain |
| Long article | Pass | Initial overlay scrollbar | Complete PNG | CNN; scrollbar suppression added |
| Marketing website | Pass | — | Complete PNG | Spawn.page |
| Documentation site | Pass | Initial overlay scrollbar | Complete PNG | Position Sticky demo; scrollbar suppression added |
| Sticky navigation | Pass | — | No repeated navigation | Position Sticky demo |
| Lazy-loaded images | Pass with limitation | Tall output downscaled | Loaded content captured within bounded wait | Native 100-image demo |
| Floating chat UI | Pass | Public candidate changed unexpectedly | Floating UI not repeated | Controlled fixed-element fixture |
| Very long webpage | Pass with limitation | Output downscaled | Entire page in one PNG with warning | Safe uniform scaling |
| Page shorter than viewport | Pass | — | One correctly sized image | Example Domain |
| Complex responsive web app | Pass | — | Stable complete capture | Google News |

## Failure reporting

Capture the full console error and record:

- Page category and approximate dimensions.
- Starting scroll position and device-pixel ratio.
- Last successful stage or frame.
- Whether the page state was restored.
- Whether a partial or incorrect file downloaded.
- Smallest correction applied and regression page retested.

## Refinement-branch validation — 2026-09-16

- Bottom-start capture: user reported a correct completed capture in 0.2.13. Middle-start and exact restoration checks remain pending.
- Toolbar animation: user confirmed visible white/purple/dark phases in 0.2.17 and approved the simplified white/purple cycle in 0.2.18.
- Automated checks: JavaScript syntax, diff whitespace, scroll-position regression, and mocked toolbar sequence/stop/idle restoration passed during implementation. Mock checks do not establish Chrome rendering; the user retest supplies that evidence.
- Still pending: amber failure/inactivity visual review, fainter track contrast, synchronized plume motion, popup dismissal and comparative capture timing.
- If toolbar animation regresses, inspect **PageSweep toolbar animation summary** and toolbar warnings in service-worker DevTools. Successful API updates do not alone prove visible rendering.

## Embedded-frame capture checks — 1.3.0-test

1. Open the muse.ai Notion-to-Web share link and select **PageSweep**.
2. Confirm the popup shows the embedded-content message with **Allow & capture** and **Visible area only**.
3. Select **Allow & capture**, approve Chrome's prompt, and confirm one PNG downloads.
4. Confirm the PNG includes the muse.ai header once, then the full frame content through the last section, with no gaps or repeats.
5. Capture the same page again and confirm no prompt appears.
6. Select **Visible area only** on a fresh site and confirm the previous one-screen behavior.
7. Regression: capture Fox News, a Base44 app and a ChatGPT conversation; confirm results match 1.2.25 and no prompt appears.

**Result:** Fixture harness passed 2026-12-12 (Chrome for Testing 158, Linux): embedded fixture 1265 x 6060 complete; ordinary page unchanged. Lazy-growth fixture 1265 x 12060 complete. First real muse.ai run (Jon, 2026-12-12, 1.3.0) captured the frame but ended before the footer. **Jon's retest on 1.3.1 passed** (complete capture, desktop Chrome, macOS). Steps 2, 5 and 6 (prompt behavior) and step 7 (Fox News, Base44, ChatGPT regressions) were not separately recorded and remain open.
