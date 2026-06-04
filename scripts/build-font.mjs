import { mkdir, writeFile } from "node:fs/promises";
import opentype from "opentype.js";
import { ttf2woff, ttftowoff2, woff2 } from "fonteditor-core";

const familyName = "Casabianca UI Mono Experimental";
const outDir = new URL("../fonts/", import.meta.url);
await woff2.init();

const patterns = {
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01111", "10000", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  J: ["00111", "00010", "00010", "00010", "10010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  0: ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  1: ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  2: ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  3: ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  4: ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  5: ["11111", "10000", "10000", "11110", "00001", "00001", "11110"],
  6: ["01111", "10000", "10000", "11110", "10001", "10001", "01110"],
  7: ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  8: ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  9: ["01110", "10001", "10001", "01111", "00001", "00001", "11110"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ",": ["00000", "00000", "00000", "00000", "00000", "01100", "01000"],
  ":": ["00000", "01100", "01100", "00000", "01100", "01100", "00000"],
  ";": ["00000", "01100", "01100", "00000", "01100", "01000", "10000"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  "_": ["00000", "00000", "00000", "00000", "00000", "00000", "11111"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "@": ["01110", "10001", "10111", "10101", "10111", "10000", "01111"],
  "&": ["01100", "10010", "10100", "01000", "10101", "10010", "01101"],
  "$": ["00100", "01111", "10100", "01110", "00101", "11110", "00100"],
  "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "=": ["00000", "11111", "00000", "00000", "11111", "00000", "00000"],
  "(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
  ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  "?": ["01110", "10001", "00001", "00010", "00100", "00000", "00100"],
};

const aliases = {
  a: "A", b: "B", c: "C", d: "D", e: "E", f: "F", g: "G", h: "H", i: "I", j: "J", k: "K", l: "L", m: "M",
  n: "N", o: "O", p: "P", q: "Q", r: "R", s: "S", t: "T", u: "U", v: "V", w: "W", x: "X", y: "Y", z: "Z",
};

const cell = 70;
const gap = 12;
const startX = 76;
const topY = 760;
const advanceWidth = 660;

function addRoundedRect(path, x, y, width, height, radius = 10) {
  const r = Math.min(radius, width / 2, height / 2);
  path.moveTo(x + r, y);
  path.lineTo(x + width - r, y);
  path.quadraticCurveTo(x + width, y, x + width, y + r);
  path.lineTo(x + width, y + height - r);
  path.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  path.lineTo(x + r, y + height);
  path.quadraticCurveTo(x, y + height, x, y + height - r);
  path.lineTo(x, y + r);
  path.quadraticCurveTo(x, y, x + r, y);
  path.closePath();
}

function glyphFor(char) {
  const pattern = patterns[char] ?? patterns[aliases[char]] ?? patterns["?"];
  const path = new opentype.Path();

  if (char !== " ") {
    pattern.forEach((row, rowIndex) => {
      [...row].forEach((bit, colIndex) => {
        if (bit !== "1") return;
        const x = startX + colIndex * (cell + gap);
        const y = topY - (rowIndex + 1) * cell - rowIndex * gap;
        addRoundedRect(path, x, y, cell, cell, 9);
      });
    });
  }

  return new opentype.Glyph({
    name: char === " " ? "space" : `uni${char.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")}`,
    unicode: char.codePointAt(0),
    advanceWidth,
    path,
  });
}

const notdefPath = new opentype.Path();
addRoundedRect(notdefPath, 96, 160, 460, 620, 14);
notdefPath.moveTo(144, 220);
notdefPath.lineTo(510, 720);
notdefPath.moveTo(510, 220);
notdefPath.lineTo(144, 720);

const glyphs = [
  new opentype.Glyph({ name: ".notdef", advanceWidth, path: notdefPath }),
  ...Array.from(" ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,:;-_/@&$%+=()!?").map(glyphFor),
];

const font = new opentype.Font({
  familyName,
  styleName: "Regular",
  fullName: `${familyName} Regular`,
  postScriptName: "CasabiancaUIMonoExperimental-Regular",
  unitsPerEm: 1000,
  ascender: 880,
  descender: -160,
  glyphs,
});

await mkdir(outDir, { recursive: true });

const ttfArrayBuffer = font.toArrayBuffer();
const ttfBuffer = Buffer.from(ttfArrayBuffer);
const woffBuffer = Buffer.from(ttf2woff(ttfArrayBuffer));
const woff2Buffer = Buffer.from(ttftowoff2(ttfArrayBuffer));

await writeFile(new URL("CasabiancaUIMonoExperimental-Regular.ttf", outDir), ttfBuffer);
await writeFile(new URL("CasabiancaUIMonoExperimental-Regular.woff", outDir), woffBuffer);
await writeFile(new URL("CasabiancaUIMonoExperimental-Regular.woff2", outDir), woff2Buffer);

console.log("Generated Casabianca UI Mono Experimental font files.");
