# GitHub Wrapped

Design a shareable poster from your public GitHub repositories.

![GitHub Wrapped screenshot with example data](preview.png)

## Run locally

Download the [ZIP](https://github.com/bianyh/GitHub-Wrapped/archive/refs/heads/main.zip) and open `index.html` in a modern desktop browser. For a stable local origin and access to browser features that require localhost, run the following from the project folder.

```sh
python3 -m http.server 8082 --bind 127.0.0.1
```

Open http://127.0.0.1:8082. No build, account or package installation required.

## Design your card

Enter a username, choose a color palette, then download a 1200 × 1200 PNG. The page fetches up to 100 recently updated public repositories owned by the account, then excludes forks. All numbers refer to this sample, not lifetime contributions or a particular year.

Stars and forks are summed across the sample. Each repository contributes one vote to its GitHub primary language. Missing values count as Unknown. The three most common labels are shown. GitHub's anonymous API limits apply. No tokens or private data are required.

## Development

Edit the plain HTML, CSS and JavaScript directly. Reload the page to test. The preview uses fictional demo data. Contributions with a reproducible example are welcome. Please remove personal information from examples and screenshots.

## License

[MIT](LICENSE)
