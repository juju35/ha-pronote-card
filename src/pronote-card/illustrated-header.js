// ── Illustrated header ──
// The banner: the title on the left over the wall, and at the right the student's desk (cork board, laptop, schoolbag)
// with what the student's day is at: "homework" (homework to do for the next school day: the pen writes on the sheet, a
// badge counts it), "grade" (a grade of the last days: the teacher's stamp lands on the test paper), "message" (unread
// school information: the envelope bobs, its badge counts them), "done" (that homework all done: a green check is drawn on
// the sheet, sparkles twinkle), "none" (no homework: the laptop is off, an apple waits on the books). A 10 px floor strip runs
// under the whole banner. Drawn in a 230 × 80 picture (x 200 to 430) anchored bottom right; while school is closed
// (`closure`, the season), closureSceneSvg adds a suitcase and the season's piece. No ids, so that two cards on a page
// never share one.
import { closureSceneSvg } from "./closure-scene.js";
import { studentDeskSvg } from "./student-desk.js";
import { esc } from "./core.js";

export const deskSvg = (state, night, stamp = "", count = 0, closure = "") => {
  const badge = (x, y) =>
    count
      ? `<g class="count"><circle cx="${x}" cy="${y}" r="5" fill="#e5383b"/><text x="${x}" y="${y + 2.3}" text-anchor="middle" font-size="6.4" font-weight="700" fill="#fff" font-family="sans-serif">${count > 9 ? "9+" : count}</text></g>`
      : "";
  const sheet = (body) =>
    `<g class="sheet" transform="translate(170 26)"><rect x="-13" y="-11" width="26" height="22" rx="2" fill="#fff" stroke="#c9ced6"/>${body}</g>`;
  const lines = `<path d="M-8 -5h16M-8 0h12M-8 5h14" stroke="#c3cad3" stroke-width="1.2" stroke-linecap="round"/>`;
  const writing = `<path class="write w1" d="M-8 -5h16" stroke="var(--pc-accent)" stroke-width="1.2" stroke-linecap="round" pathLength="10"/>
      <path class="write w2" d="M-8 0h12" stroke="var(--pc-accent)" stroke-width="1.2" stroke-linecap="round" pathLength="10"/>
      <path class="write w3" d="M-8 5h14" stroke="var(--pc-accent)" stroke-width="1.2" stroke-linecap="round" pathLength="10"/>`;
  const pen = `<g class="pen" transform="translate(-8 -5)"><g><path d="M0 0l1.6-4.4 7.6-11 2.8 2-7.6 11z" fill="#f5b400" stroke="#9a7000" stroke-width=".5"/><path d="M0 0l1.6-4.4 2.8 2z" fill="#3c3c3c"/></g></g>`;
  const fs = stamp.length > 3 ? 4.6 : stamp.length > 2 ? 5.4 : 6.4;
  const top = {
    homework: `${sheet(`${writing}${pen}`)}${badge(183, 15)}`,
    done: `${sheet(`${lines}<g class="tick"><circle cx="7" cy="6" r="6" fill="var(--pc-ok)"/><path class="check" d="M4 6.3l2 2 4-4.3" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" pathLength="20"/></g>`)}
      <g class="sparkles" fill="#f6c343"><path class="s1" d="M190 10l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/><path class="s2" d="M150 12l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/><path class="s3" d="M192 36l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/></g>`,
    grade: sheet(
      `<path d="M-9 -6h14M-9 -1h10" stroke="#c3cad3" stroke-width="1.2" stroke-linecap="round"/><g transform="rotate(-12 4 4)"><g class="stamp"><circle cx="4" cy="4" r="8" fill="rgba(229,72,77,.08)" stroke="#e5484d" stroke-width="1.4"/><text x="4" y="${4 + fs * 0.36}" text-anchor="middle" font-size="${fs}" font-weight="700" font-family="sans-serif" fill="#e5484d">${esc(stamp)}</text></g></g>`,
    ),
    message: `<g class="bubble"><rect x="152" y="12" width="36" height="22" rx="4" fill="#fff" stroke="#c9ced6"/><path d="M156 16l14 8 14-8" stroke="#2f80ed" stroke-width="1.2" fill="none" stroke-linejoin="round"/>${badge(188, 12)}</g>`,
    none: closure ? "" : `<rect x="308" y="75" width="28" height="5" fill="#2f80ed" rx="1"/><rect x="310" y="70" width="25" height="5" fill="#f5b400" rx="1"/><rect x="309" y="65" width="26" height="5" fill="#43a047" rx="1"/><path d="M313 77.5h14M315 72.5h13M314 67.5h11" stroke="#fff" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/><path d="M318 65q-7 -3 -5 -8q2 -4 6 -2q4 -2 6 2q2 5 -5 8Z" fill="#e5383b"/><path d="M319.5 55.5q0 -3 2.5 -4" stroke="#5a7a2e" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  }[state];
  // Where the sheet or the envelope is: above the headphones; above the lamp while school is closed.
  const place = closure ? "translate(192 -5)" : "translate(233 -3)";
  const waiting = state === "none" ? top : closure && state === "done" ? "" : `<g transform="${place}">${top}</g>`;
  return `<div class="pc-ground" aria-hidden="true"></div><svg class="pc-desk ${state}" viewBox="200 0 230 80" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" focusable="false">
    ${studentDeskSvg(state, night, stamp, count, closure)}${closure ? closureSceneSvg(closure, night) : ""}
    ${waiting}
  </svg>`;
};

// The picture fades in right of the header's text, whatever its length and the card's width: --sf0 and --sf1 are where
// the fade starts and ends in the picture. `limit`: the share of the picture the text may cover at most.
export const fitScene = (root, text, limit) => {
  const banner = root?.querySelector?.(".banner");
  const box = banner?.querySelector?.(".pc-desk")?.getBoundingClientRect?.();
  if (!box?.width || !banner.style?.setProperty) return;
  let end = 0;
  for (const n of banner.querySelectorAll(text)) {
    const range = document.createRange();
    range.selectNodeContents(n);
    end = Math.max(end, Math.min(n.getBoundingClientRect().right, range.getBoundingClientRect().right));
  }
  const from = Math.round(Math.min(Math.max(end - box.left - 4, 0), box.width * limit));
  banner.style.setProperty("--sf0", `${from}px`);
  banner.style.setProperty("--sf1", `${from + Math.round(box.width * 0.15)}px`);
};

export const BANNER_STYLE = `
  .banner { position: relative; overflow: hidden; height: 90px; --g: 10px; color: #0d2a45; background: linear-gradient(#fff, #fff) 0 calc(100% - 10px) / 100% 6px no-repeat, linear-gradient(#e4f3ec, #c3e2d3); }
  .banner.night { color: #fff; background: linear-gradient(#3b4a57, #3b4a57) 0 calc(100% - 10px) / 100% 6px no-repeat, linear-gradient(#20362d, #2d4a3e); }
  .pc-desk { position: absolute; right: 0; bottom: 10px; width: 230px; height: 80px; overflow: hidden;
             -webkit-mask-image: linear-gradient(90deg, transparent var(--sf0, 0px), #000 var(--sf1, 34px), #000 calc(100% - var(--sf2, 0px)), transparent); mask-image: linear-gradient(90deg, transparent var(--sf0, 0px), #000 var(--sf1, 34px), #000 calc(100% - var(--sf2, 0px)), transparent); }
  .pc-ground { position: absolute; left: 0; right: 0; bottom: 0; height: 10px; background: linear-gradient(#b98a5c, #b98a5c) 0 0 / 100% 1px no-repeat, repeating-linear-gradient(90deg, #dcb077 0 40px, #c79a5f 40px 41px); }
  .night .pc-ground { background: linear-gradient(#6b5335, #6b5335) 0 0 / 100% 1px no-repeat, repeating-linear-gradient(90deg, #5b4630 0 40px, #4a3825 40px 41px); }
  .night .pc-desk .sheet { filter: brightness(.9); }
  .htext { position: absolute; z-index: 1; left: 12px; top: 0; bottom: 10px; right: calc(min(200px, 62%) * .52);
           display: flex; align-items: center; gap: 10px; min-width: 0; }
  .zoomable .htext { right: calc(min(200px, calc(62% - 28px)) * .52 + 28px); }
  .htext .titles { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
  .htext .name { font-size: 16px; font-weight: 500; }
  .banner .sub { color: #3b5b78; }
  .banner .status { font-size: 12px; line-height: 16px; color: #24405e; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .banner.night .sub { color: rgba(255,255,255,.66); }
  .banner.night .status { color: rgba(255,255,255,.86); }
  /* The round icon on the wall: white glass, the icon in the colour of the status. */
  .banner .type-icon { background: rgba(255,255,255,.66); box-shadow: inset 0 0 0 1px rgba(120,90,60,.16); }
  .banner .type-icon .icon, .banner .type-icon:is(.ok, .warn, .crit, .idle, .active) .icon { fill: color-mix(in srgb, var(--pc-tint) 82%, #000); }
  .banner.night .type-icon { background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); }
  .banner.night .type-icon .icon, .banner.night .type-icon:is(.ok, .warn, .crit, .idle, .active) .icon { fill: color-mix(in srgb, var(--pc-tint) 72%, #fff); }
  .banner .chip { line-height: 16px; background: color-mix(in srgb, var(--c) 18%, rgba(255,255,255,.78)); color: color-mix(in srgb, var(--c) 45%, #0d2a45); }
  .banner.night .chip { background: color-mix(in srgb, var(--c) 30%, rgba(8,18,38,.55)); color: color-mix(in srgb, var(--c) 35%, #ffffff); }
  .banner :is(.zoom, .open-panel) { position: absolute; z-index: 2; top: 5px; right: 5px; margin: 0; display: grid; place-items: center; color: #33506b;
                  background: rgba(255,255,255,.55); box-shadow: inset 0 0 0 1px rgba(255,255,255,.7); backdrop-filter: blur(4px); }
  .banner :is(.zoom, .open-panel):hover { background: rgba(255,255,255,.75); color: #33506b; }
  .banner .open-panel:has(+ .zoom) { right: 33px; }
  .banner.night :is(.zoom, .open-panel) { color: #fff; background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
  .banner.night :is(.zoom, .open-panel):hover { background: rgba(255,255,255,.22); color: #fff; }
  .pc-desk .write { stroke-dasharray: 10; stroke-dashoffset: 0; }
  .pc-desk.homework .write { animation: pc-write 3s linear infinite; }
  .pc-desk.homework .w2 { animation-name: pc-write2; } .pc-desk.homework .w3 { animation-name: pc-write3; }
  .pc-desk.homework .pen { animation: pc-pen 3s linear infinite; }
  .pc-desk .tick { transform-box: fill-box; transform-origin: center; animation: pc-pop .35s cubic-bezier(.3,1.6,.6,1) both; }
  .pc-desk .check { stroke-dasharray: 20; animation: pc-draw .5s ease-out .25s both; }
  .pc-desk .sparkles path { transform-box: fill-box; transform-origin: center; animation: pc-twinkle 1.8s ease-in-out infinite; }
  .pc-desk .sparkles .s2 { animation-delay: .6s; } .pc-desk .sparkles .s3 { animation-delay: 1.2s; }
  .pc-desk .stamp { transform-box: fill-box; transform-origin: center; animation: pc-stamp 3.2s cubic-bezier(.3,1.4,.6,1) infinite; }
  .pc-desk .bubble { animation: pc-bob 2.4s ease-in-out infinite alternate; }
  .pc-desk .count { transform-box: fill-box; transform-origin: center; animation: pc-pulse 1.2s ease-in-out infinite alternate; }
  /* The pen's tip follows the three lines as they are written (pc-write in SCENE_STYLE). */
  @keyframes pc-pen {
    0% { transform: translate(-8px, -5px); } 25% { transform: translate(8px, -5px); } 30% { transform: translate(-8px, 0); }
    55% { transform: translate(4px, 0); } 60% { transform: translate(-8px, 5px); } 78%, 92% { transform: translate(6px, 5px); }
    100% { transform: translate(-8px, -5px); }
  }
  @keyframes pc-stamp { 0% { transform: scale(1.8); opacity: 0; } 12%, 88% { transform: scale(1); opacity: 1; } 100% { transform: scale(1); opacity: 0; } }
  @keyframes pc-bob { from { transform: translateY(0); } to { transform: translateY(-3px); } }
  @keyframes pc-pulse { from { transform: scale(1); } to { transform: scale(1.18); } }
  /* Narrow card: a smaller picture, then the wall alone. */
  @container (max-width: 330px) { .pc-desk { width: 172px; height: 60px; } }
  @container (max-width: 260px) { .pc-desk { display: none; } .htext, .zoomable .htext { right: 40px; } .two .htext { right: 64px; } }
`;

// Night picture: forced by illustration_theme, else Home Assistant's dark theme alone (a light theme keeps the day
// picture after sunset).
export const isNight = (hass, config) => {
  if (config.illustration_theme === "night") return true;
  if (config.illustration_theme === "day") return false;
  return !!hass?.themes?.darkMode;
};
