const { test } = require("node:test");
const assert = require("node:assert/strict");
const R = require("../report.js");
const { collectPair } = require("../tools/year.cjs");
function year(yr, counts, asOf = yr + 1 + "-01-01", login = "river") {
  return R.normalize({
    login,
    asOf,
    repos: [{ name: "project-" + yr, stars: yr }],
    calendar: {
      year: yr,
      days: counts.map((count, i) => ({
        date: new Date(Date.UTC(yr, 0, i + 1)).toISOString().slice(0, 10),
        count,
      })),
    },
  });
}
test("two local reports can be supplied in either order, and only the recent portfolio survives", () => {
  const a = year(2024, [1, 2, 0]),
    b = year(2025, [1, 2, 3], undefined, "River");
  const pair = R.pair(a, b);
  assert.deepEqual(pair, R.pair(b, a));
  assert.equal(pair.previous.calendar.year, 2024);
  assert.equal(pair.previous.repos, undefined);
  const report = R.analyze(R.normalize(JSON.parse(JSON.stringify(pair))));
  assert.equal(report.comparison.now.total, 6);
  assert.equal(report.comparison.now.longest, 3);
  assert.equal(report.comparison.then.active, 2);
  assert.equal(report.comparison.change, 3);
  assert.equal(report.comparison.percent, 100);
  assert.equal(report.comparison.through, "01-03");
  assert.equal(report.stars, 2025);
});
test("exclude a partial capture day and stop at the first gap", () => {
  const b = year(2025, [0, 2, 0, 100, 1000], "2025-01-04");
  const a = year(2024, [1, 2, 3, 4, 5]);
  const x = R.compareYears(b, a);
  assert.equal(x.now.total, 2);
  assert.equal(x.then.total, 6);
  assert.equal(x.change, -4);
  assert.equal(x.percent, -66.7);
  assert.equal(x.through, "01-03");
  a.calendar.days.splice(1, 1);
  assert.equal(R.compareYears(b, a).through, "01-01");
  assert.equal(R.compareYears(b, year(2023, [0])).percent, null);
});
test("year-end totals include a leap day, but a partial Feb 29 ends Feb 28 in a paired non-leap year", () => {
  const a = year(2024, Array(366).fill(2)),
    b = year(2025, Array(365).fill(1));
  const result = R.compareYears(b, a);
  assert.equal(result.through, "12-31");
  assert.equal(result.then.days, 366);
  assert.equal(result.then.months[1], 58);
  assert.equal(result.now.months[1], 28);
  assert.equal(result.then.longest, 366);
  a.asOf = "2024-03-01";
  const cutoff = R.compareYears(b, a);
  assert.equal(cutoff.through, "02-28");
  assert.equal(cutoff.then.days, 59);
  assert.equal(cutoff.now.days, 59);
});
test("reject incomparable years, accounts, empty calendars and incomplete starts", () => {
  const a = year(2024, [1]),
    b = year(2025, [1]);
  assert.throws(() => R.pair(a, a), /different years/);
  assert.throws(() => R.pair(a, { ...b, login: "someone" }), /same account/);
  assert.throws(() => R.pair(a, { ...b, calendar: null }), /calendars/);
  assert.throws(() => R.pair(a, year(2025, [])), /January 1/);
  assert.throws(() => R.pair(a, year(2025, [2], "2025-01-01")), /January 1/);
  assert.throws(
    () => R.normalize({ ...b, previous: { ...a, login: "other" } }),
    /same account/,
  );
});
test("the helper only requests repository pages for the newer year", () => {
  const requests = [];
  const data = collectPair("river", 2025, 2024, ({ variables }) => {
    requests.push(variables);
    const user = {
      login: "river",
      contributionsCollection: {
        contributionCalendar: {
          weeks: [
            {
              contributionDays: [
                { date: variables.from.slice(0, 10), contributionCount: 3 },
              ],
            },
          ],
        },
      },
    };
    if (variables.includeRepositories)
      user.repositories = {
        nodes: [{ name: "entry" }],
        pageInfo: { hasNextPage: false },
      };
    return { data: { user } };
  });
  assert.deepEqual(
    requests.map((v) => v.includeRepositories),
    [true, false],
  );
  assert.equal(data.repos.length, 1);
  assert.equal(data.previous.calendar.year, 2024);
  assert.throws(() => collectPair("river", 2024, 2025), /earlier/);
});
