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
    <a href="${new URL("play.html", base)}"${document.body.classList.contains("play-page") ? ' aria-current="page"' : ""}>Play</a>
    <a href="${new URL("info.html#about", base)}"${document.body.classList.contains("about-page") ? ' aria-current="page"' : ""}>About</a>
    <a href="${new URL("contact.html", base)}"${document.body.classList.contains("contact-page") ? ' aria-current="page"' : ""}>Contact</a>
  </nav>
`;

const footer = document.querySelector("[data-site-footer]");
if (footer) footer.innerHTML = `<a href="${work.href}">Back to work</a>`;
