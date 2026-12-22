import { app, box, tap, title, muted, row, badge, won, choice } from "./ui.js?v=20261219";

const cards = [
  ["여행 카드", "0812", 25000],
  ["쇼핑 카드", "0524", 40000],
];
const price = 30000;
const merchant = "온라인 쇼핑몰";

export default function namane({ view = 0, card = 0, method = 0 }) {
  const [name, suffix, balance] = cards[card];
  const shortage = Math.max(0, price - balance);
  const charge = method === 1 ? shortage : 0;
  const credit = method === 2 ? shortage : 0;
  const cardPayment = price - credit;
  const remaining = balance + charge - cardPayment;
  const label = name + " · " + suffix;
  if (view === 0)
    return app(
      "NAMANE Pay",
      box(
        muted(merchant) +
          title(won(price)) +
          '<div class="np-status" data-announce>' +
          (shortage ? won(shortage) + "이 부족해요." : "이 카드로 결제할 수 있어요.") +
          "</div>",
        "np-amount",
      ) +
        title("결제할 카드") +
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
          ? tap(won(shortage) + " 충전 후 결제", { view: 1, method: 1 }) +
            tap("신용카드로 나머지 " + won(shortage) + " 결제", { view: 1, method: 2 }, "m-secondary")
          : tap("이 카드로 결제", { view: 1, method: 0 })),
    );
  const bill = box(
    row(label, won(cardPayment)) +
      (credit ? row("신용카드", won(credit)) : "") +
      row("총 결제 금액", won(price)),
    "m-total",
  );
  if (view === 1)
    return app(
      "결제 확인",
      muted(merchant) +
        title(["나마네 카드 결제", "부족한 금액 충전", "두 가지 수단으로 결제"][method]) +
        (charge ? row("충전할 금액", won(charge)) : "") +
        bill +
        row("결제 후 카드 잔액", won(remaining)) +
        tap((charge ? "충전 후 " : "") + won(price) + " 결제하기 · 체험", { view: 2 }),
      { view: 0 },
    );
  if (view === 2)
    return app(
      "NAMANE Pay",
      badge("결제 완료") +
        title(won(price) + "을 결제했어요.") +
        muted(merchant) +
        box(row(label, "잔액 " + won(remaining)) + (charge ? row("충전 완료", won(charge)) : "")) +
        tap("결제 내역 보기", { view: 3 }),
    );
  return app("결제 내역", title(merchant) + bill + row("남은 카드 잔액", won(remaining)), { view: 2 });
}
