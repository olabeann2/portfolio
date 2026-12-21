// The existing hash router owns page history. Keep only the selected record visible.
export function initAwards() {
  const reader = document.getElementById("award-reader");
  const records = [...reader.querySelectorAll(".award-doc")];
  const ledger = reader.querySelector("#ad-history");
  const training = reader.querySelector("#award-2022-certificate");
  const choices = [...training.querySelectorAll(".ad-switch button")];

  function selectDocument(index) {
    choices.forEach((button, i) => {
      button.setAttribute("aria-pressed", String(i === index));
      document.getElementById(button.getAttribute("aria-controls")).hidden = i !== index;
    });
  }
  choices.forEach((button, i) => button.addEventListener("click", () => selectDocument(i)));
  selectDocument(0);

  reader.querySelector(".ad-top").addEventListener("click", () => {
    reader.querySelector(".award-doc:not([hidden]) h1")?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  });

  return (target) => {
    const record = target.closest(".award-doc") || records.find((el) => !el.hidden) || records[0];
    const year = record.id.slice(6, 10);
    if (record.hidden && record === training) selectDocument(0);
    records.forEach((item) => (item.hidden = item !== record));
    ledger.hidden = !record.classList.contains("ad-certificate");
    for (const item of ledger.querySelectorAll("[data-record]")) {
      if (item.dataset.record === year) item.setAttribute("aria-current", "true");
      else item.removeAttribute("aria-current");
    }
    reader.querySelector(".ad-context").textContent = year + " · " + record.dataset.category;
    return record;
  };
}
