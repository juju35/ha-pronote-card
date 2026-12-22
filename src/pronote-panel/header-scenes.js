// ── The top bar's scenes ──
// One per tab, at the student's: the bedroom, the day as a string of pennants, the cork board of the homework, the
// colour pencils of the averages and the roll call in class. `k` is the drawing kit (hdKit), `d` what the tab says
// (hdFacts); each gives its wall (day and night), what is behind it, its picture and the part kept on a phone.

const hdToday = (k, d) => {
  const { night, p, TONE, BOOKS, R, C, F, G, TL, T, I, shade, box, card, flat, kid, table, lamp, pencil, sheet, bag, pane, backdrop } = k;
  const s = [];
  // The bed under the window
  s.push(shade(66, 80, 70), box(0, 34, 8, 46, p.wood2), box(124, 50, 7, 30, p.wood2), R(6, 60, 120, 14, "#fff", 3), F("M36 56h84q6 0 6 6v13H36Z", night ? "#23684c" : "#35a673"), F("M36 56h16v19H36Z", "#fff", 'opacity=".35"'), [66, 86, 106].map((x) => C(x, 65, 3.4, "#fff", 'opacity=".45"')).join(""), R(11, 50, 26, 13, night ? "#cfd8e2" : "#f4f8fb", 5, 'stroke="#c0ccd8" stroke-width=".7"'));
  s.push(G(48, 56, 0.8, C(0, -7, 8, "#b57b4a") + C(-6, -14, 3.4, "#b57b4a") + C(6, -14, 3.4, "#b57b4a") + C(0, -5, 3.2, "#e6bf94") + C(-3, -9, 1, "#22303f") + C(3, -9, 1, "#22303f") + C(0, -6, 1.1, "#22303f")));
  s.push(pane(66, 5, 50, 36, night ? "#8a6a2a" : "#ffcf66"), R(20, 7, 27, 34, "#24345a", 1), I("rocketLaunch", 33.5, 24, 20, "#ffd257"));
  // The desk: the timetable on the board, the lesson on the laptop
  s.push(shade(246, 80, 98), table(152, 58, 194, 5), box(298, 63, 38, 17, p.wood3, 1), C(317, 71, 1.8, p.wood2), R(156, 6, 74, 34, p.wood2, 2), R(159, 9, 68, 28, night ? "#8a6540" : "#e6bd88", 1));
  s.push([["#cfe6fb", 163, "#e9e0fb"], ["#d9f2de", 177, "#ffe28a"], ["#fdebd0", 191, "#ffc9d2"]].map(([a, x, b], i) => R(x, 12 + (i % 2) * 3, 12, 11, a, 0.6) + R(x, 25 + (i % 2) * 2, 12, 9, b, 0.6)).join(""), sheet(207, 12, 17, 22), C(215, 12, 1.6, "#e5383b"));
  const l = d.lesson;
  s.push(R(236, 18, 68, 36, "#1b2738", 4), R(239.5, 21.5, 61, 29, d.closed || !l ? "#2c3a4a" : l.canceled ? "#c93434" : "#1c7a55", 1), d.closed ? I("palmTree", 270, 36, 21, "#fff") : l ? T(270, 37, 12.6, "#fff", l.time, 56) + T(270, 47, 7.6, "#fff", l.canceled ? d.tr("canceled") : [l.subject, l.room].filter(Boolean).join(" · "), 56) : I("sleep", 270, 36, 18, "#8fa3bd"), F("M228 58l8 -4.5h68l8 4.5Z", p.metal2));
  s.push(flat(162, 58, 36, 6, BOOKS[1]), flat(165, 52, 30, 6, BOOKS[0]), flat(163, 46, 33, 5, BOOKS[2]), lamp(214, 58, 0.72), G(330, 58, 1, F("M-7 0L-8.5 -14H7L5.5 0Z", "#3fb0e8")), pencil(326, 45, 14, "#f2b03d", -8, 3.6), pencil(331, 45, 17, "#e2574c", 4, 3.6));
  s.push(kid(374, 80, 1.58, { top: "#35a673", leg: "#2b3a55", hair: "#3a2a1e" }));
  if (!d.closed) {
    s.push(bag(408, 80, 0.98, "#ef7f4d", "#b9552a"), card(432, 6, 122, 68, 7));
    const rows = d.counts.slice(0, 3);
    rows.forEach(({ icon, label, text, tone }, i) => {
      const y = 40 + (i - (rows.length - 1) / 2) * 21.5;
      s.push(C(445, y, 8.4, TONE[tone]), I(icon, 445, y, 11, "#fff"), TL(458, y + 3.5, 9.6, p.mut, label, 48), TL(547, y + 4, 11.5, p.ink, text, 40, "end"));
    });
  }
  return { wall: ["#e3f4ea", "#c5e5d3", "#1c332a", "#11211b"], back: backdrop({ pattern: "stripe" }), scene: s.join(""), focus: d.closed ? [492, 84] : [430, 126] };
};

const hdTimetable = (k, d) => {
  const { night, p, num, R, C, F, L, A, T, I, shade, box, mark, kid, clock, backdrop } = k;
  const s = [];
  // The alarm clock on the bedside table
  s.push(shade(52, 80, 54), box(6, 56, 92, 24, p.wood), R(2, 53, 100, 5, p.wood3, 2), R(14, 62, 76, 13, p.wood3, 2), C(52, 68.5, 2, p.wood2), L("M36 48l-6 6M68 48l6 6", "#b53a31", 4), A("sway", F("M30 14a10 10 0 0 1 16 -8Z", "#ffc531") + F("M74 14a10 10 0 0 0 -16 -8Z", "#ffc531")), L("M52 6V1", "#b53a31", 3), clock(52, 30, 21, d.start || [7, 0], "#e2574c"), A("glow", L("M22 18q-4 5 -4 10M82 18q4 5 4 10", "#e2574c", 2.2)));
  // One pennant per lesson
  s.push(C(116, 7, 3, p.metal2), C(494, 7, 3, p.metal2), L("M116 7Q305 26 494 7", p.wood2, 2));
  const shown = d.lessons;
  const step = Math.min(60, 360 / Math.max(1, shown.length));
  const w = step - 6;
  shown.forEach((l, i) => {
    const x = 308 - (shown.length * step - 6) / 2 + i * step;
    const u = (x + w / 2 - 116) / 378;
    const y = 7 + 38 * u * (1 - u);
    const color = l.canceled ? (night ? "#4b515c" : "#cdd3da") : l.color;
    const ink = l.canceled && !night ? "#5b6470" : "#fff";
    const c = x + w / 2;
    s.push(A("sway", F(`M${x} ${num(y)}h${w}v44l${-w / 2} 14l${-w / 2} -14Z`, color, l.running ? 'stroke="#fff" stroke-width="2.6"' : "") + F(`M${num(x + w * 0.74)} ${num(y)}h${num(w * 0.26)}v44l${num(-w * 0.26)} 7Z`, "#000", 'opacity=".1"') + R(x, y, w, 4, "#fff", 0, 'opacity=".35"') + T(c, y + 18, 12.4, ink, l.time, w - 6) + T(c, y + 31, 9, ink, l.subject, w - 6, l.canceled ? 'text-decoration="line-through"' : "") + T(c, y + 43, 8, ink, l.room, w - 12)));
    if (l.running) s.push(mark(x + w - 4, y + 4, "ok", "", 6));
    if (l.canceled || l.changed) s.push(mark(x + w - 4, y + 4, l.canceled ? "crit" : "warn", "", 6));
  });
  if (!shown.length) s.push(I("sleep", 305, 44, 30, p.mut));
  s.push(kid(524, 80, 1.62, { top: "#ef7f4d", leg: "#33486b", hair: "#3a2a1e", bag: "#35a673", wave: true }));
  return { wall: ["#fdf2d8", "#f7dda2", "#352b18", "#231c0f"], back: backdrop({ pattern: "dots" }), scene: s.join(""), focus: [0, 104] };
};

const hdHomework = (k, d) => {
  const { night, p, num, R, C, F, L, G, width, TL, T, I, shade, mark, table, pencil, backdrop } = k;
  const s = [];
  // The notebooks of the subjects, the headphones on top
  const pile = d.subjects.slice(0, 5);
  s.push(shade(64, 80, 64));
  pile.forEach(({ name, color }, i) => {
    const o = [4, 0, 7, 2, 6][i];
    const y = 80 - i * 12.4;
    s.push(R(4 + o, y - 12, 114, 12, color, 2), R(104 + o, y - 10.4, 14, 8.8, "#fff", 0.5, 'opacity=".9"'), L(`M${106 + o} ${num(y - 7.5)}h11M${106 + o} ${num(y - 4.5)}h11`, "#b9c5d3", 0.8), TL(12 + o, y - 2.8, 9, "#fff", name, 66));
  });
  s.push(G(94, 80 - pile.length * 12.4, 1, L("M-15 0a15 15 0 0 1 30 0", night ? "#7b8ba5" : "#2b3a55", 3.4) + R(-19, -11, 8, 11, "#35a673", 4) + R(11, -11, 8, 11, "#35a673", 4)));
  // The cork board: to do on the left, done on the right
  s.push(R(142, 5, 328, 72, "#0b1d33", 4, 'opacity=".2"'), R(140, 2, 328, 72, p.wood2, 4), R(145, 7, 318, 62, night ? "#8a6540" : "#e2b680", 1), Array.from({ length: 26 }, (_, i) => C(152 + ((i * 47) % 306), 12 + ((i * 29) % 54), 0.9, night ? "#6b4a2a" : "#b98850")).join(""), L("M304 9V67", "#fff", 2, 'stroke-dasharray="4 4" opacity=".8"'));
  const label = (x, text, color) => R(x, 10, Math.min(120, width(text) * 8.8) + 12, 13, color, 3) + TL(x + 6, 19.8, 8.8, "#fff", text, 120);
  s.push(label(151, d.tr("not_done"), "#b36200"), label(311, d.tr("done"), "#23803a"));
  const NOTES = ["#ffe27a", "#ffb9c6", "#b6e6ff", "#cdeebf"];
  const note = (x, i, h, done) => `<g transform="rotate(${[-3, 2, -2][i % 3]} ${x + 21} 27)">${R(x + 1, 29, 43, 38, "#0b1d33", 1, 'opacity=".25"')}${R(x, 27, 43, 38, NOTES[(i + (done ? 3 : 0)) % 4], 1)}${T(x + 21.5, 43, 9, "#2b2a20", h.subject, 38)}${T(x + 21.5, 53, 7.2, "#4d4a38", h.due, 38)}${done ? L(`M${x + 15} 59l4 4l9 -9`, "#1e7a45", 2.8) : ""}${C(x + 21.5, 28, 2.6, "#e5383b")}</g>`;
  s.push(d.todo.slice(0, 3).map((h, i) => note(152 + i * 49, i, h, false)).join(""), d.done.slice(0, 3).map((h, i) => note(312 + i * 49, i, h, true)).join(""));
  if (d.todo.length > 3) s.push(mark(296, 14, "warn", `+${d.todo.length - 3}`));
  if (!d.todo.length && d.done.length) s.push(I("checkDecagram", 226, 44, 36, "#2f9e44"));
  // The pencil pot
  s.push(shade(516, 80, 34), table(484, 64, 70), G(506, 64, 1, F("M-12 0L-14 -24H12L10 0Z", "#35a673") + R(-14.5, -26, 27, 4, "#23805a", 1)), pencil(498, 40, 18, "#f2b03d", -12, 5), pencil(505, 40, 24, "#e2574c", -2, 5), pencil(512, 40, 20, "#3f8fe0", 9, 5), G(538, 64, 1, C(0, -9, 8, "#e2453c") + L("M0 -17q1 -4 4 -5", "#6b4a2a", 1.8) + F("M1 -19q6 -4 8 1q-5 3 -8 -1Z", "#4aa564")));
  return { wall: ["#e6eef9", "#c9d9ef", "#1f2b40", "#131c2c"], back: backdrop({ pattern: "plank" }), scene: s.join(""), focus: [478, 80] };
};

const hdGrades = (k, d) => {
  const { night, p, num, R, C, F, L, TL, T, I, shade, box, card, pencil, sheet, backdrop } = k;
  const s = [];
  const rows = d.averages.slice(0, 7);
  const y0 = 66;
  const len = (v) => (Math.max(0, Math.min(20, v)) / 20) * 58;
  const step = 344 / Math.max(rows.length, 4);
  const pen = Math.min(19, step * 0.42);
  s.push(shade(176, 80, 178), Array.from({ length: 5 }, (_, i) => L(`M8 ${y0 - i * 14.5}H346`, night ? "#4c4370" : "#c5b7e6", 0.8, 'opacity=".8"')).join(""));
  // One pencil per subject, as long as its average, the class's marked beside it
  rows.forEach(({ value, group, color }, i) => {
    const x = 4 + step * (i + 0.5);
    const h = len(value);
    s.push(pencil(x, y0, Math.max(0, h - pen * 0.75), color, 0, pen));
    if (group !== null) s.push(L(`M${num(x - pen * 0.95)} ${num(y0 - len(group))}h${num(pen * 1.9)}`, night ? "#ffd257" : "#5a3db5", 2, 'stroke-dasharray="4 3"'));
  });
  s.push(box(4, 58, 344, 22, night ? "#23604a" : "#2f9e72", 4), rows.map(({ name, text }, i) => T(4 + step * (i + 0.5), 69, 8, "#fff", name, step - 6) + T(4 + step * (i + 0.5), 77.5, 8.4, "#ffe28a", text, step - 6)).join(""));
  // The marked paper with the overall average
  const color = { ok: "#1e7a45", active: "#1864ab", warn: "#b35c00", crit: "#c62828" }[d.overall?.tone] || "#5b6470";
  s.push(`<g transform="rotate(-4 404 42)">${sheet(370, 4, 68, 74, 5, "#c0cde0")}${L("M380 4v74", "#f08a94", 1.2)}${C(412, 38, 22, "#fff", `stroke="${color}" stroke-width="3"`)}${d.overall ? T(412, 39, 17, color, d.overall.text, 36) + L("M402 43.5h20", color, 1.6) + T(412, 53.5, 9.4, color, "20") : I("minus", 412, 38, 20, color)}${d.overall?.tone === "ok" ? I("star", 432, 14, 15, "#ffb01f") : ""}</g>`);
  // The latest grades, brought back to 20, as a curve
  s.push(card(452, 8, 102, 64, 7), TL(460, 22, 8.6, p.mut, d.period || d.tr("latest_grades"), 70), R(460, 29, 86, 34, night ? "#1d2940" : "#f4f1fb", 3));
  if (d.curve.length > 1) {
    const at = (v, i) => [num(464 + (i * 78) / (d.curve.length - 1)), num(61 - (Math.max(0, Math.min(20, v)) / 20) * 29)];
    const points = d.curve.map(at);
    const line = points.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("");
    const up = d.curve.at(-1) >= d.curve[0];
    const c = up ? "#2f9e44" : "#f08c00";
    s.push(F(`${line}V63H464Z`, c, 'opacity=".2"'), L(line, c, 2.6), C(...points.at(-1), 4, c, 'stroke="#fff" stroke-width="1.5"'), I(up ? "trendingUp" : "trendingDown", 540, 18.5, 15, c));
  }
  return { wall: ["#f3eefc", "#dccff5", "#2a2342", "#1a152c"], back: backdrop({}), scene: s.join(""), focus: [448, 108] };
};

const hdLife = (k, d) => {
  const { night, p, TONE, R, C, L, TL, T, I, shade, box, mark, kid, KIDS, pencil, sheet, backdrop } = k;
  const s = [];
  // The teacher at the white board, the class at their desks, an empty chair for an absence to justify
  s.push(R(6, 8, 108, 50, "#0b1d33", 2, 'opacity=".18"'), R(4, 5, 108, 50, p.metal2, 2), R(7, 8, 102, 44, night ? "#e6ebf0" : "#fff", 1), T(44, 25, 11, "#1c7a55", d.tr("school_life"), 64), L("M18 34h46M18 42h32", "#8fa3bd", 2.2), kid(94, 80, 1.72, { top: "#35608f", leg: "#26344f", hair: "#7a7f88" }), `<g transform="rotate(-8 112 56)">${R(105, 46, 16, 20, "#c98f5a", 1.5)}${R(107, 49, 12, 15, "#fff", 0.5)}</g>`);
  [[150, KIDS[0]], [204, KIDS[1]], [258, { top: "#35a673", hair: "#8a4a24", long: true }], [312, KIDS[2]]].forEach(([x, who], i) => {
    const away = d.pending && i === 2;
    s.push(box(x - 12, 40, 24, 16, night ? "#a8552c" : "#ef8a4d", 4));
    if (away) s.push(L(`M${x - 12} 40h24v16h-24Z`, "#e5383b", 1.6, 'stroke-dasharray="3 3"'), C(x, 27, 8.4, "none", `stroke="${p.mut}" stroke-width="1.6" stroke-dasharray="3 2.5"`), mark(x + 15, 28, "crit", "", 8));
    else s.push(kid(x, 80, 1.3, { ...who, bag: "", sit: true }));
    s.push(R(x - 22, 57, 44, 4.4, p.wood3, 1.5), L(`M${x - 18} 61v19M${x + 18} 61v19`, p.metal2, 2.6), away ? "" : sheet(x - 9, 53, 18, 4, 0), i % 2 ? pencil(x + 12, 57, 6, "#f2b03d", 60, 2.4) : "");
  });
  // The register
  s.push(shade(452, 80, 100), R(350, 6, 204, 70, "#0b1d33", 5, 'opacity=".18"'), R(348, 3, 204, 70, night ? "#6b4d35" : "#c98f5a", 5), R(354, 9, 192, 60, p.card, 2), R(428, -1, 44, 11, p.metal2, 3));
  d.life.slice(0, 4).forEach(({ icon, label, count, tone }, i) => {
    const x = 362 + (i % 2) * 94;
    const y = 26 + (i >> 1) * 26;
    s.push(C(x + 9, y, 10, TONE[tone]), I(icon, x + 9, y, 13, "#fff"), T(x + 29, y + 5.5, 15, p.ink, count, 18), TL(x + 40, y + 3.4, 9, p.mut, label, 48));
  });
  return { wall: ["#e2eff8", "#c3dcec", "#1b2d3d", "#111e2a"], back: backdrop({ floor: "tiles" }), scene: s.join(""), focus: [232, 108] };
};

export const HD_SCENES = { today: hdToday, timetable: hdTimetable, homework: hdHomework, grades: hdGrades, school_life: hdLife };
