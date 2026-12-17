import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = (path) => readFileSync(join(root, path), "utf8");
const html = read("index.html");
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
assert.equal(new Set(ids).size, ids.length, "Two elements use the same ID");
assert.doesNotMatch(html, /;base64,|<style[\s>]|<script>|\sstyle="/);
const refs = [...html.matchAll(/\s(?:src|poster|href)="([^"]+)"/g)].map((match) => match[1]);
const localRefs = new Set();
for (const ref of refs) {
  if (ref.startsWith("#")) {
    assert.ok(ids.includes(ref.slice(1)), "Broken section " + ref);
  } else if (!/^[a-z]+:/i.test(ref)) {
    assert(!ref.startsWith("/"), "GitHub Pages requires a project-relative path: " + ref);
    const [resource, fragment] = ref.split("#");
    const [path] = resource.split("?");
    assert(existsSync(join(root, path)), "Missing asset " + path);
    if (fragment) assert(read(path).includes('id="' + fragment + '"'), "Missing icon " + ref);
    localRefs.add(path);
  }
}

const filesUnder = (folder) =>
  readdirSync(join(root, folder), { withFileTypes: true }).flatMap((item) => {
    const filename = join(folder, item.name);
    return item.isDirectory() ? filesUnder(filename) : [filename];
  });
const modules = filesUnder("js").filter((path) => path.endsWith(".js"));
for (const path of modules) {
  execFileSync(process.execPath, ["--check", join(root, path)]);
  const script = read(path);
  for (const [, source] of script.matchAll(/from\s+["'](\.[^"']+)["']/g)) {
    assert(existsSync(resolve(root, dirname(path), source)), path + " imports " + source);
  }
  for (const [, image] of script.matchAll(/src="(assets\/[^"]+)"/g)) {
    assert(existsSync(join(root, image)), "Missing demo image " + image);
  }
}
const projects = [...html.matchAll(/data-choice="([\w-]+)"/g)].map((match) => match[1]);
const shortcuts = [...html.matchAll(/class="demo-shortcut" href="#([\w-]+)-demo"/g)];
assert.deepEqual(shortcuts.map((match) => match[1]), projects.slice(0, 3));
assert.match(html, /class="cover-pdf" href="assets\/docs\/dabin-lim-portfolio.pdf" download=/);
for (const name of projects) {
  for (const suffix of ["", "-demo", "-process", "-evidence"])
    assert(ids.includes(name + suffix), name + suffix);
  if (name === "egrit") continue;
  const { default: render } = await import("../js/demos/" + name + ".js");
  const initial = {
    mode: 0,
    step: 0,
    region: 1,
    hours: 1,
    theme: 0,
    refund: 30000,
    price: 0,
    delivery: 0,
    balance: 0,
    chat: 0,
  };
  for (const state of [initial, { ...initial, mode: 1, step: 1 }]) {
    const example = render(state);
    assert.match(example, /class="paper/);
    assert.doesNotMatch(example, /undefined|NaN/);
  }
}

const { default: booking } = await import("../js/demos/pony.js");
assert.match(booking({ mode: 0, step: 0 }), /10:00은 이미 예약/);
assert.match(booking({ mode: 0, step: 0 }), /data-set="step" data-v="1">11:00/);
assert.match(booking({ mode: 0, step: 1 }), /11:00은 예약할 수/);
assert.match(booking({ mode: 0, step: 1 }), /data-set="mode" data-v="1">입장 티켓 체험하기/);
assert.match(booking({ mode: 1, step: 0 }), /입장 대기/);
assert.match(booking({ mode: 1, step: 2 }), /입장 종료/);
assert.match(booking({ mode: 1, step: 1 }), /입장 가능/);
assert.match(booking({ mode: 2, step: 0 }), /OTP/);
const { default: shop } = await import("../js/demos/store.js");
assert.match(shop({ price: 0, delivery: 0 }), /32,000원/);
assert.match(shop({ price: 1, delivery: 1 }), /34,000원/);

console.log(
  "Verified",
  projects.length,
  "projects,",
  localRefs.size,
  "site files and",
  modules.length,
  "JavaScript modules.",
);
