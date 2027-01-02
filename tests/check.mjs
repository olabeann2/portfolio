import assert from "node:assert/strict";
import { createHash } from "node:crypto";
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
const featured = [...html.matchAll(/data-choice="([\w-]+)"/g)].map((match) => match[1]);
const others = html.match(/<section[^>]+id="others"[^>]*>([\s\S]*?)<\/section>/)[1];
const otherLinks = [...others.matchAll(/<a href="#([\w-]+)"/g)].map((match) => match[1]);
assert.deepEqual(otherLinks, ["more-illy", "baseball", "namane"]);
assert.equal(featured.length, 9);
assert.ok(otherLinks.every((slug) => !featured.includes(slug)), "Repeated project in both lists");
const projects = [...featured, ...otherLinks.filter((slug) => slug !== "more-illy")];
const shortcuts = [...html.matchAll(/class="demo-shortcut" href="#([\w-]+)-demo"/g)];
assert.deepEqual(
  shortcuts.map((match) => match[1]),
  featured.slice(0, 4),
);
const pdfPath = "assets/docs/dabin-lim-portfolio.pdf";
const pdfBytes = readFileSync(join(root, pdfPath));
const pdfVersion = createHash("sha256").update(pdfBytes).digest("hex").slice(0, 8);
const pdfHref = pdfPath + "?v=" + pdfVersion;
assert.equal(refs.filter((ref) => ref === pdfHref).length, 3, "All PDF links should serve the current file");
assert.ok(html.includes(`class="cover-pdf" href="${pdfHref}" download=`));
assert.equal(html.match(/download="임다빈_PM_포트폴리오_v64\.pdf"/g)?.length, 3, "Stale PDF filename");
const pdfSize = (pdfBytes.length / 1e6).toFixed(1);
assert.ok(html.includes(`전체 포트폴리오 PDF 저장, 14쪽, ${pdfSize} 메가바이트`));
for (const source of [html, read("js/navigation.js")]) {
  assert.ok(source.includes(`14쪽 · ${pdfSize} MB`), "Stale portfolio download description");
}
for (const name of projects) {
  for (const suffix of ["", "-demo", "-process", "-evidence"])
    assert(ids.includes(name + suffix), name + suffix);
  assert(html.includes('id="' + name + '-stage" data-type="' + name + '"'), "Missing demo " + name);
  const { default: render } = await import("../js/demos/" + name + ".js");
  const initial = render({});
  if (name === "away") {
    assert.match(initial, /data-af-editor/);
    assert.match(initial, /data-af-preview/);
    assert.doesNotMatch(initial, /undefined|NaN/);
    await import("./away.mjs");
    continue;
  }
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
for (const key of ["profile-portrait", "profile-like", "like-count", "profile-folder"]) {
  assert(intro.includes('class="' + key + '"'));
}
assert.match(html, /<footer\b[^>]*>[\s\S]*?class="cover-pdf"/);
assert.match(intro, /class="profile-portrait"[\s\S]+<figcaption>[\s\S]+class="profile-like"/);
assert.equal(html.match(/class="profile-like"/g)?.length, 1);
assert.match(intro, /class="like-count">…<\/span>/);
assert.match(intro, /class="like-info"/);
assert.match(intro, /href="#selected-work"[\s\S]+id="selected-work"[\s\S]+href="#work"/);
assert.equal(intro.match(/class="result-value"/g)?.length, 6);
assert.equal(intro.match(/<details class="profile-story">/g)?.length, 6);
assert.match(intro, /aria-controls="stories"[\s\S]+id="stories"/);
const letter = intro.match(/<section id="gpt-says" class="reflection"[\s\S]*?<\/section>/)?.[0];
assert.ok(letter, "Missing GPT says");
assert.match(letter, /GPT says[\s\S]*?<details class="letter">[\s\S]*?소개글 전체 읽기[\s\S]*?소개글 접기[\s\S]*?class="profile-letter"/);
assert.match(letter, /함께 일할수록 더 좋은 동료가 되어가는 사람/);
assert.doesNotMatch(intro.replace(letter, ""), /GPT says|다빈님은/);
assert.deepEqual(
  [...intro.matchAll(/<li>\s*<a href="#([a-z]+)">/g)].map((match) => match[1]),
  featured.slice(0, 6),
);
assert.match(html, /프로필 검색과 채팅을 통한[\s\S]*?동행 모집 방식 개편/);
assert.doesNotMatch(html.slice(0, html.indexOf('id="jamfit-evidence"')), /3\.24%|0\.96%/);
assert.match(intro, /동행 목록 조회[\s\S]*?78\.37%[\s\S]*?2,090건 중 1,638건/);
assert.match(html, /<details class="prior-awards">[\s\S]*?2017[\s\S]*?2013/);
assert.doesNotMatch(html, /refund-example|2026\s*\/\s*2026/);
assert.match(html, /메인 진입 직후 78.37%/);
assert.deepEqual([...html.matchAll(/data-scene="([a-z]+)"/g)].map((match) => match[1]), featured);
assert.doesNotMatch(html, /<h[1-4][^>]*>[^<]*[?]/);
assert.doesNotMatch(html, /31쪽|6\.3 MB|예약 시안을 직접 만들어 제안했어요/);
assert.doesNotMatch(intro, /data-spacing|previewLiked|id="comparison"|target="_blank"/);
assert.match(read("js/main.js"), /import \{[^}]*initProfileLikes[^}]*\} from "\.\/profile\.js/);
assert.equal(read("js/main.js").match(/^initProfileLikes\(\);$/gm)?.length, 1);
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

// The catalog opens internal case studies, including the route to the external prototype.
const methods = html.split('id="methods"')[1].split("</main>")[0];
const materials = methods.split('id="method-list"')[1];
const rows = [...materials.matchAll(/<a href="#([\w-]+)" data-kind="([123])">/g)];
assert.equal(rows.length, 19);
assert.equal(new Set(rows.map(([, id]) => id)).size, rows.length);
assert.equal(materials.match(/<a\b/g).length, rows.length);
assert.ok(methods.includes('role="status">전체 ' + rows.length + "건"));
assert.deepEqual(["1", "2", "3"].map((k) => rows.filter(([, , kind]) => k === kind).length), [9, 3, 7]);
for (const [kind, targets] of Object.entries({
  1: ["away-edit", "away-review", "baseball-evidence", "yonilog-process"],
  2: ["knowhow-evidence"],
  3: ["away-analytics", "knowhow-qa", "namane-qa", "plants-calendar-feedback"],
})) {
  for (const id of targets) {
    assert.ok(rows.some(([, slug, type]) => slug === id && type === kind), "Missing material " + id);
  }
}
const yonilogResults = html.split('id="yonilog-evidence"')[1].split("</main>")[0];
assert.match(yonilogResults, /class="yonilog-try" href="https:\/\//);

// Every project can be entered directly by hash on mobile.
assert.equal(projects.length, 11);
assert.deepEqual(projects.slice(0, 6), ["pony", "jamfit", "plants", "away", "knowhow", "yonilog"]);
const { default: yonilog } = await import("../js/demos/yonilog.js");
for (const [view, file] of ["complete", "feed", "matched", "result", "today"].entries()) {
  assert(yonilog({ view }).includes("yonilog/" + file + ".jpg"));
  assert(existsSync(join(root, "assets/images/yonilog/" + file + ".jpg")));
}
assert.match(yonilog({ view: 4 }), /내일 매칭만/);
assert.match(yonilog({ view: 3 }), /프로필 공개/);
assert.ok(ids.includes("yonilog-sources"));
assert.ok(ids.includes("more-youniverse"));
assert.ok(html.includes("escape-home.jpg") && html.includes("escape-result.jpg"));
assert.equal(new Set(projects).size, projects.length);
assert.ok(intro.includes("전체 " + featured.length + "개 보기"));
assert.ok(html.includes("<p>프로젝트 " + featured.length + "건"));
for (const slug of projects) {
  assert.ok(html.includes('href="#' + slug + '-demo"'), "Missing shortcut for " + slug);
}
// A reader can jump directly from the demo to the reasoning or the underlying QA case.
for (const [project, anchor] of [
  ["pony", "pony-results"],
  ["knowhow", "knowhow-qa"],
  ["namane", "namane-qa"],
  ["reeltrip", "reeltrip-booking"],
]) {
  const demo = html.slice(
    html.indexOf('id="' + project + '-demo"'),
    html.indexOf('id="' + project + '-process"'),
  );
  assert(demo.includes('href="#' + anchor + '"'), "Missing demo link to " + anchor);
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
const initialTicket = booking({});
assert.match(
  initialTicket,
  /data-access-state="active".*13:00:09.*지금 입장할 수 있습니다.*13:20~13:45.*DEMO-261219-1320/s,
);
assert.match(initialTicket, /포니 예약해 보기/);
assert.doesNotMatch(initialTicket, /m-slots/);
for (const [sampleGate, [access, label]] of [
  ["upcoming", "입장 대기"],
  ["active", "입장 가능"],
  ["ended", "입장 종료"],
  ["cancelled", "취소 완료"],
].entries()) {
  const preview = booking({ sampleGate, booked: 1, date: 2, slot: 1, qty: 3, discount: 1 });
  assert(preview.includes('data-access-state="' + access + '"'));
  assert.equal(preview.match(/aria-pressed="true"\s*>([^<]+)<\/button>/)?.[1], label);
  assert.equal(preview.match(/aria-pressed="true"/g)?.length, 1);
  assert.equal(preview.includes("is-live"), access === "active");
  assert.doesNotMatch(preview, /할인 증빙|총 3명/);
}
assert.match(booking({ sampleGate: 0 }), /입장까지 15초/);
assert.match(booking({ sampleGate: 0, sampleOpened: Date.now() - 15000 }), /data-access-state="active"/);
assert.match(booking({ sampleGate: 3 }), /취소된 티켓으로는 입장할 수 없습니다/);
assert.match(booking({ view: 5, slot: 0 }), /10:00은 이미 예약/);
assert.doesNotMatch(booking({ view: 5, slot: 2 }), /다른 시간을 선택해 주세요/);
assert.doesNotMatch(booking({ view: 5, date: 1, slot: 0 }), /다른 시간을 선택해 주세요/);
assert.match(booking({ view: 1, qty: 3, discount: 1 }), /10,000원/);
const pass = { view: 3, booked: 1, slot: 2, qty: 3, discount: 1 };
assert.match(booking(pass), /입장까지 3초/);
const active = booking({ ...pass, opened: Date.now() - 3000 });
assert.match(active, /is-live.*할인 증빙을 보여 주세요.*10:40:/s);
assert.doesNotMatch(booking({ ...pass, existing: 1 }), /할인 증빙/);
assert.match(booking({ ...pass, opened: Date.now() - 41 * 60000 }), /입장 시간이 지났습니다/);
assert.match(booking({ view: 4, booked: 1 }), /포니랑 놀기.*포니 타기/s);
assert.doesNotMatch(read("js/demos/pony.js"), /관리자 로그인|입장 시각 바꿔보기|예시 OTP/);
const { default: shop } = await import("../js/demos/store.js");
assert.doesNotMatch(html, /상품 가격이 바뀌면|지난 주문도 바뀔까/);
assert.match(shop({}), /disabled aria-label="경주마 인형 B 품절"/);
assert.equal((shop({}).match(/한 개 담기/g) || []).length, 3);
assert.match(shop({ bag0: 1, bag3: 1 }), /장바구니 2개 · 배송비 포함 50,000원/);
assert.match(shop({ view: 1, qty: 2 }), /58,000원/);
assert.match(shop({ view: 2, terms: 1 }), /disabled[^>]*>32,000원 결제하기/);
assert.match(shop({ view: 2, privacy: 1 }), /disabled[^>]*>32,000원 결제하기/);
assert.doesNotMatch(shop({ view: 2, terms: 1, privacy: 1 }), /disabled/);
const cart = { bag0: 2, bag3: 1 };
assert.match(shop({ view: 5, ...cart }), /79,000원 주문하기/);
assert.match(shop({ view: 2, ...cart, fromBag: 1 }), /79,000원 결제하기/);
assert.match(shop({ view: 2, ...cart, item: 1 }), /29,000원 결제하기/);
const orders = [
  [2, 0, 0, 1],
  [0, 1, 0, 0],
];
assert.match(shop({ view: 3, orders }), /주문이 완료됐어요.*79,000원.*주문 내역 보기/s);
assert.match(shop({ view: 4, orders }), /주문 2 · 총 3개.*79,000원.*주문 1 · 총 1개.*29,000원/s);
assert.match(shop({ view: 4 }), /아직 주문 내역이 없어요/);
assert.match(shop({ view: 5 }), /장바구니가 비어 있어요/);
assert.doesNotMatch(shop({ view: 3, orders }), /판매 조건|동의 문서|v1\.0/);
// Both cases live on the same project page, including links from earlier PDFs.
const jamfitPage = html.slice(html.indexOf('<main class="jamfit detail"')).split("</main>")[0];
assert.match(jamfitPage, /id="jamfit-process"[\s\S]*id="jamfit-evidence"[\s\S]*id="jamfit-game"[\s\S]*id="more-game"/);
assert.match(jamfitPage, /href="#jamfit-game"/);
assert.match(jamfitPage, /7,335건[\s\S]*puzzle-starts.svg[\s\S]*escape-home.jpg[\s\S]*escape-result.jpg/);
assert.ok(jamfitPage.includes('href="https://web.zamfit.kr/zamfit-escape"'));
assert.ok(html.includes('data-section="-game" href="#jamfit-game"'));
assert.doesNotMatch(html.slice(html.indexOf('<main id="more"')).split("</main>")[0], /방구석 방탈출|more-game/);
const { default: jamfit } = await import("../js/demos/jamfit.js");
assert.equal((jamfit({}).match(/class="jf-chat"/g) || []).length, 4);
assert.match(jamfit({}), /개편 전 · 게시판.*개편 후 · 프로필.*동행 찾기/s);
assert.match(jamfit({ before: 1 }), /우리 함께 탈출해요.*검은마법사.*환생시험/s);
assert.match(jamfit({ before: 1, post: 0 }), /모집글 상세.*12월 28일.*댓글을 입력/s);
assert.match(jamfit({ before: 1, post: -2 }), /모집글 쓰기.*jf-write/s);
assert.doesNotMatch(jamfit({ before: 1, post: 3, myPost: { subject: "<i>test</i>" } }), /<i>test/);
assert.match(html, /board-list.webp[\s\S]*board-detail.webp[\s\S]*companion-search.png/);
assert.match(jamfit({ area: 1, when: 1 }), /행복한귀뚜라미님과 1:1 채팅하기/);
assert.match(jamfit({ view: 4 }), /나만 보기/);
assert.match(jamfit({ view: 4, theme: 2 }), /동행 찾기에 프로필을 공개/);
assert.match(jamfit({ keyword: "강남 주말" }), /도망/);
assert.doesNotMatch(jamfit({ keyword: "강남 주말" }), /행복한귀뚜라미/);
assert.match(jamfit({ view: 2 }), /dm-form/);
assert.match(jamfit({ view: 5, threads: { 2: [{ text: "안녕하세요" }] } }), /하얀/);
const { default: plants } = await import("../js/demos/plants.js");
assert.match(
  plants({}),
  /mp-snapshot.*이 식물은 어떻게 키워.*몬스테라.*내 식물에 추가.*흐린 사진 보내기/s,
);
assert.match(plants({ blurred: 1 }), /잎이 흐릿.*다시 찍어 보내기/s);
assert.doesNotMatch(plants({ blurred: 1 }), /관리법 자세히 보기|내 식물에 추가/);
assert.match(plants({ view: 3 }), /식물을 어떤 방식으로 찾고 싶으세요/);
assert.doesNotMatch(plants({ view: 3, method: 2 }), /찾지 못했어요/);
assert.match(plants({ view: 3, method: 2, query: "몬스" }), /혹시 이 식물인가요/);
assert.match(plants({ view: 3, method: 2, result: 1 }), /관리법 자세히 보기.*내 식물에 추가해드릴까요/s);
assert.match(plants({ view: 3, method: 1 }), /예시 사진 보내기/);
assert.match(plants({ view: 1, saved: 1, water: 1 }), /오늘 물주기 완료/);
const { default: classroom } = await import("../js/demos/knowhow.js");
assert.match(classroom({}), /kh-player.*전자책 1쪽 보기/s);
assert.match(classroom({ view: 5, page: 2, marked: 4 }), /책갈피 해제.*3쪽.*"playhead":12/s);
assert.doesNotMatch(read("js/demos/knowhow.js"), /환불|관리자|매출/);
const { default: attendance } = await import("../js/demos/egrit.js");
assert.match(attendance({}), /오늘 출석 완료.*오늘의 첫 문제 풀기/s);
assert.match(attendance({ view: 1 }), /바로 공부하러 가기/);
assert.match(attendance({ view: 2, pick: 2, checked: 1 }), /다시 풀어볼까요/);
assert.match(attendance({ view: 1, solved: 1 }), /2 \/ 2.*풀이 다시 보기.*12 \/ 14/s);
assert.doesNotMatch(read("js/demos/egrit.js"), /다음 날 앱 열기/);
const { default: pay } = await import("../js/demos/namane.js");
assert.match(
  pay({}),
  /5,000원이 부족.*여행 카드.*5,000원 충전 후 결제.*신용카드로 나머지 5,000원 결제/s,
);
assert.doesNotMatch(pay({}), /미설치|가입 완료|체험할 앱/);
assert.match(pay({ view: 1, method: 2 }), /25,000원.*신용카드.*5,000원/s);
assert.match(pay({ view: 2, method: 1 }), /잔액 0원.*충전 완료.*5,000원/s);
assert.match(pay({ view: 3, card: 1 }), /10,000원/);
const { default: trip } = await import("../js/demos/reeltrip.js");
assert.match(trip({}), /video-url.*성수 예시 코스.*서울숲 저장/s);
assert.equal((trip({}).match(/class="review-photo-pin/g) || []).length, 3);
assert.equal((trip({ view: 9 }).match(/class="review-photo-pin/g) || []).length, 3);
assert.match(trip({ pin: 1 }), /data-also='\{"saved":\[1\]\}'/);
assert.match(trip({ view: 10, saved: [1, 0] }), /성수동 카페.*서울숲.*메이트 여행 신청/s);
assert.match(trip({ view: 7, route: [1, 0] }), /성수동 카페 → 서울숲/);
assert.match(trip({ view: 1 }), /확정 대기.*메이트가 여행비의 10%.*납부.*요청 철회/s);
assert.match(trip({ view: 3 }), /확정됐어요.*수수료를 납부/s);
assert.doesNotMatch(trip({ view: 1 }), /일정·만남 문의/);
assert.match(trip({ view: 3 }), /일정·만남 문의/);
assert.match(trip({ view: 4 }), /dm-form/);
assert.doesNotMatch(read("js/demos/reeltrip.js"), /메이트 화면에서 결제|기한 초과 체험|대화 없음/);
const { default: baseball } = await import("../js/demos/baseball.js");
assert.equal(typeof baseball.bindStage, "function");
assert.match(baseball({}), /data-daily-baseball/);
assert.doesNotMatch(baseballSource, /data-action="end"|MVP에서는/);
assert.match(baseballSource, /go\("predict", firstGame.id\)/);
assert.match(baseballSource, /내 예측 기록 보기/);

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
assert.match(likes, /이미 좋아요를 등록했습니다/);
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
