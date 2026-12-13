const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const source = fs.readFileSync("popup.js", "utf8");

function makeElement() {
  const classes = new Set();
  return {
    style: {}, textContent: "", hidden: true, onclick: null,
    classList: { add: (c) => classes.add(c), remove: (c) => classes.delete(c), has: (c) => classes.has(c) },
  };
}

async function scenario({ grant }) {
  const elements = {
    "#card": makeElement(), "#status": makeElement(), "#bar": makeElement(),
    "#robot-position": makeElement(), "#frame-permission": makeElement(),
    "#allow-frame": makeElement(), "#skip-frame": makeElement(),
  };
  const sent = [];
  const requested = [];
  const responses = [
    { ok: true, needsFramePermission: {
      origin: "https://frame.example", host: "frame.example", permissionPattern: "https://frame.example/*",
    } },
    { ok: true },
  ];
  const context = {
    document: { querySelector: (selector) => elements[selector] },
    chrome: {
      runtime: {
        onMessage: { addListener() {} },
        sendMessage: (message) => { sent.push(message); return Promise.resolve(responses.shift() || { ok: true }); },
      },
      permissions: { request: (request) => { requested.push(request); return Promise.resolve(grant); } },
    },
    setTimeout: () => 1,
    clearTimeout: () => {},
    window: { close() {} },
  };
  vm.createContext(context);
  vm.runInContext(source, context);
  await new Promise((resolve) => setImmediate(resolve));

  // The first start request pauses for permission instead of capturing.
  assert.equal(sent.length, 1);
  assert.equal(sent[0].type, "start-popup-capture");
  assert.equal(elements["#frame-permission"].hidden, false);
  assert.ok(elements["#card"].classList.has("permission"));
  assert.match(elements["#status"].textContent, /frame\.example/);
  return { elements, sent, requested };
}

(async () => {
  // Allow: Chrome's prompt is requested for exactly that origin, then capture restarts.
  const allowed = await scenario({ grant: true });
  allowed.elements["#allow-frame"].onclick();
  await new Promise((resolve) => setImmediate(resolve));
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(allowed.requested.map((r) => [...r.origins]), [["https://frame.example/*"]]);
  assert.equal(allowed.sent.length, 2);
  assert.equal(allowed.sent[1].skipEmbeddedFrame, undefined);
  assert.equal(allowed.elements["#frame-permission"].hidden, true);

  // Declined: nothing is captured and the user keeps both choices.
  const declined = await scenario({ grant: false });
  declined.elements["#allow-frame"].onclick();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(declined.sent.length, 1);
  assert.match(declined.elements["#status"].textContent, /not granted/);

  // Visible area only: the established capture path, no permission request.
  const skipped = await scenario({ grant: true });
  skipped.elements["#skip-frame"].onclick();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(skipped.requested.length, 0);
  assert.equal(skipped.sent[1].skipEmbeddedFrame, true);

  console.log("Passed: embedded-frame permission prompt, allow, decline and visible-area-only choices.");
})().catch((error) => { console.error(error); process.exitCode = 1; });
