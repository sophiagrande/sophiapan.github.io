const projects = new Map([
  ["bumble", { title: "Bumble" }],
  ["vietnam", { title: "Made in Vietnam" }],
  ["ferry", { title: "NYC Ferry" }],
  ["bai", { title: "Bai" }],
  ["typeface", { title: "Mending Typeface" }],
  ["capcut", { title: "CapCut" }]
]);

const key = new URLSearchParams(location.search).get("work");
const project = projects.get(key);

if (project) {
  const custom = document.getElementById(`${key}-template`);
  const template = custom ?? document.getElementById("project-template");
  const layout = template.content.cloneNode(true);
  const article = document.querySelector("#case-study");

  if (custom) {
    document.body.classList.add("work-page", "case-page");
  } else {
    layout.querySelector("h1").textContent = project.title;
    layout.querySelector(".project-intro > p").textContent = "Case study coming soon.";
  }

  const strip = layout.querySelector(".case-strip");
  if (strip) {
    const startButton = document.createElement("button");
    startButton.type = "button";
    startButton.className = "case-start";
    startButton.textContent = "Back to start";
    startButton.setAttribute("aria-controls", "case-gallery");
    strip.id = "case-gallery";
    layout.prepend(startButton);
  }

  history.scrollRestoration = "manual";
  window.addEventListener("pageshow", event => {
    if (!event.persisted) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    for (const gallery of article.querySelectorAll(".case-strip, .case-media-row")) {
      gallery.scrollTo({ left: 0, behavior: "instant" });
    }
  });

  article.replaceChildren(layout);
  document.title = `${project.title} — Sophia Pan`;
}
