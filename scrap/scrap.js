import { today, start, pad, offset, monthInfo, isDate, dayLabel, savedArticles, savedPage, pageSize, selectIssues, searchIssues } from "./archive.js?v=ee117a7f";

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
function link(label, url) {
  const a = document.createElement("a");
  a.textContent = label + " ↗";
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.setAttribute("aria-label", label + " (새 창)");
  return a;
}

const storeKey = "dabin.scrap.bookmarks.v1";
function readSaved() {
  const raw = JSON.parse(localStorage.getItem(storeKey) || "[]");
  if (!Array.isArray(raw)) throw Error("Invalid bookmarks");
  return savedArticles(raw);
}
let saved = new Map();
function paintSave(button) {
  const selected = saved.has(button.dataset.url);
  button.setAttribute("aria-pressed", String(selected));
  button.querySelector("span").textContent = selected ? "저장됨" : "나중에 읽기";
  button.title = selected ? "저장 취소" : "이 브라우저에 저장";
}
const shelf = $("shelf");
const results = $("shelf-results");
const bookmarks = $("bookmarks");
const queryInput = $("shelf-query");
const yearSelect = $("shelf-year");
const monthSelect = $("shelf-month");
const orderSelect = $("shelf-order");
let unreadOnly = false;
let limit = pageSize;

function dateOptions(select, values, label, suffix) {
  const previous = select.value;
  const options = [new Option(label, "")];
  for (const value of [...new Set(values)].sort().reverse()) {
    options.push(new Option(Number(value) + suffix, value));
  }
  select.replaceChildren(...options);
  select.value = values.includes(previous) ? previous : "";
}
function refreshDates() {
  const dates = [...saved.values()].map(row => row.date);
  dateOptions(yearSelect, dates.map(d => d.slice(0,4)), "연도 전체", "년");
  dateOptions(monthSelect, dates.filter(d => d.startsWith(yearSelect.value)).map(d => d.slice(5,7)), "월 전체", "월");
}

function bookmarkRow(row,index) {
  const item = $("bookmark").content.firstElementChild.cloneNode(true);
  item.querySelector("small").textContent = row.date.replaceAll("-",".") + " 스크랩 · " + row.source;
  const title = originalLink(row.title, row.url, $("shelf-error"));
  item.querySelector(".bookmark-copy").append(title);
  const toggle = item.querySelector(".read-toggle");
  const remove = item.querySelector(".unsave");
  toggle.querySelector("span").textContent = row.read ? "읽음" : "안 읽음";
  toggle.title = row.read ? "안 읽음으로 변경" : "읽음으로 변경";
  toggle.setAttribute("aria-label", row.title + " 읽음");
  toggle.setAttribute("aria-pressed", String(!!row.read));
  remove.setAttribute("aria-label", row.title + " 저장 취소");
  toggle.onclick = () => {
    if (setRead(row.url, !row.read, $("shelf-error"))) focusRow(index,".read-toggle");
  };
  remove.onclick = () => {
    if (setSaved(row, false, $("shelf-error"))) focusRow(index,".unsave");
  };
  return item;
}
function focusRow(index,selector) {
  const items = bookmarks.children;
  const target = items[index] || items[index-1];
  const fallback = saved.size ? $("shelf-all") : shelf.querySelector("form button");
  (target ? target.querySelector(selector) : fallback).focus({preventScroll:true});
}

function renderShelf() {
  const page = savedPage(saved, {query:queryInput.value, year:yearSelect.value, month:monthSelect.value,
    order:orderSelect.value, unread:unreadOnly, limit});
  shelf.dataset.long = String(saved.size > 3);
  $("shelf-filters").hidden = !saved.size;
  $("shelf-all").setAttribute("aria-pressed", String(!unreadOnly));
  $("shelf-unread").setAttribute("aria-pressed", String(unreadOnly));
  $("all-count").textContent = page.total;
  $("unread-count").textContent = page.unread;
  $("shelf-reset").disabled = !(queryInput.value || yearSelect.value || monthSelect.value ||
    unreadOnly || orderSelect.value === "oldest");
  const status = $("shelf-message");
  status.textContent = !saved.size ? "기사 아래 ‘나중에 읽기’를 누르면 여기에 모여요."
    : !page.total ? "조건에 맞는 기사가 없어요. 검색어나 날짜를 바꿔 보세요."
    : !page.rows.length ? "안 읽은 기사가 없어요. 전체에서 다시 볼 수 있어요." : "";
  const scroll = results.scrollTop;
  bookmarks.replaceChildren(...page.rows.map(bookmarkRow));
  $("shelf-more").hidden = !page.remaining;
  $("shelf-more").textContent = Math.min(pageSize,page.remaining) + "건 더보기";
  results.scrollTop = scroll;
}
function firstPage() {
  limit = pageSize;
  results.scrollTop = 0;
  shelf.scrollTop = 0;
  renderShelf();
}
function clearFilters() {
  queryInput.value = yearSelect.value = monthSelect.value = "";
  orderSelect.value = "newest";
  unreadOnly = false;
}
queryInput.oninput = firstPage;
yearSelect.onchange = () => { refreshDates(); firstPage(); };
monthSelect.onchange = orderSelect.onchange = firstPage;
$("shelf-all").onclick = () => { unreadOnly = false; firstPage(); };
$("shelf-unread").onclick = () => { unreadOnly = true; firstPage(); };
$("shelf-reset").onclick = () => {
  clearFilters();
  refreshDates();
  firstPage();
  $("shelf-all").focus();
};
$("shelf-more").onclick = () => {
  const start = bookmarks.children.length;
  limit += pageSize;
  renderShelf();
  const next = bookmarks.children[start];
  next?.querySelector("a").focus({preventScroll:true});
  next?.scrollIntoView({block:"nearest"});
};

function updateShelf() {
  $("total").textContent = saved.size;
  list.querySelectorAll(".feedback").forEach(p => { p.textContent = ""; });
  list.querySelectorAll(".save").forEach(paintSave);
  if (shelf.open) {
    refreshDates();
    renderShelf();
  }
}
function changeSaved(edit, feedback) {
  try {
    const next = readSaved();
    edit(next);
    if (next.size) localStorage.setItem(storeKey, JSON.stringify([...next.values()]));
    else localStorage.removeItem(storeKey);
    saved = next;
  } catch {
    feedback.textContent = "저장 목록을 변경하지 못했어요. 브라우저의 저장 공간과 설정을 확인해 주세요.";
    return false;
  }
  feedback.textContent = "";
  updateShelf();
  return true;
}
function setSaved({date, url, title, source}, selected, feedback) {
  const changed = changeSaved(next => {
    if (!selected) next.delete(url);
    else if (!next.has(url)) next.set(url, {date, url, title, source});
  }, feedback);
  if (changed && selected) feedback.textContent = "이 브라우저의 ‘저장한 기사’에서 다시 볼 수 있어요.";
  return changed;
}
function setRead(url, value, feedback) {
  return changeSaved(next => {
    const row = next.get(url);
    if (!row) return;
    if (value) row.read = true;
    else delete row.read;
  }, feedback);
}
function originalLink(label, url, feedback) {
  const a = link(label, url);
  const mark = event => {
    if (event.defaultPrevented || !saved.has(url) || saved.get(url).read) return;
    // Let the browser open the source before replacing a row in the unread list.
    setTimeout(() => setRead(url, true, feedback), 0);
  };
  a.onclick = mark;
  a.onauxclick = event => { if (event.button === 1) mark(event); };
  return a;
}
function syncSaved() {
  try {
    saved = readSaved();
    $("shelf-error").textContent = "";
  } catch {
    $("shelf-error").textContent = "저장한 기사를 불러오지 못했어요. 브라우저의 저장 설정을 확인해 주세요.";
  }
  updateShelf();
}
$("saved").onclick = () => {
  clearFilters();
  limit = pageSize;
  shelf.showModal();
  syncSaved();
  results.scrollTop = 0;
  shelf.scrollTop = 0;
};
window.addEventListener("storage", event => {
  if (event.key === storeKey || event.key === null) {
    syncSaved();
  }
});
syncSaved();

function story(row, index, open, date) {
  const article = $("story").content.firstElementChild.cloneNode(true);
  const get = selector => article.querySelector(selector);
  get("details").open = open;
  get(".number").textContent = pad(index + 1);
  get(".meta b").textContent = row.topic;
  get(".source").textContent = row.source;
  get("time").dateTime = row.published;
  get("time").textContent = row.published.replaceAll("-", ".");
  get("strong").textContent = row.title;
  get(".summary").textContent = row.summary;
  get(".memo").textContent = row.note;
  const sources = get(".sources");
  sources.append(originalLink("원문 보기", row.url, get(".feedback")));
  if (row.official) sources.append(link("공식 발표", row.official));
  const save = get(".save");
  save.dataset.url = row.url;
  paintSave(save);
  save.onclick = () => setSaved({...row, date}, !saved.has(row.url), get(".feedback"));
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
    rows.forEach((row,i) => fragment.append(story(row,i,!query && i===0,date)));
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
  const res = await fetch("./data/" + key + ".json?v=2", {cache:"no-store",signal:AbortSignal.timeout(12000)});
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
