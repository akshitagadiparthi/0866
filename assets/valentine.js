/* 0866° — valentine's: the two-go. coffee in one side of the carrier, flowers in
   the other. a ribbon, a few hearts drifting up, the two-sided band on the home
   page, and a pop-up where the carrier fills itself.
   Runs only while data/config.js works out the season as "valentines". */
(function () {
  const S = window.SITE || {};
  if (S.season !== "valentines") return;
  document.documentElement.classList.add("vday");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const page = document.body.dataset.page || "";
  const KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ6ZGd6ZmVwa2d3aXp2aHB2dXdlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI0MjYzMjYsImV4cCI6MjEwODAwMjMyNn0.e-LJedk3DSsBL6IiqaGtCgqgXMJWrK_BATcDvTlUjOo";
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rs = n => "₹" + Number(n).toLocaleString("en-IN");
  const O = window.O866 || {};
  const HEART = "M0 -4 C-3 -10 -12 -9 -12 -2 C-12 5 -4 9 0 13 C4 9 12 5 12 -2 C12 -9 3 -10 0 -4 Z";

  const items = fetch("/sb/rest/v1/menu_items?select=name,price,available,side&category=eq.holiday&season=eq.valentines&order=sort.asc", { headers: { apikey: KEY, Authorization: "Bearer " + KEY } })
    .then(r => r.ok ? r.json() : []).then(l => l.filter(i => i.available)).catch(() => []);

  /* ── a few hearts drifting up, never in the way of a tap ── */
  if (!reduce) {
    const c = document.createElement("canvas");
    c.className = "vday-hearts"; c.setAttribute("aria-hidden", "true");
    document.body.append(c);
    const x = c.getContext("2d"), path = new Path2D(HEART);
    let W, H, hs = [];
    const heart = (anywhere) => ({ x: Math.random() * (W || innerWidth), y: anywhere ? Math.random() * (H || innerHeight) : (H || innerHeight) + 20,
      s: .45 + Math.random() * .7, vy: .25 + Math.random() * .45, sway: Math.random() * 6.28, sp: .008 + Math.random() * .01, a: (.18 + Math.random() * .3) * (page === "order" ? .55 : 1),
      c: ["#C23B52", "#E9A6B1", "#6E1A2B"][(Math.random() * 3) | 0] });
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(page === "order" ? 8 : 16, Math.round(W / 70));
      while (hs.length < n) hs.push(heart(true));
      hs.length = n;
    };
    size(); addEventListener("resize", size);
    (function draw() {
      if (!document.hidden) {
        x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height);
        const dpr = c.width / W;
        for (const h of hs) {
          h.y -= h.vy; h.sway += h.sp;
          if (h.y < -30) Object.assign(h, heart(false));
          x.setTransform(dpr * h.s, 0, 0, dpr * h.s, dpr * (h.x + Math.sin(h.sway) * 18), dpr * h.y);
          x.rotate(Math.sin(h.sway) * .25);
          x.globalAlpha = h.a; x.fillStyle = h.c; x.fill(path);
        }
      }
      requestAnimationFrame(draw);
    })();
  }

  /* ── ribbon above the header (not on the order screens themselves) ── */
  if (page && page !== "order") {
    const r = document.createElement("a");
    r.className = "season-ribbon"; r.href = "/order/#season";
    r.innerHTML = `<span class="sf" aria-hidden="true">♥</span><span>valentine's at 0866°: the two-go<span class="long">. coffee in one side, flowers in the other</span></span><b>order →</b>`;
    document.body.prepend(r);
  }

  /* ── drawings: a cup in a sleeve, a wrapped bunch of roses, the carrier ── */
  const cup = (cls = "") => `<g class="${cls}">
      <path d="M124 74 L176 74 L170 172 L130 172 Z" fill="#FFFDF8" stroke="#E2D6C3" stroke-width="1.5"/>
      <path d="M126 102 L174 102 L172 132 L128 132 Z" fill="#6E1A2B"/>
      <path transform="translate(150 115) scale(.62)" d="${HEART}" fill="#F6DCDD"/>
      <rect x="118" y="64" width="64" height="12" rx="4" fill="#F4EEE2" stroke="#E2D6C3" stroke-width="1.5"/>
      <path d="M128 64 C130 54 170 54 172 64 Z" fill="#F4EEE2" stroke="#E2D6C3" stroke-width="1.5"/>
    </g>`;
  const rose = (cx, cy, r, col) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}"/><path d="M${cx - r * .5} ${cy} C${cx - r * .5} ${cy - r * .6} ${cx + r * .5} ${cy - r * .6} ${cx + r * .45} ${cy} C${cx + r * .4} ${cy + r * .5} ${cx - r * .2} ${cy + r * .45} ${cx - r * .1} ${cy - r * .05}" fill="none" stroke="rgba(0,0,0,.28)" stroke-width="1.6" stroke-linecap="round"/>`;
  const flowers = (cls = "") => `<g class="${cls}">
      <path d="M212 96 C204 84 196 80 190 84 C196 92 204 96 212 96 Z M248 94 C256 82 266 80 272 84 C266 92 256 96 248 94 Z" fill="#5E7D3A"/>
      ${rose(216, 82, 13, "#C23B52")}${rose(244, 80, 12, "#9E2338")}${rose(230, 62, 13, "#D8566B")}${rose(230, 92, 9, "#E9A6B1")}
      <path d="M196 98 L264 98 L240 190 L220 190 Z" fill="#EFE2CB" stroke="#D4C2A0" stroke-width="1.5"/>
      <path d="M196 98 L230 118 L264 98" fill="none" stroke="#D4C2A0" stroke-width="1.5"/>
      <path d="M229 143 L222 162 M231 143 L239 161" stroke="#6E1A2B" stroke-width="3" stroke-linecap="round"/><path d="M230 142 C221 131 207 134 211 145 C214 152 225 148 230 142 Z M230 142 C239 131 253 134 249 145 C246 152 235 148 230 142 Z" fill="#6E1A2B"/><circle cx="230" cy="142" r="3.6" fill="#9E2338"/>
    </g>`;
  const carrierArt = () => `<svg viewBox="0 0 380 210" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="vgBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBEDEE"/><stop offset="1" stop-color="#F2C9CE"/></linearGradient></defs>
      <rect width="380" height="210" fill="url(#vgBg)"/>
      <g class="vg-float" fill="#E9A6B1"><path transform="translate(54 150) scale(.7)" d="${HEART}"/><path transform="translate(330 120) scale(.55)" d="${HEART}" fill="#C23B52" opacity=".5"/><path transform="translate(80 60) scale(.45)" d="${HEART}" opacity=".7"/><path transform="translate(310 54) scale(.8)" d="${HEART}" opacity=".6"/></g>
      <ellipse cx="190" cy="200" rx="104" ry="7" fill="#6E1A2B" opacity=".12"/>
      <g class="vg-tray">
        <path d="M184 152 C182 100 198 100 196 152" fill="none" stroke="#B88B5C" stroke-width="9" stroke-linecap="round"/>
        ${cup("vg-cup")}${flowers("vg-flowers")}
        <path d="M92 150 C110 150 118 162 150 162 C182 162 186 150 190 150 C194 150 198 162 230 162 C262 162 270 150 288 150 L278 198 L102 198 Z" fill="#C9A27A"/>
        <path d="M92 150 C110 150 118 162 150 162 C182 162 186 150 190 150 C194 150 198 162 230 162 C262 162 270 150 288 150" fill="none" stroke="#A87E52" stroke-width="2.5"/>
        <text x="190" y="186" text-anchor="middle" font-family="Archivo Narrow, Arial Narrow, sans-serif" font-weight="700" font-size="13" letter-spacing="2.5" fill="#6E1A2B">THE TWO-GO · 0866°</text>
      </g>
      <path class="vg-heart" transform="translate(190 34)" d="${HEART}" fill="#C23B52"/>
    </svg>`;

  const popUp = (list) => {
    if (!O.seasonPop || !["home", "menu"].includes(page)) return;
    const has = list.length > 0;
    O.seasonPop({
      key: "vday", art: carrierArt(), kicker: "valentine's at 0866°", title: "the two-go.",
      text: has ? "coffee in one side, flowers in the other. one for you, one for them (or both for you)." : "coffee in one side, flowers in the other. landing for valentine's.",
      cta: has ? "pick yours →" : "", href: has ? "/order/#season" : "", later: has ? "later" : "lovely",
      delay: page === "home" ? 2600 : 1200
    });
  };

  if (page === "menu") { items.then(popUp); return; }
  if (page !== "home") return;

  /* ── home: a line in the hero, a badge ──── */
  const line = document.querySelector(".hero-line");
  if (line) line.insertAdjacentHTML("afterend", `<p class="vday-hero">and, for february, a little in love.</p>`);
  const fixBadge = () => { const t = document.querySelector("#heroBadge textPath"); if (t) t.textContent = "happy valentine's · gate 0866 · vijayawada · "; };
  fixBadge(); setTimeout(fixBadge, 300);

  /* ── home: the two-sided band. coffee on the left, flowers on the right, the two-go in the middle ── */
  const anchor = document.getElementById("ticker") || document.querySelector(".hero-scroll");
  if (!anchor) { items.then(popUp); return; }
  const sec = document.createElement("section");
  sec.className = "vday-sec";
  sec.innerHTML = `
    <div class="vday-halves">
      <div class="vday-half coffee"><div class="vday-in reveal">
        <p class="kicker">the coffee side</p>
        <svg class="vday-art" viewBox="100 46 100 130" aria-hidden="true">${cup()}</svg>
        <ul class="vday-list" id="vdayA"></ul>
      </div></div>
      <div class="vday-half flowers"><div class="vday-in reveal d1">
        <p class="kicker">the flowers side</p>
        <svg class="vday-art" viewBox="184 40 96 154" aria-hidden="true">${flowers()}</svg>
        <ul class="vday-list" id="vdayB"></ul>
      </div></div>
      <div class="vday-seal" aria-hidden="true"><svg viewBox="-20 -20 40 40"><path d="${HEART}" transform="scale(1.25)"/></svg><span>the<br>two-go</span></div>
    </div>
    <div class="vday-foot wrap reveal">
      <p class="say">the two-go.</p>
      <p class="measure" id="vdayLine">one carrier. coffee in one side, flowers in the other. bring someone, or just bring yourself.</p>
      <div class="btn-row" style="margin-top:20px;justify-content:center"><a class="btn" href="/order/#season">order from your seat →</a><a class="btn ghost" href="/menu.html">see the menu</a></div>
    </div>`;
  anchor.after(sec);
  if (O.reveal) O.reveal();

  items.then(list => {
    const sample = !list.length && S.preview && (S.seasonInfo.samples || []).map(x => ({ name: x[0], side: x[2], price: null }));
    const all = list.length ? list : sample || [];
    const li = i => `<li><span>${esc(i.name)}</span><b>${i.price == null ? "—" : rs(i.price)}</b></li>`;
    const part = s => all.filter(i => (i.side || "coffee") === s);
    document.getElementById("vdayA").innerHTML = part("coffee").map(li).join("") || `<li class="soon"><span>lands for valentine's</span></li>`;
    document.getElementById("vdayB").innerHTML = part("flowers").map(li).join("") || `<li class="soon"><span>lands for valentine's</span></li>`;
    const combo = part("two-go")[0];
    if (combo) document.getElementById("vdayLine").textContent = `${combo.name}${combo.price == null ? "" : ", " + rs(combo.price)}. coffee in one side, flowers in the other.`;
    if (!list.length) sec.querySelector(".vday-foot .btn").setAttribute("href", "/menu.html");
    popUp(list);
  });
})();
