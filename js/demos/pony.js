import {
  app,
  letsrun,
  choices,
  choice,
  badge,
  box,
  muted,
  hint,
  row,
  title,
  tap,
  counter,
  link,
  won,
} from "./ui.js?v=20261219";

const dates = ["12.19 (토)", "12.20 (일)", "12.26 (토)", "12.27 (일)"];
const slots = [
  [600, 620],
  [620, 645],
  [660, 680],
  [680, 705],
  [780, 800],
  [800, 825],
  [840, 860],
  [860, 885],
  [900, 920],
  [920, 945],
  [960, 980],
  [980, 1005],
];
const time = (n) => String(Math.floor(n / 60)).padStart(2, "0") + ":" + String(n % 60).padStart(2, "0");
const period = (i) => slots[i].map(time).join("–");

// Anchor the example clock to the first opening of each pass, including return visits.
function ticketTime(firstOpen, start, end) {
  const opens = (start - 20) * 60;
  const elapsed = firstOpen == null ? 0 : Math.floor((Date.now() - firstOpen) / 1000);
  const now = opens - 3 + Math.max(0, elapsed);
  return {
    gate: now < opens ? 0 : now < end * 60 ? 1 : 2,
    clock: time(Math.floor(now / 60) % 1440) + ":" + String(now % 60).padStart(2, "0"),
    remaining: opens - now,
  };
}

export default function pony(state) {
  const {
    view = 0,
    date = 0,
    expanded = 0,
    slot = 2,
    qty = 1,
    discount = 0,
    booked = 0,
    existing = 0,
    fromList = 0,
  } = state;
  const conflict = date === 0 && slot === 0;
  const max = date === 0 ? 3 : 4; // One seat has already been booked for the 19th.
  const amount = 5000 * qty - (discount ? 2500 * Math.min(qty, 2) : 0);
  const ticket = booked && !existing;
  const ticketName = ticket ? "포니랑 놀기" : "포니 타기";
  const details = row("이용일", dates[date]) + row("회차", period(slot)) + row("어린이", qty + "명");

  if (view === 6) {
    const cells = Array.from({ length: 31 }, (_, idx) => {
      const day = idx + 1;
      const i = [19, 20, 26, 27].indexOf(day);
      return i < 0
        ? "<span>" + day + "</span>"
        : tap(
            day,
            { view: 0, date: i, qty: i === 0 ? Math.min(qty, 3) : qty },
            "m-choice",
            'aria-label="' + dates[i] + '" aria-pressed="' + (date === i) + '"',
          );
    });
    return app(
      "날짜 선택",
      title("2026년 12월") +
        '<div class="m-month">' +
        [..."일월화수목금토"].map((d) => "<b>" + d + "</b>").join("") +
        "<span></span><span></span>" +
        cells.join("") +
        "</div>" +
        hint("이용할 날짜를 선택해 주세요."),
      { view: 0 },
    );
  }
  if (view === 4) {
    const reservation = (name, info, existing) =>
      box(
        title(name) +
          info +
          tap(
            "모바일 입장권 보기",
            { view: 3, existing, fromList: 1 },
            "m-primary",
            'aria-label="' + name + ' 모바일 입장권 보기"',
          ),
        "pony-reservation",
      );
    return app(
      "예약 조회",
      (booked ? reservation("포니랑 놀기", details, 0) : "") +
        reservation(
          "포니 타기",
          row("이용일", dates[0]) + row("회차", period(0)) + row("어린이", "1명"),
          1,
        ),
      { view: booked ? 2 : 0 },
    );
  }
  if (view === 3) {
    const index = ticket ? slot : 0;
    const [start, end] = slots[index];
    const { gate, clock, remaining } = ticketTime(ticket ? state.opened : state.priorOpened, start, end);
    const day = "2026." + dates[ticket ? date : 0];
    const count = ticket ? qty : 1;
    const number = "DEMO-" + day.slice(2, 10).replaceAll(".", "") + "-" + time(start).replace(":", "");
    const access = ["upcoming", "active", "ended"][gate];
    const heading = ["입장 대기 중입니다.", "지금 입장할 수 있습니다.", "입장 시간이 지났습니다."][gate];
    const message = [
      "입장 시간에 자동으로 활성화됩니다.",
      "활성화된 티켓입니다. 입장 시 보여주세요.",
      "사용할 수 없는 티켓입니다.",
    ][gate];
    const guide = gate === 0 ? "<strong data-countdown>입장까지 " + remaining + "초</strong>" : "";
    const discountProof =
      ticket && discount
        ? '<aside class="entry-ticket__discount" role="note"><i aria-hidden="true"></i><strong>할인 증빙을 보여 주세요</strong></aside>'
        : "";
    return app(
      fromList ? "예약 조회" : "예약 완료",
      `<article class="entry-ticket ${gate === 1 ? "is-live" : ""}" data-access-state="${access}" aria-label="포니 체험 입장권 예시">
        <section class="entry-ticket__status">
          <div class="entry-ticket__status-top">
            <div class="entry-ticket__indicators">${discountProof}</div>
            <span class="entry-ticket__clock"><small>현재 시간</small><strong role="timer" data-clock data-start="${start}" data-end="${end}" data-gate="${gate}">${clock}</strong></span>
          </div>
          <p>${day} · ${ticketName}</p>
          <h4 data-announce>${heading}</h4>
          ${guide}
        </section>
        <section class="entry-ticket__pass">
          <div class="entry-heading"><div class="entry-ticket__brand"><i class="entry-malma" role="img" aria-label="카우보이 말마"></i><span><small>PONYLAND</small><strong>${ticketName} 입장권</strong></span></div><b>${count}명</b></div>
          <div class="entry-ticket__meta">
            <div><small>이용일</small><strong>${day}</strong></div>
            <div><small>회차</small><strong>${time(start)}~${time(end)}</strong></div>
            <div><small>프로그램</small><strong>${ticketName}</strong></div>
          </div>
          <div class="entry-ticket__live"><span aria-hidden="true"><i class="entry-malma"></i></span><strong>${message}</strong></div>
          <dl><div><dt>입장 인원</dt><dd>총 ${count}명</dd></div><div><dt>예약번호</dt><dd>${number}</dd></div></dl>
        </section>
      </article>`,
      { view: fromList ? 4 : 2 },
      '<span class="entry-demo">모바일 티켓 · 예시</span>',
    );
  }
  if (view === 2)
    return app(
      letsrun,
      badge("예약 완료") +
        title("포니랑 놀기") +
        box(details + row("결제 금액", won(amount))) +
        hint("시작 20분 전부터 입장권이 움직여요.") +
        tap("모바일 입장권 보기", { view: 3, existing: 0, fromList: 0 }) +
        link("전체 예약 조회", { view: 4 }),
    );
  if (view === 1)
    return app(
      "예약 확인",
      title("포니랑 놀기") +
        box(details) +
        row("이용 요금", "1인 5,000원") +
        choices(["할인 미적용", "과천시민 50%"], "discount", discount) +
        hint(
          discount
            ? "최대 2매까지 할인돼요. 현장에서 증빙 서류를 보여 주세요."
            : "과천시민 할인은 최대 2매까지 적용돼요.",
        ) +
        tap(won(amount) + " 결제하기 · 체험", { view: 2, booked: 1 }),
      { view: 0 },
    );
  return app(
    letsrun,
    `<div class="m-pony-art">${title("포니랑 놀기")}${muted("이용일 기준 최대 4매")}</div>` +
      tap("<span>이용 날짜</span><b>" + dates[date] + "　⌄</b>", { view: 6 }, "m-date") +
      row("이용 시간", date === 0 ? "10:00 포니 타기 예약 완료" : "잔여 좌석") +
      '<div class="m-slots">' +
      slots
        .slice(0, expanded ? 12 : 6)
        .map((_, i) =>
          choice(
            period(i) +
              muted(
                i === 0 && date === 0
                  ? "다른 체험 예약"
                  : i === 11
                    ? "마감"
                    : i + 1 + "회차 · " + [8, 6, 8, 8, 8, 8, 8, 8, 8, 8, 8][i] + "자리",
              ),
            { slot: i },
            slot === i,
            "m-choice",
            i === 11,
          ),
        )
        .join("") +
      "</div>" +
      (slot < 6
        ? link(expanded ? "회차 접기" : "오후 2시 이후 회차 더 보기", {
            expanded: +!expanded,
          })
        : "") +
      (conflict
        ? hint("10:00은 이미 예약한 시간이에요. 다른 회차를 골라 주세요.", "m-error")
        : hint(
            date === 0
              ? "이미 예약한 1매 외에 3매 더 예약할 수 있어요."
              : "한 계정으로 최대 4매까지 예약할 수 있어요.",
          )) +
      row("인원", counter("qty", qty, 1, max, "명")) +
      tap(
        conflict ? "다른 시간을 선택해 주세요" : "예약하기 · " + won(5000 * qty),
        { view: 1 },
        "m-primary",
        conflict ? "disabled" : "",
      ),
    null,
    link("예약 조회", { view: 4 }),
  );
}

pony.bindStage = (stage, state, paint) => {
  const clock = stage.querySelector("[data-clock]");
  if (!clock || clock.dataset.gate === "2") return;
  const key = state.booked && !state.existing ? "opened" : "priorOpened";
  state[key] ??= Date.now();
  const { start, end, gate } = clock.dataset;
  const countdown = stage.querySelector("[data-countdown]");
  const timer = setInterval(() => {
    const current = ticketTime(state[key], Number(start), Number(end));
    if (current.gate !== Number(gate)) {
      paint({}, null, false, true);
      return;
    }
    if (countdown) countdown.textContent = "입장까지 " + current.remaining + "초";
    clock.textContent = current.clock;
  }, 1000);
  return () => clearInterval(timer);
};
