// Templates only accept the demo's own labels and numeric choices, never visitor input.
export const won = (n) => n.toLocaleString("ko-KR") + "원";
export function tap(text, changes, cls = "m-primary", attrs = "") {
  const [[key, value], ...others] = Object.entries(changes);
  const rest = others.length ? ` data-also='${JSON.stringify(Object.fromEntries(others))}'` : "";
  return `<button type="button" class="${cls}" data-set="${key}" data-v="${value}"${rest} ${attrs}>${text}</button>`;
}
export const link = (text, changes) => tap(text, changes, "m-link");
export const row = (label, value) => `<div class="m-row"><span>${label}</span><b>${value}</b></div>`;
export const hint = (label, cls = "") => `<div class="m-hint ${cls}">${label}</div>`;
export const title = (text) => `<h4 class="m-title">${text}</h4>`;
export const muted = (text) => `<span class="m-muted">${text}</span>`;
export const box = (content, cls = "") => `<div class="m-box ${cls}">${content}</div>`;
export const group = (...items) => `<div class="m-group">${items.join("")}</div>`;
export const badge = (text) => `<span class="m-badge">${text}</span>`;
export const choice = (label, change, selected, cls = "m-choice", disabled = false) =>
  tap(label, change, cls, `aria-pressed="${!!selected}" ${disabled ? "disabled" : ""}`);
export function choices(labels, key, selected) {
  return group(...labels.map((item, i) => choice(item, { [key]: i }, i === selected)));
}
export function counter(key, value, min, max, unit) {
  return `<div class="m-count">${[-1, 0, 1]
    .map((delta) =>
      delta === 0
        ? `<b>${value}${unit}</b>`
        : tap(
            delta < 0 ? "−" : "+",
            { [key]: value + delta },
            "m-count-btn",
            `aria-label="${unit === "명" ? "인원" : unit === "개" ? "수량" : "금액"} ${delta < 0 ? "줄이기" : "늘리기"}" ${value + delta < min || value + delta > max ? "disabled" : ""}`,
          ),
    )
    .join("")}</div>`;
}
export function app(heading, content, back = null, extra = "") {
  const prev = back
    ? tap(
        '<svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/></svg>',
        back,
        "m-back",
        'aria-label="이전 화면"',
      )
    : "";
  return `<div class="m-app"><div class="m-top">${prev}<h3 tabindex="-1">${heading}</h3>${extra}</div><div class="m-body">${content}</div></div>`;
}
export const letsrun = '<span class="m-lets" role="img" aria-label="렛츠런플레이"></span>';
export const check = (label, key, checked) =>
  tap(
    `<i aria-hidden="true">${checked ? "✓" : ""}</i>${label}`,
    { [key]: +!checked },
    "m-check",
    `role="checkbox" aria-checked="${!!checked}"`,
  );
