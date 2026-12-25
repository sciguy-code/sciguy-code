const menu = document.querySelector("#navigation");
const toggle = document.querySelector(".menu-toggle");
function setMenu(open) {
  menu.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute(
    "aria-label",
    open ? "Close navigation" : "Open navigation",
  );
  toggle
    .querySelector("path")
    .setAttribute("d", open ? "m6 6 12 12M6 18 18 6" : "M4 8h16M4 16h16");
}
toggle.addEventListener("click", () =>
  setMenu(!menu.classList.contains("open")),
);
document.addEventListener("click", (e) => {
  if (
    !toggle.contains(e.target) &&
    (!menu.contains(e.target) || e.target.closest("a"))
  )
    setMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.classList.contains("open")) {
    setMenu(false);
    toggle.focus();
  }
});
matchMedia("(min-width:701px)").addEventListener("change", () =>
  setMenu(false),
);

const links = [...menu.querySelectorAll("a")];
const sections = [...document.querySelectorAll("main section[id]")];
function updateNavigation() {
  const cutoff = window.innerHeight * 0.33;
  let current = sections[0].id;
  for (const section of sections) {
    if (section.getBoundingClientRect().top > cutoff) break;
    current = section.id;
  }
  if (
    Math.ceil(window.innerHeight + scrollY) >=
    document.documentElement.scrollHeight
  )
    current = "contact";
  for (const link of links) {
    if (link.hash === "#" + current)
      link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
let navFrame = 0;
window.addEventListener(
  "scroll",
  () => {
    if (!navFrame)
      navFrame = requestAnimationFrame(() => {
        updateNavigation();
        navFrame = 0;
      });
  },
  { passive: true },
);
window.addEventListener("resize", updateNavigation);
updateNavigation();

const clock = document.querySelector("#local-time");
const formatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});
function updateTime() {
  const now = new Date();
  clock.dateTime = now.toISOString();
  clock.textContent = formatter.format(now) + " IST";
}
updateTime();
setInterval(updateTime, 15000);

const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("seen");
      observer.unobserve(entry.target);
    }
  },
  { threshold: 0.08 },
);
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

document.querySelectorAll("[data-project]").forEach((link) => {
  const dialog = document.getElementById("detail-" + link.dataset.project);
  link.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    dialog.showModal();
  });
  dialog
    .querySelector(".close-dialog")
    .addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      dialog.close();
  });
});
const copyButton = document.querySelector("#copy-email");
let feedbackTimer;
copyButton.addEventListener("click", async () => {
  const status = document.querySelector("#copy-status");
  const address = document.querySelector(".email-line a").href.slice(7);
  clearTimeout(feedbackTimer);
  try {
    await navigator.clipboard.writeText(address);
    status.textContent = "Email copied";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(document.querySelector(".email-line a"));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = "Address selected for copying";
  }
  feedbackTimer = setTimeout(() => {
    status.textContent = "";
  }, 4000);
});
