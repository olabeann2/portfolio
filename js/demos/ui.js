const won = (n) => n.toLocaleString("ko-KR") + "원";
const tabs = (labels, sel, field = "mode") =>
  '<div class="tabs">' +
  labels
    .map(
      (l, i) =>
        '<button data-set="' +
        field +
        '" data-v="' +
        i +
        '" aria-pressed="' +
        (i === sel) +
        '">' +
        l +
        "</button>",
    )
    .join("") +
  "</div>";
const action = (t, n) => '<button class="act" data-set="step" data-v="' + n + '">' + t + "</button>";
const line = (t, v) => '<div class="line"><span>' + t + "</span><b>" + v + "</b></div>";
const note = (t) => '<div class="note">' + t + "</div>";
export { won, tabs, action, line, note };
