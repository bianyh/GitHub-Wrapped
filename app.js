const $ = (id) => document.getElementById(id),
  say = (s) => ($("notice").textContent = s),
  esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (x) => "&#" + x.charCodeAt(0) + ";");
function save(blob, name) {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}

async function github(path) {
  let r = await fetch("https://api.github.com/" + path);
  if (!r.ok)
    throw Error(
      r.status === 404
        ? "No public results found"
        : r.status === 403
          ? "GitHub access limited. Try again later."
          : "GitHub returned " + r.status,
    );
  return r.json();
}

let palettes = [
    ["#ccfd59", "#151814", "#9372ff"],
    ["#febee6", "#30102a", "#ff5e2d"],
    ["#1932fa", "#fffbe9", "#75f1db"],
    ["#ff6537", "#271c19", "#ffea82"],
  ],
  theme = 0,
  user = "orbit-dev",
  repos = Array.from({ length: 42 }, (_, i) => ({
    language: [
      "TypeScript",
      "Python",
      "Rust",
      "TypeScript",
      "Go",
      "TypeScript",
      "Swift",
    ][i % 7],
    stargazers_count: 21 + i,
    forks_count: i % 6,
  })),
  canvas = $("poster"),
  c = canvas.getContext("2d");
function draw() {
  let [bg, ink, accent] = palettes[theme];
  c.fillStyle = bg;
  c.fillRect(0, 0, 1200, 1200);
  function label(s, x, y, size, bold = false, w = 1050) {
    c.fillStyle = ink;
    c.font =
      (bold ? "bold " : "") +
      size +
      "px " +
      (bold ? "sans-serif" : "monospace");
    c.fillText(s, x, y, w);
  }
  let langs = new Map();
  for (let r of repos)
    langs.set(
      r.language || "Unknown",
      (langs.get(r.language || "Unknown") || 0) + 1,
    );
  let list = [...langs].sort((a, b) => b[1] - a[1]),
    sum = (k) => repos.reduce((s, r) => s + r[k], 0).toLocaleString("en-US");
  label("GITHUB  /  WRAPPED", 68, 86, 32);
  label("PUBLIC REPOS", 887, 86, 32);
  label("@" + user, 55, 250, 143, true);
  c.save();
  c.translate(880, 554);
  for (let i = 0; i < 36; i++) {
    c.rotate(Math.PI / 18);
    c.fillStyle = i % 3 ? ink : accent;
    c.fillRect(
      55,
      -14,
      164 + 49 * Math.sin((i * Math.PI) / 6 + repos.length),
      28,
    );
  }
  c.restore();
  label(sum("stargazers_count"), 55, 525, 164, true, 520);
  label("TOTAL STARS", 68, 582, 34);
  label(repos.length + " repos", 64, 704, 65, true, 500);
  label(sum("forks_count") + " forks", 64, 784, 65, true, 500);
  let x = 68;
  list.slice(0, 3).forEach(([lang, n], i) => {
    label(lang, x, 940, 41, true, 325);
    label(n + " repos", x, 1000, 28);
    x += 360;
  });
  x = 68;
  list.forEach(([l, n], i) => {
    c.fillStyle = [ink, accent, ink + "88", ink + "44"][i % 4];
    let w = (n / repos.length) * 1064;
    c.fillRect(x, 852, w - 3, 28);
    x += w;
  });
  label("PRIMARY LANGUAGES   /   RECENTLY UPDATED ORIGINALS", 68, 1130, 31);
  $("colors").innerHTML = palettes
    .map(
      ([bg], i) =>
        `<button aria-label="Palette ${i + 1}" style="background:${bg};border-radius:50%;width:42px;height:42px;outline:${i === theme ? "2px solid white" : "none"};outline-offset:3px" data-i="${i}"></button>`,
    )
    .join("");
}
$("colors").onclick = (e) => {
  if (e.target.dataset.i) {
    theme = +e.target.dataset.i;
    draw();
  }
};
$("download").onclick = () =>
  canvas.toBlob((b) => save(b, user + "-wrapped.png"));
$("form").onsubmit = async (e) => {
  e.preventDefault();
  let u = $("user").value;
  say("Reading public repositories…");
  let btn = e.target.querySelector("button");
  btn.disabled = true;
  try {
    let data = (
      await github("users/" + u + "/repos?type=owner&sort=updated&per_page=100")
    ).filter((r) => !r.fork);
    if (!data.length)
      throw Error("No original public repositories in this sample.");
    user = u;
    repos = data;
    $("mode").textContent = "GitHub snapshot";
    draw();
    say("Forked repositories excluded.");
  } catch (e) {
    say(e.message);
  } finally {
    btn.disabled = false;
  }
};
draw();
say("Each repository counts once toward its primary language.");
