import {
  app,
  box,
  choices,
  group,
  choice,
  link,
  muted,
  title,
  tap,
  row,
  counter,
  won,
  hint,
  badge,
} from "./ui.js?v=20261219";
const item = "경매 낙찰 강좌";
const product =
  '<div class="m-product"><span class="m-course"></span><div>' +
  title(item) +
  muted("단독 강의 · 4강") +
  "</div></div>";
export default function knowhow(state) {
  const { view = 0, units = 3, refund = 0, month = 0, via = 1 } = state;
  if (view === 0) return player();
  if (view === 5) return reader(state);
  const initial = 100000,
    requested = units * 10000,
    net = initial - refund;
  if (view === 4)
    return app(
      "노하우집",
      '<div class="m-lecture" role="img" aria-label="월급쟁이도 한 달 만에 낙찰받는 경매 낙찰 강좌"></div>' +
        title(item) +
        muted("부동산 경매 기초부터 실전까지 · 총 4강") +
        row("체험용 판매가", won(initial)) +
        tap("구매하기 · 체험", { view: 1, via: 1 }),
      { view: 0 },
    );
  if (view === 1)
    return app(
      "구매 내역",
      badge("결제 완료") +
        product +
        box(row("결제일", "6월 28일") + row("결제 금액", won(initial))) +
        hint("7월에 일부 금액을 환불하면 어느 달 매출에 반영될까요?") +
        tap("관리자에서 이 주문 열기", { view: 2, via: 1 }) +
        link("내 학습으로", { view: 0 }),
    );
  if (view === 2)
    return app(
      "주문 상세 · 관리자",
      product +
        box(row("6월 28일 결제", won(initial)) + row("7월 3일 환불", won(requested))) +
        row("환불액 · 1만 원 단위", counter("units", units, 1, 10, "만 원")) +
        choicesForRefund(units) +
        row("환불 후 결제액", won(initial - requested)) +
        tap((units === 10 ? "전액" : "부분") + " 환불 처리", { view: 3, month: 0, refund: requested }) +
        link("환불 없이 매출 보기", { view: 3, month: 0, refund: 0 }),
      { view: via },
    );
  return app(
    "매출 관리",
    choices(["6월", "7월"], "month", month) +
      box(
        muted((month ? 7 : 6) + "월 순 결제액") + title(won(month ? 0 : net)) + "계약 수수료 차감 전",
        "m-revenue",
      ) +
      box(row("결제 금액", won(month ? 0 : initial)) + row("환불·취소", won(month ? 0 : refund))) +
      title("클래스별 매출") +
      (month ? muted("7월에 결제한 주문이 없어요.") : row(item, won(net))) +
      hint(
        refund
          ? "7월 3일 환불한 " + won(refund) + "은 최초 결제월인 6월 매출에서만 차감돼요."
          : "환불이 없어 결제 금액이 그대로 남아요.",
      ) +
      link("다른 금액으로 다시 체험", { view: 2 }),
    { view: 2 },
  );
}
function choicesForRefund(units) {
  return group(
    ...[1, 3, 5, 10].map((n) => choice(n === 10 ? "전액" : n + "만 원", { units: n }, n === units)),
  );
}

const lessons = ["임장 노트 만들기", "걸은 길 그리기", "관찰과 느낌 구분하기", "다음 방문 질문 남기기"];
const book = [
  [
    "현장에 가기 전에",
    "한 장으로 남기는 임장 노트",
    "동네를 둘러보고 집에 오면 서로 다른 골목의 기억이 뒤섞이기 쉽습니다. 종이 한 장을 세 칸으로 나눠 보세요.",
    "걸어온 길, 눈으로 확인한 것, 다시 가서 확인할 질문을 적습니다. 긴 글을 쓰기보다 다음에 꺼내 읽을 단서를 남기는 겁니다.",
  ],
  [
    "첫 번째 기록",
    "경로는 출발점부터",
    "같은 거리도 어디에서 출발했는지에 따라 다르게 느껴집니다. 출발점과 도착점, 걸린 시간을 한 줄로 적어 보세요.",
    "예시　역 2번 출구 → 도서관 앞 → 공원 입구. 오후 3시 10분에 출발해 3시 18분에 도착했습니다.",
  ],
  [
    "두 번째 기록",
    "본 것과 느낌을 나눠 쓰기",
    "‘걷기 편한 길’이라는 메모를 다음 주에 다시 읽어 보세요. 무엇이 편했는지 바로 생각나나요?",
    "관찰　횡단보도가 두 곳 있었고 보행로가 이어져 있었습니다.\n\n느낌　차도와 구분된 길이라 편하게 걸었습니다.",
  ],
  [
    "세 번째 기록",
    "질문을 하나만 남겨요",
    "같은 길을 다시 걸을 때 무엇을 확인하고 싶나요? 한 번의 방문으로 알 수 없던 것을 질문으로 남겨 보세요.",
    "‘해가 진 뒤에도 공원까지 가는 길이 밝을까?’ 이제 이 질문이 다음 노트의 첫 줄입니다.",
  ],
];
const mediaTabs = (view) =>
  group(choice("영상 강의", { view: 0 }, view === 0), choice("전자책", { view: 5 }, view === 5));
function player() {
  return app(
    "노하우집",
    mediaTabs(0) +
      '<video class="kh-player" aria-label="예시 영상 강의 · 임장 노트 만들기, 무음 자막 영상" controls playsinline preload="metadata" src="assets/videos/knowhow-sample.mp4" poster="assets/images/knowhow/lesson.jpg"></video>' +
      title("1강 · 임장 노트 만들기") +
      '<div class="kh-tools"><span class="kh-pos">00:00 / 00:24</span><button type="button" class="kh-speed" aria-label="재생 속도 변경">1×</button></div>' +
      '<div class="kh-chapters">' +
      lessons
        .map(
          (lesson, i) =>
            '<button type="button" data-second="' +
            i * 6 +
            '"><time>00:' +
            String(i * 6).padStart(2, "0") +
            "</time>" +
            lesson +
            "</button>",
        )
        .join("") +
      "</div>" +
      link("강의 구매·환불 체험", { view: 4 }),
    null,
    link("관리자", { view: 2, via: 0 }),
  );
}
function reader({ page = 0, size = 1, marked = 0, dark = 0 }) {
  const [section, heading, intro, body] = book[page],
    has = !!(marked & (1 << page));
  const step = (label, delta) =>
    tap(
      label,
      { page: page + delta },
      "kh-page",
      page + delta < 0 || page + delta >= book.length ? "disabled" : "",
    );
  return app(
    "노하우집",
    mediaTabs(5) +
      '<div class="kh-reader font-' +
      size +
      (dark ? " night" : "") +
      '"><div class="kh-controls">' +
      tap("가−", { size: size - 1 }, "", 'aria-label="글자 작게"' + (size === 0 ? " disabled" : "")) +
      tap("가+", { size: size + 1 }, "", 'aria-label="글자 크게"' + (size === 2 ? " disabled" : "")) +
      tap(dark ? "밝게" : "어둡게", { dark: +!dark }, "") +
      tap(
        has ? "책갈피 해제" : "책갈피",
        { marked: marked ^ (1 << page) },
        "",
        'aria-pressed="' + has + '"',
      ) +
      '</div><div class="kh-page-body"><span>' +
      section +
      "</span><h4>" +
      heading +
      "</h4><p>" +
      intro +
      "</p><p>" +
      body +
      "</p></div>" +
      '<div class="kh-controls">' +
      step("‹ 이전", -1) +
      "<span data-announce>" +
      (page + 1) +
      " / " +
      book.length +
      "</span>" +
      step(page === 3 ? "끝" : "다음 ›", 1) +
      "</div></div>" +
      (marked
        ? '<div class="kh-marks">책갈피 ' +
          book.map((_, i) => (marked & (1 << i) ? link(i + 1 + "쪽", { page: i }) : "")).join("") +
          "</div>"
        : "") +
      muted("전자책 확장 기획안 · 임장 노트 예시 원고"),
    null,
    link("관리자", { view: 2, via: 5 }),
  );
}
knowhow.bindStage = (stage, state) => {
  const player = stage.querySelector(".kh-player");
  if (!player) return;
  const chapters = Array.from(stage.querySelectorAll("[data-second]")),
    speed = stage.querySelector(".kh-speed");
  const stamp = stage.querySelector(".kh-pos");
  const update = () => {
    const seconds = Math.floor(player.currentTime);
    stamp.textContent = "00:" + String(seconds).padStart(2, "0") + " / 00:24";
    chapters.forEach((node, i) =>
      node.setAttribute("aria-current", String(i === Math.min(3, Math.floor(seconds / 6)))),
    );
  };
  const setSpeed = (rate) => {
    player.playbackRate = rate;
    speed.textContent = rate + "×";
  };
  const rates = [1, 1.25, 1.5, 2, 0.75];
  speed.onclick = () => setSpeed(rates[(rates.indexOf(player.playbackRate) + 1) % rates.length]);
  chapters.forEach(
    (b) =>
      (b.onclick = () => {
        player.currentTime = Number(b.dataset.second);
        update();
        player.play().catch(() => player.focus());
      }),
  );
  const resume = () => {
    if (state.playhead > 0 && state.playhead < 23.95) player.currentTime = state.playhead;
    update();
  };
  player.onloadedmetadata = resume;
  if (player.readyState >= 1) resume();
  setSpeed(state.speed || 1);
  player.ontimeupdate = update;
  update();
  return () => {
    state.playhead = player.currentTime || 0;
    state.speed = player.playbackRate;
    if (!player.paused) player.pause();
  };
};
