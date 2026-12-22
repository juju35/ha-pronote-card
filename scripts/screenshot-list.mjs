// The README screenshots (PNG) and animations (GIF) rendered by scripts/screenshots.mjs.
// Every capture has a twin in the other theme ("-dark" for a light capture, "-light" for a dark one)
// that shows exactly the same state: only the theme differs (checked by test/screenshots.test.mjs).
import { canceled, closed, homeworkDone, homeworkToDo, inClass } from "./mock-states.mjs";

// The light capture and its dark twin.
const both = (file, type, width, config = {}, extra = {}) => [
  { file, type, theme: "light", width, config, ...extra },
  { file: `${file}-dark`, type, theme: "dark", width, config, ...extra },
];

const ALEX = { device: "Alex Moreau" };

export const shots = [
  ...both("card", "pronote-card", 460),
  ...both("card-next-day", "pronote-card", 460, ALEX, { clicks: ['[data-action="day"][data-day="next"]'] }),
  ...both("card-homework", "pronote-card", 460, ALEX, { clicks: ['[data-action="tab"][data-tab="homework"]'] }),
  ...both("card-homework-popup", "pronote-card", 460, ALEX, { clicks: ['[data-action="tab"][data-tab="homework"]', '[data-action="homework"][data-index="2"]'] }),
  ...both("card-grades", "pronote-card", 460, { ...ALEX, collapsed: [] }, { clicks: ['[data-action="tab"][data-tab="grades"]'] }),
  // A past period picked with the period buttons (#7).
  ...both("card-grades-period", "pronote-card", 460, { ...ALEX, collapsed: ["evaluations"] }, { clicks: ['[data-action="tab"][data-tab="grades"]', '[data-action="period"][data-period="term_1"]'] }),
  ...both("card-school-life", "pronote-card", 460, { ...ALEX, collapsed: [] }, { clicks: ['[data-action="tab"][data-tab="school_life"]'] }),
  ...both("mini-card", "pronote-mini-card", 380, ALEX),
  ...both("mini-card-students", "pronote-mini-card", 380, {}, { clicks: ['[data-action="student"][data-id="pronote_sam"]'] }),
  // The mini card expanded by its detail button: the full card, at the full card's width.
  ...both("mini-card-zoom", "pronote-mini-card", 460, ALEX, { clicks: ['[data-action="zoom"]'] }),
  // The optional sidebar panel (one header per tab), within the 1000 px viewport.
  ...both("panel", "pronote-panel", 960),
  ...both("panel-timetable", "pronote-panel", 960, {}, { clicks: ['[data-action="tab"][data-tab="timetable"]'] }),
  ...both("panel-homework", "pronote-panel", 960, {}, { clicks: ['[data-action="tab"][data-tab="homework"]'] }),
  ...both("panel-grades", "pronote-panel", 960, ALEX, { clicks: ['[data-action="tab"][data-tab="grades"]'] }),
  ...both("panel-school-life", "pronote-panel", 960, {}, { clicks: ['[data-action="tab"][data-tab="school_life"]'] }),
  // On a phone, with the normal header and the tall one (`phone_header: tall`).
  ...both("phone", "pronote-panel", 390, {}, { height: 520 }),
  ...both("phone-tall", "pronote-panel", 390, { phone_header: "tall" }, { height: 520 }),
  // The header during each school closure: one picture per season, bunting on a public holiday.
  ...both("mini-card-christmas", "pronote-mini-card", 380, ALEX, { overrides: closed("Christmas holidays") }),
  ...both("mini-card-winter", "pronote-mini-card", 380, ALEX, { overrides: closed("Winter holidays") }),
  ...both("mini-card-spring", "pronote-mini-card", 380, ALEX, { overrides: closed("Spring holidays") }),
  ...both("mini-card-summer", "pronote-mini-card", 380, ALEX, { overrides: closed("Summer holidays") }),
  ...both("mini-card-autumn", "pronote-mini-card", 380, ALEX, { overrides: closed("Autumn holidays") }),
  ...both("mini-card-public-holiday", "pronote-mini-card", 380, ALEX, { overrides: closed("Armistice Day", true) }),
];

// One GIF per animated state of the picture (see sceneSvg in the bundled card source (test/source.mjs)).
export const gifs = [
  ...both("anim-class", "pronote-mini-card", 380, ALEX, { overrides: inClass }),
  ...both("anim-canceled", "pronote-mini-card", 380, ALEX, { overrides: canceled }),
  ...both("anim-homework", "pronote-mini-card", 380, ALEX, { overrides: homeworkToDo }),
  ...both("anim-done", "pronote-mini-card", 380, ALEX, { overrides: homeworkDone }),
];
