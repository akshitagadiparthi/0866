/* ─────────────────────────────────────────────────────────────
   0866° site settings.
   Edit the values in quotes. Leave a value as "" to hide it.
   ───────────────────────────────────────────────────────────── */

window.SITE = {
  phone: "9908809323",               // shown as 99088 09323
  whatsapp: "919908809323",          // country code + number, no spaces
  email: "0866.coffee@gmail.com",
  instagram: "https://www.instagram.com/0866.in",
  instagramHandle: "@0866.in",
  maps: "https://www.google.com/maps/search/?api=1&query=0866%20Coffee&query_place_id=ChIJNYDdShn7NToR3k_aVSs5qI0",   // 0866 Coffee on google maps
  address: ["brindavan colony, sri ram nagar", "off benz circle, vijayawada"],
  hours: "7:30 am to 10 pm, every day",

  // Seasonal look: the ribbon, the home page band, the pop-up and the special
  // tab on the order page.
  //   "auto"        follows the calendar just below
  //   "christmas", "matcha" or "valentines"   holds that one, whatever the date
  //   ""            no season at all
  // To preview a season before it starts, open any page with ?season=matcha
  // (or ?season=valentines) on the end. ?season=auto goes back to normal.
  season: "auto",

  // The calendar for "auto". Dates are month-day, in vijayawada time, and both
  // ends are included. The first line that matches today wins.
  calendar: [
    { from: "12-26", to: "02-07", season: "matcha" },
    { from: "02-08", to: "02-14", season: "valentines" },
    { from: "02-15", to: "03-31", season: "matcha" }
  ],

  // Paste your Google Apps Script web-app link here (see README, step 2).
  // Until then, forms fall back to opening WhatsApp.
  sheetUrl: "",

  // Delivery. Paste links when ready; the buttons appear automatically.
  swiggy: "",
  zomato: "",

  // Home page video. Put the file in assets/video/ and write its path,
  // e.g. "assets/video/home.mp4". Leave "" to show the logo instead.
  homeVideo: "",

  // Menu images, in order. e.g. ["assets/menu/menu-1.jpg", "assets/menu/menu-2.jpg"]
  menuImages: []
};

/* ─────────────────────────────────────────────────────────────
   Words for each season. Safe to edit the text in quotes.
   ───────────────────────────────────────────────────────────── */
window.SEASONS = {
  christmas: {
    tab: "christmas", star: "✶", code: "x",
    kicker: "christmas · for december",
    title: "the christmas flight.",
    lede: "four iced specials and one proper hot chocolate, for the season. the regulars are all under coffee.",
    ticker: ["merry christmas", "the christmas menu has landed", "merry season"],
    footer: "merry christmas from ",
    whatsapp: "merry christmas! 🎄",
    receipt: "thank you for coming in. merry christmas, from all of us at the counter.",
    css: "/assets/xmas.css", js: "/assets/xmas.js"
  },
  matcha: {
    tab: "matcha", star: "◆", code: "m", split: true,
    sides: [["regular", "regular flavours"], ["seasonal", "seasonal flavours"]],
    kicker: "0866° × miss. matcha · the pop-up",
    title: "whisked with love.",
    lede: "a matcha pop-up with miss. matcha, whisked with love. the regulars are all under coffee.",
    ticker: ["0866° × miss. matcha", "the matcha pop-up is on", "whisked with love"],
    footer: "whisked with love, with miss. matcha. ",
    whatsapp: "thank you for coming to the miss. matcha pop-up! 🍵",
    receipt: "thank you for coming to the miss. matcha pop-up, whisked with love.",
    css: "/assets/matcha.css", js: "/assets/matcha.js",
    samples: [["iced matcha latte", "ceremonial matcha over milk and ice."], ["strawberry matcha", "strawberry milk underneath, matcha on top."], ["matcha tonic", "matcha poured over tonic water. fizzy and bright."], ["hot matcha", "whisked the slow way, in a bowl."]]
  },
  valentines: {
    tab: "valentine's", star: "♥", code: "v", split: true,
    sides: [["coffee", "the coffee side"], ["flowers", "the flowers side"]],
    kicker: "valentine's at 0866° · the two-go",
    title: "the two-go.",
    lede: "coffee in one side, flowers in the other. pick from both.",
    ticker: ["happy valentine's", "the two-go", "coffee in one side, flowers in the other"],
    footer: "with love from ",
    whatsapp: "happy valentine's! ♥",
    receipt: "thank you for coming in. happy valentine's, from all of us at the counter.",
    css: "/assets/valentine.css", js: "/assets/valentine.js",
    samples: [["the two-go", "any coffee and a single rose, in one carrier.", "two-go"], ["rose latte", "a soft rose syrup in an iced latte.", "coffee"], ["dark chocolate mocha", "dark chocolate and a double shot.", "coffee"], ["a single rose", "one long-stem red rose, wrapped.", "flowers"], ["a small bouquet", "a handful of seasonal flowers, wrapped in paper.", "flowers"]]
  }
};

/* ── working out today's season. no need to edit below this line. ── */
(function () {
  const S = window.SITE, ALL = window.SEASONS;
  let want = S.season, preview = "";
  try {
    const q = new URLSearchParams(location.search).get("season");
    if (q !== null) { if (q === "auto" || q === "") sessionStorage.removeItem("0866_season"); else sessionStorage.setItem("0866_season", q); }
    preview = sessionStorage.getItem("0866_season") || "";
    if (preview) want = preview === "off" ? "" : preview;
  } catch (e) {}
  if (want === "auto") {
    const d = new Date(Date.now() + (330 + new Date().getTimezoneOffset()) * 60000);
    const md = String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    const hit = (S.calendar || []).find(c => c.from <= c.to ? md >= c.from && md <= c.to : md >= c.from || md <= c.to);
    want = hit ? hit.season : "";
  }
  S.season = ALL[want] ? want : "";
  S.seasonInfo = ALL[S.season] || null;
  S.preview = preview;
  /* while previewing, a small tag in the corner says so, with a way back */
  if (preview) document.documentElement.classList.add("previewing");
  if (preview) document.addEventListener("DOMContentLoaded", () => {
    const t = document.createElement("a");
    t.href = location.pathname + "?season=auto"; t.className = "season-preview";
    t.textContent = "previewing: " + (S.season || "no season") + " · back to live ✕";
    t.style.cssText = "position:fixed;left:12px;bottom:12px;z-index:9999;background:#39180F;color:#F1EADB;font:700 12px/1 'Archivo Narrow',Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;padding:9px 12px;border-radius:999px;text-decoration:none;box-shadow:0 6px 20px rgba(0,0,0,.25)";
    document.body.append(t);
  });
})();
