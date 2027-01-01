# Changelog

## 1.14.0 - 2027-01-01

### Features
- **`animations: false`**: stops everything that moves in one card, its animations and its transitions, and keeps its states and its buttons. In YAML and in the visual editor, for the full card and the mini card. Nothing changes without it, and the reduced motion setting of the system still stops them everywhere.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.13.3 - 2026-12-27

### Fixes
- **Icon**: the card has its own icon in the Updates tab of System Hub, instead of the generic one.

## 1.13.2 - 2026-12-27

### Fixes
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.
- When a value changes, the card is updated in place instead of being written again: hover, focus, scroll and animations are kept.

## 1.13.1 - 2026-12-26

### Fixes
- The dashboard no longer jumps back up when the card is drawn again.
- The panel no longer jumps back to its top when it is drawn again.
- The keyboard focus stays on its button when the card is drawn again.

## 1.13.0 - 2026-12-25

### Features
- **Cards**: with the sidebar panel in the configuration, a round button at the top right of the header opens it.

## 1.12.0 - 2026-12-22

### Features
- Each tab of the panel has its own illustrated header, drawn from your data by day and by night: the student's bedroom, the alarm clock and the day's lessons on bunting, the homework pinned on a cork board, one pencil per subject as tall as its average, the classroom and its register.
- The title of the Timetable, Homework, Grades and School life tabs is the tab's name, with its result beside it; Today keeps the student's name, class and school.
- With several students, the choice stays under the title of every tab; with one, the name is written there, or beside the title on a phone.
- On a phone, the most telling part of the picture stays beside the text, and the tall header (`phone_header: tall`) shows all of it.
- The picture turns grey when none of the student's sensors can be read.

## 1.11.0 - 2026-12-22

### Features
- The illustrated header is redrawn as the student's desk, day and night: a cork board with the timetable, a laptop, a lamp, headphones and the schoolbag.
- The homework, the new grade, the message and the finished homework keep their animations; the laptop shows the number or the grade, a badge counts the homework left, and an apple waits on the books when there is none.
- During the school holidays a suitcase waits with a decorated fir tree, a snowman, tulips, a parasol, a pumpkin, or bunting and balloons on a public holiday; what is waiting stays shown over it.
- The picture fades in right of the text, whatever the length of the title and the width of the card; the panel shows it too, on the tall phone header as well.

## 1.10.0 - 2026-12-22

### Features
- Add `phone_header: tall` to the panel's configuration: a 118 px header on phones, with the scene under the title and the buttons.
- Draw the header, the tabs and the folded bar up to the edges of the screen on phones with a status bar, a camera or a status capsule, their content staying clear of it.

## 1.9.0 - 2026-12-22

### Features
- Add detail to the schoolbag and books in the illustrated header.

## 1.8.0 - 2026-12-22

### Features
- School closures are drawn in the illustrated header instead of a plain bar above it, on the cards and the panel: the schoolbag becomes a suitcase with a picture of the season (fir tree, snowman, blossom, parasol, autumn leaves, bunting for public holidays and bridge days), and the closure's name joins the subtitle. The status pill stays, and whatever is waiting (homework, new grade, unread information) stays in the picture.

### Fixes
- The closure no longer disappears while the open data is read again, nor when it cannot be reached.

## 1.7.1 - 2026-12-21

### Fixes
- During a long school break, the timetable stays on **Today** instead of opening on the first day back, and the summary shows **School break** with the date and time of the first lesson. The day back stays one click away.

## 1.7.0 - 2026-12-21

### Features
- Show active school breaks, French public holidays and school bridge days in a status banner.

## 1.6.0 - 2026-12-13

### Features
- New icon, in the shared style of the ha-* integrations: a rounded tile in the colour of its family, a white pictogram that says what it does and a round badge for the detail (mdi:book-education + mdi:star).

## 1.5.9 - 2026-12-10

### Fixes
- Translations: a card built before its language had loaded (masonry view, a cached view, a cold start of the Home Assistant app) now switches to its language once the file is in, instead of staying in English; a language file that fails to load is fetched again a few times; the language picked in Home Assistant is fetched at once too. The visual editor's labels and options follow as well.
- Buttons (day, period, popup Close, the panel's student switch): an outline on a see-through face, the pressed one outlined and written in the accent color, as on the other ha-* cards; no more tinted face.
- Folded top bar: the tab pills and the round buttons look as in the other ha-* panels — a thin grey outline at rest, the selected tab and the active button outlined in the accent (1.5 px) with the icon in the accent, without a tinted fill.

## 1.5.8 - 2026-12-10

### Fixes
- Status pill: placed again whenever the card's width changes, even by a fraction of a pixel. The width was rounded, so a card crossing a CSS breakpoint by a quarter of a pixel kept the old placement, the title cut beside the label.
- Status pill: a title or a label cut by less than a pixel is now seen — their whole widths are measured from their text (fractional), not from the whole-pixel scroll and client widths.

## 1.5.7 - 2026-12-09

### Fixes
- The page background a theme sets behind every page (`ha-panel-background`, e.g. the ha-christmas scenery) now really shows behind the panel: Home Assistant paints the custom panel's wrapper with the page color, which hid it; the panel makes that wrapper transparent.

## 1.5.6 - 2026-12-09

### Fixes
- The panel page is transparent, so the background a theme sets behind every page (`ha-panel-background`, Home Assistant 2026.12+, e.g. the ha-christmas scenery) shows behind the panel instead of being hidden by a flat color. Unchanged with themes that set no such background.

## 1.5.5 - 2026-11-29

### Fixes
- Contrast: the panel's cards stand out from the page with a deeper soft shadow (raised cards with a thin edge in a dark theme) and their rows from the cards, as in the other ha-* panels.

## 1.5.4 - 2026-11-27

### Fixes
- Idle states use the theme's secondary text colour (`--secondary-text-color`), like every ha-* card.

## 1.5.3 - 2026-11-24

### Maintenance
- The card source is split into ES modules: `src/i18n/` (entry `src/i18n/index.js`), `src/pronote-card/` (entry `src/pronote-card/index.js`), `src/pronote-panel/` (entry `src/pronote-panel/index.js`), cut at its sections, with the translations in one file per language (`i18n/<lang>.js`). `scripts/bundle.mjs` concatenates them back, in their original order, into the same single file and per-language files as before; the tests evaluate that bundle.

## 1.5.2 - 2026-11-22

### Performance
- Card picker: the previews are back (`preview: true`), and light. Each card's preview is drawn only once it scrolls into view of Home Assistant's card picker, which otherwise builds the preview of every card at once: until then it holds Home Assistant's state (no render, no history request, no animation). On a dashboard or in the card editor the card is drawn as before.

## 1.5.1 - 2026-11-22

### Performance
- Card picker: the cards no longer ask Home Assistant for a live preview (`preview: false` in `window.customCards`). The picker drew every card at once (history requests, animations), which made the list slow to open; it now shows each card's description instead.

## 1.5.0 - 2026-11-21

### Features
- Panel: past 24 px of scroll the top bar folds into one sticky bar, as on the dashboards' illustrated headers (ha-dashboard-header) — the icon, title and line, the tabs as round icon pills with their counts, the status pill and the round buttons; back at the top it unfolds. The content does not move. On a narrow panel the pills get a row of their own under the bar, the status turns to a dot and only the first round button is kept. The students' choice goes into the folded bar too.

## 1.4.0 - 2026-11-20

### Features
- Sidebar panel: **illustrated top bar** (charter of the ha-* panels) in place of Home Assistant's toolbar and the welcome line — the cards' 90 px banner across the page (wall, desk following the student's day, parquet strip; night picture with a dark theme only, `illustration_theme` forces it), the **student shown as the title** (switching student changes it) with the status pill, the class and the school, the students as a segmented choice, a round refresh button (`homeassistant.update_entity` on the student's entities), the text tabs under it on the card background.
- Sidebar panel: **sidebar badge** with the number of homework still to do of the panel's students, drawn whenever the bundle is loaded (`frontend: extra_module_url` to have it on every page).

### Fixes
- Integration 1.x: the class sensor is no longer missed when its state arrives after the entity registry (the student list is not cached while a Pronote state is missing).
- Sidebar panel: no rewrite of the page while it is pressed (the update waits for the release, as on the cards), so that a tap on a tab, a student or a homework is never lost to a state change arriving at the same moment.

### Maintenance
- Tests: each source file runs as its own script in the test sandbox, so the coverage report measures `src/pronote-card.js`, `src/pronote-panel.js` and `src/i18n.js`.

## 1.3.1 - 2026-11-18

### Fixes
- Illustrated header: `auto` now follows the Home Assistant theme alone — a light theme keeps the day picture after sunset, a dark theme still shows the night one.

## 1.3.0 - 2026-11-17

### Features
- **Illustrated header** on the full and the mini card (90 px): the title on a warm wall at the left, a desk at the right with the school bag and a pile of exercise books, and a 10 px parquet strip under the whole banner. The desk follows the student's day: homework to do for the next school day (the pen writes on the sheet), a grade of the last three days (the teacher's stamp lands on the test paper, with the grade), unread school information (an envelope with its count), homework done (a green check is drawn, sparkles twinkle) or no homework (books closed, the pencil at rest). The status line under the title says it and opens the matching sensor.
- The header icon always takes the colour of the status: red when a lesson of the day is canceled, orange when one has changed, the accent while there is something to do or a lesson is going on, green when the homework is done, grey when there is none.
- **Night version** of the illustration, after sunset (`sun.sun`) or with the dark theme; `illustration_theme: day | night` forces one. `illustration: false` keeps the classic header with its status chip. Both options are in the visual editors, translated into the 22 languages. Animations stop under `prefers-reduced-motion`.
- The **status pill** is back in the illustrated header, in the colour of the header icon (canceled lesson, changed lesson, homework to do, all done, unavailable), right after the title only when the whole title and its whole label fit there (the title is never cut for it), else on a line of its own under the subtitle (kept to one line); when even that does not fit in the header, and on cards 200 px wide or less, only its dot stays. Measured on the rendered header, so it holds in every language, in both headers. The mini card's detail button sits in the top-right corner of the banner in the frosted round style of the other cards.
- Night picture with the dark theme even while the sun is up (it used to wait for sunset when `sun.sun` exists).

### Documentation
- README: screenshots of the mini card expanded to the full card, light and dark.

## 1.2.1 - 2026-11-14

### Fixes
- **Mini card visual editor**: it now offers every option of the full card that its detailed view uses (`tabs`, `default_tab`, `max_grades`, `collapsed`, `show_teacher`, `show_canceled`, `show_done_homework`, `show_class_average`, `show_min_max`, `show_coefficient`, `show_periods`), beside `device` and `zoom`; the README lists them for both cards.

## 1.2.0 - 2026-11-13

### Features
- **Class min and max** on the Grades tab: under each grade (beside the class average) and under each subject average, as the Pronote integration gives them; `show_min_max: false` hides them (#7, suggested by @mielikki33).
- **Coefficient of each grade**, beside its date; `show_coefficient: false` hides it (#7, suggested by @mielikki33).
- **Period buttons** on the Grades tab: one per past term or semester, then the current period, to compare the overall average, the grades and the averages of the periods. They read the sensors the integration creates for the past periods (`averages_period`, `overall_average_period`, `grades_period`, `evaluations_period`), named after its "Periods" sensor; shown only when such sensors exist (none during the first term), `show_periods: false` hides them (#7, suggested by @mielikki33).

## 1.1.1 - 2026-11-13

### Fixes
- Folding back on a tap elsewhere now works on iOS (Safari and the companion app): a tap on something that is not clickable sent no click to the page, so what a click elsewhere folds (unfolded sections, the detailed view of the mini card, popups) stayed open. The press and the release are caught instead; a slider dragged out of the card and a scroll do not fold anything.
- Leaving the card (another dashboard view, a conditional card hidden) brings it back in its default state.
- A click could do nothing: Home Assistant updates the card several times a second, and a rewrite of the card between the press and the release replaced the element pressed, so that the click was lost. The card is no longer rewritten while a press is in progress; the pending update is drawn right after the click.
- No focus ring after a mouse click or a tap: the focus is kept across updates only for the keyboard.

## 1.1.0 - 2026-11-13

### Features
- **Sidebar panel** (`pronote-panel`, optional, declared with `panel_custom`): a full-page Pronote view with text tabs (Today, Timetable, Homework, Grades, School life), the tab in the address, one button per student in the header, laid out in columns on wide screens. The cards stay independent of it.
- Icon of the project (`brand/icon.svg`, `icon.png`, `icon@2x.png`): the cards' school glyph on a tile in their accent color, with an "A+" badge; shown at the top of the README and on the panel's Today tab.

## 1.0.0 - 2026-11-13

### Features
- **Pronote Card** (`custom:pronote-card`): header with the student, class and school, and a status chip (homework still to do); an animated picture of the school with the lesson going on or the next one, the canceled and changed lessons still to come and the homework for the next school day; then four text tabs:
  - **Timetable**: today or the next school day (Pronote's "next day" sensor), with the lesson going on (pulsing dot and progress bar), past lessons dimmed, **canceled lessons struck through in red and changed lessons in orange** with Pronote's status ("Teacher absent", "Room changed"…), tests, outings, detentions and the lunch break.
  - **Homework**: grouped by due day, done (checked) or to do, with the full text and the attachments in a popup at the top of the card.
  - **Grades**: overall average of the period, latest grades on their own scale with the class average, averages per subject with the class marker, evaluations with their acquisition levels.
  - **School life**: absences (justified or not), late arrivals, punishments, today's menu and the school's information (unread ones marked).
- **Pronote Mini Card** (`custom:pronote-mini-card`): next lesson (or the one going on), the changes still to come and the homework for the next school day; detail button at the top right to switch to the full card.
- Several students (several Pronote accounts): one text tab per student, or `device` / `devices` to pick them.
- Picture animated by the state of the day: lesson going on, lesson canceled, homework to do, homework done; still otherwise and with the reduced-motion setting.
- Collapsible sections folded back by a click elsewhere, visual editor for both cards, light and dark themes, 22 languages (English in the bundle, the others loaded on demand).
