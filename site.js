const header = document.querySelector("[data-site-header]");
const base = new URL(".", document.currentScript.src);

const casePage = document.body.classList.contains("case-page");
const work = base;
const headerHome = casePage
  ? `<a class="case-back" href="${work.href}">Back</a>`
  : `<a class="brand" href="${base.href}"><img src="${new URL("assets/work/monogram.png", base)}" alt="Sophia Pan"></a>`;

header.innerHTML = `
  ${headerHome}
  <nav class="site-nav" aria-label="Main navigation">
    <a href="${work.href}"${document.body.classList.contains("work-index-page") ? ' aria-current="page"' : ""}>Work</a>
    <a href="${new URL("play.html", base)}">Play</a>
    <a href="${new URL("info.html#about", base)}"${document.body.classList.contains("about-page") ? ' aria-current="page"' : ""}>About</a>
    <span aria-disabled="true">Contact</span>
  </nav>
`;

const footer = document.querySelector("[data-site-footer]");
if (footer) footer.innerHTML = `<a href="${work.href}">Back to work</a>`;
