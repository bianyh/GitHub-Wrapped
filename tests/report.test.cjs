const { test } = require("node:test");
const assert = require("node:assert/strict");
const R = require("../report.js"),
  { collect } = require("../tools/year.cjs");
const snapshot = R.normalize({
  login: "sky",
  repos: [
    {
      name: "one",
      language: "TypeScript",
      stars: 12,
      forks: 4,
      created: "2024-02-29",
    },
    {
      name: "two",
      language: "Python",
      stars: 145,
      forks: 14,
      created: "2025-03-31",
    },
    {
      name: "three",
      language: "Python",
      stars: 900,
      fork: true,
      created: "2025-04-02",
    },
    { name: "TWO", language: "Rust", stars: 12 },
    { name: "private", private: true, stars: 800 },
  ],
});
test("excludes private and duplicate repositories, separates forks and stars", () => {
  const a = R.analyze(snapshot);
  assert.equal(a.total, 2);
  assert.equal(a.stars, 157);
  assert.equal(a.forkCount, 18);
  assert.equal(a.persona, "lighthouse");
  assert.equal(R.analyze(snapshot, { forks: true }).stars, 1057);
  assert.deepEqual(a.years, ["2024", "2025"]);
  assert.deepEqual(a.timeline, [
    ["2024", 1],
    ["2025", 1],
  ]);
});
test("year applies to creation date, including leap days", () => {
  const year = R.analyze(snapshot, { year: "2024" });
  assert.equal(year.known[0][0], "TypeScript");
  assert.equal(year.timeline[1][1], 1);
  assert.equal(year.stars, 12);
  assert.equal(year.persona, "specialist");
});
test("language overlap ignores unknowns and handles an empty union", () => {
  const a = R.analyze(snapshot);
  const b = R.analyze(
    R.normalize({
      login: "sea",
      repos: [{ name: "one", language: "TypeScript" }, { name: "x" }],
    }),
  );
  assert.deepEqual(R.compare(a, b), { shared: ["TypeScript"], overlap: 50 });
  assert.equal(R.compare({ known: [] }, { known: [] }).overlap, null);
});
test("calendar filters boundary weeks and counts consecutive days across months", () => {
  const calendar = {
    year: 2024,
    days: [
      "2023-12-31",
      "2024-02-28",
      "2024-02-29",
      "2024-03-01",
      "2024-03-03",
      "2025-01-01",
    ].map((date, i) => ({ date, count: i + 1 })),
  };
  const a = R.analyze(R.normalize({ ...snapshot, calendar }), { year: "2025" });
  assert.equal(a.calendar.total, 14);
  assert.equal(a.calendar.active, 4);
  assert.equal(a.calendar.longest, 3);
  assert.equal(a.calendar.best.date, "2024-03-03");
});
test("GraphQL CLI pages repository data once per cursor and preserves totals", () => {
  const calls = [];
  const s = collect("sky", 2024, ({ variables }) => {
    calls.push(variables);
    return {
      data: {
        user: {
          login: "Sky",
          contributionsCollection: {
            totalCommitContributions: 15,
            contributionCalendar: {
              weeks: [
                {
                  contributionDays: [
                    { date: "2024-02-29", contributionCount: 2 },
                  ],
                },
              ],
            },
          },
          repositories: {
            nodes: [
              {
                name: "item" + calls.length,
                isFork: false,
                stargazerCount: 100,
                primaryLanguage: { name: "Go" },
              },
            ],
            pageInfo: { hasNextPage: calls.length === 1, endCursor: "next" },
          },
        },
      },
    };
  });
  assert.equal(calls.length, 2);
  assert.equal(calls[1].first, false);
  assert.equal(calls[1].after, "next");
  assert.equal(s.calendar.days[0].count, 2);
  assert.equal(s.calendar.commits, 15);
  assert.equal(R.analyze(s).stars, 200);
});
test("handle parsing never accepts repository paths", () => {
  assert.equal(R.handle("https://github.com/octocat/"), "octocat");
  assert.throws(() => R.handle("octocat/project"));
  assert.throws(() => R.handle(""));
});
