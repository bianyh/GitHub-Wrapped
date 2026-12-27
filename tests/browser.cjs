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
  assert.equal(Object.keys(photos).length, 6);
  assert.ok(Object.keys(photos).every((name) => name.endsWith("wide.png")));
  await p.click("#share");
  p.setDefaultTimeout(35000);
  const gif = await download("#gif");
  assert.equal(gif.subarray(0, 6).toString(), "GIF89a");
  assert.equal(gif.readUInt16LE(6), 800);
  assert.equal(gif.readUInt16LE(8), 450);
  assert.ok(gif.length > 2000);
  require("./check-gif.cjs")(gif, { frames: 6, milliseconds: 12600 });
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
