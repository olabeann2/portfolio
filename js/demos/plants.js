import { app, tap, link, check, box, title, muted, hint } from "./ui.js?v=20261219";

const question = "식물을 어떤 방식으로 찾고 싶으세요?";
const methods = ["", "📷 사진으로 찾기", "🔍 이름으로 찾기"];
const sample = '<span role="img" class="mp-tree" aria-label="몬스테라 예시 사진"></span>';
const mine = (text) => '<div class="mp-mine">' + text + "</div>";
const bot = (text) =>
  '<div class="mp-person"><span class="mp-avatar" aria-hidden="true"></span>모식이</div><div class="mp-answer">' +
  text +
  "</div>";
const opt = (text, changes) => tap(text, changes, "mp-option");
const resetChat = { view: 3, method: 0, result: 0, decision: 0, query: "" };
const advice = "밝은 간접광이 드는 곳에 두고 흙이 마르면 물을 주세요.";
const guide = `몬스테라에 대해 설명드릴게요!
${sample}
<b>몬스테라</b>
Monstera deliciosa<br>
${advice}`;
const careGuide = `<details class="mp-care"><summary>관리법 자세히 보기</summary>swiss cheese plant · window plant · cut leaf philodendron · fruit salad plant
<b>🔍 한눈에 보기</b>
<ul><li>난이도 · 보통 (약간 잘 견딤)</li><li>빛 요구도 · 중간 광도 / 높은 광도</li><li>적정 온도 · 16~20℃</li><li>겨울 최저 온도 · 13℃ 이상</li><li>습도 · 70% 이상</li><li>냄새 · 약함</li><li>물주기<ul><li>봄 · 흙을 촉촉하게 유지 (과습 주의)</li><li>여름 · 흙을 촉촉하게 유지</li><li>가을 · 흙을 촉촉하게 유지</li><li>겨울 · 표면이 말랐을 때 충분히 관수</li></ul></li></ul>
<b>🌱 비료</b>비료를 보통 요구함 (봄·여름 2주 1회 수용성 비료)
<b>🪴 토양</b>산성 또는 중성 / 양질토·모래 토양
<b>🏡 잘 자라는 장소</b>
<ul><li>거실 창측 (150~300cm)</li><li>발코니 내측 (50~150cm)</li><li>발코니 창측 (0~50cm)</li></ul>
<b>⚠️ 조심할 점 (병해충)</b><ul><li>응애</li><li>깍지벌레</li><li>가정·온실 반입 시 해충 유입 주의</li></ul>
<b>💡 TMI POINT</b>몬스테라는 대형 관엽 덩굴식물로 최대 6~8m까지 자랄 수 있어요. 큰 잎의 구멍과 독특한 형태는 폭우와 바람을 견디는 데 도움을 줘요. 직사광선을 피하면 실내에서도 잘 자라요.</details>`;
function photoChat(blurred, saved) {
  const message = blurred
    ? "잎이 흐릿해서 어떤 식물인지 알기 어려워요. 밝은 곳에서 잎 모양이 잘 보이게 다시 찍어 주실래요?"
    : "<b>몬스테라</b>로 보여요. " + advice;
  const save = saved ? opt("내 식물 보기", { view: 1 }) : opt("내 식물에 추가", { view: 1, saved: 1 });
  return `<div class="m-app mp-chat mp-photo">
    <div class="m-top"><h3 tabindex="-1">모식이와 사진 상담</h3>${link("식물 검색", resetChat)}</div>
    <div class="mp-log" role="region" tabindex="0" aria-label="모식이와의 대화">
      ${mine('<span class="mp-snapshot' + (blurred ? " blurred" : "") + '">' + sample + "</span>이 식물은 어떻게 키워?")}
      ${bot("<div data-announce>" + message + "</div>" + (blurred ? "" : careGuide))}
    </div>
    <div class="mp-actions">
      ${blurred ? opt("다시 찍어 보내기", { blurred: 0 }) : save + opt("흐린 사진 보내기", { blurred: 1 })}
    </div>
  </div>`;
}

export default function plants({
  blurred = 0,
  view = 0,
  method = 0,
  result = 0,
  decision = 0,
  saved = 0,
  water = 0,
  query = "",
}) {
  if (view === 0) return photoChat(blurred, saved);
  if (view === 1)
    return app(
      "모두의 식물",
      '<div class="m-cactus">' +
        tap('<span class="sr-only">대화 시작</span>', { view: 0, blurred: 0 }, "m-cactus-start") +
        tap('<span class="sr-only">대화 목록</span>', { view: 2 }, "m-cactus-list") +
        "</div>" +
        tap("모식이에게 사진으로 묻기", { view: 0, blurred: 0 }) +
        link("식물 검색", resetChat) +
        title("내 식물 · " + saved) +
        (saved
          ? box(
              '<div class="mp-collection">' +
                sample +
                "<b>몬스테라</b></div>" +
                check(water ? "오늘 물주기 완료" : "오늘 물주기", "water", water) +
                link("관리법 다시 보기", { view: 3, method: 2, result: 1, decision: 0, query: "" }),
              "m-tasks",
            )
          : hint("모식이와 식물을 찾아 내 식물에 추가해 보세요.")) +
        link("대화 목록", { view: 2 }),
    );
  if (view === 2)
    return app(
      "대화 목록",
      tap(
        "식물을 검색하고 싶어" + muted(result ? "몬스테라" : methods[method] || "모식이와의 대화"),
        { view: 3 },
        "m-secondary",
      ) + tap("새 대화 시작", resetChat),
      { view: 1 },
    );
  const lookup =
    method === 1
      ? bot("찾고 싶은 식물의 사진을 보내 주세요.") +
        (!result ? opt(sample + "예시 사진 보내기", { result: 1, decision: 0 }) : "")
      : query
        ? mine('<span class="mp-query"></span>') +
          bot("같은 이름을 찾지 못했어요.<br>혹시 이 식물인가요?") +
          (!result ? opt("몬스테라", { result: 1, decision: 0 }) : "")
        : !result
          ? bot("어떤 식물을 찾고 있나요?") + opt("몬스테라", { result: 1, decision: 0 })
          : "";
  const add = decision
    ? mine(decision === 1 ? "응!" : "아니!") +
      bot(decision === 1 ? "몬스테라를 내 식물에 추가했어요." : "알겠어요. 식물은 추가하지 않았어요.") +
      (decision === 1 ? opt("내 식물 보기", { view: 1 }) : "") +
      opt("다시 찾기", resetChat)
    : saved
      ? bot("몬스테라는 내 식물에 있어요.") +
        opt("내 식물 보기", { view: 1 }) +
        opt("다시 찾기", resetChat)
      : bot("내 식물에 추가해드릴까요?") +
        opt("응!", { decision: 1, saved: 1 }) +
        opt("아니!", { decision: 2 });
  return (
    '<div class="m-app mp-chat"><h3 class="sr-only" tabindex="-1">모식이와 식물 검색</h3>' +
    tap(
      '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
      { view: 1 },
      "mp-close",
      'aria-label="대화 닫기"',
    ) +
    '<div class="mp-log" role="region" tabindex="0" aria-label="모식이와의 대화">' +
    mine("식물을 검색하고 싶어") +
    bot(question) +
    '<div class="mp-options">' +
    [1, 2].map((i) => opt(methods[i], { method: i, result: 0, decision: 0, query: "" })).join("") +
    "</div>" +
    (method ? '<div class="mp-request">' + mine(methods[method]) + lookup + "</div>" : "") +
    (result
      ? '<div class="mp-description" tabindex="-1">' +
        mine(method === 1 ? sample : "몬스테라") +
        bot(guide + careGuide) +
        '</div><div class="mp-decision">' +
        add +
        "</div>"
      : "") +
    "</div>" +
    (result
      ? '<button type="button" class="mp-down" aria-label="대화 맨 아래로" hidden>↓</button>'
      : "") +
    '<form class="mp-compose"><input type="text" maxlength="42" autocomplete="off" placeholder="' +
    (method === 2 && !result ? "식물 이름을 입력해 주세요" : "식물 이름으로 검색") +
    '" aria-label="식물 이름 입력"><button type="submit" aria-label="보내기" hidden>↑</button></form></div>'
  );
}

plants.bindStage = (stage, s, paint) => {
  const log = stage.querySelector(".mp-log");
  if (!log || !stage.querySelector("form")) return;
  const form = stage.querySelector("form"),
    field = form.querySelector("input"),
    send = form.querySelector("button"),
    down = stage.querySelector(".mp-down");
  const typed = stage.querySelector(".mp-query");
  if (typed) typed.textContent = s.query;
  field.oninput = () => (send.hidden = !field.value.trim());
  form.onsubmit = (e) => {
    e.preventDefault();
    const query = field.value.trim();
    if (!query) return;
    const found = /^(몬스테라(델리시오사)?|monstera(deliciosa)?)$/i.test(query.replace(/\s/g, ""));
    paint({ method: 2, result: +found, decision: 0, query: found ? "" : query });
  };
  const scroll = () => {
    if (s.decision || (s.query && !s.result)) log.scrollTop = log.scrollHeight;
    else if (s.result) log.scrollTop = stage.querySelector(".mp-description").offsetTop - 6;
    else if (s.method) log.scrollTop = Math.max(0, log.scrollHeight - log.clientHeight);
    if (down) down.hidden = log.scrollHeight - log.scrollTop - log.clientHeight < 45;
  };
  if (down) {
    down.onclick = () => {
      log.scrollTop = log.scrollHeight;
      stage.querySelector(".mp-decision button")?.focus({ preventScroll: true });
    };
    log.onscroll = () => (down.hidden = log.scrollHeight - log.scrollTop - log.clientHeight < 45);
  }
  const care = stage.querySelector(".mp-care");
  if (care)
    care.ontoggle = () => {
      if (down) down.hidden = log.scrollHeight - log.scrollTop - log.clientHeight < 45;
    };
  if (s.result && !s.decision) {
    stage.querySelector(".mp-description").setAttribute("data-next-focus", "");
  } else if (s.method === 2 && !s.query && !s.decision) {
    field.setAttribute("data-next-focus", "");
  } else if (s.method) {
    stage
      .querySelector(s.decision ? ".mp-decision button" : ".mp-request button")
      ?.setAttribute("data-next-focus", "");
  }
  scroll();
  const frame = window.requestAnimationFrame(scroll);
  return () => window.cancelAnimationFrame(frame);
};
