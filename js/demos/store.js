import { tabs, line, note, won } from "./ui.js";
export default function store(state) {
  const price = state.price ? 34000 : 29000,
    ship = state.delivery ? 0 : 3000;
  return (
    '<div class="paper"><div class="goods"><div><img src="assets/images/store/product.jpg" alt="말마 인형"></div><div><small>주문 완료 · 1개</small><strong>말마 인형</strong></div></div><div class="options">' +
    '<div class="op">판매가' +
    tabs(["29,000원", "34,000원"], state.price, "price") +
    '</div><div class="op">배송비' +
    tabs(["3,000원", "무료"], state.delivery, "delivery") +
    "</div></div>" +
    line("지금 구매하면", won(price + ship)) +
    '<div class="sum">' +
    line("기존 주문 결제액", "32,000원") +
    "</div></div>" +
    note("기존 주문에는 상품가 29,000원과 배송비 3,000원이 남습니다. 현재 가격과 배송비를 바꿔 보세요.")
  );
}
