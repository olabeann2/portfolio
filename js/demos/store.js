import {
  app,
  group,
  link,
  letsrun,
  choices,
  hint,
  row,
  box,
  muted,
  title,
  tap,
  check,
  counter,
  won,
} from "./ui.js?v=20261219";

const products = [
  ["말마 인형", 29000],
  ["경주마 인형 A", 26000],
  ["경주마 인형 B", 26000],
  ["말마 미니 인형", 18000],
];
const photo = (i) => `<span class="m-toy toy-${i}" role="img" aria-label="${products[i][0]}"></span>`;

export default function store({
  view = 0,
  item = 0,
  qty = 1,
  terms = 0,
  privacy = 0,
  price = 0,
  delivery = 0,
  cart = 0,
}) {
  const [name, unit] = products[item],
    paid = unit * qty + 3000;
  const product = `<div class="m-product">${photo(item)}<div>${title(name)}${muted(won(unit) + " × " + qty + "개")}</div></div>`;
  const total = box(
    row("상품 금액", won(unit * qty)) + row("배송비", "3,000원") + row("최종 결제 금액", won(paid)),
    "m-total",
  );
  if (view === 0)
    return app(
      letsrun,
      title("공식 굿즈") +
        '<div class="m-catalog">' +
        products
          .map(([n, p], i) =>
            tap(
              photo(i) + n + muted(i === 2 ? "품절" : won(p)),
              { view: 1, item: i, qty: 1 },
              "m-catalog-item",
              i === 2 ? "disabled" : "",
            ),
          )
          .join("") +
        "</div>" +
        muted("상품을 선택해 상세 정보를 확인해 보세요."),
    );
  if (view === 1)
    return app(
      "상품 상세",
      `<div class="m-display">${photo(item)}</div>` +
        title(name) +
        row(won(unit), counter("qty", qty, 1, 9, "개")) +
        row("배송비", "3,000원 · 주문당 부과") +
        group(
          tap("장바구니 담기", { view: 5 }, "m-secondary"),
          tap("바로 구매", { view: 2, cart: 0, terms: 0, privacy: 0 }),
        ),
      { view: 0 },
    );
  if (view === 5)
    return app(
      "장바구니",
      product +
        row("수량", counter("qty", qty, 1, 9, "개")) +
        total +
        tap(won(paid) + " 주문하기", { view: 2, cart: 1, terms: 0, privacy: 0 }) +
        link("상품 삭제", { view: 0, qty: 1, cart: 0 }),
      { view: 1 },
    );
  if (view === 2)
    return app(
      "주문서",
      product +
        row("배송지", "경기 과천시 · 예시 주소") +
        total +
        '<div class="m-terms">' +
        check("구매 전 확인사항에 동의합니다. (필수)", "terms", terms) +
        check("배송을 위한 개인정보 수집·이용에 동의합니다. (필수)", "privacy", privacy) +
        "</div>" +
        tap(
          won(paid) + " 결제하기 · 체험",
          { view: 3 },
          "m-primary",
          terms && privacy ? "" : "disabled",
        ) +
        hint(
          terms && privacy
            ? "두 항목을 모두 확인했어요."
            : "필수 항목을 모두 확인하면 결제할 수 있어요.",
        ),
      { view: cart ? 5 : 1 },
    );
  if (view === 3)
    return app(
      "주문 조회",
      title("주문이 완료됐어요.") +
        product +
        total +
        muted("구매 조건 v1.0 · 개인정보 v1.0 동의<br>12월 19일 13:20 · 예시 주문") +
        tap("판매 조건이 바뀌면?", { view: 4 }),
    );
  return app(
    "주문 내역 비교",
    product +
      muted("현재 판매가") +
      choices([won(unit), won(unit + 5000)], "price", price) +
      muted("현재 배송비") +
      choices(["3,000원", "무료"], "delivery", delivery) +
      box(
        row("지금 구매하면", won(qty * (unit + price * 5000) + (delivery ? 0 : 3000))) +
          row("내 주문 결제액", won(paid)),
        "m-total",
      ) +
      hint("이전 주문에는 결제 당시의 상품가와 배송비가 그대로 남아요.") +
      tap("주문 내역 보기", { view: 3 }),
    { view: 3 },
  );
}
