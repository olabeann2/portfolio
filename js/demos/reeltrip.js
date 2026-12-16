import { tabs, action, line, note } from "./ui.js";
export default function reeltrip(state) {
  const m = state.mode,
    paid = m === 1;
  let section;
  if (state.step === 1) {
    section =
      "<small>" +
      (state.chat ? "연결된 대화방 · 화면 B-19" : "채팅 목록") +
      "</small><strong>" +
      (state.chat ? "준 메이트와 대화" : "연결된 대화가 없습니다") +
      "</strong><p>" +
      (state.chat
        ? "성수에서 보내는 여유로운 오후<br>이 예약에 연결된 대화방입니다."
        : "이 예약에 연결된 대화방이 없어 채팅 목록으로 이동했어요.") +
      "</p>" +
      action("예약 상세로 돌아가기", 0);
  } else if (state.step === 2) {
    section =
      "<strong>예약 요청을 철회했습니다</strong><p>메이트가 수수료를 내기 전에는 여행자가 요청을 철회할 수 있습니다.</p>" +
      action("다시 살펴보기", 0);
  } else {
    section =
      "<small>예약 상세 · 화면 B-18</small><strong>" +
      ["메이트의 확정을 기다리고 있어요", "예약이 확정됐어요", "메이트 선택이 해제됐어요"][m] +
      "</strong><p>" +
      [
        "메이트가 수수료를 결제하면 예약이 확정됩니다.",
        "메이트가 수수료를 결제했습니다.",
        "수수료 납부 기한이 지났습니다.",
      ][m] +
      "</p>" +
      line("여행 일정", "12월 21일 · 오후 1시") +
      (paid
        ? tabs(["대화 없음", "대화 있음"], state.chat, "chat") + action("일정·만남 문의", 1)
        : m === 0
          ? action("요청 철회", 2)
          : "");
  }
  return (
    tabs(["납부 전", "납부 완료", "기한 초과"], m) +
    '<div class="paper trip">' +
    section +
    "</div>" +
    note(
      state.step === 2
        ? "요청을 철회하면 예약 대기 상태가 해제됩니다."
        : state.step === 1
          ? state.chat
            ? "현재 예약에 연결된 대화방을 바로 엽니다."
            : "다른 예약의 대화가 열리지 않도록 채팅 목록을 보여 줍니다."
          : [
              "메이트가 여행비의 10%를 납부하기 전까지 예약은 대기 상태입니다.",
              "예약이 확정된 후에만 문의 버튼을 보여 줍니다. 연결된 대화가 있는지에 따라 이동할 곳이 달라집니다.",
              "납부 기한을 넘긴 경우에는 메이트를 다시 선택해야 합니다.",
            ][m],
    )
  );
}
