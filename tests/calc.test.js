// lib/calc.js at a fixed day, on small made-up data: every length, year and range the pages print comes from here.
// Run: node --test "tests/*.test.js"
const test = require("node:test"), assert = require("node:assert/strict");
const C = require("../lib/calc.js");

const NOW = C.parse("2026-12-01");

test("parse: a year, a month or a day; anything else throws", () => {
  assert.equal(C.parse("2015").toISOString(), "2015-01-01T12:00:00.000Z");
  assert.equal(C.parse("2015-08").toISOString(), "2015-08-01T12:00:00.000Z");
  assert.equal(C.parse("2015-08-21").toISOString(), "2015-08-21T12:00:00.000Z");
  assert.throws(() => C.parse("Aug 2015"));
  assert.equal(C.months(C.parse("2020-08"), C.parse("2021-02")), 6);
});

test("lapse: months below a year, rounded up to the next half, never under half a month", () => {
  assert.equal(C.lapse("2026-08", null, NOW), "≈ 4 months");
  assert.equal(C.lapse("2026-01", "2026-02", NOW), "≈ 1 month");
  assert.equal(C.lapse("2026-01-01", "2026-02-04", NOW), "≈ 1.5 months");
  assert.equal(C.lapse("2026-11-30", "2026-12-01", NOW), "≈ 0.5 month");
  assert.equal(C.lapse("2026-11-20", null, NOW), "≈ 0.5 month");
  assert.deepEqual(C.lapseParts("2026-08", null, NOW), { n: 4, unit: "months" });
});

test("lapse: years from 12 months up", () => {
  assert.equal(C.lapse("2025-01", "2026-01", NOW), "≈ 1 year");
  assert.equal(C.lapse("2025-01-01", "2025-12-19", NOW), "≈ 1 year"); // 11.6 months round up to a year
  assert.equal(C.lapse("2020-08", "2026-02", NOW), "≈ 5.5 years");
});

test("yearSpan: calendar years, an open place reaches the reading year", () => {
  assert.equal(C.yearSpan([{ start: "2020-08", end: "2026-02" }], NOW), "2020–2026");
  assert.equal(C.yearSpan([{ start: "2026-03", end: null }], NOW), "2026");
  assert.equal(C.yearSpan([{ start: "2018-01", end: "2019-01" }, { start: "2024-05", end: null }], NOW), "2018–2026");
  assert.equal(C.yearSpanShort([{ start: "2020-08", end: "2026-02" }], NOW), "’20–26");
  assert.equal(C.yearSpanShort([{ start: "2026-03", end: null }], NOW), "’26");
});

test("range and factDate: Present for an open end, one month alone for a short span", () => {
  assert.equal(C.range("2020-08", "2026-02"), "Aug 2020 – Feb 2026");
  assert.equal(C.range("2020-08", "2026-02", "es"), "ago 2020 – feb 2026");
  assert.equal(C.range("2020-08", null), "Aug 2020 – Present");
  assert.equal(C.range("2020-08", null, "es"), "ago 2020 – Actualidad");
  assert.equal(C.range("2026-03-05", "2026-03-20"), "Mar 2026");
  assert.equal(C.factDate("2026-10-16"), "Oct 16, 2026");
});

test("careerYears: first job to the end of the last, its employer's end first, projects ignored", () => {
  const job = (id, start, end, employer) => ({ id, type: "job", start, end, employer });
  const project = { id: "gs", type: "project", start: "2026-03", end: null };
  assert.equal(C.careerYears({ work: [job("a", "2015-08", "2020-07"), project], employers: {} }, NOW), 4);
  assert.equal(C.careerYears({ work: [job("a", "2015-08", null)], employers: {} }, NOW), 11);
  assert.equal(C.careerYears({ work: [job("a", "2015-08", "2024-01", "g")], employers: { g: { end: "2026-02" } } }, NOW), 10);
});

test("androidYears: the span:true skill's first place to its last, bench and gaps included, other places ignored", () => {
  const job = (id, start, end, employer) => ({ id, type: "job", start, end, employer });
  const sdk = at => [{ name: "Android SDK", span: true, at }];
  // a place the skill does not list (web, ongoing) adds nothing
  const done = { work: [job("a", "2015-08", "2024-02", "g"), { id: "mn", type: "project", start: "2024-01", end: "2024-04" },
    { id: "web", type: "project", start: "2024-06", end: null }], employers: { g: { end: "2025-06" } }, skills: sdk(["a", "mn"]) };
  assert.equal(C.androidYears(done, NOW), 9); // 2015-08 → the employer's end, 2025-06 (the bench counts): 9y10m
  assert.equal(C.careerYears(done, NOW), 9);
  // an ongoing own build reaches today, the gap before it included: above the client years
  const open = { ...done, work: [...done.work, { id: "gs", type: "project", start: "2026-07", end: null }], skills: sdk(["a", "mn", "gs"]) };
  assert.equal(C.androidYears(open, NOW), 11); // 2015-08 → 2026-12: 11y4m
  assert.equal(C.careerYears(open, NOW), 9);
  assert.equal(C.differ({ androidYears: 11, careerYears: 9 }), true);
  // the skill's own length is the same span
  assert.equal(C.skillLength(open.skills[0], open, NOW), "11+ yrs");
  // and its "when" is one run, even across a gap of a year or more
  assert.equal(C.skillSpan(open.skills[0], open, NOW), "since 2015 · 11+ yrs");
  // without both numbers, [[…]] keeps its words
  assert.equal(C.differ({}), true);
  assert.throws(() => C.androidYears({ work: [], employers: {}, skills: [] }, NOW));
});

test("episodes: oldest first, numbered from 1", () => {
  const data = { work: [{ id: "b", start: "2020-01" }, { id: "a", start: "2015-08" }, { id: "c", start: "2026-03" }] };
  assert.deepEqual(C.episodes(data).map(w => w.id), ["a", "b", "c"]);
  assert.equal(C.episode(data, "a"), 1);
  assert.equal(C.episode(data, "c"), 3);
});

test("skills: years used, stretches, '1+ yr', 'under 1 yr', part-time places and named places", () => {
  const data = { work: [
    { id: "ob", name: "Openbank", type: "job", start: "2015-08", end: "2018-08" },
    { id: "cl", name: "Claro", type: "job", start: "2025-06", end: "2026-08" },
    { id: "gs", name: "GameStack", type: "project", start: "2026-03", end: null }
  ] };
  const skill = (at, extra) => ({ name: "S", at, ...extra });
  // two stretches more than a year apart; client work alone gives 3 years
  assert.equal(C.skillSpan(skill(["ob", "gs"]), data, NOW), "2015–2018, 2026 · 3+ yrs");
  assert.equal(C.skillLength(skill(["ob", "gs"]), data, NOW), "3+ yrs");
  // one year, singular in both languages
  assert.equal(C.skillSpan(skill(["cl"]), data, NOW), "2025–2026 · 1+ yr");
  assert.equal(C.skillLength(skill(["cl"]), data, NOW, "es"), "1+ año");
  // own builds only: a length on the span, none on the pages
  assert.equal(C.skillSpan(skill(["gs"]), data, NOW), "2026 · under 1 yr");
  assert.equal(C.skillLength(skill(["gs"]), data, NOW), "");
  // a part-time place is named but adds nothing
  assert.equal(C.skillLength(skill(["cl", { id: "ob", part: true }]), data, NOW), "1+ yr");
  // an ongoing place: "since"
  const open = { work: [{ id: "ob", name: "Openbank", type: "job", start: "2015-08", end: null }] };
  assert.equal(C.skillSpan(skill(["ob"]), open, NOW), "since 2015 · 11+ yrs");
  assert.equal(C.skillLength(skill(["ob"]), open, NOW, "es"), "11+ años");
  // len:false names the places, newest first
  assert.equal(C.skillSpan(skill(["ob", "gs"], { len: false }), data, NOW), "at GameStack, Openbank");
  assert.equal(C.skillLength(skill(["ob"], { len: false }), data, NOW), "");
});

test("fill: known templates filled, unknown ones left for check-data", () => {
  assert.equal(C.fill("{careerYears}+ years", { careerYears: 10 }), "10+ years");
  assert.equal(C.fill("{androidYears}+ years[[, {careerYears}+ of them]] for clients", { androidYears: 11, careerYears: 10 }), "11+ years, 10+ of them for clients");
  assert.equal(C.fill("{androidYears}+ years[[, {careerYears}+ of them]] for clients", { androidYears: 12, careerYears: 12 }), "12+ years for clients");
  assert.equal(C.fill("Updated {updated}", { updated: "2026-10-16" }), "Updated Oct 16, 2026");
  assert.equal(C.fill("{pinDate} {other}", {}), "{pinDate} {other}");
});

test("Spanish: lengths and fact dates", () => {
  assert.equal(C.lapse("2026-08", null, NOW, "es"), "≈ 4 meses");
  assert.equal(C.lapse("2026-01", "2026-02", NOW, "es"), "≈ 1 mes");
  assert.equal(C.lapse("2026-11-20", null, NOW, "es"), "≈ 0.5 meses");
  assert.equal(C.lapse("2025-01", "2026-01", NOW, "es"), "≈ 1 año");
  assert.equal(C.lapse("2020-08", "2026-02", NOW, "es"), "≈ 5.5 años");
  assert.deepEqual(C.lapseParts("2026-08", null, NOW, "es"), { n: 4, unit: "meses" });
  assert.equal(C.factDate("2026-11-12", "es"), "12 nov 2026");
  assert.equal(C.fill("{pinDate} · {updated}", { pin: { date: "2026-11-12" }, updated: "2026-01-05", lang: "es" }), "12 nov 2026 · 5 ene 2026");
});
