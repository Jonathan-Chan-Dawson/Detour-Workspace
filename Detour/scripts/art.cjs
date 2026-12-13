const fs = require("node:fs"),
  { Resvg } = require("@resvg/resvg-js");
for (const [name, width, bg, scale] of [
  ["icon", 1024, "#201e2d", 1],
  ["dark", 1024, "#13121a", 1],
  ["splash", 640, "none", 1],
  ["foreground", 1024, "none", 0.78],
  ["favicon", 96, "#201e2d", 1.15],
]) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-200 -200 400 400" width="400" height="400"><rect x="-200" y="-200" width="400" height="400" fill="${bg}"/><g transform="scale(${scale})">
<path d="M-120 25Q-218 162 55 63" fill="none" stroke="#b6acff" stroke-width="13" stroke-linecap="round"/>
<g transform="rotate(-16)"><rect x="-91" y="-78" width="182" height="184" rx="44" fill="#ef8531"/>
<rect x="-91" y="-101" width="182" height="182" rx="44" fill="#ffda65" stroke="#fff0ab" stroke-width="5"/>
<g fill="#221e2a"><circle cx="-48" cy="-57" r="16"/><circle cx="48" cy="37" r="16"/><path d="M0 -55 Q7 -17 45 -10 Q7 -3 0 35 Q-7 -3 -45 -10 Q-7 -17 0 -55"/></g></g>
<path d="M-147 87Q-40 130 148 3" stroke="#b6acff" stroke-width="13" fill="none" stroke-linecap="round"/>
<path fill="#fff1b2" d="M118 -148Q122 -109 156 -106Q122 -100 118 -63Q112 -100 80 -106Q112 -109 118 -148"/></g></svg>`;
  fs.writeFileSync(
    "assets/" + name + ".png",
    new Resvg(svg, { fitTo: { mode: "width", value: width } }).render().asPng(),
  );
}
const n = 16000,
  buf = Buffer.alloc(44 + 2 * n);
buf.write("RIFF");
buf.writeUInt32LE(36 + n * 2, 4);
buf.write("WAVEfmt ", 8);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20);
buf.writeUInt16LE(1, 22);
buf.writeUInt32LE(32000, 24);
buf.writeUInt32LE(64000, 28);
buf.writeUInt16LE(2, 32);
buf.writeUInt16LE(16, 34);
buf.write("data", 36);
buf.writeUInt32LE(n * 2, 40);
for (let i = 0; i < n; i++) {
  let v = 0;
  [523, 659, 988].forEach((f, j) => {
    let t = i / 32000 - j * 0.075;
    if (t >= 0)
      v +=
        Math.sin(2 * Math.PI * t * f) *
        Math.exp(-14 * t) *
        Math.min(1, t * 200);
  });
  buf.writeInt16LE(Math.round(v * 8000), 44 + i * 2);
}
fs.writeFileSync("assets/chime.wav", buf);
