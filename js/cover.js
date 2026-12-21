// The cover and the introduction share one SVG. The profile version only shows the folder.
export function bindFolderReplay(art, button) {
  const viewport = art.dataset?.viewport;
  let observer;

  function play() {
    const tracks = art.contentDocument?.getAnimations?.() ?? [];
    if (!tracks.length) return;
    const start = Math.min(...tracks.map((track) => track.effect.getTiming().delay));
    for (const track of tracks) {
      track.currentTime = start;
      track.play();
    }
  }

  function ready() {
    const scene = art.contentDocument;
    button.hidden = !scene?.getAnimations || scene.contentType !== "image/svg+xml";
    if (!viewport || scene?.contentType !== "image/svg+xml") return;
    const svg = scene.documentElement;
    svg.setAttribute("viewBox", viewport);
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", "100%");
    svg.querySelector(":scope > use")?.remove();
    art.classList.add("is-ready");
    observer?.disconnect();
    if (
      button.hidden ||
      !window.IntersectionObserver ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    // An embedded SVG can finish animating while the introduction is still hidden.
    const layers = scene.querySelectorAll(".pocket, .service");
    layers.forEach((el) => (el.style.animationPlayState = "paused"));
    const reveal = () => {
      observer.disconnect();
      layers.forEach((el) => el.style.removeProperty("animation-play-state"));
      play();
    };
    observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting && e.intersectionRatio >= 0.25)) reveal();
      },
      { threshold: [0, 0.25] },
    );
    observer.observe(art.closest(".folder-slot"));
  }

  art.addEventListener("load", ready);
  button.addEventListener("click", play);
  ready();
}
