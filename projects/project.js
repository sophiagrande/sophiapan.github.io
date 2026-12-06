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

  article.replaceChildren(layout);
  document.title = `${project.title} — Sophia Pan`;
}
