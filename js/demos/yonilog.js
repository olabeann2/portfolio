import { app, tap, link } from "./ui.js";

const scenes = [
  {
    title: "오늘의 기록 · 3/3",
    image: "complete",
    note: "아침, 낮, 저녁을 모두 기록했어요. 내일은 서로의 하루를 볼 수 있어요.",
    next: "다음 날 피드 보기",
  },
  {
    title: "어제의 인연 · 공통 관심사",
    image: "feed",
    note: "같은 키워드를 고른 사람의 영상이 먼저 보여요. 마음이 가는 상대에게 하트를 보내 보세요.",
    next: "하트 보내기",
  },
  {
    title: "서로 하트를 보냈어요",
    image: "matched",
    note: "어제의 영상으로 인연이 생겼어요. 오늘 새로 찍은 영상이 없어도 이 매칭은 자정까지 유지돼요.",
    next: "매칭 결과 확인하기",
  },
  {
    title: "결과·채팅 · 프로필 공개",
    image: "result",
    note: "이제 서로의 프로필을 볼 수 있어요. 대화를 시작하려면 별도로 채팅방을 열어요.",
    next: "처음부터 다시 보기",
  },
  {
    title: "낮 촬영을 놓친 날",
    image: "today",
    note: "오늘은 세 장면을 채울 수 없어 내일 매칭만 쉬어요. 어제의 인연은 오늘 자정까지 만날 수 있어요.",
    next: "어제의 인연 보기",
  },
];

export default function yonilog({ view = 0 } = {}) {
  const scene = scenes[view];
  const src = "assets/images/yonilog/" + scene.image + ".jpg";
  const image = '<img class="yl-frame" src="' + src + '" alt="요니로그 웹 시안 · ' + scene.title + '" />';
  return app(
    scene.title,
    image +
      '<div class="yl-caption" data-announce>' + scene.note + "</div>" +
      tap(scene.next, { view: [1, 2, 3, 0, 1][view] }) +
      (view === 0 || view === 3 ? link("낮 촬영을 놓쳤다면?", { view: 4 }) : ""),
    view ? { view: view === 4 ? 0 : view - 1 } : null,
  );
}
