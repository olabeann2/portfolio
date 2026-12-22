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
const refs = [...html.matchAll(/\s(?:src|poster|href|data)="([^"]+)"/g)].map((match) => match[1]);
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
    assert(existsSync(resolve(root, dirname(path), source.split("?")[0])), path + " imports " + source);
  }
  for (const [, image] of script.matchAll(/src="(assets\/[^"]+)"/g)) {
    assert(existsSync(join(root, image)), "Missing demo image " + image);
  }
}
const projects = [...html.matchAll(/data-choice="([\w-]+)"/g)].map((match) => match[1]);
const shortcuts = [...html.matchAll(/class="demo-shortcut" href="#([\w-]+)-demo"/g)];
assert.deepEqual(
  shortcuts.map((match) => match[1]),
  projects.slice(0, 3),
);
assert.match(html, /class="cover-pdf"\s+href="assets\/docs\/dabin-lim-portfolio.pdf"\s+download=/);
for (const name of projects) {
  for (const suffix of ["", "-demo", "-process", "-evidence"])
    assert(ids.includes(name + suffix), name + suffix);
  assert(html.includes('id="' + name + '-stage" data-type="' + name + '"'), "Missing demo " + name);
  const { default: render } = await import("../js/demos/" + name + ".js");
  const initial = render({});
  assert.match(initial, /class="m-app/);
  assert.match(initial, name === "baseball" ? /data-daily-baseball/ : /data-set=/);
  assert.doesNotMatch(initial, /undefined|NaN/);
}
for (const [, ref] of read("css/demos.css").matchAll(/url\("([^"]+)"\)/g)) {
  assert(existsSync(resolve(root, "css", ref)), "Missing demo asset " + ref);
}

// The introduction must be the first paint, even before the router starts.
const mains = [...html.matchAll(/<main\b[^>]*>/g)].map(([tag]) => tag);
assert.match(mains[0], /id="profile"[^>]*data-page="profile"/);
assert.deepEqual(
  mains.filter((tag) => !tag.includes("hidden")),
  [mains[0]],
);
assert.match(html, /class="brand" href="#profile"/);
assert.match(html, /href="#profile">소개/);
assert.match(html, /href="#work">프로젝트/);
assert.match(html, /<main id="work"[^>]*hidden>\s*<section[^>]+id="projects"/);
assert.doesNotMatch(html, /class="cover"|class="coverpic"|id="opening"/);
const intro = html.slice(html.indexOf(mains[0]), html.indexOf(mains[1]));
for (const key of ["profile-like", "like-count", "profile-folder"]) {
  assert(intro.includes('class="' + key + '"'));
}
assert.match(html, /<footer\b[^>]*>[\s\S]*?class="cover-pdf"/);
assert.match(intro, /class="profile-portrait"[\s\S]+<figcaption>[\s\S]+class="profile-like"/);
assert.match(intro, /href="#selected-work"[\s\S]+id="selected-work"[\s\S]+href="#work"/);
assert.equal(intro.match(/class="result-value"/g)?.length, 3);
assert.equal(intro.match(/<details class="profile-story">/g)?.length, 5);
assert.match(intro, /aria-controls="stories"[\s\S]+id="stories"/);
assert.match(intro, /<details class="letter">[\s\S]+class="profile-letter"/);
assert.doesNotMatch(intro, /data-spacing|previewLiked|id="comparison"|target="_blank"/);
assert.equal(html.match(/class="profile-like"/g)?.length, 1);
assert.equal(html.match(/services-motion\.svg/g)?.length, 1);
const { names } = await import("../js/projects.js");
// Each global destination has its own document title, main landmark and level-one heading.
const destinations = ["profile", "work", "methods", "about", "contact"];
for (const id of destinations) {
  const tag = mains.find((item) => item.includes('id="' + id + '"'));
  assert(tag?.includes('data-page="' + id + '"'), "Missing page " + id);
  const page = html.slice(html.indexOf(tag), html.indexOf("</main>", html.indexOf(tag)));
  assert.equal(page.match(/<h1\b/g)?.length, 1, id + " heading");
  assert(!page.slice(tag.length).includes("<main"), "Nested pages in " + id);
  assert.match(names[id], /임다빈/);
  assert(html.slice(0, html.indexOf("</header>")).includes('href="#' + id + '"'));
}
assert.equal(new Set(destinations.map((id) => names[id])).size, destinations.length);
assert.match(read("js/profile.js"), /rpc\("portfolio_profile_like"/);

// Every project can be entered directly by hash on mobile.
assert.equal(projects.length, 9);
assert.equal(new Set(projects).size, projects.length);
assert.ok(html.includes("프로젝트 " + projects.length + "건"));
for (const slug of projects) {
  assert.ok(html.includes('href="#' + slug + '-demo"'), "Missing shortcut for " + slug);
  assert.ok(html.includes('data-scene="' + slug + '"'), "Missing desktop preview for " + slug);
}
const baseballSource = read("js/demos/baseball.js");
const teamLogos = [...baseballSource.matchAll(/logo:\s*"(assets\/images\/baseball\/[^"]+\.png)"/g)].map(
  (match) => match[1],
);
assert.equal(new Set(teamLogos).size, 10);
for (const path of [
  ...teamLogos,
  "css/baseball.css",
  "assets/fonts/daily-jua.woff",
  "assets/fonts/Jua-OFL.txt",
  "assets/images/baseball/seunggu.png",
  "assets/videos/knowhow-sample.mp4",
]) {
  assert.ok(existsSync(join(root, path)), "Missing demo resource " + path);
}
// The first paint is an ordinary image, independent of the optional motion file.
assert.doesNotMatch(intro, /<object\b/);
assert.match(intro, /<picture>[\s\S]*?<img src="assets\/images\/home\/folder\.webp"/);
assert.match(intro, /prefers-reduced-motion: reduce[\s\S]*?folder-open\.webp/);
for (const path of ["folder.webp", "folder-open.webp", "services-motion.svg"]) {
  assert.ok(existsSync(join(root, "assets/images/home", path)));
}
const motion = read("assets/images/home/services-motion.svg");
assert.match(motion, /viewBox="1140 0 1620 1500"/);
assert.equal(motion.match(/class="service"/g).length, 12);
assert.doesNotMatch(motion, /art-bg/);
await import("./folder.mjs");

const { default: booking } = await import("../js/demos/pony.js");
assert.match(booking({ slot: 0 }), /10:00은 이미 예약/);
assert.match(booking({ slot: 2 }), /11:00은 예약할 수/);
assert.match(booking({ date: 1, slot: 0 }), /10:00은 예약할 수/);
assert.match(booking({ view: 1, qty: 3, discount: 1 }), /10,000원/);
for (const [gate, label] of ["입장 대기", "입장 가능", "입장 종료"].entries()) {
  const ticket = booking({ view: 3, gate });
  assert.match(ticket, new RegExp(label));
  assert.equal(ticket.includes("is-live"), gate === 1);
}
assert.match(booking({ view: 3, gate: 1, booked: 1, slot: 2 }), /10:40/);
assert.match(booking({ view: 4, otp: 1 }), /번호가 일치하지/);
assert.match(booking({ view: 4, otp: 2 }), /OTP/);
const { default: shop } = await import("../js/demos/store.js");
assert.doesNotMatch(html, /상품 가격이 바뀌면|지난 주문도 바뀔까/);
assert.match(shop({}), /disabled aria-label="경주마 인형 B 품절"/);
assert.match(shop({ view: 1, qty: 2 }), /58,000원/);
assert.match(shop({ view: 2, terms: 1 }), /disabled[^>]*>32,000원 결제하기/);
assert.match(shop({ view: 2, privacy: 1 }), /disabled[^>]*>32,000원 결제하기/);
assert.doesNotMatch(shop({ view: 2, terms: 1, privacy: 1 }), /disabled/);
const cart = { bag0: 2, bag3: 1 };
assert.match(shop({ view: 5, ...cart }), /79,000원 주문하기/);
assert.match(shop({ view: 2, ...cart, fromBag: 1 }), /79,000원 결제하기/);
assert.match(shop({ view: 2, ...cart, item: 1 }), /29,000원 결제하기/);
const orders = [[2, 0, 0, 1], [0, 1, 0, 0]];
assert.match(shop({ view: 3, orders }), /주문이 완료됐어요.*79,000원.*주문 내역 보기/s);
assert.match(shop({ view: 4, orders }), /주문 2 · 총 3개.*79,000원.*주문 1 · 총 1개.*29,000원/s);
assert.match(shop({ view: 4 }), /아직 주문 내역이 없어요/);
assert.match(shop({ view: 5 }), /장바구니가 비어 있어요/);
assert.doesNotMatch(shop({ view: 3, orders }), /판매 조건|동의 문서|v1\.0/);
const { default: jamfit } = await import("../js/demos/jamfit.js");
assert.match(jamfit({ view: 4 }), /검색에서 숨김/);
assert.match(jamfit({ view: 4, theme: 2 }), /검색에 표시/);
const { default: plants } = await import("../js/demos/plants.js");
assert.match(plants({}), /식물을 어떤 방식으로 찾고 싶으세요/);
assert.match(plants({ method: 2 }), /동일 식물명/);
assert.match(plants({ method: 2, result: 1 }), /내 식물에 추가해드릴까요/);
assert.match(plants({ method: 1 }), /예시 사진 보내기/);
const { default: revenue } = await import("../js/demos/knowhow.js");
assert.match(revenue({}), /kh-player/);
assert.match(revenue({ view: 5 }), /책갈피/);
assert.match(revenue({ view: 3, refund: 30000 }), /70,000원/);
assert.doesNotMatch(revenue({ view: 3, refund: 30000, month: 1 }), /70,000원/);
const { default: attendance } = await import("../js/demos/egrit.js");
assert.match(attendance({ view: 1, day: 2 }), /출석 미션 완료/);
const { default: pay } = await import("../js/demos/namane.js");
assert.match(pay({ view: 3 }), /5,000원이 부족/);
assert.match(pay({ view: 5, method: 2 }), /25,000원.*신용카드.*5,000원/s);
assert.match(pay({ view: 5, card: 1 }), /10,000원/);
const { default: trip } = await import("../js/demos/reeltrip.js");
assert.equal((trip({ view: 9 }).match(/class="review-photo-pin/g) || []).length, 3);
assert.match(trip({ view: 10, saved: 1 }), /서울숲/);
const { default: baseball } = await import("../js/demos/baseball.js");
assert.equal(typeof baseball.bindStage, "function");
assert.match(baseball({}), /data-daily-baseball/);
assert.match(booking({ view: 3, gate: 1, booked: 1, qty: 3, discount: 1 }), /할인 증빙 검토 필요/);
assert.doesNotMatch(
  booking({ view: 3, gate: 1, booked: 1, existing: 1, discount: 1 }),
  /할인 증빙 검토 필요/,
);
assert.doesNotMatch(trip({ view: 1 }), /일정·만남 문의/);
assert.match(trip({ view: 3 }), /일정·만남 문의/);
assert.match(trip({ view: 4, noRoom: 1 }), /채팅 목록/);

console.log(
  "Verified",
  projects.length,
  "projects,",
  localRefs.size,
  "site files and",
  modules.length,
  "JavaScript modules.",
);

// The profile reaction cannot be undone.
const likes = read("js/profile.js");
assert.doesNotMatch(likes, /["']unlike["']|p_receipt|localStorage/);
// A confirmed heart stays interactive, but a second click only shows the status toast.
assert.match(likes, /button.disabled = busy;/);
assert.match(likes, /if \(phase === "liked"\) return flash\(alreadyLiked\)/);
assert.match(likes, /이미 좋아요를 누르셨어요!/);
const career = html.slice(html.indexOf('<main id="about"')).split("</main>")[0];
assert.doesNotMatch(intro, /#awards|id="awards"/);
assert.match(career, /id="profile-school-title"[\s\S]+id="awards"/);
assert.equal(career.match(/class="award-meta"/g)?.length, 6);
assert.doesNotMatch(html, /like-receipt|좋아요 집계와 취소|preview-head|notion\.site/);
assert.match(html, /id="selected-work"/);
assert.equal(html.match(/class="ad-proof"/g)?.length, 6);
assert.equal(html.match(/class="ad-image"/g)?.length, 23);
for (const year of [2013, 2015, 2017, 2018, 2019, 2022]) {
  assert.ok(ids.includes("ad-cert-title-" + year));
  assert.ok(html.includes('data-record="' + year + '"'));
}
for (const tab of [0, 1, 2]) assert.ok(ids.includes("ad-multi-" + tab));
