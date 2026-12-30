// A local, front-end-only adaptation of the review room's content cards,
// photo pins and previous-version view. Coordinates are relative to the artwork.
export function reviewExamples() {
  return [
    {
      name: "여성 풋살 원데이 클래스", series: "ONE DAY CLASS", theme: "grass",
      titles: ["원데이\n클래스", "여성 풋살\n원데이 클래스"], detail: "월요일  20:30",
      request: "어떤 수업인지 바로 보이게 제목에 ‘여성 풋살’을 넣어 주세요.",
      sample: "수업 시간을 조금 더 크게 보여 주세요.", at: [.39, .87], notes: [],
    },
    {
      name: "첫 터치 훈련", series: "TRAINING NOTE", theme: "night",
      titles: ["공을 받기 전", "첫 터치 전\n어디를 볼까?"], detail: "BASIC   /   01",
      request: "첫 터치에 관한 팁이라는 걸 질문형 제목으로 보여 주세요.",
      sample: "사진에서 공이 조금 더 잘 보이게 해 주세요.", at: [.55, .59],
      notes: [{x:.22, y:.25, text:"‘첫 터치’를 다른 색으로 강조해 주세요."}],
    },
    {
      name: "입문반 준비물", series: "STARTER GUIDE", theme: "lilac",
      titles: ["훈련 준비물", "첫 수업에\n뭘 챙길까?"], detail: "풋살화  ·  물  ·  운동복",
      request: "처음 수업을 듣는 분께 질문하듯 제목을 바꿔 주세요.",
      sample: "준비물 글자가 작아서 읽기 어려워요.", at: [.4, .87], notes: [],
    },
    {
      name: "주말 풋살 수업", series: "WEEKEND", theme: "night",
      titles: ["주말 수업", "토요일\n아침 풋살"], detail: "토요일  10:00",
      request: "주말 중 어느 요일에 열리는지 표시해 주세요.",
      sample: "요일을 제목과 같은 색으로 맞춰 주세요.", at: [.24, .87], notes: [], posted:true,
    },
  ];
}

export const reviewStatus = item => item.posted ? "게시 완료" : item.notes.length ? "수정 요청" : "";
export const visibleExamples = (items, include) => items.filter(item => include || !item.posted);
const bound = value => Math.max(0, Math.min(1, value));
export function pointOnPhoto(rect, x, y) {
  return {x:bound((x-rect.left)/rect.width), y:bound((y-rect.top)/rect.height)};
}
export function saveOpinion(item, point, opinion) {
  const text = opinion.trim();
  if (item.posted || !point || !text) return false;
  item.notes.push({...point, text});
  return true;
}

// Artwork uses only the same two public photographs as the homepage exercise.
function poster(item, version = 1) {
  const scene = item.theme === "grass" ? "field" : "indoor";
  const card = document.createElement("span");
  card.className = "rv-poster rv-" + item.theme;
  const image = document.createElement("img");
  image.src = "assets/images/away/away-" + scene + ".webp";
  image.alt = "";
  image.draggable = false;
  image.loading = "lazy";
  card.append(image);
  for (const [part, text] of [["series",item.series],["title",item.titles[version]],["detail",item.detail]]) {
    const line = document.createElement("span");
    line.className = "rv-" + part;
    line.textContent = text;
    card.append(line);
  }
  return card;
}

function button(label, action) {
  const el = document.createElement("button");
  el.type = "button";
  el.textContent = label;
  el.addEventListener("click", action);
  return el;
}

function mount(root) {
  const get = selector => root.querySelector(selector);
  const controls = [...root.querySelectorAll("[data-review-view]")];
  const panels = [...root.querySelectorAll("[data-review-panel]")];
  const grid = get(".rv-grid"), include = get("[data-rv-include]");
  const surface = get(".rv-target"), marks = get(".rv-pins"), draft = get(".rv-draft");
  const input = get("textarea"), send = get(".rv-send"), help = get(".rv-help");
  const notice = get(".rv-notice"), thread = get(".rv-thread");
  const sample = get("[data-rv-sample]"), clear = get("[data-rv-clear]");
  const post = get("[data-rv-post]"), back = get("[data-rv-return]");
  const prompt = help.textContent;
  let items = reviewExamples(), item = items[0], selected = -1;
  const tell = text => { notice.textContent = text; };

  function tag(el, content) {
    el.textContent = reviewStatus(content);
    el.hidden = !el.textContent;
    el.className = "rv-tag" + (content.posted ? " rv-posted" : "");
  }
  function list() {
    grid.replaceChildren();
    for (const entry of visibleExamples(items, include.checked)) {
      const card = button("", () => {
        item = entry;
        selected = item.notes.length - 1;
        show(item.posted ? "pair" : "pin", true);
      });
      const cover = poster(entry), status = document.createElement("span");
      tag(status, entry);
      cover.append(status);
      card.setAttribute("aria-label", entry.name + " 검수 보기 " + reviewStatus(entry));
      const title = document.createElement("strong"), meta = document.createElement("small");
      title.textContent = entry.name;
      meta.textContent = "v2";
      card.append(cover, title, meta);
      grid.append(card);
    }
    if (!grid.children.length) grid.textContent = "모두 게시를 마쳤어요. ‘게시 완료 포함’을 켜면 다시 볼 수 있어요.";
  }

  function position(el, point) {
    el.style.left = point.x * 100 + "%";
    el.style.top = point.y * 100 + "%";
  }
  function renderDraft() {
    const point = item.point;
    draft.hidden = clear.hidden = !point;
    if (point) position(draft, point);
    if (item.posted) help.textContent = "게시를 마친 콘텐츠입니다. 수정본 비교에서 게시 완료를 취소할 수 있어요.";
    else help.textContent = point ? "위치를 다시 누르면 핀이 이동해요." : prompt;
    send.disabled = !point || !input.value.trim() || item.posted;
    sample.hidden = !!input.value.trim();
  }
  function renderNotes() {
    tag(get("[data-rv-status]"), item);
    thread.replaceChildren();
    marks.replaceChildren();
    item.notes.forEach((note, index) => {
      const number = String(index+1);
      const pick = () => {
        selected = index;
        highlight();
        thread.children[index].focus({preventScroll:true});
        thread.scrollTop = thread.children[index].offsetTop;
      };
      const spot = document.createElement("span");
      spot.className = "rv-spot";
      position(spot, note);
      const pin = button(number, pick);
      pin.setAttribute("aria-label", number+"번 위치 의견 보기");
      pin.style.top = note.y < .16 ? "20px" : "-20px";
      pin.style.left = "clamp(calc(17px - " + note.x*100 + "cqw), 0px, calc(" + (1-note.x)*100 + "cqw - 17px))";
      spot.append(pin);
      marks.append(spot);
      const row = button("", () => { selected = index; highlight(); });
      const num = document.createElement("b"), text = document.createElement("span");
      num.textContent = number + "번 위치";
      text.textContent = note.text;
      row.append(num, text);
      thread.append(row);
    });
    highlight();
    if (selected >= 0) thread.scrollTop = thread.children[selected].offsetTop;
  }
  function highlight() {
    [...marks.children].forEach((mark, i) => {
      mark.classList.toggle("rv-active", i === selected);
      thread.children[i].setAttribute("aria-pressed", String(i === selected));
    });
  }
  function edit() {
    get("[data-rv-title]").textContent = item.name;
    surface.replaceChildren(poster(item));
    surface.disabled = !!item.posted;
    input.value = item.draft || "";
    get(".rv-compose").hidden = get(".rv-actions").hidden = !!item.posted;
    renderNotes();
    renderDraft();
  }
  function compare() {
    const pair = get(".rv-pair");
    pair.replaceChildren();
    ["v1 · 이전 버전", "v2 · 최신본"].forEach((label, i) => {
      const fig = document.createElement("figure"), caption = document.createElement("figcaption");
      caption.textContent = label;
      fig.append(caption, poster(item, i));
      pair.append(fig);
    });
    get("[data-rv-change]").textContent = item.request;
    post.textContent = item.posted ? "게시 완료 취소" : "게시 완료로 변경";
    back.textContent = item.posted ? "콘텐츠 목록으로" : "최신본에 의견 남기기";
  }
  function show(name, focus = false) {
    tell("");
    for (const control of controls) control.setAttribute("aria-pressed", String(control.dataset.reviewView === name));
    for (const panel of panels) panel.hidden = panel.dataset.reviewPanel !== name;
    if (name === "list") list();
    else if (name === "pair") compare();
    else edit();
    if (focus) {
      controls.find(c => c.dataset.reviewView === name).focus({preventScroll:true});
      if (root.getBoundingClientRect().top < 75) root.scrollIntoView({block:"start"});
    }
  }
  function place(point) {
    item.point = point;
    selected = -1;
    highlight();
    tell("");
    renderDraft();
  }
  surface.addEventListener("click", event => {
    place(event.detail ? pointOnPhoto(surface.getBoundingClientRect(), event.clientX, event.clientY) : item.point || {x:.5,y:.5});
    if (event.detail) input.focus({preventScroll:true});
  });
  surface.addEventListener("keydown", e => {
    const delta = {ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
    if (!delta) return;
    e.preventDefault();
    const {x,y} = item.point || {x:.5,y:.5};
    place({x:bound(x+delta[0]*.025), y:bound(y+delta[1]*.025)});
  });
  // Only resize while a software keyboard actually reduces the visible area.
  // Pins stay on the same detail because their coordinates are percentages.
  const viewport = window.visualViewport;
  const fitKeyboard = () => {
    if (document.activeElement !== input || root.clientWidth > 590 ||
        !viewport || viewport.scale > 1.01 || innerHeight - viewport.height < 110) {
      root.style.removeProperty("--rv-keyboard-width");
      return;
    }
    const stage = get(".rv-stage");
    const space = viewport.height - (input.getBoundingClientRect().bottom -
      stage.getBoundingClientRect().bottom) - 100;
    root.style.setProperty("--rv-keyboard-width", Math.max(112, Math.floor(space * .75)) + "px");
    if (input.getBoundingClientRect().bottom > viewport.offsetTop + viewport.height - 10 ||
        stage.getBoundingClientRect().top < viewport.offsetTop) {
      stage.scrollIntoView({block:"start"});
    }
  };
  input.addEventListener("focus", () => {
    viewport?.addEventListener("resize", fitKeyboard);
    fitKeyboard();
  });
  input.addEventListener("blur", () => {
    viewport?.removeEventListener("resize", fitKeyboard);
    root.style.removeProperty("--rv-keyboard-width");
  });
  input.addEventListener("input", () => {
    item.draft = input.value;
    renderDraft();
    if (input.value.trim() && !item.point) help.textContent = "등록할 위치를 이미지 위에서 먼저 선택해 주세요.";
  });
  sample.addEventListener("click", () => {
    input.value = item.draft = item.sample;
    place(item.point || {x:item.at[0], y:item.at[1]});
    input.focus({preventScroll:true});
  });
  clear.addEventListener("click", () => { place(null); surface.focus({preventScroll:true}); });
  send.addEventListener("click", () => {
    if (!saveOpinion(item, item.point, input.value)) return;
    input.blur();
    selected = item.notes.length-1;
    item.draft = input.value = "";
    item.point = null;
    renderDraft();
    renderNotes();
    tell("의견을 등록해 목록에도 ‘수정 요청’이 표시됐어요.");
  });
  controls.forEach(c => c.addEventListener("click", () => show(c.dataset.reviewView)));
  include.addEventListener("change", () => { tell(""); list(); });
  get("[data-rv-compare]").addEventListener("click", () => show("pair", true));
  back.addEventListener("click", () => show(item.posted ? "list" : "pin", true));
  post.addEventListener("click", () => {
    item.posted = !item.posted;
    show("list", true);
    tell(!item.posted ? "게시 완료를 취소했어요." : include.checked ? "게시 완료로 표시했어요." :
      "게시 완료로 표시해 목록에서 숨겼어요. ‘게시 완료 포함’을 켜면 다시 볼 수 있어요.");
  });
  get("[data-rv-reset]").addEventListener("click", () => {
    items = reviewExamples();
    item = items[0];
    selected = -1;
    include.checked = false;
    grid.replaceChildren();
    show("pin");
    tell("체험을 처음 상태로 되돌렸어요.");
  });
  show("pin");
}

if (typeof document !== "undefined") mount(document.getElementById("away-review-demo"));
