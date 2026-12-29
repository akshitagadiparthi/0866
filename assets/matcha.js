/* 0866° — matcha season, with the miss. matcha pop-up: a ribbon, the matcha band
   on the home page with the pop-up poster and a departures board, and a pop-up
   card with a whisk going at a bowl.
   Runs only while data/config.js works out the season as "matcha". */
(function () {
  const S = window.SITE || {};
  if (S.season !== "matcha") return;
  document.documentElement.classList.add("matcha");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const page = document.body.dataset.page || "";
  const KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ6ZGd6ZmVwa2d3aXp2aHB2dXdlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI0MjYzMjYsImV4cCI6MjEwODAwMjMyNn0.e-LJedk3DSsBL6IiqaGtCgqgXMJWrK_BATcDvTlUjOo";
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const O = window.O866 || {};

  /* what's on the matcha menu (empty until the drinks are added) */
  const items = fetch("/sb/rest/v1/menu_items?select=name,price,available&category=eq.holiday&season=eq.matcha&order=sort.asc", { headers: { apikey: KEY, Authorization: "Bearer " + KEY } })
    .then(r => r.ok ? r.json() : []).then(l => l.filter(i => i.available)).catch(() => []);

  /* ── ribbon above the header (not on the order screens themselves) ── */
  if (page && page !== "order") {
    const r = document.createElement("a");
    r.className = "season-ribbon"; r.href = "/order/#season";
    r.innerHTML = `<span class="sf" aria-hidden="true">◆</span><span>0866° × miss. matcha<span class="long">: the matcha pop-up is on</span></span><b>order →</b>`;
    document.body.prepend(r);
  }

  /* ── the pop-up: a bowl, a whisk going at it, foam coming up ── */
  const bowlArt = () => {
    let bubbles = "";
    for (let i = 0; i < 34; i++) {
      const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random());
      const x = 190 + Math.cos(a) * d * 62, y = 120 + Math.sin(a) * d * 9.5, r = 1.4 + Math.random() * 2.6;
      bubbles += `<circle class="mw-bub" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" style="animation-delay:${(.7 + i * .065).toFixed(2)}s"/>`;
    }
    return `<svg viewBox="0 0 380 210" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="mwBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EEF2DC"/><stop offset="1" stop-color="#CFDDA6"/></linearGradient>
        <linearGradient id="mwBowl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E9E1CF"/><stop offset=".55" stop-color="#FBF7EE"/><stop offset="1" stop-color="#DDD3BD"/></linearGradient></defs>
      <rect width="380" height="210" fill="url(#mwBg)"/>
      <g class="mw-leaf" fill="#7C9B3E"><path d="M42 54 C62 30 96 32 104 40 C88 58 60 66 42 54 Z"/><path d="M44 54 C64 46 84 42 102 41" stroke="#4E6B2E" stroke-width="1.4" fill="none"/></g>
      <g class="mw-leaf two" fill="#9BB85A"><path d="M330 40 C318 22 292 20 284 26 C294 42 316 48 330 40 Z"/></g>
      <ellipse cx="190" cy="196" rx="92" ry="8" fill="#2F4A26" opacity=".14"/>
      <path d="M106 120 C108 160 140 192 190 192 C240 192 272 160 274 120 Z" fill="url(#mwBowl)"/>
      <path d="M106 120 C107 132 110 140 114 147 C122 142 128 150 136 146 C146 141 152 152 164 147 C176 142 182 151 194 146 C206 141 214 151 226 146 C238 141 246 150 256 145 C262 150 268 143 270 140 C272 134 274 127 274 120 Z" fill="#33452A"/>
      <ellipse cx="190" cy="120" rx="84" ry="15" fill="#2A3A23"/>
      <ellipse class="mw-tea" cx="190" cy="121" rx="76" ry="11.5"/>
      <g class="mw-foam" fill="#C9DB93">${bubbles}</g>
      <path class="mw-steam" d="M168 98 C160 86 176 78 168 64"/><path class="mw-steam s2" d="M192 96 C184 82 200 74 192 58"/><path class="mw-steam s3" d="M214 98 C206 86 222 78 214 64"/>
      <g class="mw-lift"><g class="mw-whisk">
        <rect x="181" y="10" width="18" height="54" rx="5" fill="#D9BE86"/><rect x="181" y="22" width="18" height="3" fill="#B89A5E"/><rect x="181" y="48" width="18" height="3" fill="#B89A5E"/>
        <path d="M181 62 C170 80 164 100 170 122 M185 62 C180 82 178 102 180 124 M190 62 C190 84 190 104 190 125 M195 62 C200 82 202 102 200 124 M199 62 C210 80 216 100 210 122" stroke="#C9A96B" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <path d="M170 122 C178 128 202 128 210 122" stroke="#C9A96B" stroke-width="2.4" fill="none"/>
      </g></g>
    </svg>`;
  };

  const popUp = (list) => {
    if (!O.seasonPop || !["home", "menu"].includes(page)) return;
    const has = list.length > 0;
    O.seasonPop({
      key: "matcha", art: bowlArt(), kicker: "0866° × miss. matcha", title: "the matcha pop-up.",
      text: has ? `a matcha pop-up, whisked with love: ${list.slice(0, 3).map(i => esc(i.name)).join(", ")}${list.length > 3 ? " and more" : ""}.` : "a matcha pop-up, whisked with love. the menu lands any day now.",
      cta: has ? "order matcha →" : "", href: has ? "/order/#season" : "", later: has ? "later" : "can't wait",
      delay: page === "home" ? 2600 : 1200
    });
  };

  if (page === "menu") { items.then(popUp); return; }
  if (page !== "home") return;

  /* ── home: a line in the hero, a green badge ──── */
  const line = document.querySelector(".hero-line");
  if (line) line.insertAdjacentHTML("afterend", `<p class="matcha-hero">and, for now, a little matcha.</p>`);
  const fixBadge = () => { const t = document.querySelector("#heroBadge textPath"); if (t) t.textContent = "0866 × miss. matcha · whisked with love · "; };
  fixBadge(); setTimeout(fixBadge, 300);

  /* ── home: the matcha band. the pop-up poster, and a departures board of the drinks ── */
  const anchor = document.getElementById("ticker") || document.querySelector(".hero-scroll");
  if (!anchor) { items.then(popUp); return; }
  const sec = document.createElement("section");
  sec.className = "matcha-sec";
  sec.innerHTML = `
    <div class="wrap split" style="align-items:center">
      <figure class="reveal matcha-poster"><img src="/assets/img/miss-matcha.jpg" alt="0866° × miss. matcha: an iced latte and an iced matcha side by side, the matcha tied with a pink ribbon" width="800" height="700" loading="lazy"></figure>
      <div class="reveal d1">
        <p class="kicker">0866° × miss. matcha</p>
        <p class="say">whisked<br>with love.</p>
        <p class="measure" id="matchaLine">a matcha pop-up at the counter, whisked with love. five regular flavours, and two just for the season.</p>
        <div class="board" id="matchaBoard"><div class="board-top"><span class="board-title">departures</span><span class="board-title matcha-gate">MATCHA</span></div></div>
        <p class="matcha-note" id="matchaNote"></p>
        <div class="btn-row" style="margin-top:22px"><a class="btn" href="/order/#season">order from your seat →</a><a class="btn ghost" href="/menu.html">see the menu</a></div>
      </div>
    </div>`;
  anchor.after(sec);
  if (O.reveal) O.reveal();

  const B = O.board;
  /* the board fits 12 letters, and it already says MATCHA at the top: "white chocolate matcha" → "WHITE CHOC" */
  const short = n => n.toUpperCase().replace(/\s*MATCHA\s*/g, " ").replace("CHOCOLATE", "CHOC").replace(/[^A-Z0-9 ]/g, "").trim().slice(0, 12) || "MATCHA";
  items.then(list => {
    const board = document.getElementById("matchaBoard"), note = document.getElementById("matchaNote");
    const sample = !list.length && S.preview && (S.seasonInfo.samples || []).map(x => ({ name: x[0], price: "" }));
    const rows = list.length ? list.map(i => [short(i.name), String(i.price)]) : sample ? sample.map(i => [short(i.name), ""]) : [["MATCHA MENU", ""], ["LANDING", ""], ["SOON", ""]];
    note.textContent = list.length ? "prices in ₹." : sample ? "example drinks, until the real menu is in." : "the drinks land any day now.";
    if (!list.length) sec.querySelector(".btn-row .btn").setAttribute("href", "/menu.html");
    if (!B) { board.insertAdjacentHTML("beforeend", rows.map(([n, p]) => `<p>${esc(n)} ${p}</p>`).join("")); }
    else {
      const els = rows.map(() => { const r = B.makeRow([12, 3]); board.append(r); return r; });
      let started = false;
      new IntersectionObserver((es) => { if (es[0].isIntersecting && !started) { started = true; els.forEach((r, i) => setTimeout(() => B.flipRow(r, rows[i]), i * 220)); } }, { threshold: .3 }).observe(board);
      B.keepAlive(board, els, i => rows[i], 5600);
    }
    popUp(list);
  });
})();
