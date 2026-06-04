import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const css = await readFile(new URL("../styles.css", import.meta.url), "utf8");

const expected = [
  "Casabianca UI Mono / Display Experiment",
  "This is a specimen, not a production font family.",
  "Display study 001",
  "LIGHT UI",
  "DARK UI",
  ".display-glyph",
  ".terminal",
];

const output = `${html}\n${css}`;

for (const phrase of expected) {
  if (!output.includes(phrase)) {
    throw new Error(`Missing expected specimen content: ${phrase}`);
  }
}

console.log("Verified Casabianca type specimen.");
