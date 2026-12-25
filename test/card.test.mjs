// Rendering of the full and mini cards from the mock Pronote states (clock frozen on Tuesday 17 November 2026, 10:20).
import assert from "node:assert/strict";
import { test } from "node:test";
import { canceled, closed, devices, entities, homeworkDone, homeworkToDo, states } from "../scripts/mock-states.mjs";
import { load } from "./load.mjs";

const pc = load();

const makeHass = (overrides = {}, extra = {}) => ({ entities, devices, states: { ...states, ...overrides }, language: "en", callService() {}, ...extra });

const render = (Card, config = {}, hass = makeHass()) => {
  const card = new Card();
  card.setConfig(config);
  card.hass = hass;
  return card;
};
const html = (card) => card.shadowRoot.innerHTML;
// Values of the sandbox (another realm) compared as plain data.
const plain = (v) => JSON.parse(JSON.stringify(v));
// A click on an element of the card, as the shadow root receives it.
const click = (card, dataset) => {
  const el = { dataset };
  let stopped = 0;
  card.shadowRoot.listeners.click({ composedPath: () => [el], stopPropagation: () => stopped++ });
  return stopped;
};

test("every Pronote device is a student, its entities found by translation_key", () => {
  const students = pc.resolve(makeHass());
  assert.deepEqual(plain(students.map((s) => s.id)), ["pronote_alex", "pronote_sam"]);
  assert.equal(students[0].entities.lessons_today, "sensor.pronote_alex_moreau_lessons_today");
  assert.equal(students[0].entities.information, "sensor.pronote_alex_moreau_information_and_surveys");
  assert.equal(pc.studentName(makeHass(), students[1]), "Sam Moreau");
});

test("older integration versions without translation keys are recognized from their entity ids", () => {
  const role = (entity_id) => pc.roleOf({ entity_id, translation_key: null });
  assert.equal(role("sensor.pronote_alex_timetable_today"), "lessons_today");
  assert.equal(role("sensor.pronote_alex_today_s_timetable"), "lessons_today");
  assert.equal(role("sensor.pronote_alex_timetable_next_day"), "lessons_next_day");
  assert.equal(role("sensor.pronote_alex_homework"), "homework");
  assert.equal(role("sensor.pronote_alex_period_s_homework"), undefined, "the period's homework is not the homework");
  assert.equal(role("sensor.pronote_alex_grades_trimestre_1"), undefined, "a past period is left out");
  assert.equal(pc.roleOf({ entity_id: "x", translation_key: "grades_period" }), undefined);
});

test("device and devices pick the students, by name or device id", () => {
  const hass = makeHass();
  assert.deepEqual(plain(pc.findStudents(hass, { device: "Sam Moreau" }).students.map((s) => s.id)), ["pronote_sam"]);
  assert.deepEqual(plain(pc.findStudents(hass, { devices: ["pronote_sam", "Pronote - Alex Moreau"] }).students.map((s) => s.id)), ["pronote_sam", "pronote_alex"]);
  assert.equal(pc.findStudents(hass, { device: "Nobody" }).error, "unknown_device");
  assert.equal(pc.findStudents({ entities: {}, devices: {}, states: {} }, {}).error, "no_student");
});

test("the card without a Pronote student says so", () => {
  const card = render(pc.PronoteCard, {}, { entities: {}, devices: {}, states: {}, language: "en" });
  assert.match(html(card), /No Pronote student found/);
  const unknown = render(pc.PronoteCard, { device: "Nobody" });
  assert.match(html(unknown), /Student not found: Nobody/);
});

test("several students get one tab each, the header naming the one shown", () => {
  const card = render(pc.PronoteCard);
  assert.match(html(card), /data-action="student" data-id="pronote_alex" aria-selected="true">Alex Moreau/);
  assert.match(html(card), /<div class="name">Alex Moreau<\/div>/);
  click(card, { action: "student", id: "pronote_sam" });
  assert.match(html(card), /<div class="name">Sam Moreau<\/div>/);
  assert.match(html(card), /1re 3 · Lycée du Parc/);
  const single = render(pc.PronoteCard, { device: "Alex Moreau", title: "Alex" });
  assert.doesNotMatch(html(single), /tabs students/);
  assert.match(html(single), /<div class="name">Alex<\/div>/);
});

test("today's timetable: the lesson going on, the canceled and the changed ones stand out", () => {
  const out = html(render(pc.PronoteCard, { device: "Alex Moreau" }));
  assert.match(out, /aria-pressed="true">Today/);
  assert.match(out, /<div class="lesson now"[^>]*aria-label="10:15, History-Geography"/);
  assert.match(out, /aria-valuenow="8"/, "10:20 in a 10:15-11:15 lesson");
  assert.match(out, /<div class="lesson canceled"[^>]*aria-label="11:15, English, Canceled"/);
  assert.match(out, /Teacher absent/);
  assert.match(out, /<div class="lesson changed"[^>]*aria-label="13:30, Physics-Chemistry, Room changed"/);
  assert.match(out, /<div class="lesson past"[^>]*aria-label="08:00, Mathematics"/);
  assert.match(out, /Lunch break/);
  assert.match(out, /08:00 – 16:30/);
  // The header icon turns red: a lesson of the day is canceled.
  assert.match(out, /<div class="type-icon crit">/);
});

test("the next school day, and show_canceled: false", () => {
  const card = render(pc.PronoteCard, { device: "Alex Moreau", show_canceled: false, show_teacher: false });
  assert.doesNotMatch(html(card), /aria-label="11:15, English/);
  assert.doesNotMatch(html(card), /Mr Garnier/);
  click(card, { action: "day", day: "next" });
  assert.match(html(card), /aria-pressed="true">Tomorrow/);
  assert.match(html(card), /Life and Earth Sciences/);
  assert.match(html(card), /Test<\/span>/, "the test of the next day is tagged");
});

test("a distant return is dated and stays accessible without opening it by default", () => {
  const today = "sensor.pronote_alex_moreau_lessons_today";
  const next = "sensor.pronote_alex_moreau_lessons_next_day";
  const card = render(pc.PronoteCard, { device: "Alex Moreau" }, makeHass({
    [today]: { ...states[today], state: "0", attributes: { lessons: [] } },
    [next]: JSON.parse(JSON.stringify(states[next]).replaceAll("2026-11-18", "2027-01-04")),
  }));
  assert.match(html(card), /School break/);
  assert.match(html(card), /January/);
  assert.match(html(card), /aria-pressed="true">Today/);
  assert.doesNotMatch(html(card), /Life and Earth Sciences/);
  click(card, { action: "day", day: "next" });
  assert.match(html(card), /Life and Earth Sciences/);
});

test("once the day is over, the timetable opens on the next school day", () => {
  const card = render(pc.PronoteCard, { device: "Alex Moreau" }, makeHass(homeworkToDo));
  assert.match(html(card), /aria-pressed="true">Tomorrow/);
});

test("homework: grouped by day, done or to do, with the details in a popup at the top of the card", () => {
  const card = render(pc.PronoteCard, { device: "Alex Moreau", default_tab: "homework" });
  const out = html(card);
  assert.match(out, /3 to do/);
  assert.match(out, /2 done/);
  assert.match(out, /TOMORROW|Tomorrow/);
  assert.match(out, /Thursday, 19 November|Thursday 19 November|Thursday, November 19/);
  assert.match(out, /<div class="hw done"[^>]*aria-label="Technology, Done"/);
  assert.match(out, /<div class="hw"[^>]*aria-label="Mathematics, To do"/);
  click(card, { action: "homework", entity: "sensor.pronote_alex_moreau_homework", index: "2" });
  assert.match(html(card), /<ha-card class="dialog-open">/);
  assert.match(html(card), /role="dialog"[^>]*aria-label="Music"/);
  assert.match(html(card), /href="https:\/\/example.com\/lyrics.pdf"/);
  click(card, { action: "popup_close" });
  assert.doesNotMatch(html(card), /<ha-card class="dialog-open">/);
  const hidden = html(render(pc.PronoteCard, { device: "Alex Moreau", default_tab: "homework", show_done_homework: false }));
  assert.doesNotMatch(hidden, /Technology/);
});

test("grades: overall average, latest grades out of their scale, averages with the class marker, evaluations", () => {
  const out = html(render(pc.PronoteCard, { device: "Alex Moreau", default_tab: "grades", collapsed: [], max_grades: 3 }));
  assert.match(out, /13\.52<small>\/20/);
  assert.match(out, /Term 1/);
  assert.match(out, /grade ok">16<small>\/20/);
  assert.match(out, /grade ok">14\.5<small>\/20/);
  assert.doesNotMatch(out, /Dictation/, "max_grades: 3");
  assert.match(out, /Class 12\.4/);
  assert.match(out, /class="avg clickable warn"[\s\S]*?Technology/);
  assert.match(out, /class="class" style="left:59%"/, "class average 11.8/20");
  assert.match(out, /chip ok"[^>]*>A\+/);
  assert.match(out, /chip warn"[^>]*>B</);
});

test("grades: the class min and max of each grade and average, the coefficient of each grade (#7)", () => {
  const out = html(render(pc.PronoteCard, { device: "Alex Moreau", default_tab: "grades", collapsed: [] }));
  assert.match(out, /Nov 14 · Coef\. 2 · Fractions/);
  assert.match(out, /Coef\. 0\.5 · Map test/);
  assert.match(out, /<small class="mm">Min 4\.5 · Max 19\.5<\/small>/);
  assert.match(out, /<div class="mm">Min 5\.4 · Max 18\.9<\/div>/, "Mathematics average");
  const hidden = html(render(pc.PronoteCard, { device: "Alex Moreau", default_tab: "grades", collapsed: [], show_min_max: false, show_coefficient: false }));
  assert.doesNotMatch(hidden, /class="mm"|Min \d/);
  assert.doesNotMatch(hidden, /Coef\./);
  assert.match(hidden, /Nov 14 · Fractions/);
  const fr = html(render(pc.PronoteCard, { device: "Alex Moreau", default_tab: "grades", collapsed: [], language: "fr" }));
  assert.match(fr, /Coef\. 0,5/);
  assert.match(fr, /Min 4,5 · Max 19,5/);
});

test("a min, max or coefficient the integration does not give is left out", () => {
  const id = "sensor.pronote_alex_moreau_grades";
  const g = states[id].attributes.grades[0];
  const out = html(
    render(pc.PronoteCard, { device: "Alex Moreau", default_tab: "grades", collapsed: [] }, makeHass({ [id]: { ...states[id], attributes: { grades: [{ ...g, min: "None", max: "None", coefficient: undefined }] } } })),
  );
  assert.doesNotMatch(out, /<small class="mm">/);
  assert.doesNotMatch(out, /Coef\. 2/);
});

test("past periods: their sensors are found, by translation_key or entity id (#7)", () => {
  const [alex, sam] = pc.resolve(makeHass());
  assert.deepEqual(plain(alex.periods), {
    term_1: {
      overall_average: "sensor.pronote_alex_moreau_overall_average_term_1",
      grades: "sensor.pronote_alex_moreau_grades_term_1",
      averages: "sensor.pronote_alex_moreau_averages_term_1",
    },
  });
  assert.equal(alex.entities.averages, "sensor.pronote_alex_moreau_averages", "the current period stays the default");
  assert.equal(alex.entities.periods, "sensor.pronote_alex_moreau_periods");
  assert.deepEqual(plain(sam.periods), {});
  const period = (entity_id, translation_key = null, attributes) => {
    const found = pc.periodOf({ entity_id, translation_key }, attributes && { attributes });
    return found && plain(found);
  };
  assert.deepEqual(period("sensor.pronote_x_averages_trimestre_1", "averages_period"), { role: "averages", key: "trimestre_1" });
  assert.deepEqual(period("sensor.renamed", "overall_average_period", { period_key: "semestre_1" }), { role: "overall_average", key: "semestre_1" });
  assert.deepEqual(period("sensor.pronote_x_overall_average_trimestre_2"), { role: "overall_average", key: "trimestre_2" });
  assert.deepEqual(period("sensor.pronote_x_grades_semestre_1"), { role: "grades", key: "semestre_1" });
  assert.equal(period("sensor.pronote_x_absences_trimestre_1"), undefined, "only the grades tab follows the period");
  assert.equal(period("sensor.pronote_x_averages", "averages"), undefined);
  assert.equal(pc.roleOf({ entity_id: "sensor.pronote_x_periods" }), "periods");
  assert.equal(pc.roleOf({ entity_id: "sensor.pronote_x_previous_periods" }), undefined);
});

test("period buttons switch the grades tab to a past period and back; show_periods: false removes them (#7)", () => {
  const card = render(pc.PronoteCard, { device: "Alex Moreau", default_tab: "grades", collapsed: [] });
  let out = html(card);
  assert.match(out, /class="daybar periodbar" role="group" aria-label="Period"/);
  assert.match(out, /data-period="term_1" aria-pressed="false">Term 1<\/button><button class="btn" data-action="period" data-period="" aria-pressed="true">Term 2</);
  assert.match(out, /13\.52<small>\/20/);
  click(card, { action: "period", period: "term_1" });
  out = html(card);
  assert.match(out, /data-period="term_1" aria-pressed="true"/);
  assert.match(out, /data-period="" aria-pressed="false">Term 2</, "the current period keeps its name");
  assert.match(out, /12\.96<small>\/20[\s\S]*?<span>Term 1<\/span>/);
  assert.match(out, /Proportionality/);
  assert.doesNotMatch(out, /Fractions/);
  assert.match(out, /data-entity="sensor\.pronote_alex_moreau_averages_term_1"/);
  assert.match(out, /Min 4\.6 · Max 18\.4/);
  assert.doesNotMatch(out, /Evaluations/, "no evaluations sensor for that period: not the current period's");
  click(card, { action: "period", period: "" });
  assert.match(html(card), /Fractions/);
  const off = html(render(pc.PronoteCard, { device: "Alex Moreau", default_tab: "grades", show_periods: false }));
  assert.doesNotMatch(off, /class="daybar periodbar"/);
  const sam = html(render(pc.PronoteCard, { device: "Sam Moreau", default_tab: "grades" }));
  assert.doesNotMatch(sam, /class="daybar periodbar"/, "no past period");
});

test("a grade that is not a number (absent) is shown as given", () => {
  const out = html(render(pc.PronoteCard, { device: "Alex Moreau", default_tab: "grades", collapsed: [], max_grades: 11 }));
  assert.match(out, /grade idle">Abs<small>\/20/);
});

test("school life: counters and folding sections, folded back by a click elsewhere", () => {
  const card = render(pc.PronoteCard, { device: "Alex Moreau", default_tab: "school_life" });
  let out = html(card);
  assert.match(out, /Late arrivals/);
  assert.match(out, /Medical appointment/);
  assert.match(out, /1 unjustified/);
  assert.match(out, /data-section="information" aria-expanded="false"/, "folded by default");
  assert.doesNotMatch(out, /Parent-teacher meeting/);
  assert.match(out, /Vegetable lasagna/);
  click(card, { action: "toggle_section", section: "information" });
  out = html(card);
  assert.match(out, /data-section="information" aria-expanded="true"/);
  assert.match(out, /Parent-teacher meeting/);
  assert.match(out, /class="unread"/);
});

test("folding: a tap elsewhere (pointer), not a drag that ends outside; leaving the page folds back too", () => {
  const card = render(pc.PronoteCard, { device: "Alex Moreau", default_tab: "school_life" });
  card.connectedCallback();
  const open = () => /data-section="information" aria-expanded="true"/.test(html(card));
  click(card, { action: "toggle_section", section: "information" });
  assert.ok(open());
  // Pressed in the card and released outside of it (a slider dragged out): nothing folds.
  card._outside.tap({ composedPath: () => [card] });
  assert.ok(open());
  // A tap on a spot that sends no click (iOS): the pointer alone folds it.
  card._outside.tap({ composedPath: () => [] });
  assert.ok(!open());
  // Left unfolded and back on the page: folded.
  click(card, { action: "toggle_section", section: "information" });
  card.disconnectedCallback();
  card.connectedCallback();
  assert.ok(!open());
  card.disconnectedCallback();
  // The mini card goes back to its compact view, on a tap elsewhere and when it leaves the page.
  const mini = render(pc.PronoteMiniCard, { device: "Alex Moreau" });
  mini.connectedCallback();
  click(mini, { action: "zoom" });
  mini._unzoom.tap({ composedPath: () => [] });
  assert.doesNotMatch(html(mini), /tabs sections/);
  click(mini, { action: "zoom" });
  mini.disconnectedCallback();
  mini.connectedCallback();
  assert.doesNotMatch(html(mini), /tabs sections/);
  mini.disconnectedCallback();
});

test("no rewrite under a press: drawn by the click, or once released; focus kept for the keyboard only", async () => {
  const card = render(pc.PronoteCard, { device: "Alex Moreau", default_tab: "school_life" });
  const before = html(card);
  card.shadowRoot.listeners.pointerdown({});
  card._html = "";
  card._update();
  assert.equal(html(card), before, "no rewrite under the pointer");
  // The click renders at once.
  click(card, { action: "toggle_section", section: "information" });
  assert.match(html(card), /data-section="information" aria-expanded="true"/);
  // A press with no click: drawn once released.
  card.shadowRoot.listeners.pointerdown({});
  card._toggled = new Map();
  card._update();
  assert.match(html(card), /aria-expanded="true"/, "held");
  card._onPressEnd();
  await new Promise((r) => setTimeout(r, 5));
  assert.match(html(card), /data-section="information" aria-expanded="false"/);
  // After a pointer press, no focus put back on a rewrite; after a key, kept.
  let spots = 0;
  card._focusedSpot = () => (spots++, null);
  card._html = "";
  card._update();
  assert.equal(spots, 0, "pointer: focus not kept");
  card.shadowRoot.listeners.keydown({ key: "Tab", target: {} });
  card._html = "";
  card._update();
  assert.equal(spots, 1, "keyboard: focus kept");
});

test("tabs: the list and order of the tabs, and the default one", () => {
  const out = html(render(pc.PronoteCard, { device: "Alex Moreau", tabs: ["grades", "homework"] }));
  assert.match(out, /data-tab="grades" aria-selected="true"[\s\S]*data-tab="homework" aria-selected="false"/);
  assert.doesNotMatch(out, /data-tab="timetable"/);
  const one = html(render(pc.PronoteCard, { device: "Alex Moreau", tabs: ["homework"] }));
  assert.doesNotMatch(one, /tabs sections/);
});

test("the picture follows the day: class, canceled, homework, done", () => {
  const state = (overrides) => html(render(pc.PronoteMiniCard, { device: "Alex Moreau" }, makeHass(overrides))).match(/class="scene (\w+)"/)[1];
  assert.equal(state({}), "class");
  assert.equal(state(canceled), "canceled");
  assert.equal(state(homeworkToDo), "homework");
  assert.equal(state(homeworkDone), "done");
  const none = html(render(pc.PronoteMiniCard, { device: "Alex Moreau", show_picture: false }));
  assert.doesNotMatch(none, /class="scene/);
});

test("every animated state has its animation, the still one none", () => {
  for (const s of ["class", "canceled", "homework", "done"]) assert.match(pc.sceneSvg(s), new RegExp(`class="scene ${s}"`));
  assert.match(pc.sceneSvg("class"), /windows lit/);
  assert.match(pc.sceneSvg("homework"), /class="pencil"/);
  assert.match(pc.sceneSvg("done"), /class="check"/);
  assert.match(pc.sceneSvg("canceled"), /class="shake"/);
  assert.doesNotMatch(pc.sceneSvg("idle"), /pencil|check|shake|lit/);
});

test("mini card: next lesson, upcoming changes, homework of the next school day", () => {
  const card = render(pc.PronoteMiniCard, { device: "Alex Moreau" });
  const out = html(card);
  assert.match(out, /<div class="big">History-Geography<\/div>/);
  assert.match(out, /Now · until 11:15/);
  assert.match(out, /11:15 English — Teacher absent/);
  assert.match(out, /Homework · Tomorrow/);
  assert.match(out, /aria-label="Mathematics, To do"/);
  assert.doesNotMatch(out, /French/, "homework of another day");
  // On the canceled variant, the next lesson is the afternoon one.
  const later = html(render(pc.PronoteMiniCard, { device: "Alex Moreau" }, makeHass(canceled)));
  assert.match(later, /<div class="big">Physics-Chemistry<\/div>/);
  assert.match(later, /Next · 13:30 – 14:30/);
});

test("mini card: the detail button switches to the full card and back", () => {
  const card = render(pc.PronoteMiniCard, { device: "Alex Moreau" });
  assert.match(html(card), /class="zoom" data-action="zoom"/);
  click(card, { action: "zoom" });
  assert.match(html(card), /tabs sections/);
  assert.deepEqual(plain(card.getGridOptions()), { columns: 12, min_columns: 6, rows: "auto" });
  click(card, { action: "zoom" });
  assert.doesNotMatch(html(card), /tabs sections/);
  assert.doesNotMatch(html(render(pc.PronoteMiniCard, { zoom: false })), /data-action="zoom"/);
});

test("show_title and show_subtitle hide the header texts", () => {
  const card = render(pc.PronoteCard, { show_title: false, show_subtitle: false });
  assert.ok(card.attrs.has("hide-title") && card.attrs.has("hide-subtitle"));
});

test("dark theme switches the accent", () => {
  const card = render(pc.PronoteCard, {}, makeHass({}, { themes: { darkMode: true } }));
  assert.ok(card.attrs.has("dark"));
});

test("a value click opens Home Assistant's more-info", () => {
  const card = render(pc.PronoteCard, { device: "Alex Moreau" });
  click(card, { entity: "sensor.pronote_alex_moreau_grades" });
  assert.equal(card.events.at(-1).type, "hass-more-info");
  assert.equal(card.events.at(-1).detail.entityId, "sensor.pronote_alex_moreau_grades");
});

test("an unavailable homework sensor shows a grey chip (classic header)", () => {
  const id = "sensor.pronote_alex_moreau_homework";
  const out = html(render(pc.PronoteCard, { device: "Alex Moreau", illustration: false }, makeHass({ [id]: { entity_id: id, state: "unavailable", attributes: {} } })));
  assert.match(out, /chip clickable idle[^>]*title="Unavailable"/);
  assert.doesNotMatch(out, /class="banner/);
});

// ── Illustrated header ──
const ALEX = { device: "Alex Moreau" };
const HW = "sensor.pronote_alex_moreau_homework";
const GRADES = "sensor.pronote_alex_moreau_grades";
const INFO = "sensor.pronote_alex_moreau_information_and_surveys";
const withAttr = (id, attrs) => ({ [id]: { ...states[id], attributes: { ...states[id].attributes, ...attrs } } });
const noHomework = withAttr(HW, { homework: [] });
const noUnread = withAttr(INFO, { information_and_surveys: [] });
const banner = (out) => out.match(/<div class="banner[\s\S]*?<\/svg>[\s\S]*?<div class="type-icon[^"]*"/)[0];

test("the illustrated header shows homework to do: the pen writes, the icon in the accent colour", () => {
  for (const Card of [pc.PronoteCard, pc.PronoteMiniCard]) {
    const out = html(render(Card, ALEX, makeHass(homeworkToDo)));
    assert.match(out, /<svg class="pc-desk homework"/);
    assert.match(out, /class="pen"/);
    assert.match(out, /<div class="pc-ground"/);
    assert.match(banner(out), /<div class="type-icon"$/);
    assert.match(out, /class="status clickable"[^>]*data-entity="sensor.pronote_alex_moreau_homework"[^>]*>Tomorrow: \d homework to do</);
  }
});

test("the illustrated header shows a grade of the last days stamped on the paper", () => {
  const g = { date: "2026-11-16", subject: "Mathematics", grade: "16", out_of: "20" };
  const out = html(render(pc.PronoteCard, ALEX, makeHass({ ...homeworkDone, ...withAttr(GRADES, { grades: [g] }) })));
  assert.match(out, /<svg class="pc-desk grade"/);
  assert.match(out, /class="stamp"[\s\S]*?>16<\/text>/);
  assert.match(out, />New grade · 16\/20</);
});

test("the illustrated header shows unread school information, then done and no homework", () => {
  let out = html(render(pc.PronoteCard, ALEX, makeHass({ ...homeworkDone })));
  assert.match(out, /<svg class="pc-desk message"/);
  assert.match(out, />Information · 1 unread</);
  out = html(render(pc.PronoteCard, ALEX, makeHass({ ...homeworkDone, ...noUnread })));
  assert.match(out, /<svg class="pc-desk done"/);
  assert.match(banner(out), /type-icon ok"$/);
  out = html(render(pc.PronoteCard, ALEX, makeHass({ ...homeworkToDo, ...noHomework, ...noUnread })));
  assert.match(out, /<svg class="pc-desk none"/);
  assert.match(banner(out), /type-icon idle"$/);
  assert.match(out, />Tomorrow: no homework</);
});

test("the header icon turns red on a canceled lesson whatever the picture", () => {
  const out = html(render(pc.PronoteCard, ALEX, makeHass(canceled)));
  assert.match(banner(out), /type-icon crit"$/);
});

test("the illustrated header has the status pill on the title row, in the colour of the icon", () => {
  const pill = (over) => html(render(pc.PronoteMiniCard, ALEX, makeHass(over))).match(/<div class="trow"><div class="name">[^<]*<\/div><span class="chip clickable ([a-z]+)"[^>]*title="([^"]*)"/);
  assert.deepEqual(pill(canceled).slice(1), ["crit", "Canceled"]);
  assert.deepEqual(pill(homeworkToDo).slice(1), ["accent", "3 to do"]);
  assert.deepEqual(pill({ ...homeworkDone, ...noUnread }).slice(1), ["ok", "1 to do"]);
  assert.deepEqual(pill({ [HW]: { ...states[HW], state: "unavailable" } }).slice(1), ["idle", "Unavailable"]);
});

test("night: illustration_theme first, then the dark theme alone (a light theme stays day after sunset)", () => {
  const sun = (state) => ({ "sun.sun": { entity_id: "sun.sun", state, attributes: {} } });
  const night = (config, over, extra) => /class="banner night"/.test(html(render(pc.PronoteCard, { ...ALEX, ...config }, makeHass(over, extra))));
  assert.equal(night({}, {}), false);
  assert.equal(night({}, {}, { themes: { darkMode: true } }), true);
  assert.equal(night({}, sun("below_horizon")), false, "light theme after sunset: day");
  assert.equal(night({}, sun("above_horizon"), { themes: { darkMode: true } }), true);
  assert.equal(night({}, sun("above_horizon"), { themes: { darkMode: false } }), false);
  assert.equal(night({}, sun("unavailable"), { themes: { darkMode: true } }), true);
  assert.equal(night({ illustration_theme: "day" }, sun("above_horizon"), { themes: { darkMode: true } }), false);
  assert.equal(night({ illustration_theme: "night" }, sun("above_horizon"), { themes: { darkMode: false } }), true);
  assert.equal(night({ illustration_theme: "night" }, sun("above_horizon")), true);
  assert.equal(night({ illustration_theme: "day" }, sun("below_horizon")), false);
});

test("the header's picture has no id to share between two cards", () => {
  const picture = html(render(pc.PronoteCard, ALEX)).match(/<svg class="pc-desk[\s\S]*?<div class="htext">/)[0];
  assert.doesNotMatch(picture, /\bid=/);
  assert.match(picture, /class="count"/, "the homework left is counted");
  assert.doesNotMatch(picture, /cl-bag/, "no suitcase on a school day");
});

test("the card is translated, numbers and dates in the card's language", () => {
  const out = html(render(pc.PronoteCard, { device: "Alex Moreau", default_tab: "grades", language: "fr" }));
  assert.match(out, /Moyenne générale/);
  assert.match(out, /13,52/);
  assert.match(out, /Emploi du temps/);
});

test("numbers with a comma, and grade levels", () => {
  assert.equal(pc.parseNum("13,45"), 13.45);
  assert.equal(pc.parseNum("Abs"), null);
  assert.equal(pc.gradeClass(16), "ok");
  assert.equal(pc.gradeClass(11), "active");
  assert.equal(pc.gradeClass(9), "warn");
  assert.equal(pc.gradeClass(3, 10), "crit");
  assert.equal(pc.esc('<a href="x">'), "&lt;a href=&quot;x&quot;&gt;");
});

test("acquisition levels: the negative wordings are not taken for acquired", () => {
  assert.equal(pc.levelClass({ level: "Très bonne maîtrise", abbreviation: "A+" }), "ok");
  assert.equal(pc.levelClass({ level: "Maîtrise satisfaisante", abbreviation: "A" }), "ok");
  assert.equal(pc.levelClass({ level: "Acquis" }), "ok");
  assert.equal(pc.levelClass({ level: "En cours d'acquisition" }), "warn");
  assert.equal(pc.levelClass({ level: "Maîtrise fragile", abbreviation: "C" }), "warn", "the text decides over the abbreviation");
  assert.equal(pc.levelClass({ level: "Non acquis" }), "crit");
  assert.equal(pc.levelClass({ level: "Maîtrise insuffisante" }), "crit");
  assert.equal(pc.levelClass({ abbreviation: "R" }), "crit");
  assert.equal(pc.levelClass({ level: "?" }), "idle");
});

test("attachments link only to http(s) addresses", () => {
  const hw = states["sensor.pronote_alex_moreau_homework"];
  const items = hw.attributes.homework.map((h, i) => (i === 2 ? { ...h, files: [{ name: "evil", url: "javascript:alert(1)" }, ...h.files] } : h));
  const card = render(pc.PronoteCard, { device: "Alex Moreau", default_tab: "homework" }, makeHass({ [hw.entity_id]: { ...hw, attributes: { ...hw.attributes, homework: items } } }));
  click(card, { action: "homework", entity: hw.entity_id, index: "2" });
  assert.doesNotMatch(html(card), /javascript:/);
  assert.match(html(card), /href="https:\/\/example.com\/lyrics.pdf"/);
});

test("integration 1.x: the student's own sensor gives the class and the school", () => {
  const ents = {
    "sensor.pronote_kim": { entity_id: "sensor.pronote_kim", device_id: "d1", platform: "pronote", translation_key: null },
    "sensor.pronote_kim_timetable_today": { entity_id: "sensor.pronote_kim_timetable_today", device_id: "d1", platform: "pronote", translation_key: null },
  };
  const sts = {
    "sensor.pronote_kim": { entity_id: "sensor.pronote_kim", state: "Kim", attributes: { full_name: "Kim", class_name: "5e A", establishment: "Collège Test" } },
    "sensor.pronote_kim_timetable_today": { entity_id: "sensor.pronote_kim_timetable_today", state: "0", attributes: { lessons: [] } },
  };
  const hass = { entities: ents, devices: { d1: { id: "d1", name: "Pronote - Kim" } }, states: sts, language: "en" };
  assert.equal(pc.resolve(hass)[0].entities.class, "sensor.pronote_kim");
  assert.match(html(render(pc.PronoteCard, {}, hass)), /5e A · Collège Test/);
});

test("integration 1.x: the class sensor is found once its state arrives after the registry", () => {
  const ents = {
    "sensor.pronote_kim": { entity_id: "sensor.pronote_kim", device_id: "d1", platform: "pronote", translation_key: null },
    "sensor.pronote_kim_timetable_today": { entity_id: "sensor.pronote_kim_timetable_today", device_id: "d1", platform: "pronote", translation_key: null },
  };
  const devices = { d1: { id: "d1", name: "Pronote - Kim" } };
  const today = { entity_id: "sensor.pronote_kim_timetable_today", state: "0", attributes: { lessons: [] } };
  const kim = { entity_id: "sensor.pronote_kim", state: "Kim", attributes: { full_name: "Kim", class_name: "5e A" } };
  assert.equal(pc.resolve({ entities: ents, devices, states: { [today.entity_id]: today } })[0].entities.class, undefined);
  const later = { entities: ents, devices, states: { [today.entity_id]: today, [kim.entity_id]: kim } };
  assert.equal(pc.resolve(later)[0].entities.class, "sensor.pronote_kim", "not cached while a state was missing");
});

test("both cards and their editors are registered, with a stub config and the visual editor", () => {
  assert.deepEqual(plain(pc.PronoteCard.getStubConfig()), {});
  assert.deepEqual(plain(pc.window.customCards.map((c) => c.type)), ["pronote-card", "pronote-mini-card"]);
  assert.ok(pc.PronoteCardEditor && pc.PronoteMiniCardEditor);
});

test("mini editor: every option of the full card used by the detailed view, with labels, plus zoom", () => {
  const names = (Editor) => {
    const ed = new Editor();
    ed._hass = makeHass({}, { language: "fr" });
    ed._config = {};
    return ed._schema().flatMap((f) => (f.schema ? f.schema.map((x) => x.name) : [f.name]));
  };
  const full = names(pc.PronoteCardEditor);
  const mini = names(pc.PronoteMiniCardEditor);
  for (const name of full.filter((n) => n !== "devices")) assert.ok(mini.includes(name), name);
  for (const name of ["device", "zoom", "tabs", "default_tab", "max_grades", "collapsed", "show_periods"]) assert.ok(mini.includes(name), name);
  assert.ok(!mini.includes("devices"));
  for (const name of mini) assert.ok(pc.STRINGS.fr[name], name);
  assert.deepEqual(plain(pc.PronoteMiniCardEditor.defaults), plain(pc.PronoteCardEditor.defaults));
});

test("editor: the schema and labels are set again once the language's translations load", () => {
  const ed = new pc.PronoteCardEditor();
  ed.setConfig({ language: "fr" });
  const hass = makeHass();
  ed.hass = hass;
  const form = ed._form;
  const first = form.schema;
  const label = form.computeLabel;
  // A state change with nothing new: the form is left alone.
  ed.hass = hass;
  assert.equal(form.schema, first);
  // The French table filled in after a first render (as when its file loads): new schema and label function.
  const saved = pc.STRINGS.fr.lang_auto;
  pc.STRINGS.fr.lang_auto = "Auto (chargé)";
  try {
    ed.hass = hass;
    assert.notEqual(form.schema, first);
    assert.notEqual(form.computeLabel, label);
    assert.ok(JSON.stringify(form.schema).includes("Auto (chargé)"));
  } finally {
    pc.STRINGS.fr.lang_auto = saved;
  }
});

test("charter: no filled button — an outline on a see-through face, at rest and pressed, on both cards and in the popup", () => {
  for (const Card of [pc.PronoteCard, pc.PronoteMiniCard]) {
    const css = html(render(Card)).replace(/<\/?style>/g, "");
    // Every rule that styles a text button (outside of hover) leaves its face see-through.
    for (const [, sel, body] of css.matchAll(/([^{}]*\.btn[^{}]*)\{([^}]*)\}/g)) {
      if (/:hover/.test(sel)) continue;
      const bg = body.match(/background(?:-color)?:\s*([^;]+)/);
      if (bg) assert.equal(bg[1].trim(), "transparent", `${sel.trim()} is filled: ${bg[1]}`);
    }
    const btn = css.match(/\.btn \{([^}]*)\}/)[1];
    assert.match(btn, /border: 1px solid color-mix\(in srgb, var\(--primary-text-color, #212121\) 18%, transparent\)/);
    assert.match(btn, /border-radius: 18px/);
    assert.match(css, /\.btn\[aria-pressed="true"\] \{ border-color: color-mix\(in srgb, var\(--pc-accent\) 60%, transparent\); color: color-mix\(in srgb, var\(--pc-accent\) 40%/);
  }
});

test("a school closure is drawn in the header: the season's picture, its name in the subtitle, no bar above", () => {
  for (const Card of [pc.PronoteCard, pc.PronoteMiniCard]) {
    let out = html(render(Card, ALEX, makeHass(closed("Christmas holidays"))));
    assert.match(out, /<div class="sub closed" title="[^"]*Christmas holidays">[\s\S]*?<span> ?Christmas holidays<\/span><\/div>/);
    assert.match(out, /class="cl-snow"/, "the snow of the Christmas picture");
    assert.match(out, /class="cl-bag"/, "a suitcase");
    assert.match(out, /class="chip/, "the status pill stays");
    out = html(render(Card, { ...ALEX, illustration: false }, makeHass(closed("Christmas holidays"))));
    assert.match(out, /class="sub closed"/, "named without the picture too");
    assert.doesNotMatch(html(render(Card, ALEX, makeHass({}))), /sub closed/);
  }
});

test("the header's button opens the sidebar panel at its address, only with the panel", () => {
  const panels = { school: { component_name: "custom", config: { _panel_custom: { name: "pronote-panel" } } }, map: { component_name: "map" } };
  const link = /<a class="open-panel" data-focus="open-panel" href="\/school" title="Open the panel" aria-label="Open the panel">/;
  for (const Card of [pc.PronoteCard, pc.PronoteMiniCard])
    for (const illustration of [true, false]) {
      assert.match(html(render(Card, { illustration }, makeHass({}, { panels }))), link);
      assert.doesNotMatch(html(render(Card, { illustration }, makeHass({}, { panels: { map: panels.map } }))), /<a class="open-panel"/);
    }
  // It comes with the panel, without waiting for a new state.
  const card = render(pc.PronoteCard);
  card.hass = { ...card.hass, panels };
  assert.match(html(card), link);
});

test("a click on the button to the panel, stopped just after the popup closes, does not load the page", () => {
  const card = render(pc.PronoteCard);
  let prevented = 0;
  const press = () => card._onClick({ composedPath: () => [{ className: "open-panel", dataset: { focus: "open-panel" } }], stopPropagation() {}, preventDefault: () => prevented++ });
  press();
  assert.equal(prevented, 0, "in normal use, Home Assistant handles the link");
  card._popupClosedAt = Number.POSITIVE_INFINITY; // closed this very moment, whatever the frozen clock
  press();
  assert.equal(prevented, 1);
});
