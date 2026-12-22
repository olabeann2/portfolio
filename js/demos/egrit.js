import { app, box, hint, muted, title, tap, row, choice } from "./ui.js?v=20261219";

// Opening the learning home records today's attendance once.
const stamps = 12;
const attendance = box(
  row("출석 목표 14회", stamps + " / 14") +
    `<div class="m-stamps" aria-label="14회 중 ${stamps}회 출석">${Array.from(
      { length: 14 },
      (_, i) =>
        '<i class="' + (i < stamps ? (i === stamps - 1 ? "stamped today" : "stamped") : "") + '"></i>',
    ).join("")}</div>`,
  "m-attendance",
);
const answers = [2, 3, 4, 6];
const equation = '<div class="eg-equation">3<var>x</var> + 2 = 14</div>';

export default function egrit({ view = 0, pick = 0, checked = 0, solved = 0, fromHome = 0 }) {
  if (view === 0)
    return app(
      "egrit",
      '<div class="m-egg" aria-hidden="true"></div>' +
        title("아방가릿, 오늘도 반가워!") +
        muted("오늘 출석 완료! " + stamps + "번째 도장을 받았어요.") +
        attendance +
        tap("오늘의 첫 문제 풀기", { view: 2, fromHome: 0 }) +
        tap("오늘의 미션 보기", { view: 1 }, "m-link"),
    );
  if (view === 2)
    return app(
      "오늘의 문제",
      muted("수학 · 일차방정식") +
        title("다음 식을 만족하는 x의 값은?") +
        equation +
        '<div class="eg-answers">' +
        answers
          .map((value) => choice(value, { pick: value, checked: 0 }, pick === value, "m-choice"))
          .join("") +
        "</div>" +
        (checked ? hint("양변에서 2를 먼저 빼면 3x = 12가 돼요. 다시 풀어볼까요?", "m-error") : "") +
        tap(
          "정답 확인",
          pick === 4 ? { view: 3, solved: 1 } : { checked: 1 },
          "m-primary",
          !pick || checked ? "disabled" : "",
        ),
      { view: fromHome ? 1 : 0 },
    );
  if (view === 3)
    return app(
      "오늘의 풀이",
      title("정답이에요! x = 4") +
        equation +
        box(row("양변에서 2를 빼면", "3x = 12") + row("양변을 3으로 나누면", "x = 4")) +
        hint("오늘의 첫 문제를 풀었어요.") +
        tap("학습 홈으로", { view: 1 }),
      { view: 1 },
    );
  return app(
    "egrit",
    title("아방가릿의 학습 홈") +
      box(row("오늘 푼 문제 수", solved + "개") + row("오늘의 미션", solved ? "2 / 2" : "1 / 2")) +
      title("오늘의 미션") +
      '<div class="eg-task"><b>✓</b> 오늘 출석하기</div>' +
      '<div class="eg-task"><b>' +
      (solved ? "✓" : "2") +
      "</b> 수학 문제 한 개 풀기</div>" +
      tap(solved ? "풀이 다시 보기" : "바로 공부하러 가기", { view: solved ? 3 : 2, fromHome: 1 }) +
      attendance +
      muted("두 번 더 출석하면 14회 미션을 달성해요."),
  );
}
