import { app, box, choices, link, muted, title, tap, row, won, counter } from "./ui.js?v=20261219";
import { conversation, bindConversation } from "./conversation.js?v=8a9f082b";

const trip = "성수에서 보내는 여유로운 오후";
const dates = ["12.26 (토)", "12.27 (일)"];
const fee = 120000;
const mate =
  '<div class="m-mate"><span>준</span><div><b>준 메이트</b>' + muted("서울 · English") + "</div></div>";

export default function reeltrip(state) {
  const { view = 0, route = [], date = 0, people = 2 } = state;
  if (view === 0 || view >= 9) return explorer(state);
  const stops = route.map((i) => places[i].name).join(" → ");
  const dateLabel = dates[date] + " · 13:00";
  const details = box(
    title(trip) +
      muted(stops) +
      mate +
      row("서울 현지 시각", dateLabel) +
      row("함께하는 인원", people + "명") +
      row("여행비", won(fee)),
    "m-trip",
  );
  if (view === 7)
    return app(
      "메이트 여행 신청",
      box(mate + title(trip) + muted(stops), "m-trip") +
        row("여행 날짜", "오후 1시 시작") +
        choices(dates, "date", date) +
        row("함께하는 인원", counter("people", people, 1, 4, "명")) +
        row("여행비", won(fee)) +
        tap("준 메이트에게 예약 요청", { view: 1 }),
      { view: 10 },
    );
  if (view === 1)
    return app(
      "예약 상세",
      "<div data-announce>" +
        title("예약 확정 대기") +
        muted("준 메이트가 요청을 확인하고 있어요.") +
        "</div>" +
        details +
        link("요청 철회", { view: 7 }),
    );
  if (view === 3)
    return app(
      "예약 상세",
      "<div data-announce>" +
        title("예약이 확정됐어요.") +
        "</div>" +
        details +
        tap("메이트에게 일정·만남 문의", { view: 4 }),
      { view: 10 },
    );
  return app(
    "준 메이트",
    box(title(trip) + muted(dateLabel + " · 예약 확정") + muted(stops)) + conversation(),
    { view: 3 },
  );
}

// Adapted from olabeann/reeltrip, B-01–03. Reuse the original review map, catalog,
// input contract and photo pin projection. The prototype never fetches visitor links.
const places = [
  { name: "서울숲", address: "서울 성동구 뚝섬로 273", lat: 37.544625, lng: 127.0398444, photo: "park" },
  { name: "성수동 카페", address: "성수동 · 카페", lat: 37.542081, lng: 127.048347, photo: "cafe" },
  {
    name: "성수동 카메라 상점",
    address: "성수동 · 쇼핑",
    lat: 37.547097,
    lng: 127.040925,
    photo: "shop",
  },
];
function locationOnMap(p) {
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
  return `<div class="import-card action-import"><div class="import-heading"><span class="import-icon">${symbol(linkIcon)}</span><div><h4>영상 속 그곳,<br>여행으로!</h4><p class="import-subtext">유튜브 쇼츠나 인스타그램 릴스 링크를 넣어 주세요.</p></div></div><form id="extract-form" novalidate><label class="sr-only" for="video-url">유튜브 쇼츠 또는 인스타그램 릴스 링크</label><div class="import-input-row"><input id="video-url" type="url" inputmode="url" autocomplete="off" autocapitalize="none" spellcheck="false" aria-describedby="url-error" placeholder="영상 링크 붙여넣기" maxlength="2048"><button class="import-search btn light small" data-entry="check" type="submit">장소 찾기</button></div><p id="url-error" class="error" role="alert"></p></form></div>`;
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
function poiCards({ saved = [], pin = 0 }, board = false) {
  return (board ? saved : places.map((_, i) => i))
    .map((i, index) => {
      const place = places[i],
        exists = saved.includes(i);
      const content =
        photo(place) +
        '<span class="rt-entry"><b>' +
        (index + 1) +
        ". " +
        place.name +
        "</b>" +
        muted(place.address) +
        "</span>";
      const toggle = exists ? saved.filter((n) => n !== i) : [...saved, i];
      return (
        '<div class="rt-place-card ' +
        (pin === i && !board ? "focused" : "") +
        '">' +
        (board
          ? '<div class="rt-place-select">' + content + "</div>"
          : tap(
              content,
              { pin: i },
              "rt-place-select",
              'aria-label="지도에서 ' + place.name + ' 보기"',
            )) +
        tap(
          bookIcon,
          { pin: i, saved: toggle },
          "rt-bookmark",
          'aria-pressed="' +
            exists +
            '" aria-label="' +
            place.name +
            (exists ? " 저장 해제" : " 장소 저장") +
            '"',
        ) +
        "</div>"
      );
    })
    .join("");
}
function explorer(state) {
  const { view = 0, saved = [], pin = 0, confirmed = 0 } = state;
  const n = saved.length;
  const myTrip = confirmed ? tap("내 예약 보기", { view: 3 }) : "";
  if (view === 0)
    return app(
      '<span class="rt-logo" role="img" aria-label="릴트립"></span>',
      importCard() +
        tap(
          photo(places[0]) +
            "<span>성수 산책 코스" +
            muted("예시 지도 바로 보기") +
            '</span><b aria-hidden="true">→</b>',
          { view: 9, source: "", pin: 0 },
          "rt-sample",
        ) +
        myTrip,
      null,
      link("저장한 장소 " + n, { view: 10, from: 0 }),
    );
  if (view === 9)
    return app(
      "성수 예시 코스 · " + places.length + "곳",
      mapImage(state) +
        '<div class="rt-results">' +
        poiCards(state) +
        "</div>" +
        '<span class="sr-only" data-announce>' +
        places[pin].name +
        " · 저장한 장소 " +
        n +
        "곳</span>" +
        (n
          ? tap("저장한 장소 보기 · " + n, { view: 10, from: 9 })
          : tap(places[pin].name + " 저장", { pin, saved: [pin] })),
      { view: 0 },
    );
  return app(
    "저장한 장소",
    (n
      ? '<div class="rt-results">' + poiCards(state, true) + "</div>"
      : muted("저장한 장소가 없어요.")) +
      (confirmed ? myTrip : n ? tap("이 코스로 메이트 여행 신청", { view: 7, route: saved }) : "") +
      tap("지도에서 장소 고르기", { view: 9 }, "m-secondary"),
    { view: state.from === 9 ? 9 : 0 },
  );
}
reeltrip.bindStage = (stage, s, paint) => {
  if (s.view === 1) {
    // The mate's response is local to this example. Leaving the request cancels it.
    const timer = window.setTimeout(() => paint({ view: 3, confirmed: 1 }, null, false, true), 3500);
    return () => window.clearTimeout(timer);
  }
  if (s.view === 4) {
    const first = places[s.route[0]].name;
    return bindConversation(stage, s, "mate", {
      greeting: "안녕하세요! 첫 코스는 " + first + "입니다. 오후 1시에 만나요.",
      suggestion: "어디에서 만나면 될까요?",
      reply: first + " 입구에서 기다릴게요. 도착하시면 메시지 주세요!",
    });
  }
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
    paint({ view: 9, source: url.href, pin: 0 });
  };
};
