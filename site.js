const header = document.querySelector("[data-site-header]");
const base = new URL(".", document.currentScript.src);

const casePage = document.body.classList.contains("case-page");
const work = base;
const section = document.body.classList;
const currentSection = ["play", "about", "contact"].find(name => section.contains(`${name}-page`)) ?? "work";
const headerHome = casePage
  ? `<a class="case-back" href="${work.href}">Back</a>`
  : `<a class="brand" href="${base.href}"><img src="${new URL("assets/work/monogram.png", base)}" alt="Sophia Pan"></a>`;

const projectPage = document.querySelector("#case-study");
const projectLinks = [
  ["bumble", "Bumble"],
  ["vietnam", "Made in Vietnam"],
  ["bai", "Bai"],
  ["ferry", "NYC Ferry"],
  ["typeface", "Mending Typeface"]
];
const currentProject = new URLSearchParams(location.search).get("work");
const workTab = projectPage
  ? `<div class="work-nav-dropdown">
      <button class="work-nav-toggle" type="button" aria-current="true" aria-expanded="false" aria-controls="work-project-links">Work</button>
      <div class="project-index work-nav-projects" id="work-project-links">
        <a href="${work.href}">All</a>
        ${projectLinks.map(([key, label]) =>
          `<a href="${new URL(`projects/?work=${key}`, base)}"${key === currentProject ? ' aria-current="page"' : ""}>${label}</a>`
        ).join("")}
      </div>
    </div>`
  : `<a href="${work.href}"${currentSection === "work" ? ' aria-current="page"' : ""}>Work</a>`;

header.innerHTML = `
  ${headerHome}
  <nav class="site-nav" aria-label="Main navigation">
    ${workTab}
    <a href="${new URL("play.html", base)}"${currentSection === "play" ? ' aria-current="page"' : ""}>Play</a>
    <a href="${new URL("info.html?v=shared-nav", base)}"${currentSection === "about" ? ' aria-current="page"' : ""}>About</a>
    <a href="${new URL("contact.html", base)}"${currentSection === "contact" ? ' aria-current="page"' : ""}>Contact</a>
  </nav>
`;

const dropdown = header.querySelector(".work-nav-dropdown");
if (dropdown) {
  const toggle = dropdown.querySelector(".work-nav-toggle");
  const isOpen = () => toggle.getAttribute("aria-expanded") === "true";
  const setOpen = open => toggle.setAttribute("aria-expanded", String(open));

  dropdown.addEventListener("pointerenter", event => {
    if (event.pointerType === "mouse") setOpen(true);
  });
  dropdown.addEventListener("pointerleave", event => {
    if (event.pointerType === "mouse" && !dropdown.contains(document.activeElement)) setOpen(false);
  });
  toggle.addEventListener("click", () => setOpen(!isOpen()));
  dropdown.addEventListener("focusout", event => {
    if (!dropdown.contains(event.relatedTarget)) setOpen(false);
  });
  dropdown.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !isOpen()) return;
    setOpen(false);
    toggle.focus();
  });
  document.addEventListener("pointerdown", event => {
    if (!dropdown.contains(event.target)) setOpen(false);
  });
}

const footer = document.querySelector("[data-site-footer]");
if (footer) footer.innerHTML = `<a href="${work.href}">Back to work</a>`;
