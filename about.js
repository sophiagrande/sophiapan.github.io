const crossword = document.querySelector(".crossword");
const about = document.querySelector(".about-scene");
const status = document.querySelector("#crossword-status");

// Coordinates are relative to the board in About (final).
const words = [
  { key: "virgo", label: "Virgo", letters: "VIRGO", x: 76.28, y: 130.56, markerX: 80.14, markerY: 109.04, down: true, description: "A Virgo image over the ocean." },
  { key: "carrot-cake", label: "Carrot cake", letters: "CARROTCAKE", x: 240.99, y: 16.51, markerX: 252.21, markerY: -2, down: true, description: "Two photographs of carrot cake." },
  { key: "wong-kar-wai", label: "Wong Kar-wai", letters: "WONGKARWAI", x: 220.54, y: 200.52, markerX: 213.25, markerY: 176.01, down: true, description: "Artwork from In the Mood for Love and Chungking Express." },
  { key: "travel", label: "Travel", letters: "TRAVEL", x: 14.94, y: 130.56, markerX: -2, markerY: 111.40, description: "Travel photos of a lit tower and a fountain." },
  { key: "montreal", label: "Montréal", letters: "MONTRÉAL", x: 159.21, y: 57.40, markerX: 140.63, markerY: 39.46, description: "Two photos of parks in Montréal." },
  { key: "liu-wen", label: "Liu Wen", letters: "LIUWEN", x: 159.21, y: 200.52, markerX: 137.69, markerY: 187.30, description: "A portrait and a Vogue cover featuring Liu Wen." },
  { key: "moviestarplanet", label: "MovieStarPlanet", letters: "MOVIESTARPLANET", x: -4.36, y: 302.75, markerX: 0.51, markerY: 282.59, description: "A group of colourful MovieStarPlanet avatars." }
];

const cellSize = 20.445;
const cellKey = (x, y) => `${Math.round(x)},${Math.round(y)}`;
const cells = new Map();

for (const word of words) {
  [...word.letters].forEach((letter, index) => {
    const x = word.x + (word.down ? 0 : index * cellSize);
    const y = word.y + (word.down ? index * cellSize : 0);
    const key = cellKey(x, y);
    if (!cells.has(key)) cells.set(key, { x, y, letter, words: new Set() });
    cells.get(key).words.add(word.key);
  });
}

const artwork = document.createElement("div");
artwork.className = "crossword-artwork";
artwork.setAttribute("aria-hidden", "true");
for (const cell of cells.values()) {
  const tile = document.createElement("span");
  tile.className = "crossword-cell";
  tile.style.setProperty("--x", cell.x);
  tile.style.setProperty("--y", cell.y);
  tile.classList.toggle("right-edge", !cells.has(cellKey(cell.x + cellSize, cell.y)));
  tile.classList.toggle("bottom-edge", !cells.has(cellKey(cell.x, cell.y + cellSize)));
  tile.textContent = cell.letter;
  cell.tile = tile;
  artwork.append(tile);
}
crossword.append(artwork);

words.forEach((word, index) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `crossword-word${word.down ? " is-down" : ""}`;
  button.dataset.word = word.key;
  button.setAttribute("aria-label", `${index + 1} ${word.down ? "down" : "across"}, ${word.label}`);
  button.setAttribute("aria-pressed", "false");
  for (const [key, value] of Object.entries({
    x: word.x, y: word.y, "marker-x": word.markerX - word.x, "marker-y": word.markerY - word.y,
    columns: word.down ? 1 : word.letters.length, rows: word.down ? word.letters.length : 1
  })) {
    button.style.setProperty(`--${key}`, value);
  }

  const marker = document.createElement("span");
  marker.className = "crossword-marker";
  marker.setAttribute("aria-hidden", "true");
  marker.textContent = String(index + 1).padStart(2, "0");
  button.append(marker);
  crossword.append(button);
});

const controls = [...about.querySelectorAll("[data-word]")];
const reveals = [...about.querySelectorAll("[data-reveal]")];
let current;
let hovered;
let focused;
let pinned;

function render() {
  const next = hovered ?? focused ?? pinned;
  if (next === current) return;
  current = next;
  for (const control of controls) control.classList.toggle("is-revealing", control.dataset.word === current);
  for (const cell of cells.values()) cell.tile.classList.toggle("is-revealing", cell.words.has(current));
  for (const item of reveals) item.classList.toggle("is-revealing", item.dataset.reveal === current);
  const word = words.find(word => word.key === current);
  status.textContent = word ? [word.label, word.description].filter(Boolean).join(". ") : "";
}

function setPinned(key, control) {
  pinned = key;
  about.classList.toggle("has-clue-reveal", Boolean(key && control?.closest(".crossword-clues")));
  for (const control of controls) control.setAttribute("aria-pressed", String(control.dataset.word === pinned));
  render();
}

for (const control of controls) {
  const key = control.dataset.word;
  control.addEventListener("pointerenter", event => {
    if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
    hovered = key;
    render();
  });
  control.addEventListener("pointerleave", () => {
    if (hovered === key) hovered = undefined;
    render();
  });
  control.addEventListener("focus", () => {
    if (!control.matches(":focus-visible")) return;
    hovered = undefined;
    focused = key;
    render();
  });
  control.addEventListener("blur", () => {
    if (focused === key) focused = undefined;
    render();
  });
  control.addEventListener("click", () => {
    if (pinned === key) {
      if (hovered === key) hovered = undefined;
      if (focused === key) focused = undefined;
      setPinned(undefined);
    } else {
      if (hovered !== key) hovered = undefined;
      if (focused !== key) focused = undefined;
      setPinned(key, control);
    }
  });
}

about.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  hovered = undefined;
  focused = undefined;
  setPinned(undefined);
});
