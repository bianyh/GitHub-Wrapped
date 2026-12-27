const slideNames = {
  cover: t("Overview", "概览"),
  persona: t("Persona", "开发风格"),
  languages: t("Languages", "语言"),
  timeline: t("Project timeline", "项目时间线"),
  projects: t("Top projects", "热门项目"),
  calendar: t("Contribution year", "贡献日历"),
  delta: t("Year comparison", "跨年对比"),
  events: t("Public activity", "公开活动"),
  duo: t("Duo card", "双人卡片"),
};
const paletteNames = {
  lime: t("Lime", "青柠"),
  ink: t("Ink", "夜墨"),
  cobalt: t("Cobalt", "钴蓝"),
  blush: t("Blush", "玫瑰"),
  print: t("Print", "纸张"),
  lagoon: t("Lagoon", "海湾"),
};
const canvas = $("poster");
let primary,
  other,
  report,
  second,
  slides,
  mode = "demo",
  slide = "cover",
  theme = "lime",
  timer = null,
  controller = null,
  generation = 0,
  phase = 0,
  raf;
function demo() {
  const names = [
    "orbit",
    "starlight",
    "brush",
    "cloud-desk",
    "neon-shell",
    "prism",
    "postcard",
    "spectrum",
    "fold",
    "sidecar",
    "atlas",
    "wave",
  ];
  const repos = Array.from({ length: 42 }, (_, i) => ({
    name: names[i % 12] + (i < 12 ? "" : "-" + i),
    language: [
      "TypeScript",
      "Python",
      "Rust",
      "TypeScript",
      "Go",
      "TypeScript",
      "Swift",
    ][i % 7],
    stars: 21 + i,
    forks: i % 6,
    created: new Date(
      Date.UTC(2019, 2 * i + Math.floor(i / 4), 10),
    ).toISOString(),
  }));
  const days = Array.from({ length: 365 }, (_, i) => ({
    date: new Date(Date.UTC(2025, 0, i + 1)).toISOString(),
    count:
      i % 7 === 0 || i % 13 === 1
        ? 0
        : Math.floor((1 + Math.sin(i / 6)) * 3 + (i % 6)),
  }));
  return Report.normalize({
    login: "orbit-dev",
    repos,
    asOf: "2026-10-04",
    previous: {
      login: "orbit-dev",
      asOf: "2025-01-02",
      calendar: {
        year: 2024,
        days: Array.from({ length: 366 }, (_, i) => ({
          date: new Date(Date.UTC(2024, 0, i + 1)).toISOString(),
          count:
            i % 4 === 1 || i % 8 === 3
              ? 0
              : Math.floor((1 + Math.cos(i / 12)) * 2.4 + (i % 5)),
        })),
      },
    },
    calendar: {
      year: 2025,
      days,
      commits: 854,
      issues: 32,
      prs: 97,
      reviews: 50,
    },
  });
}
function options() {
  return {
    shape: $("shape").value,
    theme,
    slide,
    phase,
    demo: mode === "demo",
    local: mode === "import",
    zh,
  };
}
function scope() {
  return { year: $("year").value, forks: $("forks").checked };
}
function describe() {
  const a = report,
    entry = Poster.personas[a.persona];
  const prefix =
    (mode === "demo" ? t("Demo · ", "示例 · ") : "") + "@" + a.login + " — ";
  const total = t(
    `${fmt(a.stars)} stars at capture across ${a.total} public repositories`,
    `${a.total} 个公开项目的快照共 ${fmt(a.stars)} 个 Star`,
  );
  const coverage = a.year
    ? t(" created in " + a.year, "（创建于 " + a.year + " 年）")
    : "";
  switch (slide) {
    case "persona":
      return (
        prefix +
        t(entry[0], entry[1]) +
        " · " +
        t(entry[2], entry[3]) +
        coverage
      );
    case "delta": {
      const { now, then, through, change, percent } = a.comparison;
      return (
        prefix +
        then.year +
        " → " +
        now.year +
        " · 01-01 — " +
        through +
        " · " +
        fmt(then.total) +
        " → " +
        fmt(now.total) +
        t(" contributions", " 次贡献") +
        " (" +
        (change > 0 ? "+" : "") +
        fmt(change) +
        (percent == null
          ? ""
          : ", " + (percent > 0 ? "+" : "") + fmt(percent) + "%") +
        ")."
      );
    }
    case "calendar":
      return (
        prefix +
        a.calendar.year +
        " · " +
        fmt(a.calendar.total) +
        t(" contributions on ", " 次贡献，活跃 ") +
        a.calendar.active +
        t(" days. Longest streak ", " 天。最长连续 ") +
        a.calendar.longest +
        t(" days.", " 天。")
      );
    case "languages":
      return (
        prefix +
        a.languages
          .slice(0, 3)
          .map(([lang, n]) => lang + " × " + n)
          .join(" · ") +
        coverage
      );
    case "timeline":
      return (
        prefix +
        a.total +
        t(" repositories by creation date.", " 个项目按创建日期排列。")
      );
    case "projects":
      return (
        prefix +
        a.ranking
          .slice(0, 3)
          .map((r) => r.name + " ★ " + fmt(r.stars))
          .join(" · ") +
        coverage
      );
    case "events":
      return (
        prefix +
        t("Recent public activity · ", "近期公开活动 · ") +
        a.eventCount +
        t(" events", " 条事件")
      );
    case "duo":
      return (
        prefix +
        "@" +
        second.login +
        " · " +
        (Report.compare(a, second).shared.join(", ") ||
          t("No languages in common", "未发现共同语言"))
      );
    default:
      return prefix + total + coverage + ".";
  }
}
function draw(animate = false) {
  cancelAnimationFrame(raf);
  function paint() {
    Poster.paint(canvas, report, second, options());
  }
  if (animate && !reduceMotion) {
    const start = performance.now();
    const move = (now) => {
      const value = clamp((now - start) / 550, 0, 1);
      phase = (1 - value) ** 3 * 2.8;
      paint();
      if (value < 1) raf = requestAnimationFrame(move);
    };
    raf = requestAnimationFrame(move);
  } else {
    phase = 0;
    paint();
  }
  const idx = slides.indexOf(slide);
  $("fact").textContent = describe();
  canvas.setAttribute("aria-label", describe());
  $("mode").textContent =
    mode === "demo"
      ? t("Demo cards", "示例卡片")
      : mode === "import"
        ? t("Local report", "本地报告")
        : t("Live snapshot", "公开快照");
  $("scope").textContent =
    String(idx + 1).padStart(2, "0") +
    " / " +
    String(slides.length).padStart(2, "0") +
    "   " +
    slideNames[slide];
  $("steps").innerHTML = slides
    .map(
      (key) =>
        `<button data-key="${key}" aria-label="${slideNames[key]}" title="${slideNames[key]}" class="${key === slide ? "active" : ""}"></button>`,
    )
    .join("");
  $("slide").value = slide;
  $("colors").innerHTML =
    Object.entries(Poster.palettes)
      .map(
        ([key, p]) =>
          `<button data-color="${key}" class="${theme === key ? "active" : ""}" style="background:linear-gradient(135deg,${p[0]} 65%,${p[2]} 65%);box-shadow:0 0 0 1px #ffffff38" aria-label="${paletteNames[key]}" title="${paletteNames[key]}"></button>`,
      )
      .join("") +
    '<span class="mono">' +
    paletteNames[theme] +
    "</span>";
}
function refresh() {
  report = Report.analyze(primary, scope());
  second = other ? Report.analyze(other, scope()) : null;
  slides = Poster.slides(report, second);
  if (!slides.includes(slide)) slide = "cover";
  $("slide").innerHTML = slides
    .map(
      (key, i) =>
        `<option value="${key}">${i + 1} / ${slideNames[key]}</option>`,
    )
    .join("");
  $("method").textContent =
    t(
      "Public repositories by creation date. Stars and forks are counts as of ",
      "按创建日期筛选公开仓库。Star 与 Fork 的统计快照日期为 ",
    ) +
    report.asOf +
    t(
      ". Primary languages count once per repository. Calendar and activity use their own time windows.",
      "。每个仓库只计一种主要语言，日历和近期动态使用各自的时间范围。",
    ) +
    (primary.truncated
      ? t(
          " Limited to recently updated repositories.",
          " 仅包含近期更新的部分项目。",
        )
      : "");
  $("metrics").innerHTML = [
    [t("Repositories", "仓库"), report.total],
    [t("Stars at capture", "快照 Star"), report.stars],
    [t("Forks", "派生次数"), report.forkCount],
    [t("Languages", "已知语言"), report.known.length],
  ]
    .map(
      ([label, n]) =>
        `<div><small>${label}</small><strong>${fmt(n)}</strong></div>`,
    )
    .join("");
  $("ranks").innerHTML =
    report.ranking
      .map((r) => {
        const tag = mode === "github" ? "a" : "div",
          href =
            mode === "github"
              ? ` href="https://github.com/${report.login}/${encodeURIComponent(r.name)}" target="_blank" rel="noreferrer"`
              : "";
        return `<${tag} class="project"${href}><b class="clamp">${esc(r.name)}</b><small class="clamp">${esc(r.language)}</small><small>★ ${fmt(r.stars)}</small></${tag}>`;
      })
      .join("") ||
    "<p>" +
      t(
        "No matching projects. Try including forks or changing years.",
        "当前没有匹配项目，请尝试包含派生项目或切换年份。",
      ) +
      "</p>";
  const comparison = report.comparison;
  $("changes").hidden = !comparison;
  if (comparison) {
    const { now, then, through } = comparison;
    $("yearSummary").textContent =
      then.year +
      " → " +
      now.year +
      " · " +
      t("Monthly contributions", "每月贡献") +
      " · 01-01 — " +
      through;
    $("yearNote").textContent = t(
      "Only continuous calendar dates from January 1 through " +
        through +
        " are compared. The capture day is excluded for a year in progress. A leap year can include one more day.",
      "只比较从 01-01 至 " +
        through +
        " 两年都有连续记录的日期。未结束的年份不计入抓取当天。闰年可能多一天。",
    );
    const months = now.months.slice(0, Number(through.slice(0, 2)));
    const signed = (n) => (n > 0 ? "+" : "") + fmt(n);
    $("changeList").innerHTML =
      `<thead><tr><th scope="col">${t("Month", "月份")}</th><th scope="col">${then.year}</th><th scope="col">${now.year}</th><th scope="col">${t("Change", "变化")}</th></tr></thead>
      <tbody>${months.map((value, i) => `<tr><th scope="row">${String(i + 1).padStart(2, "0")}</th><td>${fmt(then.months[i])}</td><td>${fmt(value)}</td><td>${signed(value - then.months[i])}</td></tr>`).join("")}</tbody>
      <tfoot><tr><th scope="row">${t("Total", "合计")}</th><td>${fmt(then.total)}</td><td>${fmt(now.total)}</td><td>${signed(now.total - then.total)}</td></tr></tfoot>`;
  } else {
    $("changeList").textContent = "";
    $("changes").open = false;
  }
  $("json").disabled = mode === "demo";
  draw(true);
}
function select(data, source, initial = "cover") {
  pause();
  primary = data;
  other = null;
  mode = source;
  slide = initial;
  $("year").innerHTML =
    '<option value="">' +
    t("All years", "全部年份") +
    "</option>" +
    Report.analyze(data)
      .years.reverse()
      .map((y) => `<option>${y}</option>`)
      .join("");
  $("forks").checked = false;
  $("user").value = source === "demo" ? "" : data.login;
  if (!data.repos.some((r) => !r.fork) && data.repos.length)
    $("forks").checked = true;
  refresh();
  say(
    source === "demo"
      ? t(
          "Fictional profile · Try ← and → to explore the deck.",
          "虚构用户 · 用左右键浏览卡片。",
        )
      : t("Snapshot loaded · ", "快照已载入 · ") + data.asOf,
  );
}
function pause() {
  clearInterval(timer);
  timer = null;
  $("play").innerHTML = icon("play");
  $("play").setAttribute("aria-label", t("Auto play", "自动播放"));
}
function shift(n) {
  slide = slides[(slides.indexOf(slide) + n + slides.length) % slides.length];
  draw(true);
}
$("play").onclick = () => {
  if (timer) return pause();
  $("play").innerHTML = icon("pause");
  $("play").setAttribute("aria-label", t("Pause", "暂停"));
  timer = setInterval(() => shift(1), 3800);
};
$("prev").onclick = () => {
  pause();
  shift(-1);
};
$("next").onclick = canvas.onclick = () => {
  pause();
  shift(1);
};
$("steps").onclick = (e) => {
  if (e.target.dataset.key) {
    pause();
    slide = e.target.dataset.key;
    draw(true);
  }
};
$("colors").onclick = (e) => {
  if (e.target.dataset.color) {
    theme = e.target.dataset.color;
    draw(true);
  }
};
$("slide").onchange = () => {
  pause();
  slide = $("slide").value;
  draw(true);
};
$("shape").onchange = () => draw();
$("year").onchange = $("forks").onchange = refresh;
$("reset").onclick = () => {
  generation++;
  controller?.abort();
  $("shape").value = "square";
  theme = "lime";
  select(demo(), "demo");
};
async function fetchProfile(input, signal, status, withEvents = true) {
  const login = Report.handle(input);
  const repos = [];
  let truncated = false,
    warning = false;
  for (let page = 1; page <= 30; page++) {
    status(t("Reading public projects… ", "正在读取公开仓库… ") + page);
    let rows;
    try {
      rows = await github(
        "users/" +
          login +
          "/repos?type=owner&sort=updated&direction=desc&per_page=100&page=" +
          page,
        signal,
      );
    } catch (err) {
      if (signal.aborted || !repos.length) throw err;
      truncated = true;
      break;
    }
    repos.push(...rows);
    truncated = rows.length === 100;
    if (!truncated) break;
  }
  let events = [];
  if (withEvents && !truncated) {
    try {
      events = await github(
        "users/" + login + "/events/public?per_page=100",
        signal,
      );
    } catch (err) {
      if (signal.aborted) throw err;
      warning = true;
    }
  }
  const data = Report.normalize({
    login: repos[0]?.owner?.login || login,
    repos,
    events,
    truncated,
  });
  if (!data.repos.length && !data.events.length)
    throw Error(
      t("No public projects or events found.", "没有可展示的公开项目或活动。"),
    );
  return { data, warning };
}
async function load(input, duo = false, shared = false) {
  if (controller) return controller.abort();
  const serial = ++generation;
  controller = new AbortController();
  const status = duo
    ? (msg) => ($("duoStatus").textContent = msg)
    : (msg) => {
        $("fact").textContent = msg;
        say(msg);
      };
  const button = duo ? $("duoGo") : $("go");
  button.textContent = t("Cancel", "取消");
  try {
    const { data, warning } = await fetchProfile(
      input,
      controller.signal,
      status,
      !duo,
    );
    if (generation !== serial) return;
    if (duo) {
      other = data;
      slide = "duo";
      refresh();
      $("duo").close();
    } else {
      select(data, "github");
      if (shared) {
        if (Object.hasOwn(Poster.palettes, params.get("palette")))
          theme = params.get("palette");
        if (["square", "tall", "wide"].includes(params.get("size")))
          $("shape").value = params.get("size");
        if (slides.includes(params.get("slide"))) slide = params.get("slide");
        if (report.years.includes(params.get("year")))
          $("year").value = params.get("year");
        $("forks").checked = params.get("forks") === "1";
        refresh();
      }
      if (warning)
        say(
          t(
            "Public events unavailable. Repository stats loaded.",
            "近期事件暂不可用。已读取项目数据。",
          ),
        );
    }
  } catch (err) {
    if (generation === serial)
      status(
        controller.signal.aborted ? t("Canceled.", "已取消。") : err.message,
      );
  } finally {
    controller = null;
    button.innerHTML = duo
      ? t("Compare", "对比")
      : t("Wrap", "生成") + icon("arrow");
  }
}
$("form").onsubmit = (e) => {
  e.preventDefault();
  pause();
  load($("user").value);
};
$("compare").onclick = () => {
  if (!controller) {
    pause();
    $("duoStatus").textContent = "";
    $("duo").showModal();
  }
};
$("duo").onclose = () => controller?.abort();
$("duoForm").onsubmit = (e) => {
  e.preventDefault();
  load($("other").value, true);
};
$("import").onclick = () => {
  $("example").textContent =
    "node tools/year.cjs " +
    (mode === "demo" ? "octocat" : primary.login) +
    " " +
    (new Date().getUTCFullYear() - 1) +
    " --compare " +
    (new Date().getUTCFullYear() - 2) +
    " > wrap.json";
  $("calendar").showModal();
};
$("pick").onclick = () => {
  $("calendar").close();
  $("file").click();
};
async function read(files) {
  if (!files.length) return;
  const serial = ++generation;
  controller?.abort();
  try {
    if (files.length > 2 || files.some((f) => f.size > 5e6))
      throw Error(
        t(
          "Choose one or two reports up to 5 MB each.",
          "请选择一到两份报告，每份不超过 5 MB。",
        ),
      );
    const input = await Promise.all(
      files.map(async (file) => {
        const raw = JSON.parse(await file.text());
        if (raw?.format !== Report.FORMAT)
          throw Error(
            t(
              "Choose a GitHub Wrapped JSON report.",
              "请选择 GitHub Wrapped 生成的 JSON 报告。",
            ),
          );
        return Report.normalize(raw);
      }),
    );
    const next = input.length === 2 ? Report.pair(...input) : input[0];
    if (serial === generation)
      select(
        next,
        "import",
        next.previous ? "delta" : next.calendar ? "calendar" : "cover",
      );
  } catch (err) {
    if (serial !== generation) return;
    const errors = {
      noCalendar: "请提供两份含贡献日历的年度报告。",
      account: "请选择同一账号的两份年度报告。",
      years: "请使用不同年份，较早年份作为基期。",
      incomplete: "对比要求两年都从 1 月 1 日开始有连续的日历记录。",
    };
    toast(
      err instanceof SyntaxError
        ? t("Invalid report JSON.", "报告格式错误。")
        : zh && errors[err.code]
          ? errors[err.code]
          : err.message,
    );
  }
}
$("file").onchange = (e) => {
  read([...e.target.files]);
  e.target.value = "";
};
fileDrop(
  t("Drop one report or two years", "放下一份报告或两个年份的报告"),
  read,
);

function imageBlob(target) {
  return new Promise((resolve, reject) =>
    target.toBlob((blob) =>
      blob ? resolve(blob) : reject(Error("PNG encoding failed.")),
    ),
  );
}
function filename(key = slide) {
  return primary.login + "-" + key + "-" + $("shape").value + ".png";
}
$("png").onclick = async () => {
  pause();
  draw();
  const name = filename();
  save(await imageBlob(canvas), name);
};
$("zip").onclick = async () => {
  pause();
  $("zip").disabled = true;
  const target = document.createElement("canvas"),
    set = {},
    a = report,
    b = second,
    settings = { ...options(), phase: 0 };
  const keys = [...slides];
  try {
    for (const key of keys) {
      Poster.paint(target, a, b, { ...settings, slide: key });
      set[a.login + "-" + key + "-" + settings.shape + ".png"] = new Uint8Array(
        await (await imageBlob(target)).arrayBuffer(),
      );
    }
    save(
      new Blob([fflate.zipSync(set, { level: 0 })], {
        type: "application/zip",
      }),
      a.login + "-wrapped.zip",
    );
  } catch {
    toast(
      t(
        "Could not make the ZIP. Try exporting single cards.",
        "无法打包，请尝试逐张导出。",
      ),
    );
  } finally {
    $("zip").disabled = false;
  }
};
$("json").onclick = () => {
  if (
    confirm(
      t(
        "Save the entire primary snapshot? Calendar data can include private activity counts.",
        "要保存主用户的完整快照吗？日历可能含非公开活动的计数。",
      ),
    )
  )
    save(
      new Blob([JSON.stringify(primary)], { type: "application/json" }),
      "wrap.json",
    );
};
function publicLink() {
  const u = new URL("https://bianyh.github.io/GitHub-Wrapped/");
  if (mode === "github" && slide !== "duo")
    u.search = new URLSearchParams({
      user: primary.login,
      palette: theme,
      slide,
      size: $("shape").value,
      lang: t("en", "zh"),
      year: $("year").value,
      forks: +$("forks").checked,
    });
  return u.href;
}
let profileUrl = null,
  profileFile = null;
function clearProfile() {
  if (profileUrl) URL.revokeObjectURL(profileUrl);
  profileUrl = profileFile = null;
  $("svgPreview").removeAttribute("src");
}
function sharing(profile) {
  clearProfile();
  $("svgChoice").setAttribute("aria-pressed", profile);
  $("pngChoice").setAttribute("aria-pressed", !profile);
  $("pngHelp").hidden =
    $("caption").hidden =
    $("gif").hidden =
    $("copy").hidden =
      profile;
  $("svgHelp").hidden = $("svgPreview").hidden = $("saveSvg").hidden = !profile;
  if (profile) {
    profileFile = new Blob([Profile.svg(report, options())], {
      type: "image/svg+xml;charset=utf-8",
    });
    profileUrl = URL.createObjectURL(profileFile);
    $("svgPreview").src = profileUrl;
    $("copyLink").hidden = true;
    $("markdown").value = `![GitHub Wrapped · @${report.login}](./wrapped.svg)`;
    $("shareTip").textContent = report.calendar
      ? t(
          "Your panel shows calendar counts, which can include private activity. Review before publishing.",
          "图中显示贡献日历，可能包括非公开活动的数量。请在发布前核对。",
        )
      : t(
          "The SVG is a snapshot. Generate a new file to update it.",
          "SVG 展示快照，更新时请重新生成。",
        );
    return;
  }

  const url = publicLink();
  const caption = describe();
  $("caption").value = caption + "\n" + url;
  $("markdown").value =
    "[![" +
    caption.replace(/[[\]<>\\\r\n]/g, " ") +
    "](./" +
    filename() +
    ")](" +
    url +
    ")";
  const publicCard = mode === "github" && slide !== "duo";
  $("copyLink").hidden = !publicCard;
  $("shareTip").textContent = publicCard
    ? t(
        "The link includes the username and settings and fetches a fresh snapshot.",
        "链接包含用户名和画面设置，访问时重新获取公开数据。",
      )
    : t(
        "This card is local. The link opens the studio without your data.",
        "这张卡片保留在本机。链接只会打开工作台。",
      );
}
$("sharing").onclose = clearProfile;
$("saveSvg").onclick = () => {
  if (profileFile) save(profileFile, "wrapped.svg");
};
$("svgChoice").onclick = () => sharing(true);
$("pngChoice").onclick = () => sharing(false);
$("share").onclick = () => {
  pause();
  sharing(false);
  $("sharing").showModal();
};
$("copy").onclick = () => copyText($("caption").value);
$("copyMd").onclick = () => copyText($("markdown").value);
$("copyLink").onclick = () => copyText(publicLink());
document.addEventListener("keydown", (e) => {
  if (typing(e)) return;
  if (e.key === "ArrowRight") $("next").click();
  if (e.key === "ArrowLeft") $("prev").click();
  if (e.code === "Space" && e.target.tagName !== "BUTTON") {
    e.preventDefault();
    $("play").click();
  }
});
guide(
  [
    t("Wrap a profile", "创建报告"),
    t(
      "Enter a username or a profile URL. The browser reads public projects and recent public events from GitHub. Forked projects are excluded unless you choose otherwise.",
      "输入用户名或用户主页链接，从 GitHub 读取公开项目及近期公开活动。可选择是否包含派生项目。",
    ),
  ],
  [
    t("Know the scope", "统计范围"),
    t(
      "Creation year filters projects by their start date. Their star counts are a snapshot. Use Annual report for a real contribution calendar.",
      "年份按项目创建日期筛选。Star 数量是读取时的快照。实际贡献日历请使用年度报告。",
    ),
  ],
  [
    t("Share your work", "分享作品"),
    t(
      "Use ← and → to flip through the deck. Download a single PNG, the whole deck as ZIP or Markdown for your profile README.",
      "按左右键翻页，下载单张 PNG、整套 ZIP，或复制用于个人主页的 Markdown。",
    ),
  ],
);
select(demo(), "demo", params.get("tour") === "years" ? "delta" : "cover");
document.fonts.ready.then(() => draw());
if (params.get("user")) load(params.get("user"), false, true);

$("gif").onclick = async () => {
  pause();
  $("sharing").close();
  const deck = [...slides],
    a = report,
    b = second,
    settings = { ...options(), phase: 0 };
  const sheet = document.createElement("canvas");
  const [width, height] =
    settings.shape === "wide"
      ? [800, 450]
      : settings.shape === "tall"
        ? [450, 800]
        : [680, 680];
  await animatedGif({
    width,
    height,
    frames: deck.length,
    delay: 2100,
    filename: a.login + "-wrapped.gif",
    paint(stage, index) {
      Poster.paint(sheet, a, b, { ...settings, slide: deck[index] });
      const c = stage.getContext("2d");
      c.imageSmoothingQuality = "high";
      c.drawImage(sheet, 0, 0, width, height);
    },
  });
};
