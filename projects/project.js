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
    startButton.textContent = "Back to Start";
    startButton.setAttribute("aria-controls", "case-gallery");
    strip.id = "case-gallery";
    layout.prepend(startButton);
  }

  const viewer = layout.querySelector(".artwork-viewer");
  if (viewer) {
    const content = viewer.querySelector(".artwork-viewer-content");
    const close = viewer.querySelector(".artwork-close");
    let opener;

    for (const artwork of strip.querySelectorAll("[data-artwork]")) {
      const trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "artwork-open";
      trigger.setAttribute("aria-haspopup", "dialog");
      const photo = artwork.querySelector(".social-image, .work-image") ?? artwork.querySelector("img");
      trigger.setAttribute("aria-label", `Enlarge artwork: ${photo.alt}`);
      artwork.append(trigger);

      trigger.addEventListener("click", () => {
        opener = trigger;
        viewer.dataset.artworkType = artwork.dataset.artwork;
        const enlarged = artwork.cloneNode(true);
        enlarged.querySelector(".artwork-open")?.remove();
        if (artwork.dataset.artwork === "photo") {
          const panel = artwork.closest(".case-panel").cloneNode(false);
          panel.append(enlarged);
          content.replaceChildren(panel);
        } else {
          content.replaceChildren(enlarged);
        }
        viewer.showModal();
      });
    }

    close.addEventListener("click", () => viewer.close());
    viewer.addEventListener("click", event => {
      if (event.target === viewer || event.target === content) viewer.close();
    });
    viewer.addEventListener("close", () => {
      content.replaceChildren();
      opener?.focus({ preventScroll: true });
    });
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
