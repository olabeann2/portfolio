import assert from "node:assert/strict";
import { bindFolderReplay } from "../js/cover.js";

// Simulate delayed downloads, decode failures, navigation and repeated taps.
// The poster must never be removed from the DOM.
const browser = new EventTarget();
const page = new EventTarget();
const originalURL = globalThis.URL;
const images = [];
const urls = new Set();
let intersect,
  reduced = false,
  fail = false;
class TestImage extends EventTarget {
  decode() {
    images.push(this);
    return new Promise((resolve, reject) => {
      this.finish = resolve;
      this.fail = reject;
    });
  }
  remove() {
    this.removed = true;
  }
}
class Observer {
  constructor(callback) {
    intersect = () => callback([{ isIntersecting: true, intersectionRatio: 0.5 }]);
  }
  observe() {}
  disconnect() {}
}
const mockURL = {
  createObjectURL(blob) {
    const url = originalURL.createObjectURL(blob);
    urls.add(url);
    return url;
  },
  revokeObjectURL(url) {
    assert(urls.delete(url));
    originalURL.revokeObjectURL(url);
  },
};
const mocks = {
  window: Object.assign(browser, {
    matchMedia: () => ({ matches: reduced }),
    URL: mockURL,
    IntersectionObserver: Observer,
  }),
  document: page,
  URL: mockURL,
  innerHeight: 800,
  Image: TestImage,
  IntersectionObserver: Observer,
  fetch: async () => {
    if (fail) throw Error("offline");
    return { ok: true, blob: () => new Blob(["<svg/>"], { type: "image/svg+xml" }) };
  },
};
function setup() {
  intersect = undefined;
  const button = Object.assign(new EventTarget(), { hidden: true, dataset: { motion: "motion.svg" } });
  const poster = Object.assign(new TestImage(), { src: "still", currentSrc: "still" });
  const alternate = {
    isConnected: true,
    srcset: "open",
    remove() {
      this.isConnected = false;
    },
  };
  const slot = { hidden: false, getBoundingClientRect: () => ({ top: 250, bottom: 520 }) };
  const layers = [];
  const elements = { ".folder-replay": button, "picture img": poster, source: alternate };
  bindFolderReplay({
    querySelector: (s) => elements[s],
    closest: () => slot,
    prepend: (img) => layers.push(img),
  });
  const visible = () => layers.find((img) => !img.removed) || poster;
  return { button, poster, visible, slot };
}

const saved = Object.fromEntries(Object.keys(mocks).map((key) => [key, globalThis[key]]));
try {
  Object.assign(globalThis, mocks);
  const { button, poster, visible } = setup();
  assert(button.hidden);
  await intersect();
  assert.equal(visible(), poster);
  assert(!button.hidden);
  images[0].finish();
  await Promise.resolve();
  assert.equal(visible(), images[0]);
  button.dispatchEvent(new Event("click"));
  button.dispatchEvent(new Event("click"));
  images[2].finish();
  images[1].finish();
  await Promise.resolve();
  assert.equal(visible(), images[2]);
  assert.equal(urls.size, 1);
  browser.dispatchEvent(new Event("pagehide"));
  assert.equal(visible(), poster);
  assert.equal(urls.size, 0);
  button.dispatchEvent(new Event("click"));
  images[3].fail();
  await Promise.resolve();
  assert.equal(visible(), poster);
  assert(button.hidden);
  assert.equal(urls.size, 0);
  fail = true;
  const offline = setup();
  await intersect();
  assert(offline.button.hidden);
  assert.equal(offline.visible(), offline.poster);
  offline.poster.dispatchEvent(new Event("error"));
  assert.equal(offline.poster.src, "open");
  assert.equal(offline.slot.hidden, false);
  offline.poster.dispatchEvent(new Event("error"));
  assert(offline.slot.hidden);
  reduced = true;
  assert(setup().button.hidden);
  assert.equal(intersect, undefined);
} finally {
  Object.assign(globalThis, saved);
  for (const key of Object.keys(saved)) if (saved[key] === undefined) delete globalThis[key];
}
