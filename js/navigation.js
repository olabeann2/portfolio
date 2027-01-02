import { initAwards } from "./awards.js?v=35d63b41";
import { $, $$, flash } from "./dom.js";
import { names, shortName, preview } from "./projects.js?v=7eb94628";
import { createViewer } from "./viewer.js?v=3e518ad7";
import { initContact } from "./contact.js?v=bb9508be";

export function initNavigation() {
  const selectProject = initContact();
  const showAward = initAwards();
  const { dlg, view, closeView } = createViewer(remember);
  const pages = $$("main[data-page]"),
    landing = $("#profile"),
    career = $("#about"),
    header = $("header");
  const byID = (id) => document.getElementById(id);
  const sectionNav = $$(".local-links nav a"),
    frontNav = $$(".global-links nav a, .pitch-nav");
  let current = landing,
    filter = 0,
    origin = null,
    observedHash = "",
    scrollFrame;
  let currentSections = [];
  function setFilter(i) {
    const buttons = $$("[data-filter]");
    filter = i;
    buttons.forEach((el, k) => el.setAttribute("aria-pressed", String(i === k)));
    let n = 0;
    for (const row of $$("[data-kind]")) {
      row.hidden = i !== 0 && Number(row.dataset.kind) !== i;
      if (!row.hidden) n++;
    }
    $(".material-count").textContent = buttons[i].textContent.trim() + " " + n + "건";
  }
  $$("[data-filter]").forEach(
    (btn) =>
      (btn.onclick = () => {
        setFilter(+btn.dataset.filter);
        remember(btn);
        highlight();
      }),
  );
  function highlight() {
    header.classList.toggle("scrolled", scrollY > 4);
    if (!currentSections.length) return;
    let active = null;
    const offset = header.offsetHeight + Math.min(155, innerHeight * 0.24);
    for (const [el, anchor] of currentSections)
      if (el.getBoundingClientRect().top <= offset) active = anchor;
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 3 && scrollY > 0)
      active = currentSections.at(-1)?.[1];
    for (const link of sectionNav) {
      if (link === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }
  function refreshNav(page) {
    const extra = page.id === "more";
    const detail = page.matches(".detail") || extra;
    // Global navigation follows the current page. Only case studies track scroll position.
    const active = page.id === "award-reader" ? career : page;
    for (const link of frontNav) {
      if (link.hash === "#" + active.id) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
    currentSections = [];
    for (const link of sectionNav) link.removeAttribute("aria-current");
    $(".global-links").hidden = detail;
    $(".local-links").hidden = !detail;
    header.classList.toggle("detail-nav", detail && !extra);
    $(".local-links nav").hidden = extra;
    const loc = $(".local-links [data-return]");
    const where = extra ? "others" : origin?.area || "work";
    loc.href = "#" + where;
    loc.querySelector("span").textContent = where === "methods" ? "자료 목록" : "목록";
    loc.setAttribute(
      "aria-label",
      where === "methods"
        ? "기획 자료 목록으로 돌아가기"
        : extra
          ? "더 많은 프로젝트 목록으로 돌아가기"
          : "프로젝트 목록으로 돌아가기",
    );
    if (detail) {
      $(".here").textContent = shortName(page.id);
      $(".here").href = "#" + page.id;
      const back = page.querySelector(".listlink");
      if (back) {
        back.href = "#" + where;
        back.querySelector("span").textContent =
          where === "methods" ? "기획 자료 목록" : "프로젝트 목록";
      }
    }
    if (detail && !extra) {
      const isJamfit = page.id === "jamfit";
      $(".mast").classList.toggle("jf-nav", isJamfit);
      const gameLink = sectionNav.find((link) => link.dataset.section === "-game");
      gameLink.hidden = !isJamfit;
      for (const a of sectionNav) {
        if (a !== gameLink) a.href = "#" + page.id + a.dataset.section;
      }
      sectionNav[1].textContent = "체험";
      currentSections = [
        [page, sectionNav[0]],
        [byID(page.id + "-demo"), sectionNav[1]],
        [byID(page.id + "-process"), sectionNav[2]],
        [byID(page.id + "-evidence"), sectionNav[3]],
      ];
      // AWAY pairs a full-width editor with its preview after the planning section.
      const separate = page.id === "away";
      if (separate) {
        [currentSections[1], currentSections[2]] = [currentSections[2], currentSections[1]];
        if (sectionNav[2].nextElementSibling !== sectionNav[1]) sectionNav[2].after(sectionNav[1]);
      } else if (sectionNav[1].nextElementSibling !== sectionNav[2]) {
        sectionNav[2].before(sectionNav[1]);
      }
      const together = !separate && matchMedia("(min-width:851px)").matches;
      if (isJamfit) currentSections.push([byID("jamfit-game"), gameLink]);
      if (together || isJamfit) currentSections.splice(1, 1);
      sectionNav[1].hidden = together || isJamfit;
      sectionNav[0].textContent = together ? "개요·체험" : "개요";
      if (matchMedia("(max-width:340px)").matches && where === "methods") {
        loc.querySelector("span").textContent = "목록";
      }
    }
  }
  const focusables = $$("a,button:not([data-set]),input,video");
  // Preserve the active filter, scroll offset and keyboard focus for Back and Forward.
  function remember(trigger) {
    const state = history.state || {};
    const mark = trigger ? focusables.indexOf(trigger) : state.mark;
    history.replaceState(
      { ...state, mark, filter, y: Math.round(scrollY), width: innerWidth, origin },
      "",
    );
  }
  function jump(target, options = {}) {
    const { restore = false, moveFocus = true } = options;
    const state = history.state || {};
    const page = target.closest("main[data-page]") || landing;
    if (dlg.open) closeView();
    observedHash = location.hash;
    origin = state.origin || null;
    setFilter(state.filter || 0);
    if (origin?.area === "methods" && target.id === "knowhow-qa" && !restore) {
      target.querySelector("details").open = true;
    }
    for (const item of pages) {
      item.hidden = item !== page;
      if (item.hidden) for (const v of item.querySelectorAll("video")) v.pause();
    }
    if (page.id === "contact") selectProject(state.project || "", true);
    current = page;
    const award = page.id === "award-reader" ? showAward(target) : null;
    document.title = award
      ? award.querySelector("h1").textContent.trim() + " | 임다빈 포트폴리오"
      : names[page.id];
    $("[data-top]").href = "#" + (award?.id || page.id);
    $("[data-skip]").href = "#" + (award?.id || page.id);
    if (page.matches(".detail") && $(`[data-choice="${page.id}"]`)) preview(page.id);
    refreshNav(page);
    const previous = restore && focusables[state.mark];
    const valid = previous && previous.getClientRects().length;
    const point = valid
      ? previous
      : award
        ? award.querySelector("h1")
        : target.closest("main")
          ? target
          : page;
    if (moveFocus) {
      if (!point.matches("button,a,input,video,[tabindex]")) point.tabIndex = -1;
      point.focus({ preventScroll: true });
    }
    if (restore && Number.isFinite(state.y) && Math.abs((state.width || innerWidth) - innerWidth) < 40)
      window.scrollTo(0, state.y);
    else if (valid) point.scrollIntoView({ block: "center" });
    else if (point === page || award) window.scrollTo(0, 0);
    else point.scrollIntoView({ block: "start" });
    if (state.image && $$(".enlarge, .ad-image")[state.image - 1])
      view($$(".enlarge, .ad-image")[state.image - 1]);
    highlight();
  }
  function navigate(a) {
    const id = a.getAttribute("href").slice(1),
      target = byID(id);
    if (!target) return;
    const to = target.closest("main") || landing,
      from = current;
    const returnTo =
      origin &&
      id === origin.area &&
      (a.hasAttribute("data-return") ||
        a.classList.contains("listlink") ||
        a.classList.contains("ad-back"));
    remember(a);
    let nextOrigin = from === to ? origin : null;
    if (
      from !== to &&
      ((from === career && to.id === "award-reader") ||
        (from.matches("#work, #methods") && to.matches(".detail, #more")))
    ) {
      nextOrigin = {
        area: from === career ? "awards" : a.closest("#others") ? "others" : from.id,
        y: Math.round(scrollY),
        mark: focusables.indexOf(a),
        width: innerWidth,
        filter,
      };
    }
    const next = returnTo ? { ...origin, origin: null } : { filter, origin: nextOrigin };
    if (id === "contact") {
      if (from.matches(".detail")) next.project = shortName(from.id);
      else if (location.hash === "#contact") next.project = history.state?.project;
    }
    const url = "#" + id;
    if (location.hash === url) history.replaceState(next, "", url);
    else history.pushState(next, "", url);
    jump(target, { restore: !!returnTo });
  }
  function currentTarget() {
    // The root URL, old #home bookmarks and unknown anchors all open the introduction.
    return location.hash === "#projects" ? byID("work") : byID(location.hash.slice(1)) || landing;
  }
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.addEventListener("popstate", () => {
    if (dlg.open && !history.state?.image && location.hash === observedHash) {
      closeView();
      highlight();
      return;
    }
    jump(currentTarget(), { restore: true });
  });
  window.addEventListener("hashchange", () => {
    if (observedHash !== location.hash) jump(currentTarget());
  });
  window.addEventListener(
    "scroll",
    () => {
      if (scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        highlight();
      });
    },
    { passive: true },
  );
  window.addEventListener("resize", () => {
    refreshNav(current);
    highlight();
  });
  window.addEventListener("scrollend", () => {
    if (!dlg.open && location.hash === observedHash) remember();
  });
  window.addEventListener("pagehide", () => {
    if (!dlg.open) remember();
  });
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return;
    e.preventDefault();
    navigate(a);
  });
  jump(currentTarget(), { moveFocus: false, restore: true });
  $$("a[download]").forEach((link) =>
    link.addEventListener("click", () => flash("포트폴리오 PDF 다운로드 · 14쪽 · 4.5 MB")),
  );
}
