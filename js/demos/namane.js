import { tabs, line, note } from "./ui.js";
export default function namane(state) {
  const m = state.mode;
  const steps = ["설치 안내", "회원 가입 안내", "충전 또는 조합결제", "결제 진행"];
  const texts = [
    "쇼핑몰에서 선택한 결제 앱을 설치하도록 안내합니다.",
    "가입을 마쳐야 보유 카드를 확인할 수 있습니다.",
    "잔액이 5,000원 부족합니다. 충전하거나 다른 결제 수단을 함께 쓸 수 있어요.",
    "선택한 카드로 결제를 진행할 수 있습니다.",
  ];
  return (
    '<div class="paper"><small>쇼핑몰 결제 예시</small><strong>결제 금액 30,000원</strong><p>결제 앱 상태</p>' +
    tabs(["미설치", "미가입", "가입 완료"], Math.min(m, 2)) +
    (m >= 2
      ? '<p class="method">보유 카드 잔액</p>' + tabs(["25,000원", "40,000원"], m - 2, "balance")
      : "") +
    '<div class="sum">' +
    line("다음 화면", steps[m]) +
    "</div></div>" +
    note(texts[m])
  );
}
