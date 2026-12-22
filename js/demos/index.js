import { $$, flash } from "../dom.js";
import pony from "./pony.js?v=20261219";
import store from "./store.js?v=4b1edb36";
import knowhow from "./knowhow.js?v=20261219";
import jamfit from "./jamfit.js?v=20261219";
import plants from "./plants.js?v=20261219";
import namane from "./namane.js?v=20261219";
import reeltrip from "./reeltrip.js?v=20261219";
import egrit from "./egrit.js?v=20261219";
import baseball from "./baseball.js?v=20261219";

const renderers = {
  pony,
  store,
  knowhow,
  jamfit,
  plants,
  namane,
  reeltrip,
  egrit,
  baseball,
};
export function initDemos() {
  for (const stage of $$('[data-role="stage"]')) mount(stage);
}

function mount(stage) {
  const render = renderers[stage.dataset.type],
    host = stage.closest('[data-role="demo"]');
  let state = {},
    cleanup;
  const feedback = document.createElement("div");
  feedback.className = "sr-only";
  feedback.setAttribute("role", "status");
  stage.after(feedback);
  const film = host.querySelector("video");
  const switcher = host.querySelector("[data-role=film]");
  function showFilm(show) {
    if (!film) return;
    film.hidden = !show;
    stage.hidden = show;
    switcher.setAttribute("aria-pressed", String(show));
    switcher.textContent = show ? "직접 체험하기" : "실제 앱 영상 보기";
    if (!show && !film.paused) film.pause();
  }
  switcher?.addEventListener("click", () => showFilm(film.hidden));
  function paint(changes, button = null, reset = false, automatic = false) {
    cleanup?.();
    const before = state;
    state = reset ? {} : { ...state, ...changes };
    stage.innerHTML = render(state);
    cleanup = render.bindStage?.(stage, state, paint, before);
    if (reset || !stage.getClientRects().length) return;
    if (automatic) {
      if (button)
        stage
          .querySelector('button[data-set="gate"][aria-pressed="true"]')
          ?.focus({ preventScroll: true });
      feedback.textContent = stage.querySelector("[data-announce]")?.textContent || "";
      return;
    }
    const moved = (state.view ?? 0) !== (before.view ?? 0);
    const buttons = Array.from(stage.querySelectorAll("button:not(:disabled)"));
    const target =
      stage.querySelector("[data-next-focus]") ||
      (!moved &&
        button &&
        (buttons.find(
          (el) => el.dataset.set === button.dataset.set && el.dataset.v === button.dataset.v,
        ) ||
          buttons.find(
            (el) =>
              el.dataset.set === button.dataset.set &&
              el.getAttribute("aria-label") === button.getAttribute("aria-label"),
          ))) ||
      stage.querySelector("h3");
    target?.focus({ preventScroll: true });
    const top = (document.querySelector("header")?.getBoundingClientRect().bottom || 0) + 10;
    const stageBounds = stage.getBoundingClientRect();
    if (moved && (stageBounds.top < top || stageBounds.bottom > window.innerHeight - 8))
      window.scrollBy(0, stageBounds.top - top);
    else if (target && !stage.querySelector(".mp-log")) {
      const bounds = target.getBoundingClientRect();
      if (bounds.top < top || bounds.bottom > window.innerHeight - 8)
        target.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
    feedback.textContent =
      stage.querySelector("[data-announce],.m-hint,.m-total,.m-row:last-child")?.textContent ||
      target?.textContent ||
      "";
  }
  stage.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-set]");
    if (!b || b.disabled) return;
    const { set: key, v, also } = b.dataset;
    paint({ [key]: Number(v), ...JSON.parse(also || "{}") }, b);
  });
  host.querySelector("[data-role=reset]").addEventListener("click", () => {
    showFilm(false);
    if (film) film.currentTime = 0;
    paint({}, null, true);
    feedback.textContent = "체험을 처음으로 되돌렸습니다.";
    flash("체험을 초기화했어요.");
  });
  showFilm(false);
  paint({}, null, true);
}
