// Adapted from olabeann/dailybaseball. No remote services, sign-in or persistent storage.
export default function baseball() {
  return '<div class="m-app"><div data-daily-baseball></div></div>';
}
const MASCOT = "assets/images/baseball/seunggu.png";
const markup = `<div id="app">




  <!-- 온보딩: 응원 구단 선택 -->
  <section class="screen" id="scr-onboard" tabindex="-1"><button type="button" class="close" data-action="close">닫기</button>
    <div class="hero">
      <img src='${MASCOT}' alt="승구">
      <h1>반가워요! 저는 승구예요 ⚾<br>응원하는 구단이 있나요?</h1>
      <p>응원 구단을 고르면 홈에서 우리 팀 경기를<br>가장 먼저 보여드려요. 나중에 바꿀 수 있어요.</p>
    </div>
    <div class="team-grid" id="team-grid"></div>
    <div class="cta"><button type="button" class="btn" id="onboard-go" disabled="">선택하고 시작하기</button></div>
  </section>




  <!-- 홈 -->
  <section class="screen" id="scr-home" aria-label="승승야구 홈" tabindex="-1">
    <div class="home-hero" style="margin-top:20px">
        <img src='${MASCOT}' alt="승구">
        <div><h2 id="home-greet"></h2><p id="home-sub"></p></div>
    </div>
    <div class="section">
      <div class="section-title">오늘 경기 <small id="today-label"><button type="button" data-action="route" data-page="onboard" id="choose-club">응원 구단 선택</button></small></div>
      <div id="home-today"></div>
    </div>
    <div class="stitch"></div>
    <div class="section">
      <div class="section-title">예측 가능한 경기 <small>경기 시작 전까지!</small></div>
      <div class="mini-list" id="home-predictable"></div>
    </div>
    <div class="stitch"></div>
    <div class="section" style="padding-bottom:10px">
      <div class="section-title">최근 AI 경기 요약</div>
      <div class="mini-list" id="home-ai"></div>
    </div>
  </section>

  <!-- 경기 목록 -->
  <section class="screen" id="scr-games" tabindex="-1">
    <div class="appbar"><h1>경기</h1></div>
    <div class="date-tabs" id="date-tabs"></div>
    <div class="section" id="games-list" style="padding-top:12px"></div>

  </section>

  <!-- 경기 상세 -->
  <section class="screen" id="scr-game" tabindex="-1"></section>

  <!-- 승부 예측 -->
  <section class="screen" id="scr-predict" tabindex="-1"></section>

  <!-- 예측 완료 -->
  <section class="screen" id="scr-predict-done" tabindex="-1"></section>

  <!-- AI 요약 -->
  <section class="screen" id="scr-ai" tabindex="-1"></section>

  <!-- 기록 작성 -->
  <section class="screen" id="scr-record-write" tabindex="-1"></section>

  <!-- 기록 상세 -->
  <section class="screen" id="scr-record" tabindex="-1"></section>

  <!-- 기록 목록 -->
  <section class="screen" id="scr-records" tabindex="-1">
    <div class="appbar">
      <button type="button" class="back-btn" data-action="route" data-page="my"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"></path></svg></button>
      <h1>내 경기 기록</h1>
    </div>
    <div class="section mini-list" id="records-list"></div>
  </section>

  <!-- 내 예측 기록 -->
  <section class="screen" id="scr-mypred" tabindex="-1">
    <div class="appbar">
      <button type="button" class="back-btn" data-action="route" data-page="my"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"></path></svg></button>
      <h1>내 예측 기록</h1>
    </div>
    <div class="section mini-list" id="mypred-list"></div>
  </section>

  <!-- 마이 -->
  <section class="screen" id="scr-my" tabindex="-1">
    <div class="appbar"><h1>마이</h1><div class="spacer"></div></div>
    <div class="profile">
      <img src='${MASCOT}' alt="프로필">
      <div><h2>야구보는승구</h2><p id="my-team-label"></p></div>
    </div>
    <div class="stat-row" id="my-stats"></div>
    <div class="menu">
      <button type="button" data-action="route" data-page="mypred"><span class="ic">⚾</span>내 예측 기록<span class="spacer"></span><svg class="chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9 6l6 6-6 6"></path></svg></button>
      <button type="button" data-action="route" data-page="records"><span class="ic">📓</span>내 경기 기록<span class="spacer"></span><svg class="chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9 6l6 6-6 6"></path></svg></button>
      <button type="button" data-action="route" data-page="onboard"><span class="ic">🔁</span>응원 구단 변경<span class="spacer"></span><svg class="chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9 6l6 6-6 6"></path></svg></button>


    </div>
    <p style="text-align:center; font-size:11px; color:var(--muted); margin-top:18px">야구 팬 서비스 MVP · 프로토타입</p>
  </section>

  <!-- 설정 -->


  <!-- 회원 탈퇴 -->


  <!-- GNB -->
  <nav id="gnb" aria-label="승승야구 메뉴">
    <button type="button" data-tab="home" data-action="route" data-page="home">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"></path><path d="M5 9.5V21h14V9.5"></path><path d="M10 21v-6h4v6"></path></svg>홈
    </button>
    <button type="button" data-tab="games" data-action="route" data-page="games">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M5.5 5.5c2 2 2 11 0 13"></path><path d="M18.5 5.5c-2 2-2 11 0 13"></path></svg>경기
    </button>
    <button type="button" data-tab="my" data-action="route" data-page="my">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"></circle><path d="M4 21c0-4 3.5-6.5 8-6.5s8 2.5 8 6.5"></path></svg>마이
    </button>
  </nav>

  <div id="toast" role="status"></div>
</div>`;
function escapeText(text) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
baseball.bindStage = (stage) => {
  const root = stage.querySelector("[data-daily-baseball]").attachShadow({ mode: "open" });
  // Scope the app UI to this demo. Portfolio navigation and typography stay outside it.
  const sheet = document.createElement("link");
  sheet.rel = "stylesheet";
  sheet.href = "css/baseball.css";
  root.innerHTML = markup;
  root.prepend(sheet);
  /* ================== 데이터 ================== */
  const TEAMS = {
    LG: {
      name: "LG 트윈스",
      short: "LG",
      color: "#C30452",
      logo: "assets/images/baseball/lg.png",
    },
    DS: {
      name: "두산 베어스",
      short: "두산",
      color: "#1A1748",
      logo: "assets/images/baseball/ds.png",
    },
    KIA: {
      name: "KIA 타이거즈",
      short: "KIA",
      color: "#EA0029",
      logo: "assets/images/baseball/kia.png",
    },
    SS: {
      name: "삼성 라이온즈",
      short: "삼성",
      color: "#0066B3",
      logo: "assets/images/baseball/ss.png",
    },
    SSG: {
      name: "SSG 랜더스",
      short: "SSG",
      color: "#CE0E2D",
      logo: "assets/images/baseball/ssg.png",
    },
    HH: {
      name: "한화 이글스",
      short: "한화",
      color: "#FC4E00",
      logo: "assets/images/baseball/hh.png",
    },
    LT: {
      name: "롯데 자이언츠",
      short: "롯데",
      color: "#041E42",
      logo: "assets/images/baseball/lt.png",
    },
    NC: {
      name: "NC 다이노스",
      short: "NC",
      color: "#315288",
      logo: "assets/images/baseball/nc.png",
    },
    KW: {
      name: "키움 히어로즈",
      short: "키움",
      color: "#570514",
      logo: "assets/images/baseball/kw.png",
    },
    KT: {
      name: "kt wiz",
      short: "KT",
      color: "#231F20",
      logo: "assets/images/baseball/kt.png",
    },
  };
  const STATUS = {
    scheduled: { label: "경기 전", cls: "" },
    live: { label: "경기 중", cls: "live" },
    end: { label: "경기 종료", cls: "end" },
    canceled: { label: "경기 취소", cls: "cancel" },
  };
  const GAMES = [
    {
      id: 1,
      day: "today",
      time: "18:30",
      stadium: "잠실",
      home: "LG",
      away: "SSG",
      status: "end",
      score: [8, 6],
      summary: `안녕! 승구야. 오늘 잠실에서 열린 LG와 SSG의 경기를 정리해볼게.
이 경기는 LG가 SSG를 8 대 6으로 이겼어. 두 점 차 경기라 끝까지 꽤 접전이었다고 볼 수 있지. SSG도 6점을 냈지만, LG가 조금 더 효율적으로 점수를 만들면서 승리를 가져갔어.
SSG는 안타를 13개나 치고 팀타율도 0.351로 좋았어. 에레디아의 홈런도 있었고, 정준재와 에레디아가 나란히 3안타를 기록하면서 타선이 활발했지. 다만 잔루가 11개로 많았고 병살도 2개가 있어서, 많은 출루를 점수로 다 바꾸지는 못한 점이 아쉬웠어. LG는 안타는 10개로 SSG보다 적었지만 홈런 2개를 기록했고, 잔루도 6개로 더 적어서 득점 효율이 좋았어.
타자 쪽에서는 SSG의 에레디아가 5타수 3안타 1홈런 2타점 1득점으로 가장 돋보였어. 정준재도 5타수 3안타 1타점 1득점으로 좋은 활약을 했어. LG에서는 단연 오스틴이었어. 3타수 3안타 2홈런 5타점 3득점이라 정말 대단한 기록이었지. 송찬의도 2안타 1타점 1득점으로 힘을 보탰어.
투수 쪽에서는 LG 김영우가 승리투수가 됐고, 손주영이 세이브를 기록했어. 함덕주는 홀드를 챙겼지. SSG에서는 이로운이 패전투수가 됐어.
LG가 잘한 점은 적은 안타로도 8점을 만든 효율이야. 특히 홈런 2개와 중심 타자의 타점 생산이 확실했어. SSG는 안타 13개와 사사구로 기회를 많이 만들었다는 점은 좋았지만, 잔루 11개가 남은 건 아쉬웠어.
오늘의 주인공은 오스틴이야. 3타수 3안타, 2홈런, 5타점, 3득점. 데이터만 봐도 이 경기에서 가장 인상적인 타자였어. 다음 경기에서도 양 팀 타선이 이렇게 활발한 모습을 이어갈 수 있을지 기대해볼게!`,
    },
    {
      id: 2,
      day: "today",
      time: "18:30",
      stadium: "수원",
      home: "KT",
      away: "DS",
      status: "live",
    },
    {
      id: 3,
      day: "today",
      time: "18:30",
      stadium: "대구",
      home: "SS",
      away: "KIA",
      status: "scheduled",
    },
    {
      id: 4,
      day: "today",
      time: "18:30",
      stadium: "대전",
      home: "HH",
      away: "LT",
      status: "canceled",
    },
    {
      id: 5,
      day: "today",
      time: "18:30",
      stadium: "창원",
      home: "NC",
      away: "KW",
      status: "scheduled",
    },
    {
      id: 6,
      day: "yesterday",
      time: "18:30",
      stadium: "수원",
      home: "KT",
      away: "SS",
      status: "end",
      score: [4, 3],
      summary: `안녕! 나 승구야. 어제 수원에서 열린 삼성과 KT 경기를 정리해줄게.
결과부터 말하면 KT가 삼성을 4 대 3으로 이겼어. 딱 1점 차 경기였지! 점수만 봐도 알 수 있듯이 끝까지 어느 팀이 웃을지 알 수 없는 접전이었어.
두 팀의 공격 방식은 꽤 달랐어. KT는 홈런 없이 안타 10개를 이어가면서 4점을 만들었어. 반면 삼성은 안타가 단 3개뿐이었는데도 3점을 냈는데, 득점이 모두 홈런 한 방에서 나왔지. 삼성은 볼넷을 6개나 얻으며 출루는 많았지만 잔루가 8개로 남은 게 아쉬웠어.
타자 쪽에서는 삼성 이재현이 4타수 1안타 1홈런 3타점으로 팀 득점을 혼자 책임졌어. KT에서는 최원준, 류현인, 한승택이 나란히 멀티히트를 기록하며 타선을 이끌었지.
투수 쪽에서는 KT 사우어가 6이닝 1피안타 2실점으로 승리투수가 됐고, 박영현이 1이닝 무실점으로 세이브를 챙겼어. 삼성 선발 원태인은 5⅔이닝 4실점으로 아쉽게 패전을 안았어.
오늘의 주인공은 이재현이야. 팀의 모든 득점을 책임진 3점 홈런, 삼성이 기록한 유일한 장타였어. 비록 팀은 졌지만 가장 강렬한 한 방을 만든 선수였지. 다음 경기도 승구가 재밌게 정리해서 들려줄게!`,
    },
    {
      id: 7,
      day: "yesterday",
      time: "17:00",
      stadium: "사직",
      home: "LT",
      away: "HH",
      status: "end",
      score: [2, 7],
      summary: `안녕! 나 승구야. 어제 사직에서 열린 한화와 롯데 경기를 정리해줄게.
이 경기는 한화가 롯데를 7 대 2로 이겼어. 5점 차로 벌어졌지만, 8회까지는 롯데가 2 대 0으로 앞서던 팽팽한 경기였지. 한화가 8회와 9회에 몰아치면서 단숨에 승부를 뒤집었어.
한화는 안타 10개에 볼넷도 6개를 얻으며 꾸준히 기회를 만들었어. 반면 롯데는 안타 7개에 실책이 2개 있어서, 막판 수비가 흔들린 게 아쉬웠지.
타자 쪽에서는 한화 노시환이 5타수 2안타 1홈런 4타점으로 가장 돋보였어. 허인서도 2안타 2타점, 페라자는 2안타 2득점으로 힘을 보탰지. 롯데에서는 고승민이 솔로포 포함 2타점으로 분전했어.
투수 쪽에서는 한화 정우주가 승리투수, 이상규가 홀드를 기록했어. 롯데는 박정민이 8회 3실점으로 패전을 안았지.
오늘의 주인공은 노시환이야. 5타수 2안타지만 팀 7득점 중 4타점을 책임졌어. 8회 역전 적시타에 9회 쐐기 홈런(130M)까지, 한화 타선을 혼자 끌고 갔지. 다음 경기에서도 노시환의 방망이가 이어질지 기대해볼게!`,
    },
    {
      id: 8,
      day: "tomorrow",
      time: "18:30",
      stadium: "잠실",
      home: "LG",
      away: "KIA",
      status: "scheduled",
    },
    {
      id: 9,
      day: "tomorrow",
      time: "18:30",
      stadium: "고척",
      home: "KW",
      away: "KT",
      status: "scheduled",
    },
    {
      id: 10,
      day: "tomorrow",
      time: "17:00",
      stadium: "문학",
      home: "SSG",
      away: "HH",
      status: "scheduled",
    },
  ];

  // AI 요약 원문에서 미리보기 한 줄 추출 (두 번째 문단 = 결과 요약)
  const aiTeaser = (g) => {
    if (!g.summary) return "";
    const paras = g.summary.trim().split(/\n+/);
    return paras[1] || paras[0] || "";
  };
  const QUESTIONS = [
    "오늘 경기에서 가장 기억에 남는 장면은?",
    "오늘 우리 팀에서 가장 인상 깊었던 선수나 순간은?",
    "오늘 경기를 한 문장으로 남긴다면?",
  ];
  const DAY_LABEL = { yesterday: "어제", today: "오늘", tomorrow: "내일" };

  /* ================== 상태 ================== */
  const state = {
    myTeam: null,
    // gameId → {pick, result: 'hit'|'miss'|'void'|null(대기)}
    predictions: {
      6: { pick: "KT", result: "hit" },
      7: { pick: "LT", result: null },
    },
    // 과거 전적(목록 밖 누적치)
    pastRecord: { hit: 4, miss: 3, void: 1 },
    records: {
      6: {
        answers: [
          "이재현 선수의 3점 홈런! 한 방으로 경기 분위기가 확 바뀌었어요.",
          "6이닝 1피안타로 버틴 사우어 선수가 정말 인상 깊었어요.",
          "1점 차 접전, 끝까지 손에 땀을 쥐게 한 경기.",
        ],
        date: "어제",
      },
    },
    dateTab: "today",
  };

  /* ================== 유틸 ================== */
  const $ = (s) => root.querySelector(s);
  const game = (id) => GAMES.find((g) => g.id === Number(id));
  const tdot = (code, sz) =>
    `<span class="team-dot"${sz ? ` style="width:${sz}px;height:${sz}px"` : ""}><img src='${TEAMS[code].logo}' alt="${TEAMS[code].short}"></span>`;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._tm);
    t._tm = setTimeout(() => t.classList.remove("show"), 2200);
  }
  function statusPill(g) {
    const s = STATUS[g.status];
    const label = s.label;
    return `<span class="pill ${s.cls}">${label}</span>`;
  }
  function predResult(g) {
    const p = state.predictions[g.id];
    if (!p) return null;
    if (p.result) return p.result;
    if (g.status === "canceled" || g.draw) return "void";
    if (g.status === "end") {
      const winner = g.score[0] > g.score[1] ? g.home : g.away;
      return p.pick === winner ? "hit" : "miss";
    }
    return null; // 대기중
  }
  const RESULT_LABEL = { hit: "적중!", miss: "아쉽다…", void: "무효" };

  /* ================== 라우터 ================== */
  let current = null;
  function go(name, param) {
    const renders = {
      home: renderHome,
      games: renderGames,
      game: () => renderGameDetail(param),
      predict: () => renderPredict(param),
      predictDone: () => renderPredictDone(param),
      ai: () => renderAI(param),
      recordWrite: () => renderRecordWrite(param),
      record: () => renderRecord(param),
      records: renderRecords,
      mypred: renderMyPred,
      my: renderMy,
      onboard: renderOnboard,
    };
    (renders[name] || (() => {}))();
    root.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    const map = {
      home: "scr-home",
      games: "scr-games",
      game: "scr-game",
      predict: "scr-predict",
      predictDone: "scr-predict-done",
      ai: "scr-ai",
      recordWrite: "scr-record-write",
      record: "scr-record",
      records: "scr-records",
      mypred: "scr-mypred",
      my: "scr-my",
      onboard: "scr-onboard",
    };
    $("#" + map[name]).classList.add("active");
    $("#" + map[name]).scrollTop = 0;
    if (current !== null) $("#" + map[name]).focus({ preventScroll: true });
    current = name;
    // GNB
    const tab = {
      home: "home",
      games: "games",
      game: "games",
      predict: "games",
      predictDone: "games",
      ai: "games",
      recordWrite: "games",
      record: "games",
      my: "my",
      records: "my",
      mypred: "my",
    }[name];
    $("#gnb").style.display = name === "onboard" ? "none" : "flex";
    root.querySelectorAll("#gnb button").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
    refresh();
  }

  /* ================== 온보딩 ================== */
  let onboardSel = null;
  function renderOnboard() {
    const grid = $("#team-grid");
    grid.innerHTML =
      Object.keys(TEAMS)
        .map(
          (c) => `
    <div class="team-opt ${onboardSel === c ? "sel" : ""}" data-action="team" data-club="${c}">${tdot(c)}${TEAMS[c].name}</div>
  `,
        )
        .join("") +
      `<div class="team-opt none ${onboardSel === "none" ? "sel" : ""}" data-action="team" data-club="none">아직 정하지 않았어요</div>`;
    $("#onboard-go").disabled = !onboardSel;
  }
  function pickTeam(c) {
    onboardSel = c;
    renderOnboard();
  }
  $("#onboard-go").onclick = () => {
    state.myTeam = onboardSel === "none" ? null : onboardSel;
    toast(
      state.myTeam
        ? `${TEAMS[state.myTeam].name} 팬이시군요! 환영해요 ⚾`
        : "전체 경기 기준으로 보여드릴게요!",
    );
    go("home");
  };
  /* ================== 홈 ================== */
  function gameCard(g) {
    const ended = g.status === "end";
    const mid = ended
      ? `<div class="score">${g.score[1]} : ${g.score[0]}</div><div class="sub">${g.draw ? "무승부" : "최종"}</div>`
      : g.status === "live"
        ? `<div class="vs">VS</div><div class="sub">경기 중</div>`
        : g.status === "canceled"
          ? `<div class="vs" style="font-size:20px">🚫</div><div class="sub">경기 취소</div>`
          : `<div class="vs">VS</div><div class="sub">${g.time} 예정</div>`;
    return `<div class="card game-card" data-action="route" data-page="game" data-key="${g.id}">
    <div class="top"><span>${DAY_LABEL[g.day]} ${g.time} · ${g.stadium}</span>${statusPill(g)}</div>
    <div class="teams">
      <div class="t">${tdot(g.away, 44)}<span>${TEAMS[g.away].name}</span></div>
      <div class="mid">${mid}</div>
      <div class="t">${tdot(g.home, 44)}<span>${TEAMS[g.home].name}</span></div>
    </div>
  </div>`;
  }
  function renderHome() {
    const my = state.myTeam;
    $("#home-greet").innerHTML = my
      ? `${TEAMS[my].short} 팬님, 안녕하세요!<br>오늘도 같이 응원해요 ⚾`
      : `안녕하세요!<br>오늘의 야구, 같이 볼까요? ⚾`;
    const myGame = my && GAMES.find((g) => g.day === "today" && (g.home === my || g.away === my));
    $("#home-sub").textContent = myGame
      ? `오늘 우리 팀 경기: ${TEAMS[myGame.away].short} vs ${TEAMS[myGame.home].short} (${myGame.time}, ${myGame.stadium})`
      : "오늘 경기 일정을 한눈에 확인해 보세요.";
    $("#choose-club").textContent = my ? "응원 구단 변경" : "응원 구단 선택";
    let today = GAMES.filter((g) => g.day === "today");
    if (my)
      today = [...today].sort(
        (a, b) => (b.home === my || b.away === my ? 1 : 0) - (a.home === my || a.away === my ? 1 : 0),
      );
    $("#home-today").innerHTML =
      today.slice(0, 2).map(gameCard).join("") +
      `<button type="button" class="btn ghost" data-action="route" data-page="games" style="margin-top:2px">경기 전체 보기</button>`;
    // 예측 가능한 경기
    const pd = GAMES.filter((g) => g.status === "scheduled" && !state.predictions[g.id]);
    $("#home-predictable").innerHTML = pd.length
      ? pd
          .map(
            (g) => `
    <div class="card" data-action="route" data-page="predict" data-key="${g.id}">
      ${tdot(g.away)}${tdot(g.home)}
      <div class="info"><b>${TEAMS[g.away].short} vs ${TEAMS[g.home].short}</b><p>${DAY_LABEL[g.day]} ${g.time} · ${g.stadium} · 승리팀을 맞혀보세요!</p></div>
      <span class="pill">예측하기</span>
    </div>`,
          )
          .join("")
      : `<div class="empty"><img src='${MASCOT}' alt=""><span>지금 예측할 수 있는 경기가 없어요.<br>내일 경기를 기다려 주세요!</span></div>`;
    // 최근 AI 요약
    const ai = GAMES.filter((g) => g.status === "end");
    $("#home-ai").innerHTML = ai
      .map(
        (g) => `
    <div class="card" data-action="route" data-page="ai" data-key="${g.id}">
      <span class="ai-tag">AI</span>
      <div class="info"><b>${TEAMS[g.away].short} ${g.score[1]} : ${g.score[0]} ${TEAMS[g.home].short}</b><p>${aiTeaser(g)}</p></div>
      <svg class="chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg>
    </div>`,
      )
      .join("");
  }

  /* ================== 경기 목록 ================== */
  function renderGames() {
    $("#date-tabs").innerHTML = ["yesterday", "today", "tomorrow"]
      .map(
        (d) =>
          `<button type="button" class="${state.dateTab === d ? "on" : ""}" data-action="date" data-key="${d}">${DAY_LABEL[d]}</button>`,
      )
      .join("");
    const list = GAMES.filter((g) => g.day === state.dateTab);
    $("#games-list").innerHTML = list.length
      ? list.map(gameCard).join("")
      : `<div class="empty"><img src='${MASCOT}' alt=""><span>이 날은 경기가 없어요!</span></div>`;
  }

  /* ================== 경기 상세 ================== */
  function renderGameDetail(id) {
    const g = game(id);
    const p = state.predictions[g.id];
    const res = predResult(g);
    const center =
      g.status === "end"
        ? `<div class="score">${g.score[1]}<span style="font-size:22px;opacity:.7"> : </span>${g.score[0]}</div>`
        : `<div class="vs">VS</div>`;
    let actions = "",
      notice = "";
    if (g.status === "scheduled") {
      actions = p
        ? `<button type="button" class="btn red" data-action="end" data-key="${g.id}">경기 종료 후 결과 보기</button>`
        : `<button type="button" class="btn red" data-action="route" data-page="predict" data-key="${g.id}">⚾ 승부 예측하기</button>`;
      if (p)
        notice = `<div class="notice blue">이 경기에서 <b>${TEAMS[p.pick].name}</b>의 승리를 예측하셨어요. 경기가 끝나면 결과를 알려드릴게요! (MVP에서는 예측 수정이 불가능해요)</div>`;
    }
    if (g.status === "live") {
      actions = `<button type="button" class="btn" disabled>예측 마감 — 경기가 진행 중이에요</button>`;
      notice =
        `<div class="notice blue">경기 결과는 종료 후에 반영돼요. 조금만 기다려 주세요!</div>` + notice;
      if (p)
        notice += `<div class="notice blue"><b>${TEAMS[p.pick].name}</b> 승리에 예측하셨어요. 경기가 끝날 때까지 함께 응원해요!</div>`;
    }
    if (g.status === "end") {
      actions = `
      ${p ? `<div class="card" style="display:flex;align-items:center;gap:12px">${tdot(p.pick)}<div class="info" style="flex:1"><b>내 예측: ${TEAMS[p.pick].name} 승</b><p style="font-size:12px;color:var(--muted);margin-top:2px">${g.draw ? "무승부로 예측이 무효 처리됐어요" : "예측 결과를 확인해 보세요"}</p></div><span class="pill ${res}">${RESULT_LABEL[res] || ""}</span></div>` : ""}
      <button type="button" class="btn" data-action="route" data-page="ai" data-key="${g.id}">🤖 AI 경기 요약 보기</button>
      ${
        state.records[g.id]
          ? `<button type="button" class="btn ghost" data-action="route" data-page="record" data-key="${g.id}">📓 내가 쓴 기록 보기</button>`
          : `<button type="button" class="btn ghost" data-action="route" data-page="recordWrite" data-key="${g.id}">✏️ 경기 기록 작성하기</button>`
      }`;
    }
    if (g.status === "canceled") {
      notice = `<div class="notice">경기가 취소됐어요. 이 경기에 한 승부 예측은 <b>무효</b> 처리됩니다.</div>`;
    }
    $("#scr-game").innerHTML = `
    <div class="appbar">
      <button type="button" class="back-btn" data-action="route" data-page="games"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></button>
      <h1>경기 상세</h1>
    </div>
    <div class="detail-hero">
      <div class="bg"><div class="seam"></div>
        <div class="meta"><span>${DAY_LABEL[g.day]} ${g.time}</span>·<span>${g.stadium} 구장</span></div>
        <div class="teams">
          <div class="t">${tdot(g.away)}<span>${TEAMS[g.away].name}</span></div>
          ${center}
          <div class="t">${tdot(g.home)}<span>${TEAMS[g.home].name}</span></div>
        </div>
        <div class="statusline">${statusPill(g)}${g.draw ? ' <span class="pill" style="background:rgba(255,255,255,.2);color:#fff">무승부</span>' : ""}</div>
      </div>
      <div class="foot"><span>원정 ${TEAMS[g.away].short}</span><span>홈 ${TEAMS[g.home].short}</span></div>
    </div>
    ${notice}
    <div class="action-stack">${actions}</div>`;
  }

  /* ================== 승부 예측 ================== */
  let pickSel = null;
  function renderPredict(id) {
    const g = game(id);
    pickSel = pickSel && (pickSel === g.home || pickSel === g.away) ? pickSel : null;
    $("#scr-predict").innerHTML = `
    <div class="appbar">
      <button type="button" class="back-btn" data-action="route" data-page="game" data-key="${g.id}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></button>
      <h1>승부 예측하기</h1>
    </div>
    <div class="section" style="text-align:center; color:var(--muted); font-size:13px; line-height:1.7">
      ${DAY_LABEL[g.day]} ${g.time} · ${g.stadium} 구장<br><b style="color:var(--navy); font-size:15px">오늘 누가 이길까요?</b>
    </div>
    <div class="pick-wrap">
      <div class="pick ${pickSel === g.away ? "sel" : ""}" data-action="select" data-club="${g.away}" data-key="${g.id}">
        ${tdot(g.away)}<b>${TEAMS[g.away].name}</b><small>원정</small>
      </div>
      <div class="vs-badge">VS</div>
      <div class="pick ${pickSel === g.home ? "sel" : ""}" data-action="select" data-club="${g.home}" data-key="${g.id}">
        ${tdot(g.home)}<b>${TEAMS[g.home].name}</b><small>홈</small>
      </div>
    </div>
    <div class="notice blue" style="margin-top:20px">예측은 <b>경기 시작 전까지</b>만 가능하고, 제출 후에는 수정할 수 없어요. 경기가 취소되면 자동으로 무효 처리돼요.</div>
    <div class="action-stack">
      <button type="button" class="btn red" ${pickSel ? "" : "disabled"} data-action="submit" data-key="${g.id}">예측 제출하기</button>
    </div>`;
  }
  function submitPredict(id) {
    state.predictions[id] = { pick: pickSel, result: null };
    pickSel = null;
    go("predictDone", id);
  }
  function renderPredictDone(id) {
    const g = game(id);
    const p = state.predictions[id];
    $("#scr-predict-done").innerHTML = `
    <div class="done-wrap">
      <img src='${MASCOT}' alt="승구">
      <h2>예측 완료!<br>${TEAMS[p.pick].name}의 승리에 한 표 ⚾</h2>
      <p>경기 시작: ${DAY_LABEL[g.day]} ${g.time} · ${g.stadium} 구장<br>경기가 끝나면 결과를 알려드릴게요.</p>
      <div class="done-card">
        <div class="card">${tdot(p.pick)}<div style="text-align:left"><b style="font-size:14px">내 픽 · ${TEAMS[p.pick].name}</b><p style="font-size:12px;color:var(--muted);margin-top:2px">${TEAMS[g.away].short} vs ${TEAMS[g.home].short}</p></div><span class="pill" style="margin-left:auto">대기중</span></div>
      </div>
    </div>
    <div class="action-stack">
      <button type="button" class="btn red" data-action="end" data-key="${g.id}">경기 종료 후 결과 보기</button>
<button type="button" class="btn" data-action="route" data-page="home">홈으로</button>
      <button type="button" class="btn ghost" data-action="route" data-page="games">다른 경기 예측하기</button>
    </div>`;
  }

  /* ================== AI 요약 ================== */
  function renderAI(id) {
    const g = game(id);
    const mascot = MASCOT;
    const paras = g.summary.trim().split(/\n+/);
    $("#scr-ai").innerHTML = `
    <div class="appbar">
      <button type="button" class="back-btn" data-action="route" data-page="game" data-key="${g.id}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></button>
      <h1>AI 경기 요약</h1>
    </div>
    <div class="section">
      <div class="card">
        <span class="ai-tag">🤖 승구의 AI 요약</span>
        <div style="display:flex; align-items:center; justify-content:space-between; margin-top:14px">
          <div style="display:flex; flex-direction:column; align-items:center; gap:6px">${tdot(g.away, 42)}<b style="font-size:13px">${TEAMS[g.away].short}</b></div>
          <div style="text-align:center"><div style="font-family:var(--display); font-size:32px">${g.score[1]} : ${g.score[0]}</div><span class="pill end" style="margin-top:4px">${g.draw ? "무승부" : "경기 종료"}</span></div>
          <div style="display:flex; flex-direction:column; align-items:center; gap:6px">${tdot(g.home, 42)}<b style="font-size:13px">${TEAMS[g.home].short}</b></div>
        </div>
        <p style="text-align:center; font-size:12px; color:var(--muted); margin-top:10px">${DAY_LABEL[g.day]} ${g.time} · ${g.stadium} 구장</p>
      </div>
      <div class="ai-chat">
        <img src='${mascot}' alt="승구">
        <div class="bubbles">${paras.map((p) => `<div class="balloon">${p}</div>`).join("")}</div>
      </div>
    </div>
    <div class="action-stack">
      ${
        state.records[g.id]
          ? `<button type="button" class="btn ghost" data-action="route" data-page="record" data-key="${g.id}">📓 내가 쓴 기록 보기</button>`
          : `<button type="button" class="btn" data-action="route" data-page="recordWrite" data-key="${g.id}">✏️ 이 경기 기록 남기기</button>`
      }
    </div>`;
  }

  /* ================== 기록 작성 ================== */
  function renderRecordWrite(id) {
    const g = game(id);
    const ex = state.records[id];
    $("#scr-record-write").innerHTML = `
    <div class="appbar">
      <button type="button" class="back-btn" data-action="route" data-page="game" data-key="${g.id}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></button>
      <h1>경기 기록 작성</h1>
    </div>
    <div class="section">
      <div class="card" style="display:flex; align-items:center; gap:12px">
        ${tdot(g.away)}${tdot(g.home)}
        <div class="info"><b style="font-size:14px">${TEAMS[g.away].short} ${g.score[1]} : ${g.score[0]} ${TEAMS[g.home].short}</b>
        <p style="font-size:12px; color:var(--muted); margin-top:2px">${aiTeaser(g)}</p></div>
      </div>
      <div class="stitch" style="margin:18px 0 14px"></div>
      ${QUESTIONS.map(
        (q, i) => `
        <div class="q-block">
          <label for="ans-${i}"><span class="num">Q${i + 1}.</span>${q}</label>
          <textarea maxlength="500" id="ans-${i}" placeholder="자유롭게 적어주세요">${ex ? escapeText(ex.answers[i]) : ""}</textarea>
        </div>`,
      ).join("")}
    </div>
    <div class="action-stack">
      <button type="button" class="btn" data-action="save" data-key="${g.id}">기록 저장하기</button>
    </div>`;
  }
  function saveRecord(id) {
    const answers = [0, 1, 2].map((i) => $("#ans-" + i).value.trim());
    if (answers.every((a) => !a)) {
      toast("한 가지 질문에라도 답을 남겨주세요!");
      return;
    }
    state.records[id] = { answers, date: "오늘" };
    toast("기록이 저장됐어요! 📓");
    go("record", id);
  }

  /* ================== 기록 상세 ================== */
  function renderRecord(id) {
    const g = game(id);
    const r = state.records[id];
    $("#scr-record").innerHTML = `
    <div class="appbar">
      <button type="button" class="back-btn" data-action="route" data-page="records"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></button>
      <h1>기록 상세</h1><div class="spacer"></div>
      <button type="button" class="back-btn" style="width:auto; padding:0 14px; border-radius:999px; font-family:var(--display); font-size:12px" data-action="route" data-page="recordWrite" data-key="${g.id}">수정</button>
    </div>
    <div class="section">
      <div class="card" style="display:flex; align-items:center; gap:12px">
        ${tdot(g.away)}${tdot(g.home)}
        <div class="info"><b style="font-size:14px">${TEAMS[g.away].short} ${g.score[1]} : ${g.score[0]} ${TEAMS[g.home].short}</b>
        <p style="font-size:12px; color:var(--muted); margin-top:2px">${r.date} 작성 · ${g.stadium} 구장</p></div>
      </div>
      <div class="section-title" style="margin-top:20px">AI 경기 요약</div>
      <div class="quote"><b>승구의 한 줄 요약 ⚾</b><br>${aiTeaser(g)}</div>
      <div class="section-title" style="margin-top:22px">나의 기록</div>
      ${r.answers
        .map(
          (a, i) => `
        <div class="card answer-card">
          <div class="q"><span class="num">Q${i + 1}.</span>${QUESTIONS[i]}</div>
          <div class="a">${escapeText(a) || '<span style="color:var(--muted)">답변을 남기지 않았어요</span>'}</div>
        </div>`,
        )
        .join("")}
    </div>
    <div class="action-stack">
      <button type="button" class="btn ghost" data-action="route" data-page="ai" data-key="${g.id}">🤖 AI 경기 요약 보기</button>
    </div>`;
  }

  /* ================== 기록 목록 ================== */
  function renderRecords() {
    const ids = Object.keys(state.records).sort(
      (a, b) => Number(state.records[b].date === "오늘") - Number(state.records[a].date === "오늘"),
    );
    $("#records-list").innerHTML = ids.length
      ? ids
          .map((id) => {
            const g = game(id);
            const r = state.records[id];
            return `<div class="card" data-action="route" data-page="record" data-key="${id}">
      ${tdot(g.away)}${tdot(g.home)}
      <div class="info"><b>${TEAMS[g.away].short} ${g.score[1]} : ${g.score[0]} ${TEAMS[g.home].short}</b><p>“${escapeText((r.answers.find((a) => a) || "").slice(0, 30))}…” · ${r.date}</p></div>
      <svg class="chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg>
    </div>`;
          })
          .join("")
      : `<div class="empty"><img src='${MASCOT}' alt=""><span>아직 작성한 기록이 없어요.<br>경기가 끝나면 나만의 기록을 남겨보세요!</span></div>`;
  }

  /* ================== 내 예측 기록 ================== */
  function renderMyPred() {
    const ids = Object.keys(state.predictions);
    $("#mypred-list").innerHTML = ids.length
      ? ids
          .map((id) => {
            const g = game(id);
            const p = state.predictions[id];
            const res = predResult(g);
            return `<div class="card" data-action="route" data-page="game" data-key="${id}">
      ${tdot(p.pick)}
      <div class="info"><b>${TEAMS[g.away].short} vs ${TEAMS[g.home].short}</b><p>내 픽: ${TEAMS[p.pick].name} · ${DAY_LABEL[g.day]} ${g.time}</p></div>
      <span class="pill ${res || ""}">${res ? RESULT_LABEL[res] : "대기중"}</span>
    </div>`;
          })
          .join("")
      : `<div class="empty"><img src='${MASCOT}' alt=""><span>아직 예측한 경기가 없어요.</span></div>`;
  }

  /* ================== 마이 ================== */
  function renderMy() {
    $("#my-team-label").textContent = state.myTeam
      ? `응원 구단 · ${TEAMS[state.myTeam].name}`
      : "응원 구단 미설정 · 전체 경기 기준";
    let hit = state.pastRecord.hit,
      miss = state.pastRecord.miss,
      voidN = state.pastRecord.void;
    Object.keys(state.predictions).forEach((id) => {
      const r = predResult(game(id));
      if (r === "hit") hit++;
      else if (r === "miss") miss++;
      else if (r === "void") voidN++;
    });
    const total = hit + miss;
    const rate = total ? Math.round((hit / total) * 100) : 0;
    $("#my-stats").innerHTML = `
    <div class="stat"><b>${rate}%</b><span>적중률</span></div>
    <div class="stat"><b>${Object.keys(state.records).length}개</b><span>내 기록</span></div>`;
  }

  // Advance a sample fixture without relying on a live scoreboard.
  function finish(id) {
    const g = game(id);
    if (!g || g.status !== "scheduled" || !state.predictions[id]) return;
    const home = TEAMS[g.home].short,
      away = TEAMS[g.away].short;
    const win = id % 2 ? home : away;
    g.status = "end";
    g.score = id % 2 ? [5, 3] : [3, 5];
    g.summary = [
      "안녕! 승구야. " + g.stadium + "에서 열린 " + away + " vs " + home + " 경기 이야기야.",
      win + "의 5 대 3 승리! 7회까지는 두 팀이 3점씩 주고받으며 팽팽하게 맞섰어.",
      "승부를 가른 건 8회 2사 만루에서 나온 2타점 적시타였어. 9회에는 마무리 투수가 세 타자를 연달아 잡아냈지.",
      "너는 어느 장면이 가장 기억에 남아?",
    ].join("\n");
    go("game", id);
  }
  let returnTo = "home";
  function refresh() {
    const page = $(".screen.active");
    for (const card of page.querySelectorAll("div[data-action]")) {
      card.setAttribute("role", "button");
      card.tabIndex = 0;
      if (card.matches(".team-opt,.pick"))
        card.setAttribute("aria-pressed", String(card.classList.contains("sel")));
    }
    for (const b of page.querySelectorAll(".back-btn"))
      if (!b.textContent.trim()) b.setAttribute("aria-label", "이전 화면");
    for (const b of page.querySelectorAll("#date-tabs button"))
      b.setAttribute("aria-pressed", String(b.classList.contains("on")));
    for (const b of root.querySelectorAll("#gnb button"))
      b.setAttribute("aria-current", b.classList.contains("on") ? "page" : "false");
  }
  root.addEventListener("keydown", (e) => {
    const key = e.key;
    const el = e.target.closest("[role=button][data-action]");
    if (el && ["Enter", " "].includes(key)) {
      e.preventDefault();
      el.click();
    }
    if (current === "onboard" && key === "Escape") go(returnTo);
  });
  root.addEventListener("click", (e) => {
    const el = e.target.closest("[data-action]");
    if (!el || el.disabled) return;
    const { action, key, club } = el.dataset;
    const id = Number(key);
    switch (action) {
      case "route":
        if (el.dataset.page === "onboard") {
          returnTo = current;
          onboardSel = state.myTeam;
        }
        if (el.dataset.page === "predict") pickSel = null;
        go(el.dataset.page, id);
        return;
      case "close":
        go(returnTo);
        return;
      case "team":
        pickTeam(club);
        break;
      case "select":
        pickSel = club;
        renderPredict(id);
        break;
      case "date":
        state.dateTab = key;
        renderGames();
        break;
      case "submit":
        if (pickSel && !state.predictions[id]) submitPredict(id);
        return;
      case "save":
        saveRecord(id);
        return;
      case "end":
        finish(id);
        return;
    }
    refresh();
    if (e.detail === 0) {
      const selector = {
        team: ".team-opt.sel",
        select: ".pick.sel",
        date: "#date-tabs .on",
      }[action];
      if (selector) $(selector)?.focus({ preventScroll: true });
    }
  });
  go("home");
  return () => clearTimeout($("#toast")._tm);
};
