import {
  app,
  group,
  link,
  letsrun,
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
  { name: "말마 인형", price: 29000 },
  { name: "경주마 인형 A", price: 26000 },
  { name: "경주마 인형 B", price: 26000, soldOut: true },
  { name: "말마 미니 인형", price: 18000 },
];
const shipping = 3000;
const home = { view: 0 };
const checkout = { view: 2, terms: 0, privacy: 0 };
const photo = (i, status = "") =>
  `<span class="m-toy toy-${i}" aria-hidden="true">${status ? `<span>${status}</span>` : ""}</span>`;
const sum = (items) => items.reduce((n, qty, i) => n + qty * products[i].price, 0);
const count = (items) => items.reduce((n, qty) => n + qty, 0);

const bagIcon = `<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true">
       <path d="M4 7h16l1 14H3L4 7Z"/><path d="M8 10V6a4 4 0 0 1 8 0v4"/>
     </svg>`;
function bagButton(cart) {
  const size = count(cart);
  return tap(
    bagIcon + (size ? `<b>${size}</b>` : ""),
    { view: 5 },
    "store-bag",
    `aria-label="장바구니, 상품 ${size}개"`,
  );
}

function catalog(cart) {
  const cards = products.map(
    ({ name, price, soldOut }, i) =>
      '<div class="store-tile">' +
      tap(
        photo(i, soldOut ? "품절" : "판매 중") + name + `<b>${won(price)}</b>`,
        { view: 1, item: i, qty: 1 },
        "m-catalog-item",
        soldOut ? 'disabled aria-label="' + name + ' 품절"' : "",
      ) +
      (soldOut
        ? ""
        : tap(
            bagIcon + (cart[i] ? `<b>${cart[i]}</b>` : ""),
            { ["bag" + i]: cart[i] + 1 },
            "store-add",
            `aria-label="${name} 한 개 담기"`,
          )) +
      "</div>",
  );
  return app(
    letsrun,
    (count(cart)
      ? tap(
          `장바구니 ${count(cart)}개 · 배송비 포함 ${won(sum(cart) + shipping)} ›`,
          { view: 5 },
          "m-primary store-delivery",
          "data-announce",
        )
      : '<div class="store-delivery">' + row("배송비", "주문당 " + won(shipping)) + "</div>") +
      `<div class="m-catalog">${cards.join("")}</div>`,
    null,
    link("주문 조회", { view: 4 }) + bagButton(cart),
  );
}

function lineItems(items, editable = false) {
  return items
    .map((qty, i) => {
      if (!qty) return "";
      const { name, price } = products[i];
      const key = "bag" + i;
      const adjust = editable
        ? `<div class="store-adjust" role="group" aria-label="${name} 수량">
           ${counter(key, qty, 1, Infinity, "개")}
           ${tap("삭제", { [key]: 0 }, "m-link", `aria-label="${name} 삭제"`)}
         </div>`
        : "";
      return `<div class="store-line">
        <div class="m-product">${photo(i)}
          <div><strong>${name}</strong>${muted(won(price) + " × " + qty + "개")}</div>
          <b>${won(price * qty)}</b>
        </div>${adjust}
      </div>`;
    })
    .join("");
}

function totals(items, paid = false) {
  const subtotal = sum(items);
  return box(
    row("상품 금액", won(subtotal)) +
      row("배송비", won(shipping)) +
      row(paid ? "결제 금액" : "총 결제 금액", won(subtotal + shipping)),
    "m-total",
  );
}

export default function store(state) {
  const { view = 0, item = 0, qty = 1, fromBag = 0, terms = 0, privacy = 0, orders = [] } = state;
  // Individual numeric keys let each cart stepper use the common demo controls.
  const cart = products.map((_, i) => state["bag" + i] ?? 0);
  const shopMore = tap("쇼핑 계속하기", home, "m-secondary");
  if (view === 0) return catalog(cart);
  if (view === 1) {
    const { name, price } = products[item];
    const added = cart[item] + qty;
    return app(
      "상품 상세",
      `<div class="m-display">${photo(item)}</div>` +
        `<div class="store-name">${title(name)}<b>${won(price)}</b></div>` +
        row("배송비", "주문당 " + won(shipping)) +
        row("수량", counter("qty", qty, 1, 9, "개")) +
        (qty > 1 ? row("상품 금액", won(price * qty)) : "") +
        group(
          tap("장바구니 담기", { view: 5, ["bag" + item]: added }, "m-secondary"),
          tap("바로 구매", { ...checkout, fromBag: 0 }),
        ),
      home,
      bagButton(cart),
    );
  }
  if (view === 5) {
    return app(
      "장바구니",
      count(cart)
        ? lineItems(cart, true) +
            totals(cart) +
            tap(won(sum(cart) + shipping) + " 주문하기", { ...checkout, fromBag: 1 }) +
            link("쇼핑 계속하기", home)
        : title("장바구니가 비어 있어요.") + tap("굿즈 둘러보기", home),
      home,
    );
  }
  if (view === 2) {
    const items = fromBag ? cart : products.map((_, i) => (i === item ? qty : 0));
    const clearBag = fromBag ? Object.fromEntries(products.map((_, i) => ["bag" + i, 0])) : {};
    return app(
      "주문서",
      lineItems(items) +
        row("배송지", "경기 과천시 · 예시 주소") +
        totals(items) +
        '<div class="m-terms">' +
        check("구매 전 확인사항에 동의합니다. (필수)", "terms", terms) +
        check("주문 및 배송을 위한 개인정보 수집·이용에 동의합니다. (필수)", "privacy", privacy) +
        "</div>" +
        tap(
          won(sum(items) + shipping) + " 결제하기 · 체험",
          { view: 3, orders: [items, ...orders], ...clearBag },
          "m-primary",
          terms && privacy ? "" : "disabled",
        ),
      { view: fromBag ? 5 : 1 },
    );
  }
  if (view === 3) {
    const last = orders[0];
    return app(
      "주문 완료",
      `<div class="store-success"><span aria-hidden="true">✓</span>
        ${title("주문이 완료됐어요.")}${muted("체험 주문으로 실제 결제되지는 않았어요.")}</div>` +
        lineItems(last) +
        row("결제 금액", won(sum(last) + shipping)) +
        tap("주문 내역 보기", { view: 4 }) +
        link("쇼핑 계속하기", home),
    );
  }
  return app(
    "주문 조회",
    orders.length
      ? orders
          .map(
            (items, i) =>
              `<details class="store-order" ${i ? "" : "open"}>
            <summary>주문 ${orders.length - i} · 총 ${count(items)}개 <b>${won(sum(items) + shipping)}</b></summary>
            ${lineItems(items)}${totals(items, true)}
          </details>`,
          )
          .join("") + shopMore
      : title("아직 주문 내역이 없어요.") + tap("굿즈 둘러보기", home),
    home,
  );
}
