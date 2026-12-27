// Computation stays independent of the DOM for the browser, CLI and tests.
const Report = (() => {
  const FORMAT = "github-wrapped/v1";
  function handle(value) {
    const name = String(value ?? "")
      .trim()
      .replace(/^https:\/\/github\.com\//i, "")
      .replace(/^@/, "")
      .replace(/\/$/, "");
    if (!/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(name))
      throw Error("Enter a GitHub username.");
    return name;
  }
  const count = (x) => Math.max(0, Math.min(1e9, Math.floor(Number(x) || 0)));
  const string = (v, n = 100) =>
    typeof v === "string" ? v.trim().slice(0, n) : "";
  function date(value) {
    if (!value || !Number.isFinite(Date.parse(value))) return "";
    return new Date(value).toISOString().slice(0, 10);
  }
  function normalize(input) {
    const user = handle(input.login);
    if (!Array.isArray(input.repos) || input.repos.length > 3000)
      throw Error("Expected up to 3,000 repository records.");
    const seen = new Set(),
      repos = [];
    for (const item of input.repos) {
      if (!item || item.private || item.isPrivate) continue;
      const name = string(item.name);
      if (!/^[\w.-]+$/.test(name) || seen.has(name.toLowerCase())) continue;
      seen.add(name.toLowerCase());
      repos.push({
        name,
        language:
          string(item.primaryLanguage?.name ?? item.language, 42) || "Unknown",
        fork: !!(item.isFork ?? item.fork),
        stars: count(
          item.stargazerCount ?? item.stargazers_count ?? item.stars,
        ),
        forks: count(item.forkCount ?? item.forks_count ?? item.forks),
        created: date(item.createdAt ?? item.created_at ?? item.created),
      });
    }
    const snapshot = {
      format: FORMAT,
      login: user,
      repos,
      truncated: !!input.truncated,
      asOf: date(input.asOf) || new Date().toISOString().slice(0, 10),
    };
    if (input.calendar) {
      const cal = input.calendar,
        year = Number(cal.year);
      if (
        !Number.isInteger(year) ||
        year < 2008 ||
        year > 2100 ||
        !Array.isArray(cal.days) ||
        cal.days.length > 385
      )
        throw Error("Invalid calendar.");
      const days = new Map();
      for (const d of cal.days) {
        const day = date(d?.date);
        if (typeof d?.date !== "string" || !d.date.startsWith(day)) continue;
        if (day.startsWith(year + "-"))
          days.set(day, count(d.contributionCount ?? d.count));
      }
      snapshot.calendar = {
        year,
        days: [...days]
          .sort((a, b) => a[0].localeCompare(b[0]))
          .map(([date, count]) => ({ date, count })),
        commits: count(cal.commits),
        issues: count(cal.issues),
        reviews: count(cal.reviews),
        prs: count(cal.prs),
      };
    }
    if (input.previous) {
      const { calendar, login, asOf } = input.previous;
      const older = normalize({ calendar, login, asOf, repos: [] });
      compareYears(snapshot, older);
      snapshot.previous = {
        calendar: older.calendar,
        login: older.login,
        asOf: older.asOf,
      };
    }
    if (Array.isArray(input.events)) {
      snapshot.events = input.events
        .slice(0, 100)
        .map((e) => ({
          date: date(e.created_at ?? e.date),
          type: string(e.type, 48),
        }))
        .filter((e) => e.date);
    }
    return snapshot;
  }
  function ranked(rows, key) {
    const m = new Map();
    for (const row of rows) m.set(row[key], (m.get(row[key]) || 0) + 1);
    return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "en"));
  }
  function activity(calendar) {
    let total = 0,
      active = 0,
      longest = 0,
      current = 0,
      previous = 0,
      best = { date: "", count: 0 };
    const months = Array(12).fill(0);
    for (const d of calendar.days) {
      if (!d.count) continue;
      active++;
      total += d.count;
      months[Number(d.date.slice(5, 7)) - 1] += d.count;
      const timestamp = Date.parse(d.date);
      current = timestamp - previous === 86400000 ? current + 1 : 1;
      longest = Math.max(longest, current);
      previous = timestamp;
      if (d.count > best.count) best = d;
    }
    return { ...calendar, total, active, longest, best, months };
  }
  function comparisonError(code, message) {
    const error = Error(message);
    error.code = code;
    throw error;
  }
  function compareYears(recent, earlier) {
    for (const report of [recent, earlier])
      if (!report?.calendar)
        comparisonError(
          "noCalendar",
          "Choose two annual reports with calendars.",
        );
    if (recent.login.toLowerCase() !== earlier.login.toLowerCase())
      comparisonError("account", "Select reports for the same account.");
    if (recent.calendar.year <= earlier.calendar.year)
      comparisonError(
        "years",
        "Select two different years with the older calendar as the baseline.",
      );
    // Only compare continuous data from Jan 1. Exclude the capture date itself
    // for in-progress years, as the day could still be accumulating activity.
    const through = ({ calendar, asOf }) => {
      const cap = Date.parse(asOf),
        start = Date.UTC(calendar.year, 0, 1);
      let last = "";
      for (let i = 0; i < calendar.days.length; i++) {
        const current = calendar.days[i];
        const time = Date.parse(current.date);
        if (time !== start + i * 864e5 || time >= cap) break;
        last = current.date.slice(5);
      }
      return last;
    };
    let end = [through(recent), through(earlier)].sort()[0];
    if (!end)
      comparisonError(
        "incomplete",
        "Two continuous calendars starting January 1 are required.",
      );
    if (
      end === "02-29" &&
      [recent, earlier].some(
        (r) => !r.calendar.days.some((d) => d.date.endsWith("-02-29")),
      )
    )
      end = "02-28";
    function summarize({ calendar }) {
      const days = calendar.days.filter((d) => d.date.slice(5) <= end);
      const { total, active, longest, months } = activity({ days });
      return {
        year: calendar.year,
        total,
        active,
        longest,
        months,
        days: days.length,
      };
    }
    const now = summarize(recent),
      then = summarize(earlier);
    const change = now.total - then.total;
    return {
      now,
      then,
      through: end,
      change,
      percent: then.total
        ? Math.round((1000 * change) / then.total) / 10
        : null,
    };
  }
  function pair(one, two) {
    const order = [one, two].sort(
      (a, b) => (b.calendar?.year || 0) - (a.calendar?.year || 0),
    );
    const [newer, older] = order;
    compareYears(newer, older);
    return normalize({
      ...newer,
      previous: {
        login: older.login,
        calendar: older.calendar,
        asOf: older.asOf,
      },
    });
  }

  function analyze(snapshot, options = {}) {
    const { year = "", forks = false } = options;
    const repos = snapshot.repos.filter(
      (r) => (forks || !r.fork) && (!year || r.created.startsWith(year + "-")),
    );
    const languages = ranked(repos, "language");
    const known = languages.filter(([name]) => name !== "Unknown");
    const years = [
      ...new Set(
        snapshot.repos
          .filter((r) => r.created)
          .map((r) => r.created.slice(0, 4)),
      ),
    ].sort();
    const ranking = [...repos].sort(
      (a, b) =>
        b.stars - a.stars || b.forks - a.forks || a.name.localeCompare(b.name),
    );
    const stars = repos.reduce((a, r) => a + r.stars, 0);
    const forkCount = repos.reduce((a, r) => a + r.forks, 0);
    const total = repos.length;
    const timeline = [];
    if (year) {
      for (let i = 1; i <= 12; i++)
        timeline.push([
          String(i).padStart(2, "0"),
          repos.filter((r) => +r.created.slice(5, 7) === i).length,
        ]);
    } else if (years.length) {
      const end = +years.at(-1),
        begin = Math.max(+years[0], end - 19);
      for (let i = begin; i <= end; i++)
        timeline.push([
          String(i),
          repos.filter((r) => r.created.startsWith(i + "-")).length,
        ]);
    }
    const persona =
      total === 0
        ? "blank"
        : known.length >= 5
          ? "polyglot"
          : stars >= 50 && ranking[0].stars >= stars * 0.6
            ? "lighthouse"
            : known.length && known[0][1] / total >= 0.7
              ? "specialist"
              : total >= 15
                ? "maker"
                : "explorer";
    return {
      login: snapshot.login,
      year,
      forks,
      total,
      ranking,
      languages,
      known,
      stars,
      forkCount,
      years,
      timeline,
      persona,
      truncated: snapshot.truncated,
      asOf: snapshot.asOf,
      calendar: snapshot.calendar && activity(snapshot.calendar),
      comparison:
        snapshot.previous && compareYears(snapshot, snapshot.previous),
      events: ranked(snapshot.events || [], "type"),
      eventCount: snapshot.events?.length || 0,
    };
  }
  function compare(a, b) {
    const first = a.known.map((l) => l[0]),
      second = b.known.map((l) => l[0]);
    const shared = first.filter((x) => second.includes(x));
    const combined = new Set([...first, ...second]).size;
    return {
      shared,
      overlap: combined ? Math.round((shared.length / combined) * 100) : null,
    };
  }
  return {
    FORMAT,
    handle,
    normalize,
    ranked,
    activity,
    analyze,
    compare,
    compareYears,
    pair,
  };
})();
if (typeof module !== "undefined") module.exports = Report;
