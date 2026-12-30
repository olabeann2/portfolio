import { $$, flash } from "../dom.js";
import pony from "./pony.js?v=455ee6b3";
import store from "./store.js?v=38e0ae7d";
import yonilog from "./yonilog.js?v=79d00bbe";
import knowhow from "./knowhow.js?v=4c68172c";
import jamfit from "./jamfit.js?v=2962c33e";
import plants from "./plants.js?v=ead7bc12";
import namane from "./namane.js?v=70cc0455";
import reeltrip from "./reeltrip.js?v=63bd1602";
import egrit from "./egrit.js?v=2b17375a";
import baseball from "./baseball.js?v=919771d1";

import away from "./away.js?v=43f37951";

const renderers = {
  away,
  pony,
  store,
  yonilog,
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
  if (render.mount) return render.mount(stage, host);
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
    const hadFocus = stage.contains(document.activeElement);
    stage.innerHTML = render(state);
    cleanup = render.bindStage?.(stage, state, paint, before);
    if (reset || !stage.getClientRects().length) return;
    if (automatic) {
      if (hadFocus) stage.querySelector("h3")?.focus({ preventScroll: true });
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
    flash("체험을 초기화했습니다.");
  });
  showFilm(false);
  paint({}, null, true);
}
