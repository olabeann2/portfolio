import { app, box, choice, group, link, muted, title, tap, row, hint, won } from "./ui.js?v=20261219";

const trip = "성수에서 보내는 여유로운 오후";
const fee = 120000;
export default function reeltrip(state) {
  const { view = 0, noRoom = 0, sent = 0, route = 0 } = state;
  if (view === 0 || view >= 8) return explorer(state);
  const person =
    '<div class="m-mate"><span>준</span><div><b>준 메이트</b>' +
    muted("서울 · English") +
    "</div></div>";
  const details = box(
    title(trip) +
      muted("여행자 · 제이미　 /　미국") +
      person +
      (route
        ? muted(
            places
              .filter((p, i) => route & (1 << i))
              .map((p) => p.name)
              .join(" → "),
          )
        : "") +
      row("여행 날짜", "2026.12.21") +
      row("서울 현지 시각", "13:00 · 2명"),
    "m-trip",
  );
  if (view === 7)
    return app(
      "메이트 선택",
      muted("나의 메이트 여행") +
        title("함께할 메이트를 선택하세요.") +
        details +
        row("여행비", won(fee)) +
        tap("준 메이트 선택하기", { view: 1, noRoom: 0, sent: 0 }),
      { view: route ? 10 : 0 },
    );
  if (view === 1)
    return app(
      "예약 상세",
      title("메이트의 확정을 기다리고 있어요") +
        hint("메이트가 수수료를 결제하면 예약이 확정돼요.") +
        details +
        tap("메이트 화면에서 결제하기", { view: 2 }) +
        group(link("요청 철회", { view: 5 }), link("기한 초과 체험", { view: 6 })),
    );
  if (view === 2)
    return app(
      "예약 수락 · 메이트",
      title(trip) +
        person +
        box(row("총 여행비", won(fee)) + row("납부할 수수료 · 10%", won(fee * 0.1))) +
        hint("메이트가 현지 통화로 수수료를 납부해요.") +
        tap("12,000원 납부 · 체험", { view: 3 }),
      { view: 1 },
    );
  if (view === 3)
    return app(
      "예약 상세",
      title("예약 확정") +
        details +
        tap("메이트에게 일정·만남 문의", { view: 4 }) +
        muted("이 예약에 연결된 대화방") +
        group(choice("대화 있음", { noRoom: 0 }, !noRoom), choice("대화 없음", { noRoom: 1 }, noRoom)),
    );
  if (view === 4) {
    if (noRoom)
      return app(
        "채팅 목록",
        title("연결된 대화가 없어요.") +
          hint("같은 메이트와의 다른 여행 대화는 열리지 않아요.") +
          tap("예약 상세로 돌아가기", { view: 3 }),
        { view: 3 },
      );
    return app(
      "준 메이트",
      box(muted("함께할 여행") + title(trip) + muted("2026.12.21 · 13:00 · 예약 확정")) +
        hint("일정·금액 변경은 채팅만으로 적용되지 않아요.") +
        '<div class="m-bubble">안녕하세요! 여행 당일 만날 장소를 확인해 주세요.</div>' +
        (sent
          ? '<div class="m-bubble mine">네, 약속한 시간에 도착할게요.</div>' +
            link("예약 상세 보기", { view: 3 })
          : tap("“네, 약속한 시간에 도착할게요.” 보내기", { sent: 1 })),
      { view: 3 },
    );
  }
  return app(
    "예약 상세",
    title(view === 5 ? "예약 요청을 철회했어요." : "메이트 선택이 해제됐어요.") +
      hint(
        view === 5
          ? "수수료 납부 전에 여행자가 요청을 취소했어요."
          : "메이트의 수수료 납부 기한이 지났어요.",
      ) +
      tap("메이트 다시 선택하기", { view: 7 }),
  );
}

// Adapted from olabeann/reeltrip, B-01–03. Reuse the original review map, catalog,
// input contract and photo pin projection. The prototype never fetches visitor links.
const places = [
  {
    id: "forest",
    lat: 37.544625,
    lng: 127.0398444,
    locationNote: "서울숲 대표 위치 · 입구 위치 확인 필요",
    name: "서울숲",
    ko: "서울숲",
    type: "공원",
    area: "성수",
    address: "서울 성동구 뚝섬로 273",
    duration: 45,
    x: 185,
    y: 345,
    art: "park",
    photo: "park",
    verified: true,
  },
  {
    id: "cafe",
    lat: 37.542081,
    lng: 127.048347,
    locationNote: "사진 촬영 위치 · 매장 입구 확인 필요",
    name: "성수동 카페",
    ko: "성수동 카페 · 상호 확인 필요",
    type: "카페",
    area: "성수",
    address: "성수동 · 상세 주소 확인 필요",
    duration: 45,
    x: 320,
    y: 240,
    art: "cafe",
    photo: "cafe",
    verified: true,
  },
  {
    id: "shop",
    lat: 37.547097,
    lng: 127.040925,
    locationNote: "사진 촬영 위치 · 매장 입구 확인 필요",
    name: "성수동 카메라 상점",
    ko: "성수동 카메라 상점 · 상호 확인 필요",
    type: "쇼핑",
    area: "성수",
    address: "성수동 · 상세 주소 확인 필요",
    duration: 50,
    x: 410,
    y: 330,
    art: "shop",
    photo: "shop",
    verified: true,
  },
  {
    id: "food",
    name: "광장시장 먹거리",
    ko: "광장시장 · 점포 확인 필요",
    type: "맛집",
    area: "종로",
    address: "광장시장 일대 · 방문 점포 확인 필요",
    duration: 60,
    x: 350,
    y: 430,
    art: "food",
    photo: "food",
    verified: false,
  },
];
function locationOnMap(p) {
  if (!p.verified || !Number.isFinite(p.lat) || !Number.isFinite(p.lng)) return null;
  const scale = 256 * Math.pow(2, 16),
    merc = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
  const x = 320 + ((p.lng - 127.044) / 360) * scale,
    y = 300 - ((merc(p.lat) - merc(37.5446)) / (2 * Math.PI)) * scale - 110;
  return x > 25 && x < 615 && y > 25 && y < 420 ? { x: (x / 640) * 100, y: (y / 490) * 100 } : null;
}

const linkIcon =
  '<path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>';
const symbol = (path) =>
  '<svg viewBox="0 0 24 24" fill="none" width="21" height="21" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  path +
  "</svg>";
function importCard() {
  return `<div class="import-card action-import"><div class="import-heading"><span class="import-icon">${symbol(linkIcon)}</span><div><h4>영상 속 그곳,<br>여행으로!</h4><p class="import-subtext">마음에 든 영상 링크로 여행을 시작해요</p></div></div><form id="extract-form" novalidate><label class="sr-only" for="video-url">유튜브 쇼츠 또는 인스타그램 릴스 링크</label><div class="import-input-row"><input id="video-url" type="url" inputmode="url" autocomplete="off" autocapitalize="none" spellcheck="false" aria-describedby="url-error" placeholder="링크를 입력해주세요!" maxlength="2048"><button class="import-search btn light small" data-entry="check" type="submit">확인하기</button></div><p id="url-error" class="error" role="alert"></p></form></div>`;
}
function supported(url) {
  const ok =
    url &&
    url.protocol === "https:" &&
    ((["youtube.com", "www.youtube.com", "m.youtube.com"].includes(url.hostname) &&
      /^\/shorts\/[A-Za-z0-9_-]+\/?$/.test(url.pathname)) ||
      (["instagram.com", "www.instagram.com"].includes(url.hostname) &&
        /^\/reels?\/[A-Za-z0-9_-]+\/?$/.test(url.pathname)));
  return !!ok && !url.username && !url.password && !url.port && url.href.length <= 2048;
}
const bookIcon = symbol('<path d="M6 3h12v18l-6-4-6 4Z"/>');
const photo = (p) => '<span class="rt-shot rt-' + p.photo + '" aria-hidden="true"></span>';
const defaultStops = places.map((p, i) => (locationOnMap(p) ? i : -1)).filter((i) => i >= 0);
function mapImage({ pin = 0 }) {
  return (
    '<div class="review-map-image" role="group" aria-label="성수동 지도 위 장소 사진 핀">' +
    places
      .map((p, i) => {
        const pos = locationOnMap(p);
        if (!pos) return "";
        return tap(
          photo(p) + "<b>" + (i + 1) + "</b>",
          { pin: i },
          "review-photo-pin" + (pin === i ? " active" : ""),
          `style="left:${pos.x}%;top:${Math.max(14, pos.y)}%" aria-label="지도에서 ${p.name} 선택" aria-pressed="${pin === i}"`,
        );
      })
      .join("") +
    '</div><div class="rt-credit">Google Maps · 지도 데이터 ©2026 TMap Mobility</div>'
  );
}
function poiCards({ saved = 0, pin = 0 }, board = false) {
  return places
    .map((p, i) => {
      const exists = !!(saved & (1 << i)),
        located = !!locationOnMap(p);
      if (board && !exists) return "";
      const txt =
        '<span class="rt-entry"><b>' + (i + 1) + ". " + p.name + "</b>" + muted(p.address) + "</span>";
      return (
        '<div class="rt-place-card ' +
        (pin === i && !board ? "focused" : "") +
        '">' +
        (located && !board
          ? tap(
              photo(p) + txt,
              { pin: i },
              "rt-place-select",
              'aria-label="지도에서 ' + p.name + ' 보기"',
            )
          : '<div class="rt-place-select">' + photo(p) + txt + "</div>") +
        (located
          ? tap(
              bookIcon,
              { saved: saved ^ (1 << i) },
              "rt-bookmark",
              'aria-pressed="' +
                exists +
                '" aria-label="' +
                p.name +
                (exists ? " 저장 해제" : " 장소 저장") +
                '"',
            )
          : muted("위치 미확인")) +
        "</div>"
      );
    })
    .join("");
}
function explorer(state) {
  const { view = 0, saved = 0, pin = 0 } = state;
  const n = defaultStops.filter((i) => saved & (1 << i)).length;
  if (view === 0)
    return app(
      '<span class="rt-logo" role="img" aria-label="릴트립"></span>',
      importCard() +
        tap("성수 예시로 바로 시작", { view: 8, source: "", pin: 0 }, "m-secondary") +
        hint(
          "유튜브 쇼츠 또는 인스타그램 릴스 주소를 입력해 보세요. 링크 형식을 확인하면 성수 예시 장소가 표시돼요.",
        ) +
        link("메이트 예약 체험하기", { view: 7, route: 0 }),
      null,
      link("저장한 장소 " + n, { view: 10, from: 0 }),
    );
  if (view === 8)
    return app(
      "영상 속 장소 찾기",
      '<div class="rt-steps">' +
        symbol(linkIcon) +
        title("영상에 나온 이름과 위치를 찾고 있어요.") +
        '<div class="rt-meter"></div>' +
        "<div>✓　링크 형식 확인 완료</div><b>②　영상 속 장소 탐색 중</b><div>③　장소 이름과 지점 확인</div></div>" +
        tap("지도 바로 보기", { view: 9 }),
      { view: 0 },
    );
  if (view === 9)
    return app(
      "발견한 장소 " + places.length + "곳",
      '<div class="rt-origin">' +
        symbol(linkIcon) +
        "<span></span></div>" +
        mapImage(state) +
        '<div class="rt-notice" data-announce>' +
        places[pin].name +
        " · " +
        places[pin].locationNote +
        "</div>" +
        '<div class="rt-results">' +
        poiCards(state) +
        "</div>" +
        tap("저장한 장소 보기 · " + n, { view: 10, from: 9 }) +
        link("다시 검색하기", { view: 0 }),
      { view: 0 },
    );
  return app(
    "저장한 장소",
    n
      ? '<div class="rt-results">' +
          poiCards(state, true) +
          "</div>" +
          tap("이 장소로 메이트 찾기", { view: 7, route: saved }) +
          link("지도에서 더 고르기", { view: 9 })
      : title("저장한 장소가 없어요.") +
          hint("지도 아래 장소 카드에서 북마크를 눌러 저장해 보세요.") +
          tap("장소 찾기", { view: state.from === 9 ? 9 : 0 }),
    { view: state.from === 9 ? 9 : 0 },
  );
}
reeltrip.bindStage = (stage, s, paint) => {
  if (s.view === 8) {
    const timer = window.setTimeout(() => paint({ view: 9 }), 1250);
    return () => window.clearTimeout(timer);
  }
  if (s.view === 9)
    stage.querySelector(".rt-origin span").textContent = s.source || "성수의 카페와 산책 · 예시";
  const form = stage.querySelector("#extract-form");
  if (!form) return;
  const input = form.querySelector("input"),
    error = form.querySelector("#url-error");
  input.value = s.source || "";
  input.oninput = () => {
    error.textContent = "";
    input.removeAttribute("aria-invalid");
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    let url;
    try {
      url = new URL(input.value.trim());
    } catch {}
    if (!supported(url)) {
      error.textContent = "공개된 유튜브 쇼츠 또는 인스타그램 릴스의 https 링크를 입력하세요.";
      input.setAttribute("aria-invalid", "true");
      input.focus();
      return;
    }
    paint({ view: 8, source: url.href, pin: 0 });
  };
};
