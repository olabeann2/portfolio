import { conversation, bindConversation } from "./conversation.js?v=8a9f082b";
import { app, box, choice, group, link, muted, title, tap, hint } from "./ui.js?v=20261219";

const regions = ["홍대", "강남", "신촌"],
  times = ["주말 낮", "주말 저녁", "평일 저녁"],
  fears = ["공포 제외", "공포 선호"];
const people = [
  ["행복한귀뚜라미", 0, 0, 0, "100방+", "스토리를 좋아하는 쫄이에요! 끝나고 같이 밥도 먹어요."],
  ["도망", 1, 1, 1, "17방", "긴장감 있는 테마를 좋아해요. 이번 주말 같이 가실 분!"],
  ["하얀", 0, 1, 0, "53방", "문제 푸는 것도 힌트 쓰는 것도 좋아해요. 편하게 연락 주세요."],
  ["자물쇠", 2, 2, 1, "32방", "퇴근 후 공포 테마 한 판 어때요? 장치에 강한 편이에요."],
];
const avatar = (id) =>
  `<span aria-hidden="true" class="m-avatar av-${id}">${id === 3 ? "자" : ""}</span>`;
const fields = [
  ["지역", regions],
  ["시간대", times],
  ["공포 취향", fears],
];
const tag = (name, id) =>
  `<b>${name} <i class="m-verified" aria-label="본인인증">✓</i></b><span class="m-rank">${people[id][4]}</span>`;
function options(key, value, labels, empty) {
  return group(...[empty, ...labels].map((t, i) => choice(t, { [key]: i }, i === value)));
}
// Keep the two experiences independent when comparing the old and new flows.
const posts = [
  [
    "검은마법사 하실 분 구해요!",
    "검은 마법사",
    "12월 28일",
    "시간 무관",
    "1 / 3인",
    "강남에서 검은 마법사 같이 하실 분 있나요? 가능하신 시간대를 댓글로 남겨 주세요.",
    "방탈출 초보",
  ],
  [
    "이번 주말에 같이 탈출해요!",
    "환생시험",
    "1월 12일",
    "오후 2시",
    "1 / 3인",
    "이번 주말에 환생시험 같이 하실 두 분 구해요. 처음 오시는 분도 환영해요!",
    "열쇠지기",
  ],
  [
    "조각모음 한 분 더 모십니다",
    "조각모음",
    "1월 16일",
    "오후 6시",
    "3 / 4인",
    "한 자리가 비었어요. 함께하실 분은 댓글 남겨 주세요!",
    "탈출왕",
  ],
];
function board({ post = -1, myPost, comments = {} }) {
  if (post === -2)
    return app(
      myPost ? "모집글 수정" : "모집글 쓰기",
      '<form class="jf-write"><label>제목<input name="subject" required maxlength="45" placeholder="어떤 동행을 찾으세요?"></label><label>내용<textarea required name="body" maxlength="300" rows="5" placeholder="테마, 일시, 모집 인원을 적어 주세요."></textarea></label><button class="m-primary" type="submit">저장</button></form>',
      { post: -1 },
    );
  if (post === -1) {
    const item = (i, title, info) =>
      tap(
        (i === 3 ? "" : '<span class="jf-cover jf-cover-' + i + '" aria-hidden="true"></span>') +
          "<span><strong>" +
          title +
          "</strong>" +
          info +
          "</span>",
        { post: i },
        "jf-post",
      );
    return app(
      "우리 함께 탈출해요!",
      (myPost
        ? item(3, "<span data-subject></span>", muted("내 모집글 · 댓글 " + (comments[3]?.length || 0)))
        : "") +
        posts
          .map(([label, game, date, time, party], i) =>
            item(i, label, muted(game) + muted(date + " · " + time) + muted(party)),
          )
          .join(""),
      null,
      tap(myPost ? "내 모집글 수정" : "＋ 모집글 쓰기", { post: -2 }, "jf-add-post"),
    );
  }
  const [subject, game, date, time, party, body, host] = posts[post] || [
    "<span data-subject></span>",
    "",
    "",
    "",
    "",
    "<span data-post-body></span>",
    "나",
  ];
  return app(
    "모집글 상세",
    '<div class="jf-subject"><span>모집중</span>' +
      title(subject) +
      "</div>" +
      '<div class="jf-author"><span aria-hidden="true">' +
      host[0] +
      "</span>" +
      host +
      "</div>" +
      (game
        ? '<dl class="jf-facts"><dt>날짜</dt><dd>' +
          date +
          "</dd><dt>시간</dt><dd>" +
          time +
          "</dd><dt>모집인원</dt><dd>" +
          party +
          "</dd></dl>"
        : "") +
      '<p class="jf-body">' +
      body +
      "</p>" +
      (game
        ? '<div class="jf-theme"><span class="jf-cover jf-cover-' +
          post +
          '" aria-hidden="true"></span><b>' +
          game +
          "</b></div>"
        : "") +
      '<div class="jf-comments"><b>댓글 <em>' +
      (comments[post]?.length || 0) +
      '</em></b><div role="log"></div></div>' +
      '<form class="dm-form jf-comment"><input name="comment" aria-label="댓글" required maxlength="140" autocomplete="off" placeholder="댓글을 입력해주세요"><button type="submit" class="m-primary">등록</button></form>',
    { post: -1 },
  );
}

function bindBoard(stage, state, paint) {
  const { post = -1, comments = {}, myPost } = state;
  // User text is written only to text nodes and stays in this demo.
  const subject = stage.querySelector("[data-subject]"),
    body = stage.querySelector("[data-post-body]");
  if (subject) subject.textContent = myPost.subject;
  if (body) body.textContent = myPost.body;
  const writer = stage.querySelector(".jf-write");
  if (writer) {
    if (myPost) {
      writer.elements.subject.value = myPost.subject;
      writer.elements.body.value = myPost.body;
    }
    writer.onsubmit = (e) => {
      e.preventDefault();
      const subject = writer.elements.subject.value.trim(),
        body = writer.elements.body.value.trim();
      if (!subject || !body) return writer.elements[!subject ? "subject" : "body"].focus();
      paint({ post: 3, myPost: { subject, body } });
    };
    return;
  }
  const form = stage.querySelector(".jf-comment");
  if (!form) return;
  const log = stage.querySelector('[role="log"]');
  const drawComment = (message) => {
    const el = document.createElement("p");
    el.textContent = "나 · " + message;
    log.append(el);
    log.scrollTop = log.scrollHeight;
  };
  (comments[post] || []).forEach(drawComment);
  form.onsubmit = (e) => {
    e.preventDefault();
    const field = form.elements.comment;
    const message = field.value.trim();
    if (!message) return field.focus();
    const updated = [...(comments[post] || []), message];
    comments[post] = updated;
    state.comments = comments;
    drawComment(message);
    stage.querySelector(".jf-comments em").textContent = updated.length;
    field.value = "";
    field.focus();
  };
}

export default function jamfit(state) {
  const before = !!state.before;
  const compare =
    '<div class="jf-switch" role="group" aria-label="동행 찾기 개편 전후">' +
    choice("개편 전 · 게시판", { before: 1 }, before, "jf-option") +
    choice("개편 후 · 프로필", { before: 0 }, !before, "jf-option") +
    "</div>";
  return compare + (before ? board(state) : profiles(state));
}

function profiles({
  view = 0,
  area = 0,
  when = 0,
  fear = 0,
  panel = 0,
  person = 0,
  region = 1,
  hours = 2,
  theme = 0,
  threads = {},
  keyword = "",
  fromChats = 0,
  fromList = 0,
  savedRegion = 1,
  savedHours = 2,
  savedTheme = 0,
}) {
  const [name, r, t, f, , bio] = people[person];
  const visible = region && hours && theme;
  if (view === 3)
    return app(
      "내 동행 프로필",
      fields
        .map(
          ([label, labels], i) =>
            muted(label) +
            options(["region", "hours", "theme"][i], [region, hours, theme][i], labels, "미입력"),
        )
        .join("") +
        hint(
          visible
            ? "저장하면 동행 찾기에 프로필이 공개돼요."
            : "비어 있는 항목을 채우기 전까지는 나만 볼 수 있어요.",
        ) +
        tap("프로필 저장", { view: 4, savedRegion: region, savedHours: hours, savedTheme: theme }),
      { view: 0, region: savedRegion, hours: savedHours, theme: savedTheme },
    );
  if (view === 4)
    return app(
      "내 동행 프로필",
      title("프로필을 저장했어요.") +
        box(
          title("방탈출 새싹") +
            muted(
              [regions[region - 1], times[hours - 1], fears[theme - 1]].filter(Boolean).join(" · ") ||
                "아직 입력한 정보가 없어요.",
            ),
          "m-profile",
        ) +
        hint(
          visible
            ? "동행 찾기에 프로필을 공개했어요."
            : "나만 보기 · 빈 항목을 채우면 동행 찾기에 공개돼요.",
        ) +
        tap("프로필 수정", { view: 3 }) +
        link("동행 찾기", { view: 0 }),
      { view: 0 },
    );
  if (view === 5) {
    const chats = people
      .map(([n], i) =>
        threads[i]?.length
          ? tap(
              avatar(i) +
                "<span><strong>" +
                n +
                '</strong><span class="m-muted dm-preview" data-preview="' +
                i +
                '"></span></span>',
              { view: 2, person: i, fromChats: 1, fromList: 0 },
              "m-person",
            )
          : "",
      )
      .join("");
    return app("채팅", chats || muted("아직 대화가 없어요.") + tap("동행 찾기", { view: 0 }), {
      view: 0,
    });
  }
  if (view === 2)
    return app(
      name,
      '<div class="m-mate">' +
        avatar(person) +
        "<div><b>" +
        regions[r] +
        " · " +
        times[t] +
        "</b>" +
        muted(fears[f]) +
        "</div></div>" +
        conversation(),
      { view: fromChats ? 5 : fromList ? 0 : 1 },
      link("동행 찾기", { view: 0 }),
    );
  if (view === 1)
    return app(
      "프로필",
      box(avatar(person) + `<div class="m-name">${tag(name, person)}</div>` + bio, "m-profile") +
        muted("선호 지역 · 시간대") +
        group(...[regions[r], times[t], fears[f]].map((x) => `<span class="m-chip">${x}</span>`)) +
        tap(threads[person]?.length ? "대화 이어가기" : "1:1 채팅하기", {
          view: 2,
          fromChats: 0,
          fromList: 0,
        }),
      { view: 0 },
    );
  const filters = [area, when, fear],
    keys = ["area", "when", "fear"];
  const results = people
    .map(([n, a, w, g], i) =>
      (area && area !== a + 1) ||
      (when && when !== w + 1) ||
      (fear && fear !== g + 1) ||
      !keyword
        .split(/\s+/)
        .every((word) => [n, regions[a], times[w], fears[g], people[i][5]].join(" ").includes(word))
        ? ""
        : '<div class="jf-match">' +
          tap(
            avatar(i) +
              `<span><span class="m-name">${tag(n, i)}</span>${muted(regions[a] + " · " + times[w] + " · " + fears[g])}</span>`,
            { view: 1, person: i, panel: 0 },
            "m-person",
          ) +
          tap(
            '<svg viewBox="0 0 24 24" aria-hidden="true" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17a9 9 0 1 1 4 3l-5 1z"/><path d="M8 12h.2m3.7 0h.2m3.7 0h.2" stroke-width="2.6"/></svg>',
            { view: 2, person: i, fromList: 1, fromChats: 0, panel: 0 },
            "jf-chat",
            `aria-label="${n}님과 1:1 채팅하기"`,
          ) +
          "</div>",
    )
    .join("");
  return app(
    "동행 찾기",
    '<form class="dm-form jf-search"><input type="search" aria-label="동행 검색" autocomplete="off" maxlength="44" placeholder="지역, 시간대, 닉네임 검색"><button type="submit" class="m-primary">검색</button></form>' +
      group(
        ...fields.map(([label, list], i) =>
          choice(
            list[filters[i] - 1] || label,
            { panel: panel === i + 1 ? 0 : i + 1 },
            panel === i + 1 || filters[i],
            "m-filter",
          ),
        ),
      ) +
      (panel ? options(keys[panel - 1], filters[panel - 1], fields[panel - 1][1], "전체") : "") +
      (results || hint("이 조건에 맞는 동행이 없어요. 다른 조건을 골라 보세요.")) +
      (keyword || filters.some(Boolean)
        ? link("검색 조건 초기화", { area: 0, when: 0, fear: 0, panel: 0, keyword: "" })
        : ""),
    null,
    link("채팅", { view: 5 }) + link("내 프로필", { view: 3 }),
  );
}

jamfit.bindStage = (stage, state, paint) => {
  if (state.before) return bindBoard(stage, state, paint);
  if (state.view === 2) {
    const [, r, t, f] = people[state.person];
    return bindConversation(stage, state, state.person, {
      suggestion: times[t] + "에 " + regions[r] + "에서 같이 방탈출 하실래요?",
      reply: f ? "좋아요! 공포 테마는 어떠세요?" : "좋아요! 스토리 위주로 골라볼까요?",
    });
  }
  for (const el of stage.querySelectorAll("[data-preview]")) {
    el.textContent = state.threads[el.dataset.preview].at(-1).text;
  }
  const form = stage.querySelector(".jf-search");
  if (!form) return;
  const field = form.querySelector("input");
  field.value = state.keyword || "";
  form.onsubmit = (event) => {
    event.preventDefault();
    paint({ keyword: field.value.trim(), panel: 0 });
  };
  field.onsearch = () => {
    if (!field.value && state.keyword) paint({ keyword: "" });
  };
};
