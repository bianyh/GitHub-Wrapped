const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const engine = process.env.BROWSER || "chromium";
if (!["chromium", "firefox", "webkit"].includes(engine))
  throw Error("Unknown BROWSER");
const driver = require("playwright-core")[engine];
const file = (name, raw) => ({
  name,
  mimeType: "text/plain",
  buffer: Buffer.from(raw),
});
async function check(run) {
  const browser = await driver.launch({
    executablePath:
      process.env.BROWSER_PATH ||
      (engine === "chromium" ? process.env.CHROME : undefined),
  });
  try {
    const p = await browser.newPage({
      viewport: { width: 1360, height: 900 },
      locale: "en-US",
    });
    const errors = [];
    p.setDefaultTimeout(15000);
    p.on("pageerror", (err) => errors.push(String(err)));
    const url =
      process.env.TEST_URL ||
      pathToFileURL(path.resolve(__dirname, "../index.html")).href;
    await p.goto(url);
    await p.evaluate(() => document.fonts.ready);
    const download = async (selector) => {
      const [d] = await Promise.all([
        p.waitForEvent("download"),
        p.click(selector),
      ]);
      return require("node:fs").readFileSync(await d.path());
    };
    await run(p, download);
    for (const width of [1280, 768, 390, 320]) {
      await p.setViewportSize({ width, height: 850 });
      assert.equal(
        await p.evaluate(() => document.documentElement.scrollWidth),
        width,
        "horizontal overflow at " + width,
      );
    }
    assert.deepEqual(errors, []);
    console.log(engine + " browser checks passed");
  } finally {
    await browser.close();
  }
}

check(async (p, download) => {
  const { unzipSync } = require("../vendor/fflate.js");
  await p.selectOption("#slide", "calendar");
  assert.match(await p.innerText("#fact"), /contributions/);
  await p.selectOption("#shape", "tall");
  await p.click("[data-color=ink]");
  let png = await download("#png");
  assert.equal(png.readUInt32BE(16), 1080);
  assert.equal(png.readUInt32BE(20), 1920);
  await p.selectOption("#shape", "wide");
  const photos = unzipSync(await download("#zip"));
  assert.equal(Object.keys(photos).length, 7);
  assert.ok(Object.keys(photos).every((name) => name.endsWith("wide.png")));
  await p.click("#share");
  await p.click("#svgChoice");
  // Layout-sized SVGs in WebKit report the displayed dimensions.
  // Check the responsive preview and also decode the original outside layout.
  assert.deepEqual(
    await p.locator("#svgPreview").evaluate(async (img) => {
      await img.decode();
      const rect = img.getBoundingClientRect(),
        full = new Image();
      full.src = img.src;
      await full.decode();
      return [
        Math.abs(rect.width / rect.height - 960 / 356) < 0.01,
        full.naturalWidth,
        full.naturalHeight,
      ];
    }),
    [true, 960, 356],
  );
  assert.match(await p.inputValue("#markdown"), /wrapped\.svg/);
  const panel = (await download("#saveSvg")).toString();
  assert.match(panel, /^<svg [^>]*viewBox="0 0 960 356"/);
  assert.match(panel, /orbit-dev/);
  assert.doesNotMatch(panel, /<script|href=/);
  await p.click("#pngChoice");
  assert.match(await p.inputValue("#markdown"), /calendar-wide\.png/);
  p.setDefaultTimeout(35000);
  const gif = await download("#gif");
  assert.equal(gif.subarray(0, 6).toString(), "GIF89a");
  assert.equal(gif.readUInt16LE(6), 800);
  assert.equal(gif.readUInt16LE(8), 450);
  assert.ok(gif.length > 2000);
  require("./check-gif.cjs")(gif, { frames: 7, milliseconds: 14700 });
  if (process.env.GIF_FILE)
    require("node:fs").writeFileSync(process.env.GIF_FILE, gif);
  p.setDefaultTimeout(12000);
  const fake = {
    format: "github-wrapped/v1",
    login: "clover",
    repos: [
      { name: "alpha", language: "Rust", stars: 33, created: "2025-05-10" },
    ],
    calendar: { year: 2025, days: [{ date: "2025-01-10", count: 14 }] },
  };
  await p.setInputFiles("#file", file("report.json", JSON.stringify(fake)));
  await p.waitForSelector('#fact:has-text("14 contributions")');
  await p.click("#share");
  assert.equal(await p.locator("#copyLink").isVisible(), false);
  await p.keyboard.press("Escape");
  const earlier = {
    ...fake,
    asOf: "2025-01-02",
    calendar: { year: 2024, days: [{ date: "2024-01-01", count: 4 }] },
  };
  const recent = {
    ...fake,
    asOf: "2026-01-02",
    calendar: { year: 2025, days: [{ date: "2025-01-01", count: 7 }] },
  };
  await p.setInputFiles("#file", [
    file("2025.json", JSON.stringify(recent)),
    file("2024.json", JSON.stringify(earlier)),
  ]);
  await p.waitForSelector('#fact:has-text("+75%")');
  assert.equal(await p.inputValue("#slide"), "delta");
  await p.click("#yearSummary");
  assert.match(await p.innerText("#changeList tfoot"), /\+3/);
  await p.click("#share");
  assert.equal(await p.isVisible("#copyLink"), false);
  assert.doesNotMatch(
    (await p.inputValue("#caption")).split("\n").at(-1),
    /clover/,
  );
  await p.keyboard.press("Escape");
  p.once("dialog", (d) => d.accept());
  const snapshot = JSON.parse((await download("#json")).toString());
  assert.equal(snapshot.previous.calendar.year, 2024);
  assert.equal(snapshot.calendar.year, 2025);
  await p.setInputFiles("#file", file("pair.json", JSON.stringify(snapshot)));
  await p.waitForSelector('#fact:has-text("+75%")');

  if (!process.env.REAL_GITHUB) {
    await p.route("https://api.github.com/**", (r) => {
      const activity = r.request().url().includes("events");
      return r.fulfill({
        json: activity
          ? [{ type: "PushEvent", created_at: "2025-05-04" }]
          : [
              {
                name: "tool",
                language: "Python",
                stargazers_count: 42,
                created_at: "2024-05-04",
              },
            ],
      });
    });
  }
  await p.fill("#user", "octocat");
  await p.click("#go");
  await p.waitForSelector('#mode:has-text("Live snapshot")', {
    timeout: 65000,
  });
  await p.click("#share");
  assert.match(await p.inputValue("#markdown"), /user=octocat/i);
  await p.keyboard.press("Escape");
  await p.click("#compare");
  await p.fill("#other", "hubot");
  await p.click("#duoGo");
  await p.waitForSelector('#fact:has-text("@hubot")', { timeout: 120000 });
  assert.equal(await p.inputValue("#slide"), "duo");
}).catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
