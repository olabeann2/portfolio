import { $, $$ } from "./dom.js";
import { shortName } from "./projects.js?v=f71ca9c5";
export function createViewer(remember) {
  const dlg = $("dialog"),
    canvas = $(".zoom");
  const control = (k) => dlg.querySelector('[data-op="' + k + '"]');
  let gallery = [],
    slide = 0,
    opener,
    scale = 1,
    drag = null,
    fitW = 1,
    fitH = 1;
  const factors = [1, 1.5, 2, 3, 4, 6];
  const lock = (k, on) => control(k).setAttribute("aria-disabled", String(on));
  function zoomTo(factor, ax = canvas.clientWidth / 2, ay = canvas.clientHeight / 2, fit = false) {
    const image = canvas.querySelector("img");
    if (!image?.naturalWidth || !dlg.open) return;
    const x = (canvas.scrollLeft + ax - image.offsetLeft) / image.offsetWidth;
    const y = (canvas.scrollTop + ay - image.offsetTop) / image.offsetHeight;
    const ratio = Math.min(
      (canvas.clientWidth - 20) / image.naturalWidth,
      (canvas.clientHeight - 20) / image.naturalHeight,
    );
    fitW = Math.max(1, image.naturalWidth * ratio);
    fitH = Math.max(1, image.naturalHeight * ratio);
    scale = factor;
    image.style.width = Math.round(fitW * scale) + "px";
    image.style.height = Math.round(fitH * scale) + "px";
    canvas.classList.toggle("expanded", scale > 1);
    $("#viewer-scale").textContent = Math.round(scale * 100) + "%";
    lock("in", scale >= factors.at(-1));
    lock("out", scale <= 1);
    if (fit || scale === 1) {
      canvas.scrollTo(0, 0);
    } else {
      canvas.scrollLeft = image.offsetLeft + image.offsetWidth * x - ax;
      canvas.scrollTop = image.offsetTop + image.offsetHeight * y - ay;
    }
  }
  function showSlide(n) {
    slide = n;
    drag = null;
    scale = 1;
    const item = gallery[n],
      source = item.querySelector("img");
    const label = item.closest("figure")?.querySelector("figcaption")?.textContent || source.alt;
    const im = new Image();
    im.alt = source.alt;
    im.draggable = false;
    const award = item.closest(".award-doc");
    $("#viewer-project").textContent = award
      ? award.id.slice(6, 10) + " · " + award.dataset.category
      : shortName(item.closest("main").id) + " · 산출물";
    $("#viewer-title").textContent = label;
    $("#viewer-page").textContent = n + 1 + " / " + gallery.length;
    $(".pager").hidden = gallery.length < 2;
    lock("prev", n === 0);
    lock("next", n === gallery.length - 1);
    canvas.classList.remove("expanded", "moving");
    canvas.replaceChildren(im);
    im.onload = () => {
      if (im === canvas.firstChild) zoomTo(1, 0, 0, true);
    };
    im.onerror = () => {
      if (im === canvas.firstChild)
        canvas.textContent = "자료를 불러오지 못했습니다. 다른 자료를 선택하거나 화면을 닫을 수 있습니다.";
    };
    im.src = source.currentSrc || source.src;
    if (im.complete && im.naturalWidth) zoomTo(1, 0, 0, true);
  }
  function view(btn) {
    opener = btn;
    gallery = Array.from(btn.closest(".award-doc, main").querySelectorAll(".enlarge, .ad-image"));
    if (!dlg.open) dlg.showModal();
    showSlide(gallery.indexOf(btn));
  }
  function closeView() {
    if (!dlg.open) return;
    if (opener?.closest("#award-2022-certificate")) {
      const controls = document.querySelectorAll("#award-2022-certificate .ad-switch button");
      controls[slide]?.click();
      opener = gallery[slide];
    }
    dlg.close();
    canvas.replaceChildren();
    if (opener && !opener.closest("main").hidden) opener.focus({ preventScroll: true });
  }
  function operate(k) {
    if (!dlg.open || !k || control(k)?.getAttribute("aria-disabled") === "true") return;
    if (k === "close") {
      if (history.state?.image) history.back();
      else closeView();
      return;
    }
    if (k === "next" || k === "prev") {
      showSlide(slide + (k === "prev" ? -1 : 1));
      history.replaceState(
        { ...history.state, image: $$(".enlarge, .ad-image").indexOf(gallery[slide]) + 1 },
        "",
      );
    } else if (k === "fit") zoomTo(1);
    else if (k === "out" || k === "in") zoomTo(factors[factors.indexOf(scale) + (k === "in" ? 1 : -1)]);
  }
  $$(".enlarge, .ad-image").forEach(
    (btn) =>
      (btn.onclick = () => {
        remember(btn);
        history.pushState({ ...history.state, image: $$(".enlarge, .ad-image").indexOf(btn) + 1 }, "");
        view(btn);
      }),
  );
  dlg.addEventListener("cancel", (e) => {
    e.preventDefault();
    operate("close");
  });
  dlg.addEventListener("click", (e) =>
    operate(e.target === dlg ? "close" : e.target.closest("[data-op]")?.dataset.op),
  );
  dlg.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const op = { ArrowLeft: "prev", ArrowRight: "next", "+": "in", "=": "in", "-": "out", 0: "fit" }[
      e.key
    ];
    if (!op) return;
    if (
      scale > 1 &&
      e.target === canvas &&
      (op === "prev" || op === "next") &&
      canvas.scrollWidth > canvas.clientWidth
    )
      return;
    e.preventDefault();
    operate(op);
  });
  canvas.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || scale <= 1 || e.target.tagName !== "IMG") return;
    drag = { x: canvas.scrollLeft + e.clientX, y: canvas.scrollTop + e.clientY, moved: false };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const x = drag.x - e.clientX,
      y = drag.y - e.clientY;
    if (!drag.moved && Math.abs(x - canvas.scrollLeft) + Math.abs(y - canvas.scrollTop) < 4) return;
    drag.moved = true;
    canvas.classList.add("moving");
    canvas.scrollTo(x, y);
  });
  function stopDrag() {
    drag = null;
    canvas.classList.remove("moving");
  }
  canvas.addEventListener("pointercancel", stopDrag);
  canvas.addEventListener("pointerup", (e) => {
    if (e.button === 0 && drag && !drag.moved && e.target === canvas) zoomTo(1);
    stopDrag();
  });
  canvas.addEventListener("click", (e) => {
    if (e.target.tagName !== "IMG") return;
    const r = canvas.getBoundingClientRect();
    if (scale === 1) zoomTo(2, e.clientX - r.left, e.clientY - r.top);
    else if (e.pointerType !== "mouse") zoomTo(1);
  });
  window.addEventListener("resize", () => {
    if (dlg.open) zoomTo(scale);
  });
  return { dlg, view, closeView };
}
