// No credentials, external calls, storage or real inquiries. Each course has one sample slot.
const teams = ["여성", "남성", "유소년"];
const weekdays = [..."월화수목금토일"].map((d) => d + "요일");
const pad = (n) => String(n).padStart(2, "0");
const clock = (mins) => pad(Math.floor(mins / 60)) + ":" + pad(mins % 60);
const hours = Array.from({ length: 65 }, (_, i) => clock(360 + i * 15));
const lengths = [30, 45, 60, 75, 90, 105, 120];
const initial = [
  { day: 0, time: "20:30", length: 90, closed: false, visible: true },
  { day: 3, time: "19:00", length: 90, closed: false, visible: true },
  { day: 5, time: "10:00", length: 60, closed: false, visible: true },
];
const blank = () => initial.map((row) => ({ ...row, visible: false }));
const copy = (rows) => rows.map((row) => ({ ...row }));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const dayTime = (r) => {
  const [h, m] = r.time.split(":").map(Number);
  return weekdays[r.day] + " " + r.time + " – " + clock(h * 60 + m + r.length);
};
const summary = (r) => !r.visible ? "비공개" : dayTime(r) + (r.closed ? " · 마감" : " · 모집 중");
export function createSchedule(now = new Date()) {
  const local = new Date(now.getTime() + 9 * 3600000);
  const months = [0, 1].map((offset) => {
    const date = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth() + offset, 1));
    return date.getUTCFullYear() + "년 " + (date.getUTCMonth() + 1) + "월";
  });
  const saved = [copy(initial), blank()];
  return { months, saved, edits: saved.map(copy), scheduled: null, month: 0, team: 0,
    preview: "current", note: "", compare: "", confirm: false };
}
const working = (s) => s.edits[s.month][s.team];
const dirty = (s) => !same(s.saved[s.month][s.team], working(s));
export function transition(s, action, value) {
  const { team, month, saved, edits } = s;
  s.note = s.compare = "";
  s.confirm = false;
  if (action === "team") s.team = value;
  if (action === "month") {
    s.month = value;
    s.preview = value ? "draft" : "current";
  }
  if (action === "preview") s.preview = value;
  if (action === "copy") {
    if (!same(edits[1], blank()) || !same(saved[1], blank()) || s.scheduled) {
      s.confirm = true;
      return;
    }
    action = "confirm-copy";
  }
  if (action === "confirm-copy") {
    saved[1] = copy(saved[0]);
    edits[1] = copy(saved[1]);
    s.month = 1;
    s.preview = "draft";
    s.note = "이번 달에 저장한 세 과정을 다음 달 임시본으로 복사했어요.";
  }
  if (action === "save") {
    const before = saved[month][team];
    saved[month][team] = { ...working(s) };
    s.preview = month ? "draft" : "current";
    s.note = teams[team] + (month ? " · 다음 달 임시 저장 완료" : " · 이번 달 저장 완료");
    if (!same(before, working(s))) s.compare = summary(before) + " → " + summary(working(s));
  }
  if (action === "schedule" && month && same(saved[1], edits[1])) {
    s.scheduled = copy(saved[1]);
    s.preview = "next";
    s.note = s.months[1] + " 1일 공개 예약 완료 · 월 전환 결과를 확인하세요.";
  }
}
const btn = (op, label, attrs = "") =>
  `<button type="button" data-af="${op}" ${attrs}>${label}</button>`;
const toggle = (op, text, val, current) =>
  btn(op, text, `data-key="${val}" aria-pressed="${val === current}"`);
const select = (name, label, options, selected) =>
  `<label>${label}<select name="${name}">${options.map(([val, text]) =>
    `<option value="${val}"${val === selected ? " selected" : ""}>${text}</option>`).join("")}</select></label>`;
const teamTabs = (team, label) => `<div class="af-tabs" role="group" aria-label="${label}">${teams.map((name, n) =>
  toggle("team", name, n, team)).join("")}</div>`;
function editor(s) {
  const { month, months, saved, edits } = s;
  const row = working(s);
  const pending = !same(saved[1], edits[1]);
  const reserved = same(s.scheduled, saved[1]);
  const other = teams.filter((_, i) => i !== s.team && !same(saved[month][i], edits[month][i]));
  return `<div class="af-top"><h3>월별 시간표 관리</h3>
    ${btn("copy", "다음 달로 복사", 'class="af-copy"')}</div>
    ${s.confirm ? `<div class="af-confirm">다음 달 임시본을 이번 달 저장본으로 교체할까요? 공개 예약본은 유지됩니다.
      <div>${btn("cancel","취소")}${btn("confirm-copy","복사하기")}</div></div>` : ""}
    <div class="af-month" role="group" aria-label="편집할 월">
      ${toggle("month", "이번 달 · " + months[0], 0, month)}
      ${toggle("month", "다음 달 · " + months[1], 1, month)}
    </div>
    ${teamTabs(s.team, "관리할 과정")}
    <div class="af-fields">
      ${select("day","요일", weekdays.map((x,i) => [i,x]),row.day)}
      ${select("time","시작 시간", hours.map((x) => [x,x]),row.time)}
      ${select("length","수업 길이", lengths.map((x) => [x,x+"분"]),row.length)}
    </div>
    <div class="af-flags">
      <div><b>모집 상태</b><div role="group" aria-label="모집 상태">
        ${toggle("closed","모집 중",0,+row.closed)}${toggle("closed","마감",1,+row.closed)}</div></div>
      <div><b>공개 설정</b><div role="group" aria-label="공개 설정">
        ${toggle("visible","공개",1,+row.visible)}${toggle("visible","비공개",0,+row.visible)}</div></div>
    </div>
    <p class="af-progress">${dirty(s) ? "수정 중 · 저장하면 미리보기에 반영돼요." :
      month ? (reserved ? "공개 예약된 시간표입니다." : s.scheduled ? "예약본은 그대로입니다. 다시 예약하면 교체됩니다." :
      "다음 달 저장본은 공개 예약 후 월초에 표시됩니다.") : "과정별 예시 수업 1개 · 이번 달은 저장 즉시 공개 설정이 반영돼요."}</p>
    ${other.length ? `<p class="af-progress">${other.join("·")} 과정에 저장하지 않은 변경이 있습니다.</p>` : ""}
    <div class="af-actions">
      ${btn("save", month ? "임시 저장" : "저장", 'class="af-save"')}
      ${month ? btn("schedule", s.scheduled && !reserved ? "공개 예약 갱신" : "공개 예약", pending || reserved ? "disabled" : "") : ""}
    </div>`;
}

function visitor(s) {
  const { preview, team, months, saved, scheduled } = s;
  const next = preview !== "current";
  const draft = preview === "draft";
  const row = (draft ? saved[1] : next ? scheduled : saved[0])?.[team];
  const youth = team === 2;
  const shown = row?.visible;
  const closed = shown && row.closed;
  const cta = closed && youth ? "모집 마감" : !shown ? (youth ? "보호자 문의" : "희망 시간대 문의") :
    youth ? "보호자 신청" : (closed ? "대기 문의" : "체험 문의");
  const empty = youth ? "우리 아이에게 맞는 수업은?" : "언제 함께 뛰고 싶으세요?";
  const prompt = youth ? "학년과 희망 시간대를 남겨 주세요." : "원하는 요일과 시간을 알려 주세요.";
  const [day, ...time] = shown ? dayTime(row).split(" ") : [];
  return `<div class="af-views" role="group" aria-label="미리보기 시점">
    ${toggle("preview","이번 달","current",preview)}
    ${s.month ? toggle("preview","임시본","draft",preview) : ""}
    ${toggle("preview","다음 달 전환","next",preview)}
  </div>
  <div class="af-device">
    <div class="af-brand">AWAY FÚTBOL <small>${draft ? "공개 전 미리보기" : next ? "월 전환 예시" : "수업 찾기"}</small></div>
    <div class="af-screen">
      <h4>${months[+next]}</h4>
      ${teamTabs(team, "사용자 과정")}
      ${shown ? `<button type="button" data-af="select" class="af-slot" aria-pressed="true">
        <span>${day}</span><b>${time.join(" ")}</b><span>${closed ? "마감" : "모집 중"}</span><i aria-hidden="true">✓</i>
      </button>` : `<div class="af-empty"><b>${empty}</b><span>${prompt}</span></div>`}
      <p class="af-explain">${next && !draft && !scheduled ? "공개 예약된 시간표가 없어 희망 시간을 받습니다." :
        closed && youth ? "마감된 수업은 신청할 수 없습니다." :
        closed ? "정원이 차면 대기 문의를 받습니다." :
        shown ? (youth ? "보호자가 희망 수업을 신청합니다." : "선택한 요일과 시간이 문의 문구에 들어갑니다.") :
        "코치가 가능한 일정을 안내해 드려요."}</p>
      ${btn("inquire",cta, 'class="af-cta"' + (closed && youth ? " disabled" : ""))}
    </div>
  </div>
  <div class="af-feedback" role="status"><b>${s.note}</b>${s.compare ? `<span>${s.compare}</span>` : ""}</div>
  ${btn("edit","↑ 관리자 화면으로", 'class="af-back"')}`;
}
export function inquiry(s) {
  const row = (s.preview === "draft" ? s.saved[1] : s.preview === "next" ? s.scheduled : s.saved[0])?.[s.team];
  const shown = row?.visible;
  const when = shown ? dayTime(row) : "희망 시간대";
  const request = !shown ? "희망 시간대 상담" : row.closed ? "대기 문의" : "체험 문의";
  if (s.team === 2) {
    if (shown && row.closed) return "";
    return `<h3 id="af-dialog-title">유소년 보호자 신청 예시</h3>
      <p>${shown ? when : "희망 시간대 상담"}</p>
      ${select("grade","학년",["미취학","초등 2학년","초등 5학년","중등"].map(x=>[x,x]),"초등 2학년")}
      ${select("goal","희망 훈련",["기본기","드리블","실전 경기"].map(x=>[x,x]),"드리블")}
      ${!shown ? select("wish","희망 시간",["평일 오후","주말 오전"].map(x=>[x,x]),"주말 오전") : ""}
      ${btn("review","신청 내용 확인")}`;
  }
  return `<h3 id="af-dialog-title">${teams[s.team]} 수업 · ${request}</h3>
    <p>${teams[s.team]} 과정 ${shown ? when + " 수업 " + request + "드립니다." :
      "평일 저녁이나 주말에 참여할 수 있는 수업이 있을까요?"}</p>
    <small>실제 서비스에서는 문구를 복사한 뒤 선택한 과정의 카카오톡 채팅방으로 이동합니다.</small>
    ${btn("close","확인")}`;
}
export default function away(state = {}) {
  const s = state.months ? state : createSchedule();
  return `<div class="af-grid">
    <div class="af-column">
      <div class="af-kicker">관리자 화면 <span>예시 데이터</span></div>
      <div data-af-editor tabindex="-1">${editor(s)}</div>
    </div>
    <div class="af-column" data-af-result tabindex="-1">
      <div class="af-kicker">사용자 화면 <span>미리보기</span></div>
      <div data-af-preview>${visitor(s)}</div>
    </div>
  </div>`;
}

// Keep the editor's native controls stable while the user is changing a value.
away.mount = function mount(stage, host) {
  let state;
  const dialog = document.createElement("dialog");
  dialog.className = "af-dialog";
  dialog.setAttribute("aria-labelledby", "af-dialog-title");
  document.body.append(dialog);
  const scope = (sel) => stage.querySelector(sel);
  const reveal = (target) => {
    target.focus({ preventScroll: true });
    const r = target.getBoundingClientRect();
    const top = document.querySelector("header").offsetHeight;
    if (r.top < top || r.bottom > innerHeight - 10) {
      target.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    }
  };
  function reset() {
    state = createSchedule();
    stage.innerHTML = away(state);
  }
  reset();
  host.querySelector("[data-role=reset]").addEventListener("click", () => {
    reset();
    scope(".af-feedback b").textContent = "초기화 완료";
    scope(".af-progress").textContent = "예시 시간표를 처음 상태로 되돌렸습니다.";
  });
  function edit(field, value) {
    working(state)[field] = value;
    state.note = state.compare = "";
    scope(".af-feedback").textContent = "";
    scope(".af-progress").textContent = dirty(state) ?
      "수정 중 · 저장하면 미리보기에 반영돼요." : "저장된 내용과 같습니다.";
    const schedule = scope('[data-af="schedule"]');
    if (schedule) schedule.disabled = !same(state.edits[1], state.saved[1]) || same(state.scheduled, state.saved[1]);
  }
  stage.addEventListener("change", (event) => {
    const field = event.target;
    if (!field.matches("select")) return;
    edit(field.name, field.name === "time" ? field.value : Number(field.value));
  });
  stage.addEventListener("click", (event) => {
    const button = event.target.closest("[data-af]");
    if (!button || button.disabled) return;
    const { af: op, key } = button.dataset;
    const admin = scope("[data-af-editor]");
    const preview = scope("[data-af-preview]");
    const area = admin.contains(button) ? admin : preview;
    if (op === "edit") return reveal(admin);
    if (op === "visible" || op === "closed") {
      edit(op, key === "1");
      for (const option of admin.querySelectorAll('[data-af="' + op + '"]'))
        option.setAttribute("aria-pressed", String(option === button));
      return;
    }
    if (op === "select") {
      const active = button.getAttribute("aria-pressed") !== "true";
      button.setAttribute("aria-pressed", String(active));
      scope(".af-cta").disabled = !active || (button.textContent.includes("마감") && state.team === 2);
      scope(".af-explain").textContent = active ? "선택한 수업의 문의 가능 여부를 확인해 주세요." : "희망하는 수업 시간을 선택해 주세요.";
      return;
    }
    if (op === "inquire") {
      const content = inquiry(state);
      if (!content) return;
      dialog.innerHTML = `<div class="af-pop"><div class="af-top"><small>체험용 · 실제 전송 없음</small>
        ${btn("close","닫기")}</div>${content}</div>`;
      dialog.showModal();
      return;
    }
    transition(state, op, op === "preview" ? key : Number(key));
    if (op !== "preview") admin.innerHTML = editor(state);
    if (!state.confirm && op !== "cancel") preview.innerHTML = visitor(state);
    if (op === "save" || op === "schedule") {
      scope(".af-slot, .af-empty").classList.add("af-changed");
      if (matchMedia("(max-width: 760px)").matches) return reveal(scope("[data-af-result]"));
    }
    const next = state.confirm ? admin.querySelector('[data-af="cancel"]') :
      area.querySelector('[data-af="' + op + '"]' + (key === undefined ? "" : '[data-key="' + key + '"]'));
    (next && !next.disabled ? next : area).focus({ preventScroll: true });
    if (op === "confirm-copy" || (op === "copy" && !state.confirm)) {
      scope(".af-progress").textContent = "복사 완료 · 다음 달 일정을 수정하고 공개를 예약하세요.";
    }
  });
  dialog.addEventListener("click", (event) => {
    const action = event.target.closest("[data-af]")?.dataset.af;
    if (action === "close" || event.target === dialog) dialog.close();
    if (action === "review") {
      const values = Array.from(dialog.querySelectorAll("select"), (input) => input.value);
      const time = dialog.querySelector("p").textContent;
      dialog.querySelector(".af-pop").innerHTML =
        '<small>보호자 신청 예시</small><h3 id="af-dialog-title">신청 내용 확인</h3><p></p>' +
        '<small>실제 서비스에서는 접수 후 코치가 보호자와 일정을 조율합니다. 체험에서는 접수되지 않습니다.</small>' + btn("close","체험 마치기");
      dialog.querySelector("p").textContent = [time, ...values].join(" · ");
      dialog.querySelector("button").focus();
    }
  });
  new MutationObserver(() => {
    if (dialog.open && host.closest("main").hidden) dialog.close();
  }).observe(host.closest("main"), { attributes: true, attributeFilter: ["hidden"] });
};
