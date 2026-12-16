import { note } from "./ui.js";
export default function jamfit(state) {
  const vis = state.region && state.hours && state.theme;
  return (
    '<div class="paper"><small>내 동행 프로필</small><strong>어떤 방탈출을 좋아하세요?</strong>' +
    [
      ["region", "활동 지역", "홍대"],
      ["hours", "가능한 시간대", "주말 저녁"],
      ["theme", "공포 테마 선호도", "안 무서운 테마"],
    ]
      .map(
        ([k, l, v]) =>
          '<button role="switch" aria-checked="' +
          !!state[k] +
          '" class="switch" data-set="' +
          k +
          '" data-v="' +
          (1 - state[k]) +
          '"><span>' +
          l +
          "<b>" +
          (state[k] ? v : "미입력") +
          "</b></span><i></i></button>",
      )
      .join("") +
    '<div class="status"><span>저장 가능</span><b class="' +
    (vis ? "yes" : "") +
    '">' +
    (vis ? "검색에 표시" : "검색에서 숨김") +
    "</b></div></div>" +
    note(
      vis
        ? "세 가지 정보가 모두 있어 상대방이 내 프로필을 찾고 대화를 시작할 수 있어요."
        : "지역, 시간대, 공포 테마 선호도를 모두 입력해 보세요. 일부만 입력한 상태로도 저장할 수 있어요.",
    )
  );
}
