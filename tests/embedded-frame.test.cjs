const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('src/background.js', 'utf8');
const begin = source.indexOf('const EMBEDDED_FRAME_MINIMUM_VIEWPORT_SHARE');
const end = source.indexOf('// --- End embedded-frame capture', begin);
assert.ok(begin > 0 && end > begin, 'embedded-frame helpers must exist');
const context = { URL, console, Math, chrome: {} };
vm.createContext(context);
vm.runInContext(source.slice(begin, end), context);
const { selectDominantEmbeddedFrame, matchEmbeddedFrameTarget, mapEmbeddedFrameCaptureDetails } = context;

// Geometry observed on the reported muse.ai share page (Chrome, macOS):
// a 1,267px-tall wrapper that never scrolls, a 60px header and a
// cross-origin iframe filling the rest of the viewport.
const MUSE_ORIGIN = 'https://xkxr6xokxugptxqc.cf.metaaiusercontent.com';
const museFrame = {
  origin: MUSE_ORIGIN, sameOrigin: false,
  left: 0, top: 60, right: 1066, bottom: 1267,
  clientLeft: 0, clientTop: 0, clientWidth: 1066, clientHeight: 1207,
};
const muse = {
  pageOrigin: 'https://muse.ai', innerWidth: 1066, innerHeight: 1267, clientWidth: 1066,
  documentHeight: 1267, documentScrollable: false, hasScrollablePanel: false, frames: [museFrame],
};

// 1. The reported page is detected and needs permission for the frame origin.
const selected = selectDominantEmbeddedFrame(muse);
assert.ok(selected, 'muse.ai wrapper must select its embedded frame');
assert.equal(selected.origin, MUSE_ORIGIN);
assert.equal(selected.permissionPattern, `${MUSE_ORIGIN}/*`);
assert.equal(selected.sameOrigin, false);
assert.deepEqual({ ...selected.contentRect }, { left: 0, top: 60, width: 1066, height: 1207 });

// 2. Established paths are untouched: any scrollable document, any prominent
//    top-level panel, small embeds, off-screen frames, ambiguous pairs and
//    non-web frames all return null (the standard capture path).
assert.equal(selectDominantEmbeddedFrame({ ...muse, documentScrollable: true }), null);
assert.equal(selectDominantEmbeddedFrame({ ...muse, hasScrollablePanel: true }), null);
assert.equal(selectDominantEmbeddedFrame({ ...muse, frames: [] }), null);
assert.equal(selectDominantEmbeddedFrame(null), null);
assert.equal(selectDominantEmbeddedFrame({ ...muse, frames: [{
  ...museFrame, top: 900, bottom: 1150, clientHeight: 250, right: 300, clientWidth: 300,
}] }), null, 'a video or ad embed must not take over');
assert.equal(selectDominantEmbeddedFrame({ ...muse, frames: [{
  ...museFrame, top: 300, bottom: 1507,
}] }), null, 'a frame extending below the viewport is not cropped');
assert.equal(selectDominantEmbeddedFrame({ ...muse, frames: [museFrame, { ...museFrame }] }), null);
assert.equal(selectDominantEmbeddedFrame({ ...muse, frames: [{ ...museFrame, origin: null }] }), null);
assert.equal(selectDominantEmbeddedFrame({ ...muse, frames: [{ ...museFrame, origin: 'chrome-extension://abc' }] }), null);

// Same-origin frames need no extra permission.
assert.equal(selectDominantEmbeddedFrame({ ...muse, frames: [{ ...museFrame, origin: 'https://muse.ai' }] }).sameOrigin, true);

// 3. Frame lookup matches the selected frame by origin and viewport size only.
const results = [
  { frameId: 0, result: { origin: 'https://muse.ai', innerWidth: 1066, innerHeight: 1267, isTop: true } },
  { frameId: 7, result: { origin: 'https://ads.example', innerWidth: 300, innerHeight: 250, isTop: false } },
  { frameId: 9, result: { origin: MUSE_ORIGIN, innerWidth: 1066, innerHeight: 1207, isTop: false } },
];
assert.equal(matchEmbeddedFrameTarget(results, selected), 9);
assert.throws(() => matchEmbeddedFrameTarget(results.slice(0, 2), selected), /could not reach/);
assert.throws(() => matchEmbeddedFrameTarget([...results, { ...results[2], frameId: 11 }], selected), /more than one/);

// Replicates background.js stitch-loop arithmetic for mapped details.
function stitchPlan(details, frameScrollYs) {
  const scrollableHeight = details.panelRect
    ? details.documentHeight - (details.viewportHeight - details.captureStep)
    : details.documentHeight;
  return frameScrollYs.map((scrollY, index) => {
    const next = frameScrollYs[index + 1];
    const uniqueHeight = next === undefined ? scrollableHeight - scrollY : next - scrollY;
    assert.ok(uniqueHeight > 0 && uniqueHeight <= details.captureStep + 1,
      `frame ${index + 1} unique height ${uniqueHeight} must fit one capture step`);
    return { destinationY: scrollY + details.panelRect.top, uniqueHeight };
  });
}

// 4. Inner document scrolling (the frame's own page scrolls).
const innerDocument = {
  scrollSurface: 'document', panelRect: null, captureStep: 1207,
  viewportWidth: 1066, viewportHeight: 1207, viewportContentWidth: 1066,
  documentWidth: 1066, documentHeight: 6000, devicePixelRatio: 2, captureCount: 5,
};
const mappedDocument = mapEmbeddedFrameCaptureDetails(innerDocument, selected);
assert.deepEqual({ ...mappedDocument.panelRect }, { left: 0, top: 60, width: 1066, height: 1207 });
assert.equal(mappedDocument.captureStep, 1207);
assert.equal(mappedDocument.viewportHeight, 1267);
assert.equal(mappedDocument.viewportWidth, 1066);
assert.equal(mappedDocument.documentHeight, 6000 + 60, 'output = header + full frame content');
assert.equal(mappedDocument.scrollSurface, 'embedded-frame/document');
const documentPlan = stitchPlan(mappedDocument, [0, 1207, 2414, 3621, 4793]);
assert.equal(documentPlan.at(-1).destinationY + documentPlan.at(-1).uniqueHeight, mappedDocument.documentHeight);

// A classic scrollbar inside the frame is cropped out like a document capture.
const withScrollbar = mapEmbeddedFrameCaptureDetails({ ...innerDocument, viewportContentWidth: 1051 }, selected);
assert.equal(withScrollbar.panelRect.width, 1051);
assert.equal(withScrollbar.documentWidth, 1051, 'the scrollbar strip is not exported');
assert.equal(withScrollbar.viewportContentWidth, 1051);
assert.equal(mappedDocument.documentWidth, 1066);

// 5. Inner panel scrolling (a box inside the frame scrolls).
const innerPanel = {
  scrollSurface: 'panel', panelRect: { left: 40, top: 80, width: 980, height: 1000 },
  captureStep: 1000, viewportWidth: 1066, viewportHeight: 1207, viewportContentWidth: 1066,
  documentWidth: 1066, documentHeight: 9000 + 1207 - 1000, devicePixelRatio: 2,
};
const mappedPanel = mapEmbeddedFrameCaptureDetails(innerPanel, selected);
assert.deepEqual({ ...mappedPanel.panelRect }, { left: 40, top: 140, width: 980, height: 1000 });
assert.equal(mappedPanel.captureStep, 1000);
assert.equal(mappedPanel.documentHeight, 9000 + 1267 - 1000);
const panelPlan = stitchPlan(mappedPanel, [0, 1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000]);
const footerTop = mappedPanel.documentHeight - (1267 - (140 + 1000));
assert.equal(panelPlan.at(-1).destinationY + panelPlan.at(-1).uniqueHeight, footerTop,
  'panel content ends exactly where the stitcher places the page footer');

// 6. A frame that moved off-screen during capture is rejected, never stitched.
assert.throws(() => mapEmbeddedFrameCaptureDetails(innerDocument, {
  ...selected, contentRect: { ...selected.contentRect, top: 200 },
}), /moved outside/);

console.log('Passed: muse.ai frame detection, unchanged standard paths, frame lookup, document and panel mapping, stitch coverage and off-screen rejection.');
