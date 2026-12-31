import icons from "./assets/icons.mjs";
import { tools, transform } from "./tools.mjs";
import { bytes } from "./codec.mjs";
import { draw } from "./wave.mjs";
import { reference } from "./reference.mjs";
const $ = (s) => document.querySelector(s);
const icon = (name) =>
  '<svg width="17" height="17" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
  icons[name] +
  "</svg>";
document
  .querySelectorAll("[data-i]")
  .forEach((i) => (i.innerHTML = icon(i.dataset.i)));
const input = $("#input"),
  output = $("#output"),
  safe = $("#safe"),
  modal = $("dialog"),
  query = $("#query");
const groups = ["Encoding", "", "", "Security", "Utilities", "", ""];
const toolSlug = (name) => name.toLowerCase().replaceAll(" ", "-");
function selectFromAddress() {
  const slug = location.hash.slice(1);
  const index = tools.findIndex(([name]) => toolSlug(name) === slug);
  select(Math.max(index, 0), false);
}
const drafts = tools.map((t) => ({ text: t[3], mode: 0 }));
let current = 0,
  revision = 0;
function button(parent, label, click) {
  const el = document.createElement("button");
  el.innerHTML = label;
  el.onclick = click;
  parent.append(el);
  return el;
}
const links = tools.map(([name, glyph], i) => {
  if (groups[i])
    $("nav").insertAdjacentHTML("beforeend", "<b>" + groups[i] + "</b>");
  return button($("nav"), icon(i === 4 ? "file-json" : glyph) + name, () =>
    select(i),
  );
});
function select(i, updateAddress = true) {
  document.body.classList.remove("open");
  current = i;
  const [name, , description, , ...modes] = tools[i];
  if (updateAddress && location.hash !== "#" + toolSlug(name)) {
    history.pushState(null, "", "#" + toolSlug(name));
  }
  $("#crumb").textContent = $("h1").textContent = name;
  document.title = name + " · Cipherdeck";
  $("#tag").textContent = groups
    .slice(0, i + 1)
    .filter(Boolean)
    .at(-1);
  $("#description").textContent = description;
  links.forEach((el, n) => {
    el.classList.toggle("active", i === n);
    if (i === n) el.setAttribute("aria-current", "page");
    else el.removeAttribute("aria-current");
  });
  safe.parentElement.hidden = i !== 0;
  $("#swap").hidden = i === 3 || i === 5;
  input.value = drafts[i].text;
  $("#modes").replaceChildren();
  modes.slice(0, i === 0 ? 2 : 3).forEach((mode, n) => {
    button($("#modes"), mode, () => {
      drafts[i].mode = n;
      select(i);
    }).classList.toggle("active", n === drafts[i].mode);
  });
  $("#run").innerHTML = modes[drafts[i].mode] + icon("arrow-right");
  update();
}
const stats = (s) =>
  Array.from(s).length + " chars  ·  " + bytes(s).length + " bytes";
async function update() {
  const rev = ++revision,
    text = input.value;
  drafts[current].text = text;
  $("#left").textContent = stats(text);
  setOutputActions(false);
  try {
    const value = await transform(
      current,
      text,
      drafts[current].mode,
      safe.checked,
    );
    if (rev !== revision) return;
    output.value = value;
    $("#right").textContent = stats(value);
  } catch (error) {
    if (rev !== revision) return;
    output.value = "";
    $("#right").textContent = error instanceof Error
      ? error.message
      : "Invalid input for this mode";
  }
  setOutputActions(Boolean(output.value));
}
function setOutputActions(enabled) {
  for (const id of ["copy", "save", "swap"]) $("#" + id).disabled = !enabled;
}
input.oninput = safe.onchange = update;
$("#run").onclick = async () => {
  await update();
  output.select();
};
$("#swap").onclick = () => {
  const draft = drafts[current];
  draft.text = output.value;
  draft.mode = 1 - draft.mode;
  select(current);
};
$("#example").onclick = async () => {
  const i = current,
    mode = drafts[i].mode;
  const example =
    mode && [0, 1, 2, 6].includes(i)
      ? await transform(i, tools[i][3], 0, safe.checked)
      : tools[i][3];
  if (i === current) {
    input.value = example;
    update();
  }
};
$("#clear").onclick = () => {
  input.value = "";
  update();
  input.focus();
};
$("#paste").onclick = async () => {
  const beforePaste = revision;
  try {
    const text = await navigator.clipboard.readText();
    if (revision !== beforePaste) return;
    input.value = text;
    update();
  } catch {
    if (revision !== beforePaste) return;
    input.focus();
    $("#left").textContent = "Paste with Ctrl+V or ⌘V";
  }
};
$("#copy").onclick = async () => {
  const beforeCopy = revision;
  try {
    await navigator.clipboard.writeText(output.value);
    if (revision === beforeCopy) $("#right").textContent = "Copied to clipboard";
  } catch {
    if (revision !== beforeCopy) return;
    output.select();
    $("#right").textContent = "Copy with Ctrl+C or ⌘C";
  }
};
$("#save").onclick = () => {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([output.value], { type: "text/plain" }),
  );
  link.download = "cipherdeck.txt";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
$("#menu").onclick = $("#shade").onclick = () =>
  document.body.classList.toggle("open");
const notice = document.createElement("p");
notice.className = "notice";
notice.textContent =
  "Desktop support · MDN data 8.1.14 · Open a feature for details and limitations.";
modal.insertBefore(notice, $("#results"));
function search(guide) {
  notice.hidden = !guide;
  document.body.classList.remove("open");
  modal.showModal();
  query.value = "";
  query.placeholder = guide
    ? "Search HTTP headers and Web APIs"
    : "Find a tool";
  query.oninput = () => {
    const list = $("#results"),
      term = query.value.toLowerCase();
    list.replaceChildren();
    if (guide) {
      for (const [name, url, ...versions] of reference) {
        if (!name.toLowerCase().includes(term)) continue;
        const a = document.createElement("a");
        a.href = url;
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = name + " ↗";
        const info = document.createElement("span");
        info.textContent = ["Chrome", "Firefox", "Safari"]
          .map((b, i) => b + " " + versions[i])
          .join(" · ");
        a.append(info);
        list.append(a);
      }
    } else
      tools.forEach(([name, glyph], i) => {
        if (name.toLowerCase().includes(term))
          button(list, icon(glyph) + name, () => {
            modal.close();
            select(i);
          });
      });
    if (!list.childElementCount) list.textContent = "No matches";
  };
  query.oninput();
  query.focus();
  document.querySelector("#results").scrollTop = 0;
}
$("#search").onclick = () => search(false);
$("#guide").onclick = () => search(true);
$("#close").onclick = () => modal.close();
document.onkeydown = (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    search(false);
  }
  if (e.key === "Escape") document.body.classList.remove("open");
  if (e.key === "Enter" && modal.open && e.target === query)
    $("#results").firstElementChild?.click();
};
window.addEventListener("hashchange", selectFromAddress);
selectFromAddress();
new ResizeObserver(() => draw($("canvas"))).observe($(".hero"));
