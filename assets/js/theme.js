const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

// Theme. Choosing the one the system has goes back to following the system.

const systemDark = matchMedia("(prefers-color-scheme: dark)");

function toggleTheme() {
  const system = systemDark.matches ? "dark" : "light";
  const next = (localStorage.theme || system) === "dark" ? "light" : "dark";
  if (next === system) {
    localStorage.removeItem("theme");
    delete document.documentElement.dataset.theme;
  } else {
    document.documentElement.dataset.theme = localStorage.theme = next;
  }
}

async function copy(button) {
  const code = $("code", button.parentElement);
  const lines = $$(".cl", code);
  const text = lines.length ? lines.map((line) => line.textContent).join("") : code.textContent;
  await navigator.clipboard.writeText(text.trimEnd());
  const label = button.ariaLabel;
  button.classList.add("done");
  button.ariaLabel = button.dataset.copied;
  setTimeout(() => {
    button.classList.remove("done");
    button.ariaLabel = label;
  }, 1500);
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (button?.matches("[data-theme-toggle]")) toggleTheme();
  if (button?.matches("[data-search]")) openSearch();
  if (button?.matches(".copy") && !button.matches(".done")) copy(button);
  for (const menu of $$(".site-menu details[open]")) {
    if (!menu.contains(event.target)) menu.open = false;
  }
});

document.addEventListener("keydown", (event) => {
  const typing = event.target.matches("input, textarea, select, [contenteditable]");
  if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey) || event.key === "/" && !typing) {
    event.preventDefault();
    openSearch();
  }
  if (event.key === "Escape") for (const menu of $$(".site-menu details[open]")) menu.open = false;
});

if (!/Mac|iP/.test(navigator.platform)) for (const key of $$(".search-button kbd")) key.textContent = "Ctrl K";

$(".sidebar [aria-current]")?.scrollIntoView({ block: "nearest" });

// The heading that is being read: the last one above the upper third of the window.

const contents = $$(".toc a").map((link) => [link, document.getElementById(decodeURIComponent(link.hash.slice(1)))]);

function markHeading() {
  const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  const read = contents.filter(([, heading]) => atEnd || heading.getBoundingClientRect().top < innerHeight / 3);
  for (const [link] of contents) link.classList.toggle("active", link === read.at(-1)?.[0]);
}
if (contents.length) {
  addEventListener("scroll", markHeading, { passive: true });
  markHeading();
}

// Search. A result has every word, somewhere in the title, the heading or the text.

const dialog = $("#_search");
const input = $("input", dialog);
const results = $("ul", dialog);
const status = $("p", dialog);
let index;

async function openSearch() {
  if (dialog.open) return;
  $("#_sidebar:popover-open")?.hidePopover();
  dialog.showModal();
  input.select();
  try {
    index ??= await (await fetch(dialog.dataset.index)).json();
    search();
  } catch {
    status.textContent = dialog.dataset.failed;
  }
}

function score(entry, words) {
  let total = 0;
  for (const word of words) {
    const page = entry.page.toLowerCase().indexOf(word);
    const heading = entry.heading.toLowerCase().indexOf(word);
    const text = entry.text.toLowerCase().indexOf(word);
    if (page < 0 && heading < 0 && text < 0) return 0;
    // The start of a page counts more for its title than the sections below it.
    if (page >= 0) total += (entry.heading ? 4 : 20) + (page === 0 ? 5 : 0);
    if (heading >= 0) total += 12 + (heading === 0 ? 3 : 0);
    if (text >= 0) total += 1;
  }
  return total;
}

function marked(text, words) {
  const pattern = new RegExp(`(${words.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  // Every second part is a match.
  return text.split(pattern).map((part, i) => {
    if (i % 2 === 0) return part;
    const mark = document.createElement("mark");
    mark.textContent = part;
    return mark;
  });
}

function element(name, ...children) {
  const node = document.createElement(name);
  node.append(...children);
  return node;
}

function search() {
  const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
  const found = words.length === 0 ? [] : index
    .map((entry) => [score(entry, words), entry])
    .filter(([points]) => points > 0)
    .sort(([a], [b]) => b - a)
    .slice(0, 20);
  results.replaceChildren(...found.map(([, entry], i) => {
    const link = element("a", element("strong", ...marked(entry.heading || entry.page, words)));
    link.href = entry.url;
    link.tabIndex = -1;
    if (entry.heading) link.append(element("small", entry.page));
    const at = Math.max(0, ...words.map((word) => entry.text.toLowerCase().indexOf(word)).filter((n) => n >= 0).slice(0, 1));
    const from = Math.max(0, at - 30);
    link.append(element("span", from ? "…" : "", ...marked(entry.text.slice(from, from + 160), words)));
    const item = element("li", link);
    item.id = `_result-${i}`;
    item.role = "option";
    return item;
  }));
  results.scrollTop = 0;
  select(results.firstElementChild);
  status.textContent = words.length && !found.length ? dialog.dataset.empty : "";
}

function select(item) {
  for (const other of results.children) other.ariaSelected = String(other === item);
  if (item) input.setAttribute("aria-activedescendant", item.id);
  else input.removeAttribute("aria-activedescendant");
  item?.scrollIntoView({ block: "nearest" });
}

input.addEventListener("input", () => index && search());
input.addEventListener("keydown", (event) => {
  if (event.isComposing) return; // Enter and the arrows belong to the input method
  const current = $("[aria-selected=true]", results);
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    const next = event.key === "ArrowDown" ? current?.nextElementSibling : current?.previousElementSibling;
    if (next) select(next);
  }
  if (event.key === "Enter") {
    event.preventDefault();
    if (current) $("a", current).click();
  }
});
results.addEventListener("pointermove", (event) => {
  const item = event.target.closest("li");
  if (item && item.ariaSelected !== "true") select(item);
});
dialog.addEventListener("click", (event) => {
  // The dialog itself is only hit on its backdrop. A link may lead to the page that is open.
  if (event.target === dialog || event.target.closest("li a")) dialog.close();
});
