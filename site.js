const header = document.querySelector("[data-site-header]");
const base = new URL(".", document.currentScript.src);

const casePage = document.body.classList.contains("case-page");
const work = base;
const section = document.body.classList;
const currentSection = ["play", "about", "contact"].find(name => section.contains(`${name}-page`)) ?? "work";
const headerHome = casePage
  ? `<a class="case-back" href="${work.href}">Back</a>`
  : `<a class="brand" href="${base.href}"><img src="${new URL("assets/work/monogram.png", base)}" alt="Sophia Pan"></a>`;

header.innerHTML = `
  ${headerHome}
  <nav class="site-nav" aria-label="Main navigation">
    <a href="${work.href}"${currentSection === "work" ? ' aria-current="page"' : ""}>Work</a>
    <a href="${new URL("play.html", base)}"${currentSection === "play" ? ' aria-current="page"' : ""}>Play</a>
    <a href="${new URL("info.html?v=shared-nav", base)}"${currentSection === "about" ? ' aria-current="page"' : ""}>About</a>
    <a href="${new URL("contact.html", base)}"${currentSection === "contact" ? ' aria-current="page"' : ""}>Contact</a>
  </nav>
`;

const footer = document.querySelector("[data-site-footer]");
if (footer) footer.innerHTML = `<a href="${work.href}">Back to work</a>`;
