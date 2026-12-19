import { app, box, hint, muted, title, tap, row } from "./ui.js?v=20261219";

export default function egrit({ view = 0, day = 0 }) {
  // The home screen counts attendance automatically, without a separate check-in action.
  const count = 12 + day;
  const mission = box(
    muted("열공해 보자!") +
      row("출석 14회 달성", count + " / 14") +
      `<div class="m-stamps" aria-label="14회 중 ${count}회 출석">${Array.from({ length: 14 }, (_, i) => '<i class="' + (i < count ? "stamped" : "") + '"></i>').join("")}</div>`,
    "m-attendance",
  );
  if (view === 0)
    return app(
      "egrit",
      '<div class="m-egg" aria-hidden="true"></div>' +
        title("아방가릿, 오늘도 반가워!") +
        muted("04월 0" + (day + 6) + "일 출석 도장을 찍어 줄게요!") +
        mission +
        tap("확인했어요", { view: 1 }),
    );
  if (view === 2)
    return app(
      "나의 미션",
      mission +
        hint("오늘은 이미 출석했어요. 같은 날에 다시 들어와도 한 번만 쌓여요.") +
        tap("홈으로 돌아가기", { view: 1 }),
      { view: 1 },
    );
  return app(
    "egrit",
    title("아방가릿의 학습 홈") +
      muted("04월 0" + (day + 6) + "일") +
      box(row("오늘 푼 문제 수", "0개") + row("오늘 공부 시간", "0시간 0분")) +
      mission +
      hint(
        count === 14
          ? "출석 미션 완료! 14번 모두 출석했어요."
          : "오늘의 출석이 기록됐어요. " + (14 - count) + "회 더 출석하면 미션을 달성해요.",
      ) +
      (day < 2 ? tap("다음 날 앱 열기", { view: 0, day: day + 1 }) : "") +
      tap("오늘의 출석 확인", { view: 2 }, "m-secondary"),
  );
}
