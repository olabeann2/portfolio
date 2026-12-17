export const $ = (s) => document.querySelector(s),
  $$ = (s) => Array.from(document.querySelectorAll(s));
let noticeTimer;
export function flash(message) {
  const t = $("#toast");
  t.textContent = message;
  t.classList.add("visible");
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => {
    t.classList.remove("visible");
    t.textContent = "";
  }, 2600);
}
