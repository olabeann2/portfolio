import { tabs, action, line, note } from "./ui.js";
export default function pony(state) {
  const { mode, step } = state;
  const menu = tabs(["중복 예약", "입장 티켓", "관리자 인증"], mode);
  const option = (label, value) =>
    '<button type="button" class="act" data-set="mode" data-v="' + value + '">' + label + "</button>";
  let content = "",
    msg = "";
  if (mode === 0) {
    content =
      "<small>사용자 화면 · 같은 날 추가 예약</small><strong>포니랑 놀기</strong>" +
      '<div class="previous">' +
      line("기존 예약", "포니 타기 10:00") +
      "</div>" +
      '<p class="ask">예약하려는 회차를 선택해 보세요.</p>' +
      tabs(["10:00", "11:00"], step, "step") +
      '<div class="check-state ' +
      (step ? "okay" : "conflict") +
      '">' +
      (step
        ? "11:00은 예약할 수 있어요. 10:00 예약과 시간이 겹치지 않아요."
        : "10:00은 이미 예약한 시간이에요. 11:00을 선택해 보세요.") +
      "</div>" +
      (step ? option("입장 티켓 체험하기", 1) : action("11:00 예약 가능 여부 확인", 1));
    msg = step
      ? "실제 예약은 진행되지 않아요. 다음은 기존 10:00 예약으로 입장을 체험해 보세요."
      : "프로그램이 달라도 한 계정으로 같은 시간에 두 체험을 예약할 수 없습니다.";
  } else if (mode === 1) {
    const clock = ["09:39", "09:40", "10:20"][step],
      isOpen = step === 1;
    const status = ["입장 대기", "입장 가능", "입장 종료"][step];
    const hint = [
      "09:40부터 입장할 수 있어요.",
      "직원에게 움직이는 티켓을 보여 주세요.",
      "10시 회차 입장이 마감되었습니다.",
    ][step];
    content =
      "<small>내 모바일 티켓 · 포니 타기</small><strong>10:00~10:20 회차</strong>" +
      '<div class="gate-pass ' +
      (isOpen ? "gate-open" : "") +
      '"><div class="gate-time"><b>' +
      clock +
      "</b><span>" +
      status +
      '</span></div><div class="gate-strip" aria-hidden="true"></div>' +
      '<div class="gate-hint">' +
      hint +
      "</div></div>" +
      '<p class="set-time">시각을 바꿔 입장 상태를 비교해 보세요.</p>' +
      tabs(["09:39", "09:40", "10:20"], step, "step");
    msg = [
      "예약한 회차가 시작되기 20분 전부터 입장할 수 있습니다. 아직 티켓은 움직이지 않습니다.",
      "티켓이 자동으로 활성화됩니다. 직원은 티켓의 움직임과 ‘입장 가능’ 표시를 함께 확인합니다.",
      "회차가 끝나면 티켓의 움직임이 멈추고 입장 종료로 표시됩니다.",
    ][step];
  } else {
    content =
      "<small>관리자 프로그램 · 로그인 예시</small><strong>관리자 2단계 인증</strong>" +
      '<div class="auth-steps">' +
      line("1. 계정 비밀번호", "확인 완료") +
      line("2. Google Authenticator", step ? "인증 완료" : "OTP 대기") +
      "</div>" +
      '<div class="check-state ' +
      (step ? "okay" : "wait-otp") +
      '">' +
      (step ? "인증을 마쳐 예약 관리 화면이 열립니다." : "일회용 인증번호 확인이 필요합니다.") +
      "</div>" +
      action(step ? "인증 전으로 돌아가기" : "OTP 인증 후 상태 보기", step ? 0 : 1);
    msg = step
      ? "두 단계의 인증을 모두 마쳐야 관리자 프로그램에 접속할 수 있습니다."
      : "예약 정보를 보호하기 위해 관리자 계정에 OTP 인증을 적용했습니다. 실제 인증번호는 입력하지 않습니다.";
  }
  return menu + '<div class="paper pony-demo">' + content + "</div>" + note(msg);
}
