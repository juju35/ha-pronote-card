import { esc } from "./core.js";

// ── The illustrated header's picture ──
// The student's corner: a cork board with the timetable, the desk with a laptop, a lamp and headphones. The laptop tells
// what the day is at: the grade, the number of messages or of homework left, a check once it is done, a star during a
// closure; its screen is off when there is nothing. The schoolbag gives way to a suitcase while school is closed.
export const studentDeskSvg = (state, night, stamp = "", count = 0, closure = "") => {
  const k = (day, dark) => (night ? dark : day);
  const colors = ["#9fd8bd", "#bcd8f8", "#ffd9a0", "#d9c8f8"];
  const lessons = [0, 3, 2, 1].map((c, x) => [0, 1, 2, 3].map((r) => `<rect x="${237 + x * 6.7}" y="${18 + r * 5.5}" width="5.8" height="4.6" fill="${colors[(c + r) % 4]}" rx=".4"/>`).join("")).join("");
  const nb = count > 99 ? "99+" : String(count || "…");
  const [screen, text] = state === "none" && closure ? ["#17805f", "★"] : { homework: ["#c2560a", nb], grade: ["#17805f", stamp], message: ["#1f6fb8", nb], done: ["#17805f", "✓"], none: ["#2c3a4a", ""] }[state];
  return `<rect x="228" y="8" width="80" height="40" fill="${k("#a87447", "#6b4d35")}" rx="1"/>
    <rect x="231" y="11" width="74" height="34" fill="${k("#d9b07a", "#8a6a42")}"/>
    <rect x="235" y="14" width="30" height="27" fill="#fff" rx="0.6"/>
    ${lessons}
    <circle cx="250" cy="14.5" r="1.5" fill="#e5383b"/>
    <rect x="270" y="15" width="13" height="13" fill="#ffe27a" rx="0.4" transform="rotate(4 276 21)"/>
    <path d="M272.5 19h8M272.5 22.5h6" stroke="#b8923a" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="287" y="16" width="14" height="18" fill="#fff" rx="0.4" transform="rotate(-5 294 25)"/>
    <path d="M288 31l4 -7l3 4l2 -3l4 5Z" fill="#6bb0d8"/>
    <rect x="270" y="32" width="12" height="10" fill="#ff9db0" rx="0.4"/>
    <rect x="282" y="60" width="142" height="4" fill="${k("#e3c49a", "#7a6248")}" rx="1"/>
    <rect x="384" y="64" width="34" height="16" fill="${k("#fff", "#59636f")}" rx="1"/>
    <path d="M384 72h34" stroke="#c3ccd6" stroke-width="0.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="401" cy="68" r="1.2" fill="${screen}"/><circle cx="401" cy="76" r="1.2" fill="${screen}"/>
    <path d="M288 64V80" stroke="${k("#c39d6b", "#5b4733")}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <g transform="translate(296 60) scale(1.1)"><rect x="3" y="-24" width="36" height="22" fill="#24303d" rx="1.5"/><rect x="5" y="-22" width="32" height="17.5" fill="${screen}"/><path d="M0 -2H42L40 0H2Z" fill="${k("#c3ccd6", "#8b98a8")}"/></g>
    <text x="319" y="48.5" text-anchor="middle" font-size="${text.length > 3 ? 10 : 12}" font-weight="700" fill="#fff" font-family="sans-serif">${esc(text)}</text>
    <path d="M352 60V40L366 26" stroke="${k("#e5684a", "#a8432c")}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M358 20l14 5l-6 11l-12 -8Z" fill="${k("#e5684a", "#a8432c")}"/>
    <ellipse cx="352" cy="48" rx="26" ry="20" fill="#ffd98a" opacity="${k("0.12", "0.21")}"/>
    <rect x="345" y="58" width="14" height="2.4" fill="${k("#e5684a", "#a8432c")}" rx="1"/>
    <rect x="372" y="48" width="10" height="12" fill="#3fb8e8" rx="1"/>
    <path d="M374 48l-1 -9M377 48V37M380 48l2 -10" stroke="#ffb400" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M394 60v-6a9 9 0 0 1 18 0v6" fill="none" stroke="#24384f" stroke-width="2.6"/>
    <rect x="391" y="53" width="6" height="8" fill="#24384f" rx="2"/>
    <rect x="409" y="53" width="6" height="8" fill="#24384f" rx="2"/>
    ${closure ? "" : `<g transform="translate(264 80)"><path d="M-5 -25q0 -6 5 -6t5 6" stroke="#1f7f58" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-12 -18q0 -8 12 -8t12 8V-3q0 3 -3 3H-9q-3 0 -3 -3Z" fill="#2fae7a"/><rect x="-8" y="-12" width="16" height="9" fill="#1f7f58" rx="2"/><path d="M-8 -9H8" stroke="#fff" stroke-width="0.8" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/><rect x="-2" y="-10.5" width="4" height="3.5" fill="#ffd257" rx="0.8"/></g>`}`;
};
