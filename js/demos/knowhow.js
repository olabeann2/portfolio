import { line, note, won } from "./ui.js";
export default function knowhow(state) {
  return (
    '<div class="paper"><small>6월 결제 · 7월 환불</small><strong>강의 매출 내역</strong><label for="refund">7월 환불액 <output id="refundval" for="refund">' +
    won(state.refund) +
    '</output></label><input type="range" min="0" max="100000" step="10000" value="' +
    state.refund +
    '" id="refund" aria-label="7월 환불액" aria-describedby="refund-result"><div class="ticks"><button type="button" data-set="refund" data-v="0">환불 없음</button><span>1만 원 단위</span><button type="button" data-set="refund" data-v="100000">전액 환불</button></div>' +
    line("6월 최초 결제액", "100,000원") +
    line("환불·취소액", '<span id="deduct">' + won(state.refund) + "</span>") +
    '<div class="sum">' +
    line("6월 순 결제액", '<span id="net">' + won(100000 - state.refund) + "</span>") +
    "</div></div>" +
    note(
      "7월에 환불해도 최초 결제월인 6월에 반영합니다. 강사별 계약 수수료가 빠지기 전이므로 정산액과 구분했습니다.",
    )
  );
}
