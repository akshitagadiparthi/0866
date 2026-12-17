/* small spends and the cash drawer. Spends.mount(element, { pin, role, label, drawer }) */
window.Spends = (() => {
  const { esc, rs, rpc, toast, sheet, chips, shrink } = window.Desk;
  const DAILY = ["staff food & water", "groceries", "coffee & milk", "packaging", "cleaning", "transport", "repairs", "other"];
  const BOSS = ["salaries", "rent", "bills", "marketing & events", "stock to sell"];
  const SETUP = ["equipment", "furniture", "renovation", "licences", "opening stock"];
  const FROM = { drawer: "cash drawer", pocket: "own money", upi: "upi", card: "card" };
  const when = t => new Date(t).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }).toLowerCase();

  function mount(el, me) {
    const boss = me.role !== "staff"; let photo = null, data = { spends: [], people: [] };
    el.innerHTML = `
      <div class="sp-card"><h3>add a spend</h3><div class="d-chips" data-x="quick"></div>
        <label class="d-l" for="spAmt">how much?</label><div class="sp-amt"><span>₹</span><input class="d-in d-money" id="spAmt" inputmode="decimal" autocomplete="off" placeholder="15"></div>
        <label class="d-l" for="spItem">what was it?</label><input class="d-in" id="spItem" maxlength="120" autocomplete="off" placeholder="water bottle">
        <span class="d-l">what for?</span><div data-x="cat"></div>
        <span class="d-l">paid with</span><div data-x="from"></div>
        <label class="d-l" for="spWho">who bought it?</label><div data-x="who"></div><input class="d-in" id="spWho" maxlength="40" autocomplete="off" placeholder="name">
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin:14px 0"><label class="d-b soft" style="display:inline-flex;align-items:center;min-height:48px"><span data-x="ptext">+ photo of the bill (optional)</span><input type="file" accept="image/*" hidden data-x="photo"></label>
        <label class="d-b soft" style="display:inline-flex;align-items:center;gap:8px;min-height:48px">bought on <input type="date" data-x="date" style="font:inherit;border:0;background:none;color:inherit"></label></div>
        <button class="d-b dark" data-x="save" style="width:100%">save spend</button><p class="d-err" data-x="err" role="alert"></p></div>
      ${me.drawer ? `<div class="sp-card" data-x="drawer"></div>` : ""}
      ${boss ? `<div class="sp-card" data-x="owed"></div>` : ""}
      <div class="sp-card"><h3>last 7 days</h3><div data-x="list"></div></div>`;
    const x = n => el.querySelector(`[data-x="${n}"]`), amt = el.querySelector("#spAmt"), item = el.querySelector("#spItem"), who = el.querySelector("#spWho");
    const cat = chips(x("cat"), boss ? [...DAILY, ...BOSS, ...SETUP] : DAILY, DAILY[0]);
    const from = chips(x("from"), (boss ? ["drawer", "pocket", "upi", "card"] : ["drawer", "pocket"]).map(v => ({ v, t: FROM[v] })), me.drawer ? "drawer" : "pocket");
    const today = () => new Date(Date.now() + 19800000).toISOString().slice(0, 10);
    x("date").value = x("date").max = today();
    x("photo").onchange = async e => { const f = e.target.files[0]; if (!f) return; try { photo = await shrink(f); x("ptext").textContent = "photo added ✓"; } catch { x("err").textContent = "couldn't read that photo"; } };
    x("save").onclick = async () => {
      const b = x("save"); x("err").textContent = ""; b.disabled = true;
      try {
        const n = parseFloat(amt.value.replace(/,/g, ""));
        if (!n) throw new Error("how much was it?");
        await rpc("spend_add", { p_pin: me.pin(), p_item: item.value, p_amount: n, p_category: cat.get(), p_paid_from: from.get(), p_bought_by: who.value, p_spent_on: x("date").value || null, p_photo: photo });
        toast(`saved ${rs(n)} · ${item.value}`); amt.value = item.value = ""; photo = null; x("photo").value = ""; x("ptext").textContent = "+ photo of the bill (optional)"; x("date").value = today(); load();
      } catch (e) { x("err").textContent = e.message; }
      b.disabled = false;
    };
    async function load() {
      try { data = await rpc("spend_list", { p_pin: me.pin(), p_days: 7 }); } catch (e) { x("list").innerHTML = `<p class="quiet">${esc(e.message)}</p>`; return; }
      const seen = {}; data.spends.forEach(s => { const k = s.item.toLowerCase() + s.amount; (seen[k] = seen[k] || { s, n: 0 }).n++; });
      const quick = Object.values(seen).filter(q => q.n > 1).sort((a, b) => b.n - a.n).slice(0, 5).map(q => q.s);
      x("quick").innerHTML = quick.map((s, i) => `<button type="button" data-q="${i}">${esc(s.item)} ${rs(s.amount)}</button>`).join("");
      x("quick").onclick = e => { const b = e.target.closest("[data-q]"); if (!b) return; const s = quick[+b.dataset.q]; amt.value = s.amount; item.value = s.item; cat.set(s.category); from.set(s.paid_from); who.value = s.bought_by; };
      chips(x("who"), data.people.slice(0, 5), null, v => who.value = v);
      x("list").innerHTML = data.spends.map(s => `<div class="sp-row"><div><p>${esc(s.item)}</p><small>${esc(s.category)} · ${FROM[s.paid_from]}${s.bought_by ? ` · ${esc(s.bought_by)}` : ""} · ${when(s.created_at)}${s.paid_back_at ? " · paid back ✓" : ""}</small>${s.has_photo ? `<button data-ph="${s.id}">see bill</button> ` : ""}${boss || s.by_label === me.label ? `<button data-rm="${s.id}">remove</button>` : ""}</div><b>${rs(s.amount)}</b></div>`).join("") || `<p class="quiet">nothing yet.</p>`;
      if (boss) { const o = data.owed || []; x("owed").innerHTML = `<h3>to pay back</h3>` + (o.map((p, i) => `<div class="sp-row"><div><p>${esc(p.who)}</p><small>${p.n} thing${p.n > 1 ? "s" : ""} bought with own money</small><button data-back="${i}">mark as paid back</button></div><b>${rs(p.amount)}</b></div>`).join("") || `<p class="quiet">no one is owed anything.</p>`); }
      if (me.drawer) drawer();
    }
    async function drawer() {
      const d = await rpc("drawer_state", { p_pin: me.pin() }).catch(() => null), s = d && d.state; if (!s) return;
      x("drawer").innerHTML = `<h3>cash drawer</h3><p class="d-sub">${s.counted_at ? `last counted ${when(s.counted_at)} by ${esc(s.counted_by)}.` : "not counted yet. count it once to start."}${boss && s.expected != null ? ` there should be <b>${rs(s.expected)}</b> in it now.` : ""}</p>
        <div class="d-big two"><button class="d-b dark" data-dr="count">count the drawer</button><button class="d-b" data-dr="taken">cash taken out</button></div><button class="d-b soft" data-dr="added" style="width:100%">cash put in (change)</button>
        ${boss && d.log.length ? d.log.slice(0, 8).map(l => `<div class="sp-row"><div><p>${{ count: "counted", taken: "taken out", added: "put in" }[l.kind]}${l.kind === "count" && l.expected != null ? (+l.amount === +l.expected ? " · matches ✓" : ` · ${l.amount < l.expected ? "short" : "extra"} ${rs(Math.abs(l.amount - l.expected))}`) : ""}</p><small>${esc(l.by_label)} · ${when(l.at)}${l.note ? ` · ${esc(l.note)}` : ""}</small></div><b>${rs(l.amount)}</b></div>`).join("") : ""}`;
    }
    el.onclick = e => {
      const t = e.target.closest("button"); if (!t) return;
      if (t.dataset.ph) { const b = sheet("the bill", "", `<p class="quiet">loading…</p>`); rpc("spend_photo", { p_pin: me.pin(), p_id: t.dataset.ph }).then(i => b.querySelector(".quiet").outerHTML = `<img class="sp-photo" src="${esc(i)}" alt="photo of the bill">`).catch(er => b.err(er.message)); }
      if (t.dataset.rm) { const b = sheet("remove this spend?", "it stays in the records as removed.", `<div class="d-big"><button class="d-b warn">yes, remove it</button></div>`); b.querySelector(".warn").onclick = ev => b.run(ev.target, async () => { await rpc("spend_remove", { p_pin: me.pin(), p_id: t.dataset.rm }); load(); }); }
      if (t.dataset.back) { const p = data.owed[+t.dataset.back], b = sheet(`pay back ${p.who}`, `${rs(p.amount)}. how are you paying them?`, `<div class="d-big two"><button class="d-b" data-v="drawer">cash from the drawer</button><button class="d-b" data-v="upi">upi</button></div>`);
        b.querySelectorAll("[data-v]").forEach(k => k.onclick = () => b.run(k, async () => { await rpc("spend_payback", { p_pin: me.pin(), p_who: p.who, p_from: k.dataset.v }); toast("marked as paid back"); load(); })); }
      if (t.dataset.dr) { const k = t.dataset.dr, T = { count: ["count the drawer", "count all the notes and coins, then type the total."], taken: ["cash taken out", "for example when akshita collects the day's cash."], added: ["cash put in", "for example change for the drawer."] }[k];
        const b = sheet(T[0], T[1], `<label class="d-l" for="drA">amount</label><div class="sp-amt"><span>₹</span><input class="d-in d-money" id="drA" inputmode="decimal" autocomplete="off"></div>${k === "count" ? "" : `<label class="d-l" for="drN">${k === "taken" ? "who took it?" : "note"}</label><input class="d-in" id="drN" maxlength="100">`}<div class="d-big"><button class="d-b dark" data-ok>save</button></div>`);
        b.querySelector("#drA").focus();
        b.querySelector("[data-ok]").onclick = ev => b.run(ev.target, async () => { const n = parseFloat(b.querySelector("#drA").value.replace(/,/g, "")); if (isNaN(n)) throw new Error("type the amount");
          const note = k === "count" ? "" : b.querySelector("#drN").value.trim(); if (k === "taken" && !note) throw new Error("who took it?");
          const r = await rpc("drawer_add", { p_pin: me.pin(), p_kind: k, p_amount: n, p_note: note });
          toast(k !== "count" ? "saved" : r.diff == null ? "saved. counting starts from here" : +r.diff === 0 ? "matches exactly ✓" : `${r.diff < 0 ? "short" : "extra"} ${rs(Math.abs(r.diff))}`); load(); }); }
    };
    load(); return { load };
  }
  return { mount, DAILY, BOSS, SETUP, FROM };
})();
