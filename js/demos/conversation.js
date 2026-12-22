// Visitor input stays in the mounted demo. Never interpolate it into HTML or data attributes.
export const conversation = () => `
  <div class="dm-log" role="log" aria-label="대화 내용" tabindex="0"></div>
  <button type="button" class="dm-suggestion"></button>
  <form class="dm-form">
    <input aria-label="메시지" maxlength="300" autocomplete="off" placeholder="메시지 입력" />
    <button class="m-primary" type="submit" disabled>보내기</button>
  </form>`;

export function bindConversation(stage, state, key, { greeting, suggestion, reply }) {
  const log = stage.querySelector(".dm-log");
  const quick = stage.querySelector(".dm-suggestion");
  const form = stage.querySelector(".dm-form");
  const field = form.querySelector("input");
  const send = form.querySelector("button");
  state.threads ??= {};
  const messages = (state.threads[key] ??= []);
  const append = ({ text, mine }) => {
    const el = document.createElement("div");
    el.className = "m-bubble" + (mine ? " mine" : "");
    el.textContent = text;
    log.append(el);
    log.scrollTop = log.scrollHeight;
  };
  if (greeting) append({ text: greeting });
  messages.forEach(append);
  quick.hidden = messages.length > 0;
  quick.textContent = suggestion;
  const post = (text) => {
    if (!text) return;
    const added = [{ text, mine: true }];
    if (!messages.length && text === suggestion && reply) added.push({ text: reply });
    messages.push(...added);
    added.forEach(append);
    quick.hidden = true;
    field.value = "";
    send.disabled = true;
  };
  field.oninput = () => {
    send.disabled = !field.value.trim();
    quick.hidden = messages.length > 0 || !send.disabled;
  };
  form.onsubmit = (event) => {
    event.preventDefault();
    post(field.value.trim());
    field.focus({ preventScroll: true });
  };
  quick.onclick = () => {
    post(suggestion);
    log.focus({ preventScroll: true });
  };
}
