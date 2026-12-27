const { test } = require("node:test");
const assert = require("node:assert/strict");
const { normalize, analyze } = require("../report.js");
const { svg } = require("../profile.js");
const { palettes } = require("../poster.js");
const input = normalize({
  login: "tide",
  repos: [
    {
      name: "one",
      language: "Example & <test>",
      stars: 77,
      created: "2024-01-01",
    },
  ],
  asOf: "2025-02-05",
  calendar: { year: 2024, days: [{ date: "2024-02-29", count: 12 }] },
});
test("profile panels are deterministic, isolated SVG files across all themes", () => {
  const a = analyze(input);
  for (const theme of Object.keys(palettes)) {
    const panel = svg(a, { theme });
    assert.equal(svg(a, { theme }), panel);
    assert.ok(panel.includes(palettes[theme][0]));
    assert.match(panel, /12 contributions/);
    assert.match(panel, /Example &#38; &#60;test&#62;/);
    assert.doesNotMatch(
      panel,
      /NaN|undefined|<test>|<image|href=|<script|<foreignObject/,
    );
  }
  assert.match(svg(a, { zh: true }), /活跃/);
  assert.throws(() => svg(a, { theme: "invalid" }), /palette/);
});
test("the CLI accepts snapshot inputs and writes only the selected profile image", (t) => {
  const fs = require("node:fs"),
    path = require("node:path");
  const cwd = fs.mkdtempSync(
    path.join(require("node:os").tmpdir(), "wrapped-panel-"),
  );
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  fs.writeFileSync(path.join(cwd, "wrap.json"), JSON.stringify(input));
  const cli = (...args) =>
    require("node:child_process").spawnSync(
      process.execPath,
      [path.resolve(__dirname, "../tools/profile.cjs"), "wrap.json", ...args],
      { cwd, encoding: "utf8" },
    );
  const out = cli("--year", "2024", "--theme", "cobalt", "--lang", "zh");
  assert.equal(out.status, 0);
  assert.equal(
    out.stdout.trim(),
    svg(analyze(input, { year: "2024" }), { theme: "cobalt", zh: true }),
  );
  assert.equal(cli("--lang", "fr").status, 1);
  assert.equal(cli("--year").status, 1);
  fs.writeFileSync(path.join(cwd, "wrap.json"), '{"error":"invalid"}');
  assert.equal(cli().status, 1);
  assert.equal(cli().stdout, "");
});
