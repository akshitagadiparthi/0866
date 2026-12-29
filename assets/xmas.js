/* 0866° — christmas layer: snow, a ribbon, and the christmas band on the home page.
   Runs only while data/config.js says season: "christmas". To end the season,
   change that one line to season: "" and everything here switches off. */
(function () {
  const S = window.SITE || {};
  if (S.season !== "christmas") return;
  document.documentElement.classList.add("xmas");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const page = document.body.dataset.page || "";
  const KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ6ZGd6ZmVwa2d3aXp2aHB2dXdlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI0MjYzMjYsImV4cCI6MjEwODAwMjMyNn0.e-LJedk3DSsBL6IiqaGtCgqgXMJWrK_BATcDvTlUjOo";
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ── snow ─────────────────────────────────────────────── */
  if (!reduce) {
    const c = document.createElement("canvas");
    c.className = "xmas-snow"; c.setAttribute("aria-hidden", "true");
    document.body.append(c);
    const x = c.getContext("2d");
    let W, H, flakes = [];
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(70, Math.round(W / (W < 700 ? 26 : 22)));
      while (flakes.length < n) flakes.push(flake(true));
      flakes.length = n;
    };
    const flake = (anywhere) => ({ x: Math.random() * (W || innerWidth), y: anywhere ? Math.random() * (H || innerHeight) : -10,
      r: 1 + Math.random() * 2.4, vy: .35 + Math.random() * .8, sway: Math.random() * 6.28, sp: .006 + Math.random() * .012, a: .45 + Math.random() * .4 });
    size(); addEventListener("resize", size);
    (function draw() {
      if (!document.hidden) {
        x.clearRect(0, 0, W, H);
        for (const f of flakes) {
          f.y += f.vy; f.sway += f.sp; const fx = f.x + Math.sin(f.sway) * 14;
          if (f.y > H + 10) Object.assign(f, flake(false));
          x.globalAlpha = f.a; x.fillStyle = "#9FB4C9";
          x.beginPath(); x.arc(fx, f.y, f.r, 0, 6.283); x.fill();
          x.globalAlpha = f.a * .9; x.fillStyle = "#FFFFFF";
          x.beginPath(); x.arc(fx - f.r * .25, f.y - f.r * .25, f.r * .55, 0, 6.283); x.fill();
        }
      }
      requestAnimationFrame(draw);
    })();
  }

  /* ── ribbon above the header (not on the order screens themselves) ── */
  if (page && page !== "order") {
    const r = document.createElement("a");
    r.className = "xmas-ribbon"; r.href = "/order/#season";
    r.innerHTML = `<span class="sf" aria-hidden="true">✶</span><span>the christmas menu has landed<span class="long">: white chocolate mocha, peppermint latte, egg nog and hot chocolate</span></span><b>order →</b>`;
    document.body.prepend(r);
  }

  if (page !== "home") return;

  /* ── home: a warm line in the hero, a festive badge ──── */
  const line = document.querySelector(".hero-line");
  if (line) line.insertAdjacentHTML("afterend", `<p class="xmas-hero">and, for december, a little festive.</p>`);
  const fixBadge = () => { const t = document.querySelector("#heroBadge textPath"); if (t) t.textContent = "merry christmas · gate 0866 · vijayawada · "; };
  fixBadge(); setTimeout(fixBadge, 300);

  /* ── home: the christmas band, with a departures board of the christmas drinks ── */
  const FALLBACK = [["white chocolate mocha", 249], ["peppermint latte", 249], ["egg nog latte", 249], ["egg nog", 249], ["hot chocolate", 199]];
  const SHORT = { "white chocolate mocha": "WHITE MOCHA", "peppermint latte": "PEPPERMINT", "egg nog latte": "EGGNOG LATTE", "egg nog": "EGG NOG", "hot chocolate": "HOT CHOC" };
  const short = n => SHORT[n] || n.toUpperCase().replace("CHOCOLATE", "CHOC").slice(0, 12);
  const anchor = document.getElementById("ticker") || document.querySelector(".hero-scroll");
  if (!anchor) return;
  const sec = document.createElement("section");
  sec.className = "xmas-sec";
  sec.innerHTML = `
    <div class="wrap split" style="align-items:center">
      <div class="reveal">
        <p class="kicker">christmas at 0866°</p>
        <p class="say">the christmas<br>flight.</p>
        <p class="measure" id="xmasLine">four iced christmas specials and one proper hot chocolate. the regulars are all still on the menu.</p>
        <div class="btn-row" style="margin-top:22px"><a class="btn" href="/order/#season">order from your seat →</a><a class="btn ghost" href="/menu.html">see the menu</a></div>
      </div>
      <div class="reveal d1"><div class="board" id="xmasBoard"><div class="board-top"><span class="board-title">departures</span><span class="board-title" style="font-size:15px;font-family:var(--board);font-style:normal;letter-spacing:.16em;color:var(--bronze-soft)">CHRISTMAS</span></div></div>
        <p class="xmas-note" id="xmasNote"></p></div>
    </div>`;
  anchor.after(sec);
  if (window.O866 && window.O866.reveal) window.O866.reveal();

  const B = window.O866 && window.O866.board;
  const draw = (list) => {
    const board = document.getElementById("xmasBoard");
    if (!B) { board.insertAdjacentHTML("beforeend", list.map(([n, p]) => `<p>${esc(n)} · ₹${p}</p>`).join("")); return; }
    const rows = list.map(() => { const r = B.makeRow([12, 3]); board.append(r); return r; });
    const words = i => [short(list[i][0]), String(list[i][1])];
    let started = false;
    new IntersectionObserver((es) => {
      if (es[0].isIntersecting && !started) { started = true; rows.forEach((r, i) => setTimeout(() => B.flipRow(r, words(i)), i * 220)); }
    }, { threshold: .3 }).observe(board);
    B.keepAlive(board, rows, words, 5600);
    document.getElementById("xmasNote").textContent = "prices in ₹. all iced, except the hot chocolate.";
  };
  fetch("/sb/rest/v1/menu_items?select=name,price,available&category=eq.holiday&season=eq.christmas&order=sort.asc", { headers: { apikey: KEY, Authorization: "Bearer " + KEY } })
    .then(r => r.ok ? r.json() : Promise.reject())
    .then(items => { const l = items.filter(i => i.available).map(i => [i.name, i.price]); draw(l.length ? l : FALLBACK); })
    .catch(() => draw(FALLBACK));
})();
