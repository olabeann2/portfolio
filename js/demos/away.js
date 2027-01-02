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
function timetable(state) {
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

// Local-only customer and CMS examples share the same published course and banner data.
const scenes = ["수업 문의", "홈페이지 편집", "시간표 관리"];
const courses = ["여성 풋살", "남성 풋살", "유소년 축구"];
const banners = ["away-field.webp", "away-indoor.webp"];
const cover = (i) => "assets/images/away/" + banners[i];
const plain = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const defaultHome = () => ({ title: "더 높은 곳을 향한 출발점", sub: "A World Awaits You.", image: 0, news: true,
  ...Object.fromEntries(blurbs.map((line,i)=>["course"+i,line])) });
export function createTour() {
  return { page: 0, team: 0, selection: -1, sent: null, published: defaultHome(),
    draft: defaultHome(), work: defaultHome(), field: "title", notice: "" };
}
const extra = [
  { day: 3, time: "20:00", length: 90, closed: true },
  { day: 6, time: "17:00", length: 90, closed: false },
  { day: 6, time: "11:00", length: 60, closed: true },
];
// Hide the extra example too if the administrator hides the only demo class.
export function choices(s,t) {
  const row = s.saved[0][t.team], more = extra[t.team];
  if (!row.visible) return [];
  return row.day === more.day && row.time === more.time ? [row] : [row,more];
}
export function makeRequest(s,t) {
  const row = choices(s,t)[t.selection];
  const course = courses[t.team];
  const slot = row ? weekdays[row.day] + " " + row.time : "";
  const intent = !row ? "희망 시간대 문의" : row.closed ? "대기 문의" : "체험 문의";
  if (t.team === 2) return { course, slot, blocked: !!row?.closed, intent: row?.closed ? "모집 마감" : "보호자 신청" };
  const text = row ? `${course} ${slot} 수업 ${intent}드립니다.` :
    `${course} 수업을 알아보고 있습니다. 참여 가능한 요일과 시간을 안내받을 수 있을까요?`;
  return { course, slot, intent, text };
}
function mast(info, bubble = false) {
  return `<div class="af-mast">
    <img loading="lazy" alt="" src="${cover(info.image)}" width="1921" height="819" />
    <div><b>${plain(info.title)}</b><span>${plain(info.sub)}</span>
      ${bubble && info.news ? btn("news","AWAY NEWS",'class="af-newstap" aria-haspopup="dialog"') : ""}</div>
    ${bubble ? btn("float",'<svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><path fill="currentColor" d="M12 2a10 9 0 0 0-8 14.5L2.5 22l6-2.5A10 9 0 1 0 12 2Z"/></svg>문의','class="af-float" aria-label="수업 문의 메뉴 열기" aria-haspopup="dialog"') : ""}
  </div>`;
}
function customer(s,t) {
  const rows = choices(s,t);
  const ask = makeRequest(s,t);
  const picked = !!rows[t.selection];
  const youth = t.team === 2;
  const label = ask.blocked ? "모집 마감" : !picked && rows.length ? "수업 시간을 선택해 주세요" :
    (ask.slot ? ask.slot + " " : "") + ask.intent + (youth ? "" : " · 문구 복사");
  return `<div class="af-grid af-customer">
    <div class="af-column">
      ${mast(t.published,true)}
      <div class="af-tabs" role="group" aria-label="수업 과정">
        ${courses.map((c,i)=>toggle("course",c,i,t.team)).join("")}
      </div>
      <p class="af-course-line">${plain(t.published["course"+t.team])}</p>
      <div class="af-options" role="group" aria-label="수업 시간">
        ${rows.map((row,i)=>toggle("slot",`<span>${weekdays[row.day]}</span><b>${dayTime(row).slice(4)}</b><em>${row.closed?"마감":"모집 중"}</em><i aria-hidden="true">✓</i>`,i,t.selection)).join("") ||
          '<div class="af-empty">이번 달 공개 수업이 없습니다.<span>희망 시간대를 알려 주세요.</span></div>'}
      </div>
      ${btn("ask",label,'class="af-primary"'+(ask.blocked||(!picked&&rows.length)?" disabled":""))}
      <div class="af-micro">${ask.blocked ? "마감된 유소년 수업은 신청이 어렵습니다." : youth ? "보호자가 학년과 훈련 목적을 선택합니다." : "버튼을 누르면 예시 문구가 복사됩니다. 실제 전송은 없습니다."}</div>
    </div>
    <div class="af-column af-answer" tabindex="-1">
      <div class="af-kicker">${youth ? "보호자 신청서" : "상담 담당자 화면"} <span>예시</span></div>
      <div class="af-chat" aria-live="polite">
        <div class="af-chat-top"><span>AWAY</span><b>${ask.course}</b></div>
        ${t.sent ? `<div class="af-received"><small>${youth?"신청 내용":"고객의 첫 메시지"}</small><p>${plain(t.sent.body)}</p></div>
          <div class="af-meta"><b>과정</b><span>${ask.course}</span><b>희망 수업</b><span>${ask.slot || "시간 상담 필요"}</span><b>상담 유형</b><span>${ask.intent}</span></div>` :
          `<div class="af-wait"><small>${ask.slot || ask.course}</small><strong>${ask.blocked ? "모집이 끝난 수업입니다." : youth ? "아이에게 맞는 수업 찾기" : "어떤 수업을 원하시나요?"}</strong>
          <p>${ask.blocked ? "다른 시간을 선택해 보세요." : youth ? "보호자 신청서에서 학년과 훈련 목적을 선택하면 여기에 표시됩니다." :
            !picked && rows.length ? "수업을 선택하고 문의하면 담당자가 받게 될 첫 메시지를 확인할 수 있어요." : "문의 버튼을 누르면 선택한 정보가 담긴 메시지를 확인할 수 있어요."}</p></div>`}
      </div>
      <div class="af-copy-note" role="status">${t.sent ? plain(t.sent.status) : "실제 서비스에서는 "+(youth?"보호자 신청서를 통해 상담합니다.":"과정별 카카오톡 채팅방으로 연결됩니다.")}</div>
      ${t.sent && !youth ? btn("recopy","문구 다시 복사",'class="af-inline"') : ""}
      ${t.sent ? btn("restart","다른 수업 선택",'class="af-inline"') : ""}
    </div>
  </div>`;
}
// The mock site and its controls share one in-memory working copy.
const pencil = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><path d="m4 16-1 5 5-1L21 7l-4-4zM14 6l4 4"/></svg>';
const blurbs = ["기본기를 다지는 첫걸음", "경기를 읽는 팀 훈련", "스스로 판단하는 플레이"];
const homeSections = {
  title: "배너 제목", sub: "소개 문구", image: "배너 사진", news: "AWAY NEWS",
  ...Object.fromEntries(courses.map((name,i) => ["course"+i, name + " 소개"])),
};
const photoNames = ["야외 구장", "실내 구장"];
function pick(t, field, html, cls) {
  return btn("pick",html,`class="af-pick ${cls}" data-key="${field}" aria-label="${homeSections[field]} 편집" aria-controls="af-settings" aria-pressed="${t.field===field}"`);
}
function homeCanvas(t) {
  const w = t.work;
  return `<div class="af-homeview" tabindex="-1" role="group" aria-label="홈페이지 미리보기">
    <div class="af-editbar">
      <b data-af-guide>편집할 곳을 누르세요</b>
      ${btn("inspect","미리보기",'class="af-inspect"')}
    </div>
    <div class="sr-only" data-af-summary hidden></div>
    <div class="af-canvas">
      <div class="af-brand">AWAY FÚTBOL <small>홈</small></div>
      <div class="af-hero-edit">
        ${pick(t,"image",`<img loading="lazy" alt="" src="${cover(w.image)}" width="1921" height="819" /><span>${pencil} 사진 변경</span>`,"af-bg")}
        ${pick(t,"title",`<b data-home="title">${plain(w.title)}</b>${pencil}`,"af-heading")}
        ${pick(t,"sub",`<span data-home="sub">${plain(w.sub)}</span>${pencil}`,"af-sub")}
      </div>
      <div class="af-classes">
        ${[2,0,1].map(i=>pick(t,"course"+i,`<b>${courses[i]} ${pencil}</b><span data-home="course${i}">${plain(w["course"+i])}</span>`,"af-class")).join("")}
      </div>
      ${pick(t,"news",`<img loading="lazy" src="assets/images/away/news.jpg" class="af-feed" alt="AWAY NEWS 게시물" width="1316" height="634" ${w.news?"":"hidden"} />
        <span class="af-feed-label" ${w.news?"hidden":""}>AWAY NEWS · 숨김</span>${pencil}`,"af-feed-button")}
    </div>
  </div>`;
}
function homeFields(t) {
  const w = t.work, key = t.field;
  const textInput = (name,limit) => `<label>${homeSections[name]}<input name="${name}" maxlength="${limit}" autocomplete="off" value="${plain(w[name])}" /></label>`;
  if (key === "news") return `<h3>센터 소식</h3>
    <label class="af-check"><input type="checkbox" name="news" ${w.news?"checked":""} />AWAY NEWS 표시</label>
    <p>소식을 숨기면 수업 문의 화면의 AWAY NEWS 버튼도 사라집니다.</p>`;
  if (key.startsWith("course")) return `<h3>과정 소개</h3>${textInput(key,28)}
    <p>해당 과정을 선택한 고객에게 보이는 한 줄 소개입니다.</p>`;
  return `<h3>메인 배너</h3>
    <div class="af-photos" role="group" aria-label="배너 사진">
      ${photoNames.map((name,i)=>toggle("photo",`<img src="${cover(i)}" loading="lazy" alt="" />${name}`,i,w.image)).join("")}
    </div>
    ${textInput("title",34)}
    ${textInput("sub",48)}`;
}
function bannerPanel(t) {
  return `<div class="af-grid af-edit-grid">
    ${homeCanvas(t)}
    <div class="af-settings" id="af-settings" tabindex="-1" role="group" aria-label="선택한 항목 편집">
      <div class="af-kicker">홈페이지 편집 <span data-af-version></span></div>
      <div class="af-setting-body">${homeFields(t)}</div>
      <div class="af-actions">
        ${btn("draft","임시 저장")}${btn("publish","체험에 공개",'class="af-save"')}
      </div>
      <div class="af-copy-note" role="status"></div>
      <div class="af-tools">${btn("restore","임시본 불러오기",'class="af-inline"')}${btn("revert","공개본 불러오기",'class="af-inline"')}</div>
      ${btn("see-home","수업 문의 화면에서 확인 →",'class="af-inline"')}
      ${btn("back-home","↑ 수정한 화면 보기",'class="af-return"')}
    </div>
  </div>`;
}

const prompts = [
  "과정과 시간을 골라 문의해 보세요. 시간을 고르기 전에는 배너의 ‘문의’로 상담을 시작할 수 있습니다.",
  "홈페이지에서 사진, 문구, 과정 소개를 직접 눌러 보세요. ‘체험에 공개’를 누르면 수업 문의 화면에서도 확인할 수 있어요.",
  "모집 상태를 ‘마감’으로 바꾸고 저장해 보세요. 성인은 대기 문의로, 유소년은 마감 안내로 바뀝니다.",
];
export default function away(state = {}, t = createTour()) {
  const s = state.months ? state : createSchedule();
  return `<div class="af-modes" role="group" aria-label="미니 체험 선택">
    ${scenes.map((name,i)=>toggle("mode",`<span aria-hidden="true">0${i+1}</span>${name}`,i,t.page)).join("")}
    </div>
    <p class="af-caption" aria-live="polite">${prompts[t.page]}</p>
    <div data-af-pane="0" ${t.page===0?"":"hidden"}>${customer(s,t)}</div>
    <div data-af-pane="1" ${t.page===1?"":"hidden"}>${bannerPanel(t)}</div>
    <div data-af-pane="2" ${t.page===2?"":"hidden"}>${timetable(s)}</div>`;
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
  let tour, reviewCustomer = false;
  const pane = (i) => scope('[data-af-pane="' + i + '"]');
  const target = (op, key) => scope('[data-af="' + op + '"]' + (key == null ? "" : '[data-key="' + key + '"]'));
  const focus = (el) => el?.focus({preventScroll:true});
  function redrawCustomer() {
    pane(0).innerHTML = customer(state,tour);
  }
  function updateHome() {
    const p = pane(1), w = tour.work;
    const draft = same(w,tour.draft), published = same(w,tour.published);
    const image = p.querySelector(".af-bg img");
    if (image.getAttribute("src") !== cover(w.image)) image.src = cover(w.image);
    for (const el of p.querySelectorAll("[data-home]")) {
      const key = el.dataset.home;
      el.textContent = w[key].trim() || (key === "sub" ? "소개 문구 넣기" : homeSections[key] + " 입력");
      el.closest("button").classList.toggle("af-empty-sub", key==="sub" && !w.sub.trim());
    }
    for (const el of p.querySelectorAll("[data-af=pick]"))
      el.setAttribute("aria-pressed",String(el.dataset.key === tour.field));
    p.querySelector(".af-feed").hidden = !w.news;
    p.querySelector(".af-feed-label").hidden = w.news;
    p.querySelector(".af-feed-button").classList.toggle("af-no-feed",!w.news);
    p.querySelector("[data-af-version]").textContent = published ? "체험 공개본" : draft ? "임시본" : "편집 중";
    const missing = ["title","course0","course1","course2"].find(k=>!w[k].trim());
    target("publish").disabled = target("draft").disabled = target("inspect").disabled = !!missing;
    p.querySelector(".af-copy-note").textContent = missing ? homeSections[missing] + " 항목을 입력해 주세요." :
      tour.notice || (published ? "수업 문의 화면에 공개된 내용입니다." : "미리보기에만 반영됐어요. 공개하면 수업 문의 화면에도 표시됩니다.");
  }
  function inspect(on) {
    const p = pane(1);
    p.querySelector(".af-edit-grid").classList.toggle("af-inspecting",on);
    p.querySelector(".af-settings").hidden = on;
    p.querySelector(".af-canvas").inert = on;
    const summary = p.querySelector("[data-af-summary]"), w = tour.work;
    summary.hidden = !on;
    if (on) summary.textContent = [photoNames[w.image], w.title, w.sub,
      ...[2,0,1].map(i => courses[i] + " " + w["course"+i]), w.news ? "AWAY NEWS" : ""].filter(Boolean).join(" · ");
    p.querySelector("[data-af-guide]").textContent = on ? "고객 화면 미리보기" : "편집할 곳을 누르세요";
    target("inspect").textContent = on ? "이 페이지 편집" : "미리보기";
    focus(target("inspect"));
  }
  function pickField(key) {
    tour.field = key;
    const p = pane(1), fields = p.querySelector(".af-setting-body");
    fields.innerHTML = homeFields(tour);
    updateHome();
    const field = key === "image" ? target("photo",tour.work.image) : fields.querySelector('[name="'+key+'"]');
    const block = p.querySelector(".af-settings");
    focus(field);
    if (field.type === "text") field.select();
    const rect = block.getBoundingClientRect();
    const narrow = matchMedia("(max-width:760px)").matches;
    const top = document.querySelector("header").offsetHeight;
    if (narrow || rect.top < top || rect.top > innerHeight*.5) {
      const anchor = narrow && field.type === "text" ? field.closest("label") : block;
      anchor.scrollIntoView({block:"start",behavior:"instant"});
    }
  }

  function switchPage(index, navigate = true) {
    tour.page = index;
    for (let i=0;i<scenes.length;i++) {
      pane(i).hidden = i !== index;
      target("mode",i).setAttribute("aria-pressed",String(i === index));
    }
    scope(".af-caption").textContent = prompts[index];
    if (index === 0) redrawCustomer();
    if (index === 1) updateHome();
    if (!navigate) return;
    focus(target("mode",index));
    const modes = scope(".af-modes");
    const rect = modes.getBoundingClientRect();
    if (rect.top < document.querySelector("header").offsetHeight || rect.top > innerHeight * .4)
      modes.scrollIntoView({block:"start",behavior:"instant"});
  }
  function showPop(content) {
    dialog.innerHTML = `<div class="af-pop"><div class="af-top"><small>체험용 · 실제 전송 없음</small>
      ${btn("close","닫기")}</div>${content}</div>`;
    if (!dialog.open) dialog.showModal();
  }
  function deliver(body,status) {
    const request = { body, status };
    tour.sent = request;
    redrawCustomer();
    const answer = scope(".af-answer");
    answer.querySelector(".af-chat").classList.add("af-changed");
    if (matchMedia("(max-width:760px)").matches) reveal(answer);
    else focus(answer);
    return request;
  }
  async function copyRequest() {
    const request = makeRequest(state,tour);
    if (!request.text) return;
    const current = deliver(request.text,"문의 문구를 복사하는 중입니다.");
    try {
      await navigator.clipboard.writeText(request.text);
      current.status = "문의 문구를 복사했습니다. 실제 채팅은 전송되지 않았습니다.";
    } catch {
      current.status = "자동 복사가 제한됐습니다. 위 문장을 선택해 복사해 주세요.";
    }
    if (tour.sent === current) scope(".af-answer .af-copy-note").textContent = current.status;
  }
  function askCustomer() {
    const request = makeRequest(state,tour);
    if (request.blocked) return;
    if (request.text) return copyRequest();
    reviewCustomer = true;
    const form = inquiry({ ...state, team:2, preview:"current",
      saved:[state.saved[0].map((row,i)=>i===2 && tour.selection<0 ? {...row,visible:false} : row)] });
    showPop(form);
  }
  function selectCourse(i) {
    tour.team = i;
    tour.selection = -1;
    tour.sent = null;
    redrawCustomer();
    focus(target("course",i));
  }
  function handleTour(op,key) {
    if (op === "mode") return switchPage(+key);
    if (op === "course") return selectCourse(+key);
    if (op === "slot") {
      tour.selection = +key;
      tour.sent = null;
      redrawCustomer();
      focus(target("slot",key));
    }
    if (op === "news") {
      showPop('<h3 id="af-dialog-title">센터 소식</h3><img src="assets/images/away/news.jpg" width="1316" height="634" alt="AWAY NEWS 훈련과 클래스 소식" class="af-popup-news" /><small>홈페이지에 연결한 인스타그램 게시물 예시입니다.</small>' + btn("close","수업 둘러보기"));
    }
    if (op === "float") {
      showPop('<h3 id="af-dialog-title">어떤 수업을 찾으세요?</h3><small>시간을 고르기 전에도 문의할 수 있습니다. 성인 과정을 누르면 상담 문구가 복사됩니다.</small>' +
        courses.map((c,i)=>btn("quick",c + (i===2?" · 보호자 신청서":" · 문의 문구 복사"),'data-key="'+i+'"')).join(""));
    }
    if (op === "ask" || op === "recopy") return askCustomer();
    if (op === "restart") {
      selectCourse(tour.team);
      reveal(target("course",tour.team));
    }
    if (op === "pick") return pickField(key);
    if (op === "inspect") return inspect(!scope(".af-settings").hidden);
    if (op === "back-home") return reveal(scope(".af-homeview"));
    if (op === "photo") {
      tour.field = "image";
      tour.work.image = +key;
      tour.notice = "";
      for (const option of pane(1).querySelectorAll("[data-af=photo]"))
        option.setAttribute("aria-pressed",String(option.dataset.key === key));
      updateHome();
    }
    if (op === "draft" || op === "publish") {
      const isPublic = op === "publish";
      const message = isPublic ? "체험에 공개했습니다. 수업 문의 탭에서 확인해 보세요." : "임시 저장했습니다. 공개 중인 홈페이지는 유지됩니다.";
      if (isPublic) tour.published = {...tour.work};
      else tour.draft = {...tour.work};
      tour.notice = message;
      updateHome();
      if (isPublic) redrawCustomer();
    }
    if (op === "restore" || op === "revert") {
      tour.work = {...(op === "restore" ? tour.draft : tour.published)};
      tour.notice = op === "restore" ? "임시 저장한 내용을 불러왔습니다." : "현재 공개한 내용을 불러왔습니다.";
      pane(1).innerHTML = bannerPanel(tour);
      updateHome();
      focus(target(op));
    }
    if (op === "see-home") switchPage(0);
  }
  stage.addEventListener("input",(event)=>{
    const field = event.target;
    if (!field.matches(".af-edit-grid input")) return;
    tour.field = field.name;
    tour.work[field.name] = field.type === "checkbox" ? field.checked : field.value;
    tour.notice = "";
    updateHome();
  });

  function reset() {
    if (dialog.open) dialog.close();
    reviewCustomer = false;
    const editing = tour ? tour.page === 1 : location.hash === "#away-edit";
    tour = createTour();
    if (editing) tour.page = 1;
    state = createSchedule();
    stage.innerHTML = away(state,tour);
    updateHome();
  }
  reset();
  // Keep the original inquiry link and add a direct route from the planning example.
  function openEditor() {
    if (tour.page !== 1) switchPage(1,false);
    if (scope(".af-settings").hidden) inspect(false);
  }
  host.closest("main").querySelector('a[href="#away-edit"]').addEventListener("click",e=>{
    if (!e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey) openEditor();
  });
  window.addEventListener("hashchange",()=>{ if (location.hash==="#away-edit") openEditor(); });
  host.querySelector("[data-role=reset]").addEventListener("click", () => {
    reset();
    scope(".af-caption").textContent = "세 가지 체험을 초기화했습니다. " + prompts[tour.page];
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
    if (op === "mode" || tour.page !== 2) return handleTour(op,key);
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
      reviewCustomer = false;
      showPop(content);
      return;
    }
    if (op === "save" && state.month === 0) {
      tour.team = state.team;
      tour.selection = working(state).visible ? 0 : -1;
      tour.sent = null;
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
    if (action === "quick") {
      const i = Number(event.target.closest("button").dataset.key);
      dialog.close();
      selectCourse(i);
      return askCustomer();
    }
    if (action === "review") {
      const values = Array.from(dialog.querySelectorAll("select"), (input) => input.value);
      const time = dialog.querySelector("p").textContent;
      if (reviewCustomer) {
        dialog.close();
        reviewCustomer = false;
        return deliver([time, ...values].join(" · "),"신청 예시를 확인했습니다. 실제 접수는 되지 않습니다.");
      }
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
