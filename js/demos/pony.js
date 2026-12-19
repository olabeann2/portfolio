import {
  app,
  group,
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

export default function pony({
  view = 0,
  date = 0,
  expanded = 0,
  slot = 2,
  qty = 1,
  discount = 0,
  booked = 0,
  gate = 0,
  otp = 0,
  existing = 0,
}) {
  const conflict = date === 0 && slot === 0;
  const max = date === 0 ? 3 : 4; // One seat has already been booked for the 19th.
  const amount = 5000 * qty - (discount ? 2500 * Math.min(qty, 2) : 0);
  const ticket = booked && !existing;
  const ticketName = ticket ? "포니랑 놀기" : "포니 타기";
  const details = row("이용일", dates[date]) + row("회차", period(slot)) + row("어린이", qty + "명");
  const admin = link("관리자 로그인", { view: 4, otp: 0 });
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
        hint("예약할 수 있는 주말 날짜를 선택해 주세요. 첫 회차는 10시에 시작해요."),
      { view: 0 },
    );
  }
  if (view === 4) {
    return app(
      "관리자 로그인",
      badge("1단계 · 비밀번호 확인 완료") +
        title("2단계 인증") +
        muted("Google Authenticator에 표시된 예시 번호를 선택해 주세요.") +
        box(row("예시 OTP", "284 016"), "m-otp") +
        group(choice("193 764", { otp: 1 }, otp === 1), choice("284 016", { otp: 2 }, otp === 2)) +
        (otp === 1 ? hint("번호가 일치하지 않아요. 다시 선택해 주세요.", "m-error") : "") +
        tap("인증하기", { view: 5 }, "m-primary", otp === 2 ? "" : "disabled") +
        muted("실제 인증번호는 입력하지 않아요."),
      { view: booked ? 2 : 0 },
    );
  }
  if (view === 5)
    return app(
      "예약 관리",
      badge("2단계 인증 완료") +
        title("예약 목록 · " + (booked ? 2 : 1) + "건") +
        box(row("포니 타기", "예약 완료") + row(dates[0], period(0)) + muted("어린이 1명")) +
        (booked
          ? box(
              row("포니랑 놀기", "예약 완료") +
                row(dates[date], period(slot)) +
                muted("어린이 " + qty + "명"),
            )
          : "") +
        tap("이용자 화면으로 돌아가기", { view: booked ? 2 : 0, otp: 0 }),
      null,
      link("로그아웃", { view: 4, otp: 0 }),
    );
  if (view === 3) {
    const index = ticket ? slot : 0;
    const [start, end] = slots[index];
    const clocks = [start - 21, start - 20, end].map(time);
    const day = "2026." + dates[ticket ? date : 0];
    const count = ticket ? qty : 1;
    const number = "DEMO-" + day.slice(2, 10).replaceAll(".", "") + "-" + time(start).replace(":", "");
    const state = ["upcoming", "active", "ended"][gate];
    const heading = [
      "입장 가능 시간이 아닙니다.",
      "지금 입장할 수 있습니다.",
      "입장 시간이 지났습니다.",
    ][gate];
    const message = [
      "입장 시간에 자동으로 활성화됩니다.",
      "활성화된 티켓입니다. 입장 시 보여주세요.",
      "사용할 수 없는 티켓입니다.",
    ][gate];
    const guide =
      gate === 2
        ? time(start) + " 회차 입장이 마감되었습니다."
        : "20분 전까지 방문하셔서 입장을 대기해주세요.";
    const discountProof =
      ticket && discount
        ? '<aside class="entry-ticket__discount" role="note"><i aria-hidden="true"></i><strong>할인 증빙 검토 필요</strong></aside>'
        : "";
    const status = ["입장 대기", "입장 가능", "입장 종료"];
    const seconds = gate === 0 ? 45 : gate === 2 ? 1 : 0;
    return app(
      booked ? "예약 완료 화면으로" : "예약 화면으로",
      (booked ? choices(["새 예약", "기존 예약"], "existing", existing) : "") +
        `<article class="entry-ticket ${gate === 1 ? "is-live" : ""}" data-access-state="${state}" aria-label="포니 체험 입장권 예시">
        <section class="entry-ticket__status">
          <div class="entry-ticket__status-top">
            <div class="entry-ticket__indicators">${discountProof}</div>
            <span class="entry-ticket__clock"><small>현재 시간</small><strong role="timer" data-clock data-start="${start}" data-end="${end}" data-offset="${[start - 21, start - 20, end][gate] * 60 + seconds}">${clocks[gate]}:${String(seconds).padStart(2, "0")}</strong></span>
          </div>
          <p>${day} · ${ticketName}</p>
          <h4 data-announce>${heading}</h4>
          ${!ticket || gate === 2 ? "<strong>" + guide + "</strong>" : ""}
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
      </article>
      <div class="entry-controls" role="group" aria-label="입장 시각 체험">
        <div class="entry-label">입장 시각 바꿔보기 <span data-countdown>${gate === 0 ? "입장까지 15초" : "체험용 티켓"}</span></div>` +
        group(
          ...clocks.map((clock, i) =>
            choice(status[i] + "<small>" + clock + "</small>", { gate: i }, gate === i),
          ),
        ) +
        "</div>" +
        admin,
      { view: booked ? 2 : 0 },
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
        tap("모바일 티켓 열기", { view: 3, gate: 0, existing: 0 }) +
        admin,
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
      row("이용 시간", date === 0 ? "포니 타기 10:00 예약 중" : "잔여 회차") +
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
        : hint(time(slots[slot][0]) + "은 예약할 수 있어요. 최대 " + max + "매까지 선택해 주세요.")) +
      row("인원", counter("qty", qty, 1, max, "명")) +
      tap(
        conflict ? "다른 시간을 선택해 주세요" : "예약하기 · " + won(5000 * qty),
        { view: 1 },
        "m-primary",
        conflict ? "disabled" : "",
      ) +
      admin,
    null,
    link("예약 조회 · 입장권", { view: 3, existing: 1, gate: 0 }),
  );
}

// The preview uses session-relative example times only. No device date or booking service is required.
pony.bindStage = (stage, state, paint) => {
  const clock = stage.querySelector("[data-clock]");
  if (!clock) return;
  const { offset, start, end } = clock.dataset;
  const countdown = stage.querySelector("[data-countdown]");
  const origin = Date.now();
  const timer = setInterval(() => {
    const elapsed = Math.floor((Date.now() - origin) / 1000);
    const now = Number(offset) + elapsed;
    const next = now < (start - 20) * 60 ? 0 : now <= end * 60 ? 1 : 2;
    if (next !== (state.gate ?? 0)) {
      paint({ gate: next }, stage.querySelector('button[data-set="gate"]:focus'), false, true);
      return;
    }
    if (next === 0) countdown.textContent = "입장까지 " + ((start - 20) * 60 - now) + "초";
    clock.textContent = time(Math.floor(now / 60) % 1440) + ":" + String(now % 60).padStart(2, "0");
  }, 1000);
  return () => clearInterval(timer);
};
