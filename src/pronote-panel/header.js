// ── The top bar ──
// Each tab has its own: its name (the student's on Today), a status pill, a line of figures and its scene
// (header-scenes.js), all from the same data as the tab itself. The students as a segmented choice under the title.
import { HD_SCENES } from "./header-scenes.js";
import { hdKit } from "./header-kit.js";

export const HD_ICON_OF = { today: "school", timetable: "calendar", homework: "homework", grades: "grades", school_life: "life" };
const hdSubjectColor = (c, i) => (COLOR_RE.test(String(c || "")) ? c : ["#3f8fe0", "#e2574c", "#4aa564", "#8f6bd0", "#d98a16", "#1fa3a3"][i % 6]);
const hdFirst = (name) => String(name || "").split(/\s+/)[0] || "";
const hdJoin = (...parts) => parts.filter(Boolean).join(" · ");
/** An average out of 20, with its text and tone. */
const hdMark = (value, locale) => (value === null || value === undefined ? null : { value, text: fmtNum(value, locale, 1), tone: gradeClass(value) });

/** "in 25 min", "in 2 h", in the panel's language. */
const hdIn = (ms, locale) => {
  const min = Math.max(1, Math.round(ms / 60000));
  try {
    const f = new Intl.RelativeTimeFormat(locale, { style: "short" });
    return min < 90 ? f.format(min, "minute") : f.format(Math.round(min / 60), "hour");
  } catch (_err) {
    return "";
  }
};

/** What a scene draws of the student's data: the lessons, the homework, the averages and the school life. */
const hdFacts = (panel, s, days) => {
  const locale = panel._locale();
  const tr = (key) => panel._t(key);
  const t0 = now();
  const shortDue = (key) => (!key ? "" : key <= addDays(days.today, 1) ? dayLabel(tr, locale, key) : fmtDate(key, locale, { weekday: "long" }));
  const lessonOf = (l, i) => {
    const st = lessonState(l, t0);
    return {
      time: l.start_time || timeOf(l.start_at),
      end: l.end_time || timeOf(l.end_at),
      subject: l.lesson || "—",
      room: panel._config.show_room === false ? "" : l.classroom || "",
      teacher: panel._config.show_teacher === false ? "" : l.teacher_name || "",
      color: hdSubjectColor(l.background_color, i),
      ...st,
      changed: !l.canceled && Boolean(st.changed ?? l.changed),
    };
  };
  // The day the timetable opens on; past six lessons, from the one going on or the next one
  const day = panel._autoDay(days);
  const all = (day === "today" ? days.todays : days.next).filter((l) => panel._config.show_canceled !== false || !l.canceled).map(lessonOf);
  const from = Math.max(0, all.findIndex((l) => !l.past));
  // The canceled lesson the pill tells, else the lesson going on or the next one
  const next = panel._nextLesson(s, days);
  const canceled = next.changes.find((l) => l.canceled);
  const told = canceled || next.lesson;
  const lesson = told ? lessonOf(told, 0) : null;
  if (lesson) {
    const start = told.start_ms ?? Date.parse(told.start_at);
    lesson.note = lesson.canceled ? tr("canceled") : lesson.running ? `→ ${lesson.end}` : next.day === "next" ? dayLabel(tr, locale, days.nextKey) : hdIn(start - t0, locale);
  }
  const homework = panel._homework(s).map((h, i) => ({ subject: h.subject || "—", title: hdJoin(h.subject, h.short_description || h.description), color: hdSubjectColor(h.background_color, i), key: keyOf(h.date), due: shortDue(keyOf(h.date)), weekday: keyOf(h.date) ? fmtDate(keyOf(h.date), locale, { weekday: "short" }) : "", soon: keyOf(h.date) <= days.nextKey, done: h.done }));
  const subjects = new Map();
  for (const x of [...homework, ...all.map((l) => ({ subject: l.subject, color: l.color }))]) if (!subjects.has(x.subject)) subjects.set(x.subject, { name: x.subject, color: x.color });
  const name = studentName(panel._hass, s);
  const clock = new Date(t0);
  const first = day === "today" ? days.todays[0] : days.next[0];
  const start = String(first?.start_time || timeOf(first?.start_at) || "").split(":").map(Number);
  return {
    tr,
    locale,
    name,
    first: hdFirst(name),
    closed: Boolean(panel._closure),
    day: dayLabel(tr, locale, day === "today" ? days.today : days.nextKey),
    lessons: all.length > 6 ? all.slice(Math.min(from, all.length - 6)).slice(0, 6) : all,
    coming: all.slice(Math.min(from, Math.max(0, all.length - 4))),
    hours: all.filter((l) => !l.canceled),
    lesson,
    clock: [clock.getHours(), clock.getMinutes()],
    start: start.length === 2 && start.every(Number.isFinite) ? [start[0] - 1, start[1]] : null,
    todo: homework.filter((h) => !h.done),
    done: homework.filter((h) => h.done),
    subjects: [...subjects.values()],
  };
};

const hdHomeworkEntity = (s) => s.entities.homework;
/** What changed in the first lesson changed of the day shown, in Pronote's words. */
const hdChanged = (panel, days) => [...days.todays, ...days.next].find((l) => !l.canceled && l.status)?.status || "";
/** Nothing readable for this student: the sensors are there, unavailable. */
const hdOff = (panel, ids) => {
  const states = ids.map((id) => panel._s(id)).filter(Boolean);
  return states.length > 0 && states.every((st) => !valid(st));
};

/** The averages, the school life and the counters of the Today card, from the student's sensors. */
const hdMore = (panel, s, days) => {
  const e = s.entities;
  const { tr, locale } = { tr: (key) => panel._t(key), locale: panel._locale() };
  const of20 = (v, out) => (v === null || !out ? null : (v / out) * 20);
  const averages = list(panel._s(e.averages), "averages")
    .map((a, i) => {
      const value = of20(parseNum(a.average), parseNum(a.out_of) ?? 20);
      const group = panel._config.show_class_average === false ? null : of20(parseNum(a.class), parseNum(a.out_of) ?? 20);
      return { name: a.subject || "—", value, group, text: fmtNum(value, locale, 1), color: hdSubjectColor(a.background_color, i) };
    })
    .filter((a) => a.value !== null);
  const st = panel._s(e.overall_average);
  const overall = hdMark(valid(st) ? parseNum(st.state) : null, locale);
  const grades = list(panel._s(e.grades), "grades").map((g) => of20(parseNum(g?.grade), parseNum(g?.out_of) ?? 20)).filter((v) => v !== null);
  const period = panel._s(e.current_period);
  // School life: the counters of the tab, and what is still to justify
  const rows = (role, key) => list(panel._s(e[role]), key).filter((x) => x && typeof x === "object");
  const absences = rows("absences", "absences");
  const delays = rows("delays", "delays");
  const punishments = rows("punishments", "punishments");
  const unread = rows("information", "information_and_surveys").filter((x) => x.read === false).length;
  const open = [...absences, ...delays].filter((x) => !x.justified).length;
  const life = [
    e.absences && { icon: "accountOff", label: tr("absences"), count: String(absences.length), tone: absences.some((x) => !x.justified) ? "crit" : "ok" },
    e.delays && { icon: "clockAlertOutline", label: tr("delays"), count: String(delays.length), tone: delays.some((x) => !x.justified) ? "warn" : "ok" },
    e.punishments && { icon: "gavel", label: tr("punishments"), count: String(punishments.length), tone: punishments.length ? "crit" : "ok" },
    e.information && { icon: "informationOutline", label: tr("information"), count: String(unread), tone: unread ? "info" : "ok" },
  ].filter(Boolean);
  const entity = e.absences || e.delays || e.punishments || e.information;
  const pill = open ? ["crit", panel._t("unjustified_count", { n: open }), entity] : punishments.length ? ["warn", `${tr("punishments")} · ${punishments.length}`, e.punishments] : ["ok", absences.length || delays.length ? tr("justified") : tr("nothing"), entity];
  // The Today card: the homework left, the average, the menu of the day (else the absences)
  const todo = panel._homework(s).filter((h) => !h.done).length;
  const menu = list(panel._s(e.menus), "menus").find((m) => keyOf(m?.date) === days.today && m.is_lunch !== false);
  const dish = [menu?.main_meal, menu?.first_meal].map((x) => (Array.isArray(x) ? x[0]?.name : "")).find(Boolean);
  const counts = [
    e.homework && { icon: todo ? "pencil" : "checkBold", label: tr("homework"), text: String(todo), tone: todo ? "warn" : "ok" },
    overall && { icon: "chartBar", label: tr("grades"), text: overall.text, tone: { active: "info" }[overall.tone] || overall.tone },
    dish ? { icon: "silverwareForkKnife", label: tr("menus"), text: dish, tone: "info" } : life[0] && { ...life[0], text: life[0].count },
  ].filter(Boolean);
  return { averages, overall, group: null, period: valid(period) ? period.state : "", curve: grades.slice(0, 6).reverse(), life, pending: open > 0, pill, counts, off: hdOff(panel, [e.lessons_today, e.homework, e.grades]) };
};

// What each tab's bar says: the pill ({ tone, text, entity }), the line under the title (after the student's name)
const HD_HEADS = {
  timetable: (panel, s, days, d) => {
    const next = panel._nextLesson(s, days);
    const canceled = d.lessons.filter((l) => l.canceled && !l.past).length;
    const changed = d.lessons.find((l) => l.changed && !l.past);
    const running = d.lessons.find((l) => l.running);
    const coming = d.lessons.find((l) => !l.canceled && !l.past);
    const pill = canceled
      ? ["crit", canceled > 1 ? `${panel._t("canceled")} · ${canceled}` : panel._t("canceled")]
      : changed
        ? ["warn", hdChanged(panel, days)]
        : running
          ? ["ok", panel._t("now_until", { end: running.end })]
          : coming
            ? ["active", panel._t("next_at", { start: coming.time, end: coming.end })]
            : ["idle", panel._t(days.schoolBreak ? "school_break" : "no_lessons")];
    return { pill: [...pill, next.entity], line: d.hours.length ? `${d.day} · ${d.hours[0].time} – ${d.hours.at(-1).end}` : "" };
  },
  homework: (panel, s, days, d) => {
    const entity = hdHomeworkEntity(s, days);
    const [first] = [...d.todo].sort((a, b) => a.key.localeCompare(b.key));
    const n = first ? d.todo.filter((h) => h.key === first.key).length : 0;
    return {
      pill: d.todo.length ? [d.todo.some((h) => h.soon) ? "warn" : "active", panel._t("to_do", { n: d.todo.length }), entity] : d.done.length ? ["ok", panel._t("all_done"), entity] : ["idle", panel._t("no_homework"), entity],
      line: first?.key ? panel._t("homework_left", { n, day: dayLabel(d.tr, d.locale, first.key) }) : "",
    };
  },
  grades: (panel, s, days, d) => ({
    pill: d.overall ? [d.overall.tone, `${d.overall.text} / 20`, s.entities.overall_average || s.entities.grades] : ["idle", panel._t("no_grades"), s.entities.grades],
    line: hdJoin(d.group ? panel._t("class_avg", { v: d.group.text }) : "", d.period),
  }),
  school_life: (panel, s, days, d) => ({ pill: d.pill, line: d.life.filter((x) => Number(x.count) > 0).slice(0, 3).map((x) => `${x.label} ${x.count}`).join(" · ") }),
};

/** The scene of a tab, with the wall and the ground over the whole width of the bar. */
export const hdScene = (tab, night, d, closure = "") => {
  const k = hdKit(`hd-${tab}-`, night, esc);
  const { wall, back, scene, focus } = HD_SCENES[tab](k, d);
  const [top, bottom] = night ? wall.slice(2) : wall;
  const style = `--hd-top:${top};--hd-bottom:${bottom};--hd-from:${focus[0]}px;--hd-span:${focus[1]}px`;
  const picture = `<div class="hd-pic" aria-hidden="true"><svg class="hd-back" width="100%" height="90" focusable="false">${back}</svg><div class="hd-win${d.off ? " hd-off" : ""}"><svg class="hd-scene ${tab}" viewBox="0 0 560 80" preserveAspectRatio="xMaxYMax meet" focusable="false">${scene}${closure ? `<g transform="translate(138 0)">${closureSceneSvg(closure, night)}</g>` : ""}</svg></div></div>`;
  return { style, picture };
};

/** The scene, the pill and the line of a tab for the student shown. */
export const hdHeader = (panel, s, days, tab, night) => {
  const d = { ...hdFacts(panel, s, days), ...hdMore(panel, s, days) };
  return { ...hdScene(tab, night, d, tab === "today" ? panel._closure?.scene : ""), first: d.first, name: d.name, ...(HD_HEADS[tab]?.(panel, s, days, d) || {}) };
};

/** The top bar without a student (none found, or the data not there yet). */
export const hdEmpty = (panel, night) => hdScene("today", night, { tr: (key) => panel._t(key), closed: true, first: "", lesson: null, lessons: [], todo: [], done: [], subjects: [], counts: [] });

export const HD_STYLE = `
  .pbar.banner { background: none; container: hd-bar / inline-size; }
  .hd-pic { position: absolute; inset: 0; overflow: hidden; background: linear-gradient(var(--hd-top), var(--hd-bottom)); }
  .hd-back { position: absolute; left: 0; bottom: 0; width: 100%; height: 90px; overflow: visible; }
  .hd-win { position: absolute; right: calc(52px + var(--ph-r, 0px)); bottom: 10px; width: min(560px, calc(100% - 372px)); height: 80px; }
  .hd-scene { position: absolute; right: 0; bottom: 0; width: 100%; height: 80px; overflow: visible; font-family: Roboto, "Segoe UI", Helvetica, Arial, sans-serif; }
  .hd-off { filter: grayscale(1); opacity: .55; }
  .pbar .htext { right: calc(min(560px, 100% - 372px) + 62px + var(--ph-r, 0px)); }
  .pbar .name { font-size: 18px; font-weight: 700; }
  .pbar .name .who { display: none; font-weight: 500; opacity: .8; }
  .pbar .titles .hrow { display: flex; align-items: center; gap: 8px; min-width: 0; max-width: 100%; }
  .pbar .hrow .seg { margin-top: 0; flex: none; max-width: 100%; }
  .pbar .hrow .sub { min-width: 0; }
  /* Today with several students: the class above the choice, all of it readable. */
  .pbar.at-today .hrow { flex-direction: column-reverse; align-items: flex-start; gap: 3px; }
  .pbar.at-today .hrow > * { max-width: 100%; }
  /* A narrow page (a phone): the part of the scene that says the most, at its full size, fading in beside the text. */
  @container hd-bar (max-width: 680px) {
    .hd-win { width: var(--hd-span); overflow: hidden; -webkit-mask-image: linear-gradient(90deg, transparent, #000 6px); mask-image: linear-gradient(90deg, transparent, #000 6px); }
    .hd-scene { right: auto; left: calc(var(--hd-from) * -1); width: 560px; }
    .pbar .htext { right: calc(var(--hd-span) + 58px + var(--ph-r, 0px)); }
    .pbar .name { font-size: 17px; }
    .pbar .name .who { display: inline; }
    .pbar .sub .w { display: none; }
  }
  @container hd-bar (max-width: 460px) { .pbar:not(.at-today) .hrow .sub { display: none; } }
  @container hd-bar (max-width: 340px) { .hd-win { display: none; } .pbar .htext { right: 48px; } }
  .hd-pulse { transform-box: fill-box; transform-origin: center; animation: hd-pulse 1.8s ease-in-out infinite; }
  .hd-blink { animation: hd-blink 1.6s ease-in-out infinite; }
  .hd-glow { animation: hd-glow 2.6s ease-in-out infinite; }
  .hd-float { animation: hd-float 3.4s ease-in-out infinite; }
  .hd-sway { transform-box: fill-box; transform-origin: 50% 0; animation: hd-sway 3.6s ease-in-out infinite; }
  @keyframes hd-pulse { 50% { transform: scale(1.12); } }
  @keyframes hd-blink { 50% { opacity: .3; } }
  @keyframes hd-glow { 50% { opacity: .45; } }
  @keyframes hd-float { 50% { transform: translateY(-3px); } }
  @keyframes hd-sway { 0%, 100% { transform: rotate(-3deg); } 50% { transform: rotate(3deg); } }
  @media (prefers-reduced-motion: reduce) { .hd-pulse, .hd-blink, .hd-glow, .hd-float, .hd-sway { animation: none; } }
`;
