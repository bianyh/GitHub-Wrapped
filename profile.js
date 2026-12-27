// A portable README panel. The output is inert SVG with no remote resources.
const Profile = (() => {
  const palettes = (
    typeof module !== "undefined" ? require("./poster.js") : Poster
  ).palettes;
  const escape = (value) =>
    String(value)
      .replace(
        /[^\u0009\u000a\u000d\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu,
        "",
      )
      .replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const format = (value) => Number(value).toLocaleString("en-US");
  const compact = (value) =>
    value >= 1e6
      ? new Intl.NumberFormat("en-US", {
          notation: "compact",
          maximumFractionDigits: 1,
        }).format(value)
      : format(value);
  function svg(a, { theme = "ink", zh = false, demo = false } = {}) {
    if (!Object.hasOwn(palettes, theme))
      throw Error("Unknown profile palette.");
    const [bg, ink, accent, second] = palettes[theme],
      t = (en, cn) => (zh ? cn : en);
    const title = `@${a.login} · GitHub Wrapped${demo ? t(" (demo)", "（示例）") : ""}`;
    const description =
      `${format(a.total)} ${t("repositories", "个仓库")} · ${format(a.stars)} ${t("stars at capture", "个快照 Star")} · ${a.asOf}` +
      (a.calendar
        ? ` · ${a.calendar.year} · ${format(a.calendar.total)} ${t("contributions", "次贡献")}`
        : "");
    const items = [
      '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="356" viewBox="0 0 960 356" role="img" aria-labelledby="title description">',
      `<title id="title">${escape(title)}</title><desc id="description">${escape(description)}</desc>`,
      `<rect width="960" height="356" rx="20" fill="${bg}"/>`,
    ];
    function label(
      value,
      x,
      y,
      size = 14,
      max = 552,
      anchor = "start",
      weight = 600,
      mono = true,
    ) {
      const s = String(value);
      const css = mono
        ? "ui-monospace,Consolas,monospace"
        : "system-ui,Arial,sans-serif";
      const estimate = Array.from(s).reduce(
        (total, c) => total + (c.codePointAt(0) > 255 ? 1.05 : 0.625) * size,
        0,
      );
      const length =
        estimate > max
          ? `textLength="${max}" lengthAdjust="spacingAndGlyphs" `
          : "";
      items.push(
        `<text x="${x}" y="${y}" font-size="${size}" font-family="${css}" font-weight="${weight}" text-anchor="${anchor}" ${length}fill="${ink}">${escape(s)}</text>`,
      );
    }
    const rect = (x, y, w, h, color = ink, opacity = 1, r = 0) =>
      items.push(
        `<rect x="${+x.toFixed(2)}" y="${+y.toFixed(2)}" width="${+w.toFixed(2)}" height="${+h.toFixed(2)}" rx="${r}" fill="${color}" fill-opacity="${+opacity.toFixed(2)}"/>`,
      );
    const seed = Array.from(a.login).reduce(
      (sum, c) => (sum * 31 + c.charCodeAt(0)) % 113,
      7,
    );
    rect(337, 30, 1.5, 296, ink, 0.38);
    label(
      demo
        ? "GITHUB  /  WRAPPED  ·  " + t("DEMO", "示例")
        : "GITHUB  /  WRAPPED",
      32,
      45,
      15,
      273,
    );
    if (a.login.length > 21) {
      const split = Math.floor(a.login.length / 2);
      label("@" + a.login.slice(0, split), 31, 72, 21, 274, "start", 700, true);
      label(a.login.slice(split), 31, 96, 21, 274, "start", 700, true);
    } else
      label(
        "@" + a.login,
        29,
        92,
        a.login.length >= 15 ? 25 : 34,
        274,
        "start",
        750,
        false,
      );
    label(
      a.known
        .slice(0, 2)
        .map(([name]) => name)
        .join("  /  ") || t("No primary language", "暂无主要语言"),
      32,
      124,
      15,
      271,
    );
    items.push('<g transform="translate(166,235)">');
    const n = 36 + 4 * (seed % 4);
    for (let i = 0; i < n; i++) {
      const angle = (2 * Math.PI * i) / n;
      const len =
        59 +
        21 * Math.sin((3 + (seed % 4)) * angle + seed / 5) +
        7 * Math.cos(7 * angle);
      items.push(
        `<rect transform="rotate(${((360 * i) / n).toFixed(3)})" x="19" y="-4.2" width="${len.toFixed(2)}" height="8.4" fill="${i % 4 === 0 ? accent : ink}"/>`,
      );
    }
    items.push(`<circle r="14" fill="${second}"/></g>`);
    const scope =
      (a.year
        ? t("CREATED IN ", "创建于 ") + a.year
        : t("ALL YEARS", "全部年份")) +
      " / " +
      (a.forks ? t("INCL. FORKS", "含派生项目") : t("ORIGINALS", "原创项目"));
    label(scope, 375, 45, 14, 333);
    label(
      (a.truncated ? t("SAMPLE", "样本") : t("AS OF", "快照")) + " " + a.asOf,
      925,
      45,
      14,
      196,
      "end",
    );
    const metrics = [
      [a.stars, t("STARS", "快照 STAR")],
      [a.total, t("REPOS", "仓库")],
      [a.known.length, t("LANGUAGES", "已知语言")],
    ];
    for (const [i, [value, name]] of metrics.entries()) {
      const x = 375 + i * 190;
      label(compact(value), x - 2, 108, 45, 166, "start", 750, false);
      label(name, x, 137, 14, 166);
    }
    rect(375, 161, 550, 1.5, ink, 0.38);
    const cal = a.calendar;
    if (cal) {
      label(
        cal.year +
          "   /   " +
          format(cal.total) +
          " " +
          t("contributions", "次贡献"),
        375,
        202,
        20,
        349,
        "start",
        710,
        false,
      );
      label(
        cal.active + " " + t("active days", "天活跃"),
        925,
        201,
        15,
        181,
        "end",
      );
      const jan = Date.UTC(cal.year, 0, 1),
        skip = new Date(jan).getUTCDay();
      const step =
        550 /
        Math.ceil((skip + (Date.UTC(cal.year + 1, 0, 1) - jan) / 864e5) / 7);
      for (const day of cal.days) {
        const i = (Date.parse(day.date) - jan) / 864e5 + skip;
        const strength = day.count
          ? 0.32 + 0.68 * Math.sqrt(day.count / (cal.best.count || 1))
          : 0.105;
        rect(
          375 + Math.floor(i / 7) * step,
          223 + (i % 7) * step,
          step - 1.8,
          step - 1.8,
          ink,
          strength,
          1.4,
        );
      }
      label(
        t("Best streak · ", "最长连续 · ") + cal.longest + t(" days", " 天"),
        375,
        327,
        14,
        232,
      );
      if (a.comparison) {
        const { now, then, through, change } = a.comparison;
        label(
          `${then.year} → ${now.year}   01-01 — ${through}   ${change > 0 ? "+" : ""}${format(change)}`,
          925,
          327,
          14,
          306,
          "end",
        );
      } else
        label(
          "PR " +
            format(cal.prs) +
            "   /   " +
            t("Reviews ", "审查 ") +
            format(cal.reviews),
          925,
          327,
          14,
          297,
          "end",
        );
    } else {
      label(
        t("When projects started", "项目诞生时间"),
        375,
        203,
        20,
        537,
        "start",
        710,
        false,
      );
      const peak = Math.max(1, ...a.timeline.map(([, count]) => count));
      const step = 550 / (a.timeline.length || 1);
      a.timeline.forEach(([, count], i) => {
        const height = Math.max(3, (80 * count) / peak);
        rect(
          375 + step * i,
          295 - height,
          Math.min(step * 0.83, 82),
          height,
          count === peak ? accent : ink,
          count ? 1 : 0.23,
          1.5,
        );
      });
      if (a.timeline.length) {
        label(a.timeline[0][0], 375, 327, 14);
        if (a.timeline.length > 1)
          label(a.timeline.at(-1)[0], 925, 327, 14, 220, "end");
      } else
        label(
          t(
            "No dated projects in this selection",
            "当前范围内没有已知创建日期的项目",
          ),
          375,
          268,
          15,
        );
    }
    items.push("</svg>");
    return items.join("\n");
  }
  return { svg };
})();
if (typeof module !== "undefined") module.exports = Profile;
