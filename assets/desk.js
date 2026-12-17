/* shared by the counter, /petty and the dashboard */
window.Desk = (() => {
  const SB = "/sb";   // database calls go through 0866.in, because some indian internet providers block supabase.co
  const KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ6ZGd6ZmVwa2d3aXp2aHB2dXdlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI0MjYzMjYsImV4cCI6MjEwODAwMjMyNn0.e-LJedk3DSsBL6IiqaGtCgqgXMJWrK_BATcDvTlUjOo";
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rs = n => (n < 0 ? "−" : "") + "₹" + Math.abs(Number(n) || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });
  async function rpc(fn, args) {
    const r = await fetch(`${SB}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" }, body: JSON.stringify(args) });
    const t = await r.text(); let d; try { d = JSON.parse(t); } catch { d = t; }
    if (!r.ok) throw new Error(((d && d.message) || "network error").toLowerCase());
    return d;
  }
  let tt;
  function toast(m) { const t = document.getElementById("toast"); t.textContent = m; t.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 3200); }

  // a pop-up sheet. returns the box; box.close() shuts it
  function sheet(title, sub, html) {
    const w = document.createElement("div"); w.className = "d-sheet";
    w.innerHTML = `<div class="d-box" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="d-head"><h3>${esc(title)}</h3><button class="d-x" aria-label="close">×</button></div>${sub ? `<p class="d-sub">${sub}</p>` : ""}${html}<p class="d-err" role="alert"></p></div>`;
    document.body.append(w); const box = w.firstElementChild;
    box.close = () => w.remove();
    box.err = m => { box.querySelector(".d-err").textContent = m || ""; };
    w.querySelector(".d-x").onclick = box.close;
    w.addEventListener("pointerdown", e => { if (e.target === w) box.close(); });
    box.run = async (btn, fn) => { box.err(""); btn && (btn.disabled = true); try { const r = await fn(); box.close(); return r; } catch (e) { box.err(e.message); btn && (btn.disabled = false); } };
    return box;
  }
  // a row of choices where one is picked. get() gives the value
  function chips(el, list, value, onpick) {
    const draw = () => { el.innerHTML = list.map((x, i) => `<button type="button" data-i="${i}" aria-pressed="${(x.v ?? x) === value}">${esc(x.t ?? x)}</button>`).join(""); };
    el.className = "d-chips"; draw();
    el.onclick = e => { const b = e.target.closest("button"); if (!b) return; const x = list[+b.dataset.i]; value = x.v ?? x; draw(); onpick && onpick(value); };
    return { get: () => value, set: v => { value = v; draw(); } };
  }
  async function shrink(file) {   // phone photo to a small jpeg
    const img = await createImageBitmap(file); let w = 1100, q = .62, out;
    do { const k = Math.min(1, w / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = img.width * k; c.height = img.height * k;
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); out = c.toDataURL("image/jpeg", q); w *= .75; } while (out.length > 550000 && w > 300);
    return out;
  }

  /* the alarm: a loud two-tone sound, then the order read out, over and over until accepted.
     sound goes to whatever speaker the phone is connected to. */
  const Alarm = (() => {
    let audio, on = false, words = "", loop = 0;
    function wav() {
      const r = 22050, n = r * 2.1 | 0, b = new DataView(new ArrayBuffer(44 + n * 2)), s = (o, t) => [...t].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
      s(0, "RIFF"); b.setUint32(4, 36 + n * 2, true); s(8, "WAVEfmt "); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
      b.setUint32(24, r, true); b.setUint32(28, r * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); s(36, "data"); b.setUint32(40, n * 2, true);
      for (let i = 0; i < n; i++) { const t = i / r, p = t % .7, beep = p < .56, f = (p % .28) < .14 ? 1568 : 1046, x = 2 * Math.PI * f * t;
        const v = beep ? Math.tanh(2.6 * (Math.sin(x) + .45 * Math.sin(2 * x) + .25 * Math.sin(3 * x))) : 0;
        b.setInt16(44 + i * 2, v * 31000 * Math.min(1, (p % .14) * 200, (.14 - p % .14) * 200), true); }
      return URL.createObjectURL(new Blob([b], { type: "audio/wav" }));
    }
    const el = () => audio || (audio = Object.assign(new Audio(wav()), { preload: "auto" }));
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const aloud = () => { try { return localStorage.getItem("0866_aloud") !== "off"; } catch { return true; } };
    function unlock() {   // phones only allow sound after a tap
      try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch {}
      const a = el(); a.muted = true; a.play().then(() => { if (!on) a.pause(); a.currentTime = 0; a.muted = false; }).catch(() => { a.muted = false; });
      try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u); } catch {}
    }
    const beep = () => new Promise(res => { const a = el(); a.volume = 1; a.currentTime = 0; a.onended = res; a.play().catch(() => {}); setTimeout(res, 2500); if (navigator.vibrate) navigator.vibrate([500, 120, 500, 120, 500]); });
    const say = t => new Promise(res => {
      if (!aloud() || !window.speechSynthesis) return res();
      try { const u = new SpeechSynthesisUtterance(t), v = speechSynthesis.getVoices(); u.voice = v.find(x => /en[-_]IN/i.test(x.lang)) || v.find(x => /^en/i.test(x.lang)) || null; u.lang = u.voice ? u.voice.lang : "en-IN"; u.rate = .95; u.volume = 1;
        u.onend = u.onerror = res; speechSynthesis.cancel(); speechSynthesis.speak(u); setTimeout(res, 3500 + t.length * 95); } catch { res(); }
    });
    async function start(text) { words = text; if (on) return; on = true; const me = ++loop; while (on && me === loop) { await beep(); if (!on || me !== loop) break; await say(words); if (!on || me !== loop) break; await wait(700); } }
    function stop() { if (!on) return; on = false; loop++; try { el().pause(); speechSynthesis.cancel(); } catch {} if (navigator.vibrate) navigator.vibrate(0); }
    return { start, stop, unlock, once: async t => { await beep(); await say(t); }, get on() { return on; } };
  })();
  return { SB, KEY, esc, rs, rpc, toast, sheet, chips, shrink, Alarm };
})();
