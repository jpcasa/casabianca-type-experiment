import { readFile, stat } from "node:fs/promises";
import opentype from "opentype.js";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const css = await readFile(new URL("../styles.css", import.meta.url), "utf8");

const expected = [
  "Casabianca UI Mono / Display Experiment",
  "This is a specimen, not a production font family.",
  "Casabianca UI Mono Experimental Regular",
  "Download TTF",
  "@font-face",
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

const fontUrls = [
  new URL("../fonts/CasabiancaUIMonoExperimental-Regular.ttf", import.meta.url),
  new URL("../fonts/CasabiancaUIMonoExperimental-Regular.woff", import.meta.url),
  new URL("../fonts/CasabiancaUIMonoExperimental-Regular.woff2", import.meta.url),
];

for (const fileUrl of fontUrls) {
  const info = await stat(fileUrl);
  if (info.size < 1000) {
    throw new Error(`Generated font file is unexpectedly small: ${fileUrl.pathname}`);
  }
}

const ttfBytes = await readFile(fontUrls[0]);
const font = opentype.parse(
  ttfBytes.buffer.slice(ttfBytes.byteOffset, ttfBytes.byteOffset + ttfBytes.byteLength),
);
for (const char of ["A", "a", "0", "?", "@"]) {
  const glyph = font.charToGlyph(char);
  if (!glyph || glyph.name === ".notdef") {
    throw new Error(`Missing expected glyph: ${char}`);
  }
}

console.log("Verified Casabianca type specimen and generated font files.");
