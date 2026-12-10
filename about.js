const crossword = document.querySelector(".crossword");
const about = document.querySelector(".about-scene");
const status = document.querySelector("#crossword-status");

// Coordinates are relative to the board in About (final).
const words = [
  { key: "virgo", label: "Virgo", letters: "VIRGO", column: 3, row: 0, grid: "travel", markerX: 87.56, markerY: 114, down: true, description: "A Virgo image over the ocean." },
  { key: "carrot-cake", label: "Carrot cake", letters: "CARROTCAKE", column: 4, row: 0, markerX: 252.56, markerY: 0, down: true, description: "Two photographs of carrot cake." },
  { key: "wong-kar-wai", label: "Wong Kar-wai", letters: "WONGKARWAI", column: 3, row: 9, markerX: 231.56, markerY: 184, down: true, description: "Artwork from In the Mood for Love and Chungking Express." },
  { key: "travel", label: "Travel", letters: "TRAVEL", column: 0, row: 0, grid: "travel", markerX: -0.44, markerY: 140, description: "Travel photos of a lit tower and a fountain." },
  { key: "montreal", label: "Montréal", letters: "MONTRÉAL", column: 0, row: 2, markerX: 144.56, markerY: 67, description: "Two photos of parks in Montréal." },
  { key: "liu-wen", label: "Liu Wen", letters: "LIUWEN", column: 0, row: 9, markerX: 144.56, markerY: 210, description: "A portrait and a Vogue cover featuring Liu Wen." },
  { key: "moviestarplanet", label: "MovieStarPlanet", letters: "MOVIESTARPLANET", column: -8, row: 14, markerX: 6.62, markerY: 286.75, description: "A group of colourful MovieStarPlanet avatars." }
];

const cellSize = 20.445;
const origins = { main: [170.76, 26.51], travel: [26.5, 140.56] };
const cellKey = (grid, column, row) => `${grid}:${column},${row}`;
const cells = new Map();

for (const word of words) {
  const grid = word.grid ?? "main";
  const [originX, originY] = origins[grid];
  word.x = originX + word.column * cellSize;
  word.y = originY + word.row * cellSize;
  [...word.letters].forEach((letter, index) => {
    const column = word.column + (word.down ? 0 : index);
    const row = word.row + (word.down ? index : 0);
    const key = cellKey(grid, column, row);
    if (!cells.has(key)) {
      cells.set(key, { grid, column, row, x: originX + column * cellSize,
        y: originY + row * cellSize, letter, words: new Set() });
    }
    const cell = cells.get(key);
    cell.words.add(word.key);
    if (index === 0) cell.isFirstLetter = true;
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
  tile.classList.toggle("right-edge", !cells.has(cellKey(cell.grid, cell.column + 1, cell.row)));
  tile.classList.toggle("bottom-edge", !cells.has(cellKey(cell.grid, cell.column, cell.row + 1)));
  const letter = document.createElement("span");
  letter.className = "crossword-letter";
  letter.textContent = cell.letter;
  tile.classList.toggle("is-first-letter", Boolean(cell.isFirstLetter));
  tile.append(letter);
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
