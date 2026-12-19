// The SVG owns the landing animation. Rewind its existing tracks together
// so a second click can interrupt a replay without loading the artwork again.
export function bindFolderReplay(art, button) {
  function ready() {
    const scene = art.contentDocument;
    button.hidden = !scene?.getAnimations || scene.contentType !== "image/svg+xml";
  }
  art.addEventListener("load", ready);
  ready();

  button.addEventListener("click", () => {
    const tracks = art.contentDocument?.getAnimations() ?? [];
    if (!tracks.length) return;
    // Skip the initial landing pause, preserving the stagger between cards.
    const start = Math.min(...tracks.map((track) => track.effect.getTiming().delay));
    for (const track of tracks) {
      track.currentTime = start;
      track.play();
    }
  });
}
