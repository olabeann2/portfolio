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
export default function jamfit({
  view = 0,
  area = 0,
  when = 0,
  fear = 0,
  panel = 0,
  person = 0,
  region = 1,
  hours = 2,
  theme = 0,
  sent = 0,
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
            ? "세 항목을 모두 입력했어요. 저장하면 검색에 표시돼요."
            : "입력한 내용만 저장할 수 있어요. 세 항목을 채우면 검색에 표시돼요.",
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
            ? "검색에 표시 · 동행을 찾는 사람이 내 프로필을 볼 수 있어요."
            : "검색에서 숨김 · 지역, 시간대, 공포 취향을 모두 입력해 주세요.",
        ) +
        tap("프로필 수정", { view: 3 }) +
        link("동행 찾기", { view: 0 }),
      { view: 0 },
    );
  if (view === 2)
    return app(
      name,
      box(avatar(person) + title(name) + muted(regions[r] + " · " + times[t]), "m-chat-person") +
        muted("이 대화는 상대에게 전송되지 않아요.") +
        (sent
          ? `<div class="m-bubble mine">안녕하세요! ${times[t]}에 ${regions[r]}에서 같이 방탈출 하실래요?</div><div class="m-bubble">좋아요! 어떤 테마 생각하고 계세요?</div>` +
            tap("다른 동행 찾기", { view: 0 })
          : tap(times[t] + "에 " + regions[r] + "에서 같이 하자고 제안하기", { sent: 1 })),
      { view: 1 },
    );
  if (view === 1)
    return app(
      "프로필",
      box(avatar(person) + `<div class="m-name">${tag(name, person)}</div>` + bio, "m-profile") +
        muted("선호 지역 · 시간대") +
        group(...[regions[r], times[t], fears[f]].map((x) => `<span class="m-chip">${x}</span>`)) +
        tap("1:1 채팅하기", { view: 2 }),
      { view: 0 },
    );
  const filters = [area, when, fear],
    keys = ["area", "when", "fear"];
  const results = people
    .map(([n, a, w, g], i) =>
      (area && area !== a + 1) || (when && when !== w + 1) || (fear && fear !== g + 1)
        ? ""
        : tap(
            avatar(i) +
              `<span><span class="m-name">${tag(n, i)}</span>${muted(regions[a] + " · " + times[w] + " · " + fears[g])}</span>`,
            { view: 1, person: i, sent: person === i ? sent : 0 },
            "m-person",
          ),
    )
    .join("");
  return app(
    "동행 찾기",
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
      (filters.some(Boolean) ? link("필터 초기화", { area: 0, when: 0, fear: 0, panel: 0 }) : ""),
    null,
    link("내 프로필", { view: 3 }),
  );
}
