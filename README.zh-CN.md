<div align="center">
  <a href="https://bianyh.github.io/GitHub-Wrapped/?lang=zh"><img width="56" height="56" src="assets/icon.svg" alt=""></a>
  <h1>GitHub Wrapped</h1>
  <p><strong>把你的 GitHub 作品、语言分布和年度贡献日历做成可分享的卡片。</strong></p>
  <p><a href="https://bianyh.github.io/GitHub-Wrapped/?lang=zh"><strong>▶ 直接体验</strong></a>　·　<a href="https://github.com/bianyh/GitHub-Wrapped/archive/refs/heads/main.zip">下载源码</a>　·　<a href="https://bianyh.github.io/AgentTown/gallery/?lang=zh">项目馆</a>　·　<a href="README.md">English</a></p>
  <a href="https://bianyh.github.io/GitHub-Wrapped/?lang=zh"><img src="demo.gif" width="100%" alt="GitHub Wrapped · 使用示例数据的实际运行画面"></a>
</div>

## 选一位开发者，搭一套配色

[查看公开账号](https://bianyh.github.io/GitHub-Wrapped/?user=octocat&lang=zh)，或 [浏览虚构年鉴](https://bianyh.github.io/GitHub-Wrapped/?lang=zh)。用 **← →** 翻页，按 **空格** 自动播放。

- **六套配色，三种尺寸。** 方图 1200 × 1200，竖屏 1080 × 1920，横屏 1600 × 900。可下载单张 PNG 或整套 ZIP。
- **双人卡片。** 输入另一个用户名，查看共同语言。重合度等于语言交集大小除以并集大小，忽略未知语言。
- **分享。** 复制说明、公开链接或主页 README 的 Markdown。将下载的 PNG 保持原名放在 README 旁。公开链接会获取最新数据，本地日历不随链接传输。
- **核对数字。** 下方列表显示仓库排名。可选择创建年份、是否包含派生项目，也可保存主账号的数据快照。

选择**分享 → 导出全部卡片为 GIF**，即可把整套卡片作为一张动图放到 README。当前日历和双人卡片也会包含在内，请先确认展示内容。

## 添加真实年度贡献日历

网页无需登录即可读取公开项目。若想加入 [GitHub 贡献日历](https://docs.github.com/en/graphql/reference/users#contributioncalendar) 及年度提交、Issue、审查和 PR 统计，可使用本地已登录的 GitHub CLI。

```sh
node tools/year.cjs octocat 2025 > wrap.json
```

替换用户名和年份，把 `wrap.json` 拖进页面。文件包含公开项目元数据，以及本机 GitHub CLI 账号可见的每日贡献总量，**可能包括私有活动的计数**。分享前请自行检查。无需将令牌粘贴到网页。

## 两年同期对比

[查看跨年示例](https://bianyh.github.io/GitHub-Wrapped/?lang=zh&tour=years)。可同时拖入同一账号的两份年度报告，顺序不限。也可直接生成一份包含两年日历的报告。

```sh
node tools/year.cjs octocat 2025 --compare 2024 > wrap.json
```

对比从 1 月 1 日开始，到两份日历都有连续记录的最后一个月日为止。未结束的年份不计抓取当天。两份日历都进入三月后，闰年的 2 月 29 日也计入。基期为零时只显示绝对变化。展开**数据说明**下的月度表可核对总数。作品集卡片使用较新年份报告所附的项目快照，年度贡献只来自日历。

## 给 GitHub 个人主页加一张概览图

打开**分享 → 主页 SVG**，下载 `wrapped.svg`，复制 Markdown，并将 SVG 与个人主页 README 放在同一目录。图片只包含静态文字和图形。有贡献日历时会显示日历，否则显示项目创建时间分布。

[![虚构账号的主页 SVG 示例](assets/profile.svg)](https://bianyh.github.io/GitHub-Wrapped/?lang=zh&tour=years)

也可以用已下载的报告离线生成。

```sh
node tools/profile.cjs wrap.json --theme ink --lang zh > wrapped.svg
```

```md
![GitHub Wrapped](./wrapped.svg)
```

配色可选 `lime`、`ink`、`cobalt`、`blush`、`print` 和 `lagoon`。`--year 2025` 按创建年份筛选仓库，`--forks` 包含派生项目。需要更新时重新生成图片即可。原始 JSON 请自行保管。

## 如何解读卡片

| 卡片 | 统计范围 |
| --- | --- |
| 概览和热门项目 | 自己拥有的公开项目在**生成快照时**的 Star 和 Fork 数量。年份筛选依据是创建时间。 |
| 语言 | 每个仓库按 GitHub 主要语言计一次，缺失则标记为 Unknown。 |
| 开发风格 | 根据语言种类、Star 集中度和仓库数量生成趣味称号，规则见 [report.js](report.js)。 |
| 时间线 | 各年创建的项目数。选中年份后显示当年每月的数量。 |
| 公开活动 | 最近最多 100 条公开事件，不受项目创建年份影响。 |
| 年度日历 | 来自 CLI 的每日贡献计数，连续天数仅在该年份内统计。 |

默认排除派生项目，只有派生项目的账号除外。两种方式均按最近更新时间排序，最多 3,000 个仓库。达到上限或成功拉取部分页面后遇到匿名 API 限制，会注明样本范围。海报在本机生成。

## 本地运行

解压 ZIP 后在项目目录中运行内置启动器，需要 Node.js 22 或更新版本。它只在本机回环地址提供应用文件，无需安装 npm 依赖。 也可以运行 `node tools/portable.cjs` 生成独立的 `GitHub-Wrapped.html`，双击即可使用。内置演示和本地导入支持离线运行。 读取 GitHub 公开数据需要联网。

```sh
node tools/serve.cjs
```

访问 [127.0.0.1:8082](http://127.0.0.1:8082/?lang=zh). 按 **?** 查看帮助，顶部可以切换中英文。

## 测试与贡献

测试需要 Node.js 22 或更新版本。浏览器测试使用 Playwright Core，默认选择 Chromium。可设置 `BROWSER=firefox` 或 `BROWSER=webkit` 选择其他内核，用 `BROWSER_PATH` 指向对应的 Playwright 浏览器。

```sh
node --test tests/*.test.cjs
npm install --no-save --package-lock=false playwright-core
CHROME=/path/to/chromium node tests/browser.cjs
```

欢迎提交可复现的问题。请提供虚构的最小示例、浏览器版本和预期行为，避免将真实私密文件上传到 Issue 或 PR。

## 许可证

[MIT](LICENSE) · 通过 Fontsource 获取的本地字体 · [jetbrains-mono](assets/jetbrains-mono-LICENSE.txt) · [space-grotesk](assets/space-grotesk-LICENSE.txt)
\n[fflate 0.8.4](vendor/fflate-LICENSE.txt) · [Upstream source](https://github.com/101arrowz/fflate) · ZIP

[gifenc 1.0.3](vendor/gifenc-LICENSE.txt) · [Source](https://github.com/mattdesl/gifenc)
