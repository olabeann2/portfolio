import { $, $$ } from "./dom.js";
export const names = {
  profile: "자기소개 · 임다빈 PM 포트폴리오",
  work: "프로젝트 · 임다빈 PM 포트폴리오",
  methods: "기획 자료 모아보기 · 임다빈 PM 포트폴리오",
  about: "경력·학력·수상 내역 · 임다빈 PM 포트폴리오",
  contact: "채용 제안 · 임다빈 PM 포트폴리오",
  pony: "렛츠런플레이 · 임다빈 PM 포트폴리오",
  jamfit: "잼핏 · 임다빈 PM 포트폴리오",
  plants: "모두의 식물 · 임다빈 PM 포트폴리오",
  away: "AWAY FÚTBOL · 임다빈 PM 포트폴리오",
  yonilog: "요니로그 · 임다빈 PM 포트폴리오",
  knowhow: "노하우집 · 임다빈 PM 포트폴리오",
  egrit: "Egrit · 임다빈 PM 포트폴리오",
  namane: "NAMANE Pay · 임다빈 PM 포트폴리오",
  store: "말마프렌즈 · 임다빈 PM 포트폴리오",
  reeltrip: "릴트립 · 임다빈 PM 포트폴리오",
  baseball: "승승야구 · 임다빈 PM 포트폴리오",
  more: "더 많은 프로젝트 · 임다빈 PM 포트폴리오",
};
export const shortName = (key) => names[key].split(" · 임다빈")[0];
export function preview(k) {
  $$("[data-scene]").forEach((a) => (a.hidden = a.dataset.scene !== k));
  $$("[data-choice]").forEach((a) => a.classList.toggle("selected", a.dataset.choice === k));
}
export function bindPreviews() {
  $$("[data-choice]").forEach((a) => {
    a.onpointerenter = (e) => {
      if (e.pointerType === "mouse") preview(a.dataset.choice);
    };
    a.onfocus = () => preview(a.dataset.choice);
  });
}
