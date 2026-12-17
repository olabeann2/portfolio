import { tabs, note } from "./ui.js";
export default function plants(state) {
  const clear = state.mode;
  return (
    tabs(["흐릿한 사진", "증상이 보이는 사진"], clear) +
    '<div class="paper plant"><div class="leafpic ' +
    (clear ? "" : "blur") +
    '"><svg aria-hidden="true" width="108" height="94" viewBox="0 0 120 100"><path d="M26 80C10 43 41 10 99 11Q107 91 26 80" fill="#44923c"/><path d="M26 80Q14 46 99 11L26 80" fill="#70ae40"/><path d="M11 93L86 24M44 63L46 37M58 51L81 54" fill="none" stroke="#2f6b38" stroke-linecap="round" stroke-width="4"/><path d="M78 13Q91 20 99 32L99 11Z" fill="#925027"/><circle cx="80" cy="31" r="5" fill="#bf743f"/></svg></div><small>예시 질문 · 잎 끝이 왜 이럴까요?</small><strong>' +
    (clear ? "잎 끝에 갈색 부분이 보여요." : "잎 끝이 잘 보이지 않아요.") +
    "</strong><p>" +
    (clear
      ? "건조하거나 물 주는 간격이 영향을 줬을 수 있어요. 흙 상태를 살펴보고 며칠 뒤 같은 잎을 다시 찍어 비교해 보세요."
      : "아직 원인을 판단하기 어려워요. 밝은 곳에서 잎 끝에 초점을 맞춰 한 장 더 찍어 주세요.") +
    "</p></div>" +
    note(
      clear
        ? "보이는 증상에 한해 가능한 원인과 다음 관리 행동을 제안합니다."
        : "정보가 부족할 때는 병명을 추측하지 않고 사진을 다시 요청합니다.",
    )
  );
}
