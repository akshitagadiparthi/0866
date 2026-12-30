/* Reads a KVB statement in the browser and pairs its small UPI credits with orders.
   Only UPI money coming in, up to the limit, is ever kept. Debits and bigger credits never leave this page. */
(function (root) {
  const MON = { JAN: "01", FEB: "02", MAR: "03", APR: "04", MAY: "05", JUN: "06", JUL: "07", AUG: "08", SEP: "09", OCT: "10", NOV: "11", DEC: "12" };
  const num = s => parseFloat(s.replace(/,/g, ""));
  const iso = (d, t) => `${d.slice(7)}-${MON[d.slice(3, 6)]}-${d.slice(0, 2)}T${t}+05:30`;

  /* Works row by row on the text as read, so it doesn't matter whether the ref number comes before the date
     (newer kvb pdfs) or after the name (older ones). A row is only kept when its own date and its own
     debit / credit / balance sit between it and the next row; the first page sometimes comes out in columns,
     and those rows are skipped rather than guessed. */
  function parse(text, limit = 2000) {
    const a = parseRows(text, limit), b = parseOld(text, limit);
    return b.credits.length > a.credits.length ? b : a;
  }
  function parseRows(text, limit) {
    const raw = text.replace(/\s+/g, " ").replace(/Note: ?This is a computer-generated report.*?Debit Credit Balance/g, " ");
    const DT = /(\d\d-(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)-\d{4}) (\d\d:\d\d:\d\d)/g;
    const MONEY = /(?:^|\s)([\d,]+\.\d\d) ([\d,]+\.\d\d) ([\d,]+\.\d\d)(?=\s|$)/;
    const marks = [...raw.matchAll(/UPI-(CR|DR|REV)- ?(\d{12})-|NEFT|IMPS|RTGS|SMS Charges|B\/F/g)];
    const out = { credits: [], big: 0, rows: 0, gaps: 0, skipped: 0, from: null, to: null };
    let prev = null;
    marks.forEach((m, i) => {
      const end = m.index + m[0].length, next = i + 1 < marks.length ? marks[i + 1].index : raw.length, start = i ? marks[i - 1].index + marks[i - 1][0].length : 0;
      const times = [...raw.slice(start, m.index).matchAll(DT)], t = times[times.length - 1];
      const mo = raw.slice(end, next).match(MONEY);
      if (m[0] === "B/F") { if (mo) prev = num(mo[3]); return; }
      if (!t || !mo) { if (m[1] === "CR") out.skipped++; prev = null; return; }
      out.rows++;
      const at = iso(t[1], t[2]), dr = num(mo[1]), cr = num(mo[2]), bal = num(mo[3]);
      if (prev != null && Math.abs(prev - dr + cr - bal) > 0.01) out.gaps++;
      prev = bal;
      if (!out.from || at < out.from) out.from = at;
      if (!out.to || at > out.to) out.to = at;
      if (m[1] === "CR") {
        if (!(cr > 0)) return;
        if (cr > limit) { out.big++; return; }
        const who = raw.slice(end, end + mo.index).replace(m[2], " ").split("-")[0].replace(/\d+/g, " ").replace(/\s+/g, " ").trim();
        out.credits.push({ utr: m[2], at, amount: cr, payer: who.slice(0, 60) });
      } else if (/NEFT|IMPS|RTGS/.test(m[0]) && cr > 0) out.big++;
    });
    return out;
  }

  function parseOld(text, limit = 2000) {   // the first reader, kept for statements laid out the old way
    const raw = text.replace(/\s+/g, " ");
    const s = text.replace(/\s+/g, "").replace(/Note:Thisisacomputer.*?Balance(?=\d\d-[A-Z]{3})/g, "");   // ignore every line break and page footer
    const heads = [...s.matchAll(/(\d\d-(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)-\d{4})(\d\d:\d\d:\d\d)/g)];
    const out = { credits: [], big: 0, rows: heads.length, gaps: 0, from: null, to: null };
    let prev = null;
    heads.forEach((h, i) => {
      const at = iso(h[1], h[2]), body = s.slice(h.index + h[0].length, i + 1 < heads.length ? heads[i + 1].index : undefined);
      if (!out.from || at < out.from) out.from = at;
      if (!out.to || at > out.to) out.to = at;
      const cr = body.match(/UPI-CR-(\d{12})-(.*?)\1([\d,]+\.\d\d)([\d,]+\.\d\d)([\d,]+\.\d\d)/);
      const tail = body.match(/[\d,]*\.\d\d([\d,]+\.\d\d)([\d,]+\.\d\d)/), bal = cr ? num(cr[5]) : tail ? num(tail[2]) : null;
      if (cr) {
        const amount = num(cr[4]);
        if (prev != null && Math.abs(prev + amount - bal) > 0.01) out.gaps++;
        if (amount > limit) out.big++;
        else {
          const r = raw.match(new RegExp("UPI-CR-\\s?" + cr[1] + "-\\s?([^-]{2,60})-"));
          out.credits.push({ utr: cr[1], at, amount, payer: (r ? r[1] : cr[2].split("-")[0]).trim().replace(/(?<=[A-Z])(UBIN|HDFC|SBIN|KVBL|UTIB|ICIC|YESB|CNRB|IOBA|KKBK|IDFB|BARB)$/, "") });
        }
      } else if (/(IMPS|NEFT|RTGS)/.test(body) && tail && num(tail[1]) > 0) out.big++;
      if (bal != null) prev = bal;
    });
    return out;
  }

  const norm = s => String(s || "").normalize("NFKD").toLowerCase().replace(/[^a-z]/g, "");
  function fuzzyIn(needle, hay) {            // smallest number of typos for needle to appear inside hay
    let p = new Array(hay.length + 1).fill(0);
    for (let i = 1; i <= needle.length; i++) {
      const c = [i];
      for (let j = 1; j <= hay.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (needle[i - 1] === hay[j - 1] ? 0 : 1));
      p = c;
    }
    return Math.min(...p);
  }
  function sameName(order, payer, loose) {
    const h = norm(payer);
    return String(order || "").split(/\s+/).map(norm).filter(w => w.length >= 3).some(w => fuzzyIn(w, h) <= (w.length >= 8 ? 2 : w.length >= (loose ? 4 : 5) ? 1 : 0));
  }

  const day = t => new Date(new Date(t).getTime() + 19800000).toISOString().slice(0, 10);
  const mins = (c, o) => (new Date(c.at) - new Date(o.at)) / 60000;

  /* orders: {id, at, name, total, method, paid, paid_upi, paid_cash, status, why}. credits: {utr, at, amount, payer, order_ids, how, label} */
  function match(orders, credits, from, to) {
    const inRange = t => new Date(t) >= new Date(from) && new Date(t) <= new Date(to);
    const want = o => o.paid_upi > 0 ? o.paid_upi : o.total;
    const pool = orders.filter(o => o.status !== "cancelled" && o.why !== "on the house" && !(o.paid_cash > 0 && !(o.paid_upi > 0)));
    const taken = new Set(credits.filter(c => c.how || c.label).flatMap(c => c.order_ids || []));
    const free = new Set(credits.filter(c => !c.how && !c.label));
    const links = [];
    const near = (c, o, early, late) => day(c.at) === day(o.at) && mins(c, o) >= -early && mins(c, o) <= late;
    const take = (cs, os, how) => { cs.forEach(c => { free.delete(c); links.push({ utr: c.utr, order_ids: os.map(o => o.id), how, label: "" }); }); os.forEach(o => taken.add(o.id)); };
    const run = (make, how) => {               // best pairs first, each payment and order used once
      const found = [];
      for (const c of free) make(c, pool.filter(o => !taken.has(o.id)), (cs, os, cost) => found.push({ cs, os, cost }));
      found.sort((a, b) => a.cost - b.cost).forEach(f => { if (f.cs.every(c => free.has(c)) && f.os.every(o => !taken.has(o.id))) take(f.cs, f.os, typeof how === "function" ? how(f) : how); });
    };
    const gap = (c, os) => Math.abs(c.amount - os.reduce((t, o) => t + want(o), 0));
    const cash = o => o.method === "upi" ? 0 : 15;
    // 0. staff typed the last 4 digits of the upi reference
    run((c, os, add) => os.forEach(o => { if (o.ref4 && c.utr.endsWith(o.ref4) && day(c.at) === day(o.at) && gap(c, [o]) <= Math.max(20, want(o) * .5)) add([c], [o], gap(c, [o])); }), f => f.cost <= 3 ? "auto" : "check");
    // 1. right amount, right name
    run((c, os, add) => os.forEach(o => { if (gap(c, [o]) <= 3 && near(c, o, 45, 300) && sameName(o.name, c.payer)) add([c], [o], Math.abs(mins(c, o)) + gap(c, [o])); }), "auto");
    // 2. one payment for several orders under one name
    run((c, os, add) => { const by = {}; os.filter(o => near(c, o, 45, 300)).forEach(o => (by[norm(o.name)] = by[norm(o.name)] || []).push(o));
      Object.values(by).forEach(g => { for (let a = 0; a < g.length; a++) for (let b = a + 1; b < g.length; b++) { if (gap(c, [g[a], g[b]]) <= 3) add([c], [g[a], g[b]], Math.abs(mins(c, g[b])));
        for (let d = b + 1; d < g.length; d++) if (gap(c, [g[a], g[b], g[d]]) <= 3) add([c], [g[a], g[b], g[d]], Math.abs(mins(c, g[d]))); } }); }, "auto");
    // 3. right amount, close in time, different name on the bank account
    run((c, os, add) => os.forEach(o => { if (gap(c, [o]) <= 3 && near(c, o, 25, 60)) add([c], [o], Math.abs(mins(c, o)) + gap(c, [o]) * 2 + cash(o)); }), "auto");
    // 4. two payments for one order
    run((c, os, add) => { for (const c2 of free) if (c2 !== c && c.utr < c2.utr) os.forEach(o => { if (Math.abs(c.amount + c2.amount - want(o)) <= 3 && near(c, o, 50, 90) && near(c2, o, 50, 90)) add([c, c2], [o], Math.abs(mins(c, o)) + Math.abs(mins(c2, o))); }); }, "check");
    // 5. right name, wrong amount
    run((c, os, add) => os.forEach(o => { if (near(c, o, 30, 90) && sameName(o.name, c.payer) && gap(c, [o]) <= want(o) * .4) add([c], [o], gap(c, [o])); }), "check");
    run((c, os, add) => os.forEach(o => { if (near(c, o, 30, 75) && sameName(o.name, c.payer, true) && gap(c, [o]) <= want(o) * .12) add([c], [o], gap(c, [o])); }), "check");
    run((c, os, add) => { for (let a = 0; a < os.length; a++) for (let b = a + 1; b < os.length; b++) if (norm(os[a].name) === norm(os[b].name) && near(c, os[b], 10, 60) && near(c, os[a], 10, 180) && gap(c, [os[a], os[b]]) <= c.amount * .05) add([c], [os[a], os[b]], gap(c, [os[a], os[b]])); }, "check");
    // 6. two orders, different names, one payment
    run((c, os, add) => { const n = os.filter(o => near(c, o, 30, 150)); for (let a = 0; a < n.length; a++) for (let b = a + 1; b < n.length; b++) if (gap(c, [n[a], n[b]]) <= 2 && Math.abs(mins(n[a], n[b])) <= 20) add([c], [n[a], n[b]], Math.abs(mins(c, n[b]))); }, "check");
    // 7. right amount, but hours apart or a few rupees out
    run((c, os, add) => os.forEach(o => { const g = gap(c, [o]); if ((g <= 3 && near(c, o, 100, 300)) || (g <= 10 && near(c, o, 20, 45))) add([c], [o], Math.abs(mins(c, o)) + g * 5 + cash(o)); }), "check");
    const missing = pool.filter(o => inRange(o.at) && !taken.has(o.id) && (o.paid_upi > 0 || (o.method === "upi" && !o.paid_cash && !o.why)));
    return { links, missing };
  }
  root.Statement = { parse, match, sameName };
})(typeof window === "undefined" ? module.exports : window);
