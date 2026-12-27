<div align="center">
  <a href="https://bianyh.github.io/GitHub-Wrapped/"><img width="56" height="56" src="assets/icon.svg" alt=""></a>
  <h1>GitHub Wrapped</h1>
  <p><strong>Make a personal GitHub yearbook with a poster, language mix and contribution calendar.</strong></p>
  <p><a href="https://bianyh.github.io/GitHub-Wrapped/"><strong>▶ Try it in your browser</strong></a>　·　<a href="https://github.com/bianyh/GitHub-Wrapped/archive/refs/heads/main.zip">Download ZIP</a>　·　<a href="https://bianyh.github.io/AgentTown/gallery/">Project gallery</a>　·　<a href="README.zh-CN.md">简体中文</a></p>
  <a href="https://bianyh.github.io/GitHub-Wrapped/"><img src="demo.gif" width="100%" alt="GitHub Wrapped · interactive demo with fictional data"></a>
</div>

## Pick a profile. Pick a palette.

[Try a public profile](https://bianyh.github.io/GitHub-Wrapped/?user=octocat) or [browse a fictional yearbook](https://bianyh.github.io/GitHub-Wrapped/). No OAuth prompt or token field. Use **← →** to flip cards and **Space** for autoplay.

- **Six palettes, three sizes.** Download a 1200 × 1200 square, a 1080 × 1920 story or a 1600 × 900 banner. Export one PNG or every card in a ZIP.
- **Duo card.** Add a second public username to see common primary languages. Overlap is the size of the intersection divided by the size of the union. Unknown languages are excluded.
- **Share.** Copy a caption, a public link or Markdown for your profile README. Upload the downloaded PNG next to your README using the original filename. Public links fetch fresh data. Local calendars never travel in a link.
- **Check the numbers.** Inspect the ranked repository table, toggle forks, or select a creation year. A JSON download preserves the primary snapshot for offline use.

Choose **Share → Save animated deck as GIF** to export all current cards in one loop for a README. The GIF includes the active calendar or duo card when present, so check the visible data first.

## Add your real contribution year

The browser reads public repository metadata without signing in. A separate helper can add the [GitHub contribution calendar](https://docs.github.com/en/graphql/reference/users#contributioncalendar) and yearly commit, issue, review and pull request counts. It uses a signed-in GitHub CLI on your computer.

```sh
node tools/year.cjs octocat 2025 > wrap.json
```

Replace the example with your username and year, then drop `wrap.json` into the page. The file contains public project metadata and daily contribution totals visible to the local GitHub CLI account. **Counts may reflect private activity.** Review the report before sharing. The helper never asks you to paste a token into the site.

## Compare two years

[Explore the comparison](https://bianyh.github.io/GitHub-Wrapped/?tour=years). Drop two annual files from the same account together, in either order, or collect both calendars in one file.

```sh
node tools/year.cjs octocat 2025 --compare 2024 > wrap.json
```

The chart compares daily contributions from January 1 up to the last continuous month and day available in both calendars. An in-progress year excludes its capture day. February 29 counts in leap years when both calendars extend into March. When the baseline is zero, the card shows an absolute change only. Open the monthly table under **Behind the cards** to check the totals. All portfolio cards use the repository snapshot attached to the more recent year. Stars are never used to estimate annual contributions.

## Add a panel to your GitHub profile

Under **Share → Profile SVG**, download `wrapped.svg` and copy the generated Markdown. Keep the SVG beside your profile README. It contains static text and shapes. The panel shows the calendar when available, otherwise it shows when your projects began.

[![Example profile SVG with a fictional contribution calendar](assets/profile.svg)](https://bianyh.github.io/GitHub-Wrapped/?tour=years)

Generate the same format offline using a downloaded report.

```sh
node tools/profile.cjs wrap.json --theme ink > wrapped.svg
```

```md
![GitHub Wrapped](./wrapped.svg)
```

Choose `lime`, `ink`, `cobalt`, `blush`, `print` or `lagoon`. Use `--lang zh` for Chinese, `--year 2025` to filter projects by creation year, or `--forks` to include forked projects. Regenerate the file when you want a fresh snapshot. Keep the raw JSON private.

## How to read a card

| Card | Data it uses |
| --- | --- |
| Overview and top projects | Star and fork counts **at capture time** for owned public projects. The year filter selects projects created in that year. |
| Languages | One vote per repository using its GitHub primary language. Missing labels stay Unknown. |
| Persona | A playful rule based on language diversity, star concentration and project count. See [report.js](report.js). |
| Timeline | Projects created per year, or per month for the selected year. |
| Public activity | Up to 100 recent public events, independent of the creation-year filter. |
| Contribution year | Daily calendar supplied by the CLI. Streaks count consecutive active dates within that year. |

Forked projects are excluded by default unless they are the only projects. Both paths cap the sample at 3,000 repositories ordered by update time. The browser marks a partial sample when it reaches the cap or runs out of anonymous API requests after a successful page. The portrait is generated locally from the selected handle and metrics.

## Run locally

Extract the ZIP and run the built-in local server from the project directory with Node.js 22+. It serves only app files on loopback and requires no npm install. You can also generate a self-contained `GitHub-Wrapped.html` with `node tools/portable.cjs` and open it directly. The demo and local imports work offline. Public GitHub imports need a connection.

```sh
node tools/serve.cjs
```

Open [127.0.0.1:8082](http://127.0.0.1:8082/). Press **?** for help. Switch between English and Chinese in the header.

## Tests and contributions

Use Node.js 22+ for the tests. The browser checks use Playwright Core. The default engine is Chromium. Set `BROWSER=firefox` or `BROWSER=webkit` for another Playwright engine and `BROWSER_PATH` to specify a matching binary.

```sh
node --test tests/*.test.cjs
npm install --no-save --package-lock=false playwright-core
CHROME=/path/to/chromium node tests/browser.cjs
```

When reporting a bug, include a minimal example with fictional data, browser version and expected behavior. Please keep private files out of issues and pull requests.

## License

[MIT](LICENSE) · Self-hosted fonts distributed via Fontsource · [jetbrains-mono](assets/jetbrains-mono-LICENSE.txt) · [space-grotesk](assets/space-grotesk-LICENSE.txt)
\n[fflate 0.8.4](vendor/fflate-LICENSE.txt) · [Upstream source](https://github.com/101arrowz/fflate) · ZIP

[gifenc 1.0.3](vendor/gifenc-LICENSE.txt) · [Source](https://github.com/mattdesl/gifenc)
