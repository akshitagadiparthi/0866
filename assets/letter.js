/* the monthly letter: plain writing to html. ## heading, - list, **bold**, [words](https://link), ![what it shows](https://picture) */
(function (root) {
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const link = u => /^(https?:\/\/|mailto:|\/)[^\s"'<>]+$/.test(u) ? (u[0] === "/" ? "https://www.0866.in" + u : u) : "";
  function html(text, mail) {
    const st = (k, v) => mail ? ` style="${v}"` : "", P = "margin:0 0 18px;font:18px/1.65 Georgia,serif;color:#39180F";
    const inline = s => esc(s).replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (m, a, u) => link(u.replace(/&amp;/g, "&")) ? `<img src="${esc(link(u.replace(/&amp;/g, "&")))}" alt="${a}"${st("img", "display:block;width:100%;max-width:520px;height:auto;border-radius:10px")}>` : a)
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => link(u.replace(/&amp;/g, "&")) ? `<a href="${esc(link(u.replace(/&amp;/g, "&")))}"${st("a", "color:#6E1A14")}>${t}</a>` : t).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
    return String(text || "").replace(/\r/g, "").split(/\n\s*\n/).map(b => b.trim()).filter(Boolean).map(b => {
      if (/^## /.test(b)) { const [h, ...r] = b.split("\n"); return `<h2${st("h2", "margin:32px 0 10px;font:italic 500 30px/1.1 'Bodoni Moda',Didot,Georgia,serif;color:#39180F")}>${inline(h.slice(3))}</h2>` + (r.length ? html(r.join("\n"), mail) : ""); }
      if (b.split("\n").every(l => /^- /.test(l))) return `<ul${st("ul", "margin:0 0 18px;padding-left:22px;font:18px/1.65 Georgia,serif;color:#39180F")}>${b.split("\n").map(l => `<li>${inline(l.slice(2))}</li>`).join("")}</ul>`;
      return `<p${st("p", P)}>${b.split("\n").map(inline).join("<br>")}</p>`;
    }).join("\n");
  }
  const mail = l => `<!doctype html><html><body style="margin:0;background:#F1EADB"><div style="display:none;max-height:0;overflow:hidden">${esc(l.intro)}</div><div style="max-width:560px;margin:0 auto;padding:32px 22px">
<img src="https://www.0866.in/assets/img/logo.png" alt="0866°" width="150" style="display:block;margin:0 0 22px"><p style="margin:0 0 6px;font:700 12px Arial,sans-serif;letter-spacing:2px;color:#6E1A14">GATE 0866</p>
<h1 style="margin:0 0 10px;font:italic 500 42px/1.05 'Bodoni Moda',Didot,Georgia,serif;color:#39180F">${esc(l.title)}</h1><p style="margin:0 0 26px;font:italic 20px/1.5 Georgia,serif;color:#6B4A3E">${esc(l.intro)}</p>
${html(l.body, true)}
<p style="margin:34px 0 0;padding-top:16px;border-top:1px dashed #A8783A;font:14px/1.6 Georgia,serif;color:#6B4A3E">0866°, brindavan colony, sri ram nagar, off benz circle, vijayawada<br>you asked for this letter at the counter or on 0866.in. <a href="{{leave}}" style="color:#6B4A3E">stop getting it</a></p></div></body></html>`;
  const plain = l => `${l.title}\n\n${l.intro}\n\n${String(l.body || "").replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)").replace(/\*\*/g, "").replace(/^## /gm, "")}\n\n0866°, vijayawada\nstop getting this letter: {{leave}}`;
  root.Letter = { html, mail, plain, esc };
})(window);
