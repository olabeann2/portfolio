// The HTML picture stays usable without JavaScript or the animation download.
export function bindFolderReplay(folder) {
  const button = folder.querySelector(".folder-replay");
  const slot = folder.closest(".folder-slot");
  const poster = folder.querySelector("picture img");
  const alternate = folder.querySelector("source");
  // If one still fails, try the other pose before collapsing the decorative slot.
  function recoverPoster() {
    if (!alternate.isConnected) {
      slot.hidden = true;
      return;
    }
    const fallback =
      !poster.currentSrc || poster.currentSrc === poster.src ? alternate.srcset : poster.src;
    alternate.remove();
    poster.src = fallback;
  }
  poster.addEventListener("error", recoverPoster);
  if (poster.complete && !poster.naturalWidth) recoverPoster();

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduced.matches || !window.IntersectionObserver || !window.URL.createObjectURL) return;

  let source;
  let active;
  let pending;
  let reset;

  function restorePoster() {
    clearTimeout(reset);
    if (!active) return;
    active.remove();
    URL.revokeObjectURL(active.src);
    active = null;
  }

  function stop() {
    pending = null;
    restorePoster();
  }

  async function play() {
    if (reduced.matches || document.hidden) return;
    // A new URL restarts the SVG timeline, including on rapid repeat taps.
    const image = new Image();
    image.alt = "";
    const url = URL.createObjectURL(source);
    pending = image;
    try {
      image.src = url;
      await image.decode();
      if (pending !== image || reduced.matches || document.hidden) return;
      restorePoster();
      folder.prepend(image);
      active = image;
      // The last card settles at 2.012s. Keep the still for scrolling and Back.
      reset = setTimeout(restorePoster, 2200);
    } catch {
      if (pending === image) button.hidden = true;
    } finally {
      if (pending === image) pending = null;
      if (active !== image) URL.revokeObjectURL(url);
    }
  }

  const observer = new IntersectionObserver(
    async (entries) => {
      if (!entries.some((e) => e.isIntersecting && e.intersectionRatio >= 0.25)) return;
      observer.disconnect();
      try {
        const response = await fetch(button.dataset.motion);
        if (!response.ok) return;
        source = await response.blob();
        if (source.type.split(";")[0] !== "image/svg+xml") return;
      } catch {
        return; // Keep the static folder if offline.
      }
      button.addEventListener("click", play);
      button.hidden = false;
      window.addEventListener("pagehide", stop);
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) stop();
      });
      const { top, bottom } = slot.getBoundingClientRect();
      if (bottom > 0 && top < innerHeight) play();
    },
    { threshold: 0.25 },
  );
  observer.observe(slot);
}
