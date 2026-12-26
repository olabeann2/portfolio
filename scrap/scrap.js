import { today, start, pad, offset, monthInfo, isDate, dayLabel, examples, selectIssues, searchIssues } from "./archive.js?v=05f54ae9";

const $ = id => document.getElementById(id);
const search = $("search");
const note = $("message");
const days = $("days");
const list = $("list");
let month = today().slice(0,7), active = "", issues = new Map();
let request = 0, followNewest = true, lastCheck = 0;
const newest = data => Array.from(data.keys()).at(-1);
const requested = () => new URL(location.href).searchParams.get("date");
const resetURL = value => {
  if (location.protocol === "file:" || location.protocol === "about:") return;
  const url = new URL(location.href);
  url.search = "";
  url.hash = "";
  if (value) url.searchParams.set("date",value);
  try { history.replaceState(null,"",url); } catch { /* Embedded previews can block URL updates. */ }
};
function link(label, url, external = true) {
  const a = document.createElement("a");
  a.textContent = label + (external ? " ↗" : " →");
  a.href = url;
  if (external) {
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.setAttribute("aria-label", label + " (새 창)");
  } else a.className = "example";
  return a;
}
function story(row, index, open) {
  const article = $("story").content.firstElementChild.cloneNode(true);
  const get = selector => article.querySelector(selector);
  get("details").open = open;
  get(".number").textContent = pad(index + 1);
  get(".meta b").textContent = row.topic;
  get(".source").textContent = row.source;
  get("time").dateTime = row.published;
  get("time").textContent = row.published.replaceAll("-", ".");
  get("strong").textContent = row.title;
  for (const key of ["summary","insight","action"]) get("." + key).textContent = row[key];
  const links = get(".links");
  links.append(link("원문 보기", row.url));
  if (row.official) links.append(link("공식 발표", row.official));
  if (row.related) {
    const [id, title] = examples.get(row.related);
    links.append(link("관련 기획 · " + title, "../#" + id, false));
  }
  return article;
}
function calendar(matches) {
  const { year, m, first, length } = monthInfo(month);
  $("month").textContent = year + "년 " + m + "월";
  $("prev").disabled = month <= start;
  $("next").disabled = month >= today().slice(0,7);
  const cells = document.createDocumentFragment();
  for (let i=0;i<first;i++) cells.append(document.createElement("span"));
  for (let i=1;i<=length;i++) {
    const key = month + "-" + pad(i);
    const selectable = matches.has(key);
    const btn = document.createElement(selectable ? "button" : "span");
    btn.textContent = i;
    if (key === today()) btn.setAttribute("aria-current","date");
    if (selectable) {
      btn.dataset.day = key;
      btn.setAttribute("aria-label", dayLabel(key) + " 스크랩 " + matches.get(key).length + "건");
      btn.setAttribute("aria-pressed", String(active === key && !search.value.trim()));
    }
    cells.append(btn);
  }
  days.replaceChildren(cells);
  $("stats").textContent = (search.value.trim() ? "검색된 날짜 " : "스크랩한 날 ") + matches.size + "일";
}
function empty(msg, label, fn) {
  const box = document.createElement("div");
  box.className = "empty";
  const p = document.createElement("p");
  p.textContent = msg;
  const button = document.createElement("button");
  button.textContent = label;
  button.onclick = fn;
  box.append(p,button);
  list.replaceChildren(box);
}
function render() {
  const query = search.value.trim();
  const filtered = query ? searchIssues(issues,query) : issues;
  calendar(filtered);
  $("share").hidden = !!query || !active || !/^https?:$/.test(location.protocol);
  $("share").querySelector("span").textContent = "링크 복사";
  const results = query ? Array.from(filtered).reverse() : active ? [[active,issues.get(active)]] : [];
  const count = results.reduce((n,[,rows])=>n + rows.length, 0);
  $("day").textContent = query ? "이달의 검색 결과" : active ? dayLabel(active) : "발행된 스크랩이 없어요";
  const caption = query ? filtered.size + "일 · 기사 " + count + "건"
    : !active ? "" : (active === today() ? "오늘의 기록" : followNewest ? "최근 발행" : "스크랩") + " · 기사 " + count + "건";
  note.textContent = caption;
  document.title = $("day").textContent + " · 오늘의 스크랩 | 임다빈 PM";
  if (!count) {
    if (query) empty("일치하는 기사가 없어요. 다른 키워드로 검색해 보세요.", "검색 초기화", () => {
      search.value = ""; render(); search.focus();
    });
    else empty("기록이 있는 날짜를 선택해 주세요.", "최신호 보기", latest);
    return;
  }
  const fragment = document.createDocumentFragment();
  for (const [date, rows] of results) {
    if (query) {
      const button = document.createElement("button");
      button.className = "result-day";
      button.textContent = dayLabel(date) + " 전체 보기 →";
      button.onclick = () => { choose(date); $("stories").focus(); };
      fragment.append(button);
    }
    rows.forEach((row,i) => fragment.append(story(row,i,!query && i===0)));
  }
  list.replaceChildren(fragment);
}
function choose(date) {
  if (!issues.has(date)) return;
  request++;
  followNewest = false;
  active = date;
  search.value = "";
  resetURL(date);
  render();
}
days.onclick = event => {
  const date = event.target.dataset.day;
  if (!date) return;
  choose(date);
  days.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
  if (matchMedia("(max-width:850px)").matches && $("stories").getBoundingClientRect().top > innerHeight * .55) {
    $("stories").scrollIntoView({block:"start"});
  }
};
async function readMonth(key, now) {
  const res = await fetch("./data/" + key + ".json", {cache:"no-store",signal:AbortSignal.timeout(12000)});
  if (res.status === 404 && key !== start) return new Map();
  if (!res.ok) throw Error("Archive unavailable");
  return selectIssues(await res.json(), key, now);
}
async function load(key, {date="", recent=false, quiet=false}={}) {
  const now = today();
  if (key < start || key > now.slice(0,7)) return;
  const serial = ++request;
  lastCheck = Date.now();
  if (!quiet) {
    $("stories").setAttribute("aria-busy","true");
    note.textContent = "기록을 불러오고 있어요.";
    search.value = "";
    search.disabled = true;
    list.inert = true;
    days.inert = true;
    $("share").hidden = true;
  }
  try {
    let data = await readMonth(key,now);
    // On the first morning of a month, the latest issue usually belongs to last month.
    while (recent && !data.size && key > start && serial===request) {
      key = offset(key,-1);
      data = await readMonth(key,now);
    }
    if (serial !== request || (quiet && (search.value || !followNewest))) return;
    if (quiet && (!data.size || (newest(data) === active && issues.size===data.size))) return;
    month = key;
    issues = data;
    active = data.has(date) ? date : newest(data) || "";
    followNewest = recent;
    resetURL(recent ? "" : active);
    render();
    if (date && active !== date) note.textContent = active ? "선택한 날은 발행 전이라 이달의 최근 기록을 보여 드려요." : "이달에는 아직 기록이 없어요.";
  } catch {
    if (serial !== request || quiet) return;
    if (!issues.size) {
      $("day").textContent = "스크랩을 불러오지 못했어요";
      note.textContent = "";
      empty("잠시 후 다시 시도해 주세요.", "다시 불러오기", ()=>load(key,{date,recent}));
    } else {
      render();
      note.textContent = "요청한 자료를 불러오지 못해 기존 기록을 표시하고 있어요.";
    }
  } finally {
    if (serial === request && !quiet) {
      $("stories").removeAttribute("aria-busy");
      days.inert = false;
      list.inert = false;
      search.disabled = !issues.size;
    }
  }
}
function latest() { return load(today().slice(0,7),{recent:true}); }
$("latest").onclick = latest;
$("prev").onclick = () => load(offset(month,-1));
$("next").onclick = () => load(offset(month,1));
search.oninput = render;
$("how").onclick = () => $("plan").showModal();
$("share").onclick = async () => {
  const url = new URL(location.href);
  url.hash = "";
  url.searchParams.set("date",active);
  try {
    await navigator.clipboard.writeText(url.href);
    $("share").querySelector("span").textContent = "복사 완료";
    setTimeout(() => { $("share").querySelector("span").textContent = "링크 복사"; }, 2000);
  } catch { window.prompt("이 날짜의 주소를 복사해 주세요.", url.href); }
};
function refresh() {
  if ($("stories").hasAttribute("aria-busy") || document.hidden || !followNewest || search.value || active === today() || Date.now()-lastCheck < 60000) return;
  load(today().slice(0,7),{recent:true,quiet:true});
}
document.addEventListener("visibilitychange",refresh);
setInterval(refresh,180000);
const date = requested();
if (isDate(date) && date <= today() && date.slice(0,7) >= start) load(date.slice(0,7),{date});
else latest();
