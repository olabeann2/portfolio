import {
  app,
  box,
  choices,
  link,
  tap,
  title,
  muted,
  row,
  hint,
  badge,
  won,
  choice,
} from "./ui.js?v=20261219";

const cards = [
  ["여행 카드", "0812", 25000],
  ["쇼핑 카드", "0524", 40000],
];
const price = 30000;

export default function namane({ view = 0, access = 2, card = 0, method = 0 }) {
  const [name, suffix, balance] = cards[card];
  const shortage = Math.max(0, price - balance);
  const cardPayment = method === 2 ? balance : price;
  if (view === 0)
    return app(
      "주문 / 결제",
      box(row("온라인 쇼핑몰", "주문 상품 1개") + row("최종 결제 금액", won(price))) +
        title("결제 수단") +
        '<div class="m-pay-logo"><b>N</b> NAMANE Pay <span>✓</span></div>' +
        muted("체험할 앱 상태를 선택하세요.") +
        choices(["미설치", "미가입", "가입 완료"], "access", access) +
        tap("나마네페이로 결제하기", { view: access + 1 }),
    );
  if (view === 1 || view === 2)
    return app(
      "NAMANE Pay",
      badge("쇼핑몰 결제 대기 중") +
        title(view === 1 ? "나마네 앱이 필요해요." : "먼저 회원 가입을 해 주세요.") +
        muted(
          view === 1
            ? "앱을 설치한 후 결제를 이어갈 수 있어요."
            : "가입을 마치면 보유 카드와 잔액을 확인할 수 있어요.",
        ) +
        row("결제 예정 금액", won(price)) +
        tap(view === 1 ? "앱 설치 완료로 진행" : "가입 완료로 진행", { view: view + 1, access: view }),
      { view: 0 },
    );
  if (view === 3)
    return app(
      "NAMANE Pay",
      row("결제 금액", won(price)) +
        title("결제할 카드를 선택하세요.") +
        cards
          .map(([label, digits, b], i) =>
            choice(
              `<span class="m-card-logo">N</span><span>${label} · ${digits}<b>잔액 ${won(b)}</b></span><i aria-hidden="true">${i === card ? "✓" : ""}</i>`,
              { card: i },
              card === i,
              "m-bank bank-" + i,
            ),
          )
          .join("") +
        (shortage
          ? hint(won(shortage) + "이 부족해요. 충전하거나 신용카드와 함께 결제할 수 있어요.") +
            tap(won(shortage) + " 충전 후 결제", { view: 4, method: 1 }) +
            tap("신용카드와 함께 결제", { view: 4, method: 2 }, "m-secondary")
          : tap(won(price) + " 결제 진행", { view: 4, method: 0 })),
      { view: 0 },
    );
  const bill = box(
    row(name + " · " + suffix, won(cardPayment)) +
      (method === 2 ? row("신용카드", won(shortage)) : "") +
      row("총 결제 금액", won(price)),
    "m-total",
  );
  if (view === 4)
    return app(
      "결제 확인",
      title(["나마네 카드 결제", "부족한 금액 충전", "두 가지 수단으로 결제"][method]) +
        (method === 1 ? row("충전 예정", won(shortage)) : "") +
        bill +
        hint("실제 금액은 청구되지 않아요.") +
        tap((method === 1 ? "충전 후 " : "") + won(price) + " 결제하기 · 체험", { view: 5 }),
      { view: 3 },
    );
  return app(
    "주문 완료",
    badge("결제 완료") +
      title("결제를 마쳤어요.") +
      bill +
      row("남은 카드 잔액", won(balance + (method === 1 ? shortage : 0) - cardPayment)) +
      link("쇼핑몰로 돌아가기", { view: 0, card: 0, method: 0, access: 2 }),
  );
}
