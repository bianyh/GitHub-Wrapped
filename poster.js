// Geometry is deterministic for a handle, slide and selected palette.
const Poster = (() => {
  const palettes = {
    lime: ["#d0ff56", "#151914", "#8d57ff", "#fe805b"],
    ink: ["#121329", "#f5e8da", "#da75ff", "#7ee1d7"],
    cobalt: ["#1c36cb", "#fff7e2", "#8ff6fc", "#ffbd6a"],
    blush: ["#ffc2dc", "#370d24", "#f8562c", "#9a74ff"],
    print: ["#f3efe2", "#172328", "#ee5139", "#9ac49c"],
    lagoon: ["#6ae1c2", "#0f2334", "#244add", "#ffa36f"],
  };
  const personas = {
    polyglot: [
      "The Polyglot",
      "多面手",
      "5+ primary languages",
      "至少五种主要语言",
    ],
    lighthouse: [
      "The Lighthouse",
      "灯塔作者",
      "One project has 60%+ of your stars",
      "一个项目贡献至少六成 Star",
    ],
    specialist: [
      "The Specialist",
      "专精派",
      "70%+ of projects use one language",
      "七成以上项目使用同一种语言",
    ],
    maker: [
      "The Maker",
      "创造者",
      "15+ projects in your selection",
      "当前范围至少十五个项目",
    ],
    explorer: [
      "The Explorer",
      "探索者",
      "A collection in progress",
      "持续扩展中的作品集",
    ],
    blank: [
      "Fresh Start",
      "新起点",
      "No projects in this selection",
      "当前范围没有项目",
    ],
  };
  function slides(a, b) {
    const list = ["cover", "persona", "languages", "timeline", "projects"];
    if (a.calendar) list.push("calendar");
    if (a.comparison) list.push("delta");
    if (a.eventCount) list.push("events");
    if (b) list.push("duo");
    return list;
  }
  function paint(canvas, a, b, opts) {
    const {
      theme = "lime",
      slide = "cover",
      shape = "square",
      zh = false,
      phase = 0,
      demo = false,
    } = opts;
    const t = (en, cn) => (zh ? cn : en);
    const [bg, ink, accent, second] = palettes[theme];
    const c = canvas.getContext("2d");
    const wide = shape === "wide",
      tall = shape === "tall";
    const [w, h] = wide ? [1600, 900] : tall ? [1080, 1920] : [1200, 1200];
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    c.setTransform(1, 0, 0, 1, 0, 0);
    const list = slides(a, b);
    const names = {
      cover: t("Portfolio", "作品集"),
      persona: t("Persona", "风格"),
      languages: t("Languages", "语言"),
      timeline: t("Timeline", "时间线"),
      projects: t("Top projects", "热门项目"),
      calendar: t("Contributions", "贡献日历"),
      delta: t("Year comparison", "跨年对比"),
      events: t("Recent events", "近期动态"),
      duo: t("In common", "共同点"),
    };
    const seed = Array.from(a.login).reduce(
      (s, ch) => (s * 31 + ch.codePointAt(0)) % 997,
      2,
    );
    const fmt = (n) => n.toLocaleString("en-US");
    const rect = (x, y, w, h, col) => {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    };
    const dot = (x, y, r, col) => {
      c.fillStyle = col;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    };
    function text(
      s,
      x,
      y,
      size,
      max = 1064,
      color = ink,
      font = "Sans",
      weight = 700,
      align = "left",
    ) {
      c.fillStyle = color;
      c.textAlign = align;
      c.font = weight + " " + size + "px " + font + ",system-ui";
      const width = c.measureText(s).width;
      if (width > max * 1.22)
        c.font =
          weight +
          " " +
          Math.max(23, Math.floor((size * max * 1.16) / width)) +
          "px " +
          font +
          ",system-ui";
      c.fillText(s, x, y, max);
    }
    const mono = (s, x, y, size = 28, max = 1064, col = ink, align = "left") =>
      text(s, x, y, size, max, col, "Mono", 550, align);
    function flower(x, y, r, rotation = 0) {
      c.save();
      c.translate(x, y);
      c.rotate(rotation + phase * 0.18);
      const count = 32 + (seed % 6) * 4;
      for (let k = 0; k < count; k++) {
        const angle = (2 * Math.PI * k) / count;
        c.rotate((2 * Math.PI) / count);
        const scale =
          0.75 +
          0.16 * Math.sin(angle * (3 + (seed % 5)) + seed) +
          0.085 * Math.cos(angle * 7 + seed);
        const thick = r * 0.09;
        rect(
          r * 0.18,
          -thick / 2,
          r * (scale - 0.18),
          thick,
          k % 4 === 0 ? accent : ink,
        );
      }
      dot(0, 0, r * 0.2, bg);
      c.restore();
    }
    const scope = [
      a.year
        ? t("CREATED IN ", "创建于 ") + a.year
        : t("ALL YEARS", "全部年份"),
      a.forks ? t("INCL. FORKS", "含派生项目") : t("ORIGINALS", "原创项目"),
    ].join(" / ");
    const source = demo
      ? t("DEMO", "示例")
      : opts.local
        ? t("LOCAL", "本地")
        : a.truncated
          ? t("SAMPLE", "样本")
          : t("PUBLIC", "公开");
    rect(0, 0, w, h, bg);
    c.save();
    if (wide) {
      flower(355, 410, 340);
      mono("OPEN SOURCE  /  " + a.asOf, 62, 825, 24, 590);
      rect(697, 55, 2, 790, ink + "88");
      c.translate(700, 0);
      c.scale(0.75, 0.75);
    } else if (tall) {
      c.scale(0.9, 0.9);
      for (let j = 0; j < 6; j++) flower(20 + 232 * j, 138, 140, j * 0.3);
      rect(64, 312, 1072, 3, ink);
      mono("G I T H U B   /   " + names[slide].toUpperCase(), 64, 391, 32);
      rect(64, 1705, 1072, 3, ink);
      text("@" + a.login, 54, 1845, 112, 1080);
      mono("github.com/" + a.login, 64, 1936, 34);
      for (let j = 0; j < 76; j++)
        rect(
          64 + 14 * j,
          2010,
          7,
          38 + ((j * 23 + seed) % 49),
          j % 7 === 0 ? accent : ink,
        );
      c.translate(0, 441);
    }
    mono("GITHUB  /  WRAPPED", 64, 82, 31, 630);
    mono(
      source +
        "   " +
        String(list.indexOf(slide) + 1).padStart(2, "0") +
        "  /  0" +
        list.length,
      1136,
      82,
      28,
      450,
      ink,
      "right",
    );
    rect(64, 117, 1072, 3, ink);
    function heading(s) {
      text(s, 55, 258, 116, 1080);
    }
    function metric(x, y, n, l, width = 320) {
      text(fmt(n), x, y, 75, width);
      mono(l, x, y + 50, 25, width);
    }
    function bands(y) {
      let x = 64;
      for (const [i, [, n]] of a.languages.entries()) {
        const width = (1072 * n) / a.total;
        rect(
          x,
          y,
          Math.max(0.5, width - 4),
          34,
          [ink, accent, ink + "85", second][i % 4],
        );
        x += width;
      }
    }
    function rows(data, isRank = false) {
      const top = data.slice(0, 6),
        max = Math.max(...top.map((r) => r[1]), 1);
      const height = Math.min(144, 730 / Math.max(1, top.length));
      top.forEach(([name, value], i) => {
        const y = 366 + i * height;
        mono("0" + (i + 1), 64, y, 23, 60);
        text(name, 141, y, 44, 685);
        mono((isRank ? "★ " : "") + fmt(value), 1136, y, 33, 275, ink, "right");
        rect(141, y + 25, 995, 16, ink + "24");
        rect(141, y + 25, 995 * (value / max), 16, i % 2 ? accent : ink);
      });
      if (!top.length)
        text(t("No matching projects", "没有匹配项目"), 64, 530, 57);
    }
    if (slide === "cover") {
      heading("@" + a.login);
      text(fmt(a.stars), 48, 523, 191, 528);
      mono(t("STARS AT CAPTURE", "快照 STAR"), 64, 582, 31);
      text(fmt(a.total) + " " + t("repos", "个项目"), 61, 715, 65, 520);
      text(fmt(a.forkCount) + " " + t("forks", "次派生"), 61, 791, 65, 520);
      flower(868, 548, 286);
      bands(855);
      a.languages.slice(0, 3).forEach(([name, n], i) => {
        text(name, 64 + i * 360, 960, 43, 330);
        mono(
          n + " " + t(n === 1 ? "project" : "projects", "个项目"),
          64 + i * 360,
          1017,
          26,
        );
      });
    } else if (slide === "persona") {
      const entry = personas[a.persona];
      heading(t(entry[0], entry[1]));
      c.save();
      c.beginPath();
      c.rect(64, 298, 1072, 556);
      c.clip();
      flower(600, 574, 530);
      dot(600, 574, 97, accent);
      dot(600, 574, 48, bg);
      c.restore();
      text("@" + a.login, 60, 952, 72);
      mono(t(entry[2], entry[3]), 64, 1024, 30);
    } else if (slide === "languages") {
      heading(t("Language mix", "语言分布"));
      rows(a.languages);
    } else if (slide === "timeline") {
      heading(t("Project births", "项目诞生"));
      const timeline = a.timeline,
        highest = Math.max(1, ...timeline.map((x) => x[1]));
      const bar = 1072 / (timeline.length || 1);
      for (const [i, [year, count]] of timeline.entries()) {
        const x = 64 + bar * i,
          height = (500 * count) / highest,
          col = count === highest ? accent : ink;
        rect(x, 898 - height, bar * 0.87, Math.max(4, height), col);
        mono(String(count), x, 864 - height, 30, bar * 0.86);
        mono(year, x, 946, 24, bar * 0.88);
      }
      mono(
        a.year
          ? t("MONTH OF CREATION", "项目创建月份")
          : t("YEAR OF CREATION", "项目创建年份"),
        64,
        1033,
        27,
      );
    } else if (slide === "projects") {
      heading(t("Most starred", "最受欢迎"));
      rows(
        a.ranking.map((r) => [r.name, r.stars]),
        true,
      );
    } else if (slide === "calendar") {
      const cal = a.calendar;
      heading(cal.year + t(" in code", " 年贡献"));
      text(fmt(cal.total), 53, 452, 147, 560);
      mono(t("CONTRIBUTIONS", "次贡献"), 580, 443, 36, 550);
      const start = Date.UTC(cal.year, 0, 1),
        offset = new Date(start).getUTCDay();
      const step =
        1072 /
        Math.ceil(
          (offset + (Date.UTC(cal.year + 1, 0, 1) - start) / 864e5) / 7,
        );
      for (const day of cal.days) {
        const k = (Date.parse(day.date) - start) / 864e5 + offset;
        const intensity = Math.sqrt(day.count / (cal.best.count || 1));
        c.globalAlpha = day.count ? 0.37 + 0.63 * intensity : 0.12;
        rect(
          64 + Math.floor(k / 7) * step,
          530 + (k % 7) * step,
          step - 3,
          step - 3,
          ink,
        );
      }
      c.globalAlpha = 1;
      metric(64, 791, cal.active, t("ACTIVE DAYS", "活跃天数"));
      metric(424, 791, cal.longest, t("LONGEST STREAK", "最长连续天数"));
      metric(784, 791, cal.commits, t("COMMITS", "提交"));
      metric(64, 970, cal.prs, "PRs");
      metric(424, 970, cal.reviews, t("REVIEWS", "审查"));
      metric(784, 970, cal.issues, "ISSUES");
    } else if (slide === "delta") {
      const { now, then, through, change, percent } = a.comparison;
      heading(then.year + " → " + now.year);
      mono(
        t("CONTRIBUTIONS", "贡献次数") + "   /   01-01 — " + through,
        64,
        330,
        30,
      );
      const value = (change > 0 ? "+" : "") + fmt(change);
      text(value, 54, 490, 145, 665);
      const rate =
        percent == null
          ? t("NO BASELINE", "基期为零")
          : (percent > 0 ? "+" : "") + fmt(percent) + "%";
      text(rate, 1136, 482, 75, 400, ink, "Sans", 700, "right");
      const peak = Math.max(1, ...now.months, ...then.months);
      const bw = 1072 / 12;
      for (let i = 0; i < 12; i++) {
        const x = 64 + bw * i;
        mono(
          String(i + 1).padStart(2, "0"),
          x + 34,
          810,
          25,
          70,
          ink,
          "center",
        );
        if (i >= +through.slice(0, 2)) {
          rect(x + 3, 759, 62, 3, ink + "38");
          continue;
        }
        for (const [j, period] of [then, now].entries()) {
          const height = Math.max(4, (period.months[i] / peak) * 211);
          rect(x + 3 + j * 33, 763 - height, 29, height, j ? accent : ink);
        }
      }
      const columns = [
        t("YEAR", "年份"),
        t("TOTAL", "贡献总计"),
        t("ACTIVE DAYS", "活跃天数"),
        t("TOP STREAK", "最长连续"),
      ];
      const coords = [64, 325, 630, 925];
      columns.forEach((label, i) => mono(label, coords[i], 879, 24, 211));
      for (const [i, s] of [then, now].entries()) {
        const y = 945 + i * 79;
        rect(64, y - 33, 31, 31, i ? accent : ink);
        text(s.year, 115, y, 44, 190);
        for (const [j, val] of [s.total, s.active, s.longest].entries())
          text(fmt(val), coords[j + 1], y, 44, 210);
      }
    } else if (slide === "events") {
      heading(t("Public activity", "公开动态"));
      rows(a.events.map(([s, n]) => [s.replace(/Event$/, ""), n]));
    } else if (slide === "duo") {
      const { shared, overlap } = Report.compare(a, b);
      heading(t("In common", "共同语言"));
      mono("@" + a.login + "  +  @" + b.login, 64, 345, 37);
      flower(871, 631, 256, 1.4);
      text(overlap == null ? "—" : overlap + "%", 54, 673, 174, 565);
      mono(t("LANGUAGE OVERLAP", "语言重合度"), 64, 740, 29, 532);
      text(
        shared.slice(0, 4).join(" / ") || t("No shared labels", "暂无共同语言"),
        60,
        930,
        62,
      );
      mono(
        shared.length + " " + t("SHARED PRIMARY LANGUAGES", "种相同的主要语言"),
        64,
        1010,
        27,
      );
    }
    rect(64, 1081, 1072, 3, ink);
    const footer =
      slide === "delta"
        ? t("MATCHED CALENDAR DATES", "同期贡献日历")
        : slide === "calendar"
          ? a.calendar.year + " / " + t("GITHUB CALENDAR", "贡献日历")
          : slide === "events"
            ? t("LATEST EVENTS", "近期动态") + " / " + a.eventCount
            : scope;
    mono(slide === "cover" ? a.asOf : "@" + a.login, 64, 1146, 26, 405);
    mono(footer, 1136, 1146, 24, 640, ink, "right");
    c.restore();
    return names[slide];
  }
  return { paint, palettes, slides, personas };
})();
if (typeof module !== "undefined") module.exports = Poster;
