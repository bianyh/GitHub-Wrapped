// Read a previously downloaded snapshot. Only SVG is printed to stdout.
const fs = require("node:fs");
const Report = require("../report.js");
const Profile = require("../profile.js");
function main([file, ...flags]) {
  const usage =
    "Usage: node tools/profile.cjs wrap.json [--theme ink] [--lang zh] [--year 2025] [--forks] > wrapped.svg";
  if (!file || file.startsWith("--")) throw Error(usage);
  const args = new Map();
  for (let i = 0; i < flags.length; i++) {
    const name = flags[i];
    if (
      args.has(name) ||
      !["--theme", "--year", "--forks", "--lang"].includes(name)
    )
      throw Error(usage);
    const value = name === "--forks" ? true : flags[++i];
    if (!value) throw Error(usage);
    args.set(name, value);
  }
  const lang = args.get("--lang") || "en",
    year = args.get("--year") || "";
  if (!["en", "zh"].includes(lang) || (year && !/^\d{4}$/.test(year)))
    throw Error(usage);
  const info = fs.lstatSync(file);
  if (!info.isFile() || info.size > 5000000)
    throw Error("Choose a JSON report up to 5 MB.");
  const input = JSON.parse(fs.readFileSync(file, "utf8"));
  if (input?.format !== Report.FORMAT)
    throw Error("Expected a GitHub Wrapped report.");
  const report = Report.analyze(Report.normalize(input), {
    year,
    forks: args.has("--forks"),
  });
  process.stdout.write(
    Profile.svg(report, { theme: args.get("--theme"), zh: lang === "zh" }) +
      "\n",
  );
}
if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch (e) {
    console.error(e instanceof SyntaxError ? "Invalid JSON." : e.message);
    process.exitCode = 1;
  }
}
module.exports = { main };
