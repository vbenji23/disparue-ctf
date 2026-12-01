/* =========================================================
   DISPARUE — moteur du CTF (navigateur, outils, flags)
   ========================================================= */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------------- SHA-256 (pur JS, marche aussi en file://) ---------------- */
  function sha256(str) {
    const K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    const bytes = new TextEncoder().encode(str);
    const l = bytes.length, nb = ((l + 9 + 63) >> 6) << 6;
    const m = new Uint8Array(nb); m.set(bytes); m[l] = 0x80;
    const dv = new DataView(m.buffer); dv.setUint32(nb - 4, l * 8); dv.setUint32(nb - 8, Math.floor(l / 0x20000000));
    let h = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    const w = new Uint32Array(64), r = (x, n) => (x >>> n) | (x << (32 - n));
    for (let o = 0; o < nb; o += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
      for (let i = 16; i < 64; i++) {
        const s0 = r(w[i-15], 7) ^ r(w[i-15], 18) ^ (w[i-15] >>> 3), s1 = r(w[i-2], 17) ^ r(w[i-2], 19) ^ (w[i-2] >>> 10);
        w[i] = (w[i-16] + s0 + w[i-7] + s1) | 0;
      }
      let [a, b, c, d, e, f, g, hh] = h;
      for (let i = 0; i < 64; i++) {
        const t1 = (hh + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
        const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      h = h.map((v, i) => (v + [a, b, c, d, e, f, g, hh][i]) | 0);
    }
    return h.map(v => (v >>> 0).toString(16).padStart(8, "0")).join("");
  }

  /* ---------------- Sauvegarde ---------------- */
  const KEY = "disparue_ctf_v1";
  let state = { solved: [], seen: [] };
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) state = Object.assign(state, s); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };

  /* ---------------- Onglets ---------------- */
  function showTab(name) {
    $$(".tabs button").forEach(b => b.classList.toggle("active", b.dataset.tab === name));
    $$(".tab").forEach(t => t.classList.toggle("active", t.id === "tab-" + name));
    if (name === "outils") refreshImageLists();
  }
  $$(".tabs button").forEach(b => b.addEventListener("click", () => showTab(b.dataset.tab)));
  $$("[data-goto]").forEach(b => b.addEventListener("click", () => showTab(b.dataset.goto)));

  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2600);
  }

  /* =================== NAVIGATEUR =================== */
  const HOME = "cherche.fic";
  const BOOKMARKS = [["🔍 Cherche", "cherche.fic"], ["📷 Pixagram — luna.wanders", "pixagram.fic/luna.wanders"], ["🗺️ CartoLibre", "cartolibre.fic"]];
  let hist = [], pos = -1, srcMode = false, lastHtml = "";

  $("#bookmarks").innerHTML = BOOKMARKS.map(([n, u]) => `<a data-href="${u}">${n}</a>`).join("");

  function resolve(raw) {
    let url = cleanUrl(raw).replace(/\/@/g, "/");
    let [path, qs] = url.split("?");
    path = path.replace(/\/+$/, "");
    const q = new URLSearchParams(qs || "");
    if (PAGES[path]) return { title: PAGES[path].title, html: PAGES[path].render(q), page: PAGES[path] };
    let m = path.match(/^cartolibre\.fic\/lieu\/([a-z0-9-]+)$/);
    if (m && PLACES.some(p => p.id === m[1])) return { title: "CartoLibre", html: PAGES["cartolibre.fic"].render(q, m[1]) };
    m = path.match(/^archivum\.fic\/web\/(\d{8})\/(.+)$/);
    if (m && ARCHIVE[m[2]] && ARCHIVE[m[2]][m[1]]) {
      const d = m[1];
      const banner = `<div class="s-arch"><div class="banner">📸 <b>ARCHIVUM</b> — capture de <code>${esc(m[2])}</code> du ${d.slice(6)}/${d.slice(4, 6)}/${d.slice(0, 4)} · <a data-href="archivum.fic/?url=${encodeURIComponent(m[2])}">autres captures</a></div><div class="frame">`;
      return { title: "Archivum — " + m[2], html: banner + ARCHIVE[m[2]][d]() + "</div></div>" };
    }
    const host = path.split("/")[0];
    const known = Object.keys(PAGES).some(k => k.split("/")[0] === host);
    if (known) return { title: "404", html: `<div class="err"><div class="big">404</div><h1>Page introuvable sur ${esc(host)}</h1><p>Vérifie l'adresse.</p></div>` };
    return { title: "Erreur", html: `<div class="err"><div class="big">🌐</div><h1>Ce site est inaccessible</h1><p>Impossible de trouver <b>${esc(host || raw)}</b>.<br>Vérifie l'orthographe, ou cherche-le sur ${`<a data-href="cherche.fic">cherche.fic</a>`}.</p></div>` };
  }

  function render(url) {
    const r = resolve(url);
    lastHtml = r.html;
    $("#nav-url").value = url;
    const page = $("#page");
    page.innerHTML = r.html;
    page.parentElement.scrollTop = 0;
    $("#source").textContent = r.html.trim();
    if (r.page && r.page.mount) r.page.mount(page, go);
    // images vues
    let added = false;
    $$("img", page).forEach(im => {
      const f = (im.getAttribute("src") || "").split("/").pop();
      if (f && !f.startsWith("avatar") && !state.seen.includes(f)) { state.seen.push(f); added = true; }
    });
    if (added) save();
  }
  function go(url) {
    url = cleanUrl(url) || HOME;
    hist = hist.slice(0, pos + 1); hist.push(url); pos = hist.length - 1;
    render(url);
  }
  $("#nav-form").addEventListener("submit", e => { e.preventDefault(); go($("#nav-url").value); });
  $("#nav-back").addEventListener("click", () => { if (pos > 0) render(hist[--pos]); });
  $("#nav-fwd").addEventListener("click", () => { if (pos < hist.length - 1) render(hist[++pos]); });
  $("#nav-home").addEventListener("click", () => go(HOME));
  $("#nav-src").addEventListener("click", () => {
    srcMode = !srcMode;
    $("#nav-src").classList.toggle("on", srcMode);
    $("#page").classList.toggle("hidden", srcMode);
    $("#source").classList.toggle("hidden", !srcMode);
  });

  // liens internes + formulaires des faux sites
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-href]");
    if (!a) return;
    e.preventDefault();
    showTab("navigateur");
    if (srcMode) $("#nav-src").click();
    go(a.dataset.href);
  });
  $("#page").addEventListener("submit", e => {
    const f = e.target.closest("form[data-go]");
    if (!f) return;
    e.preventDefault();
    const v = f.querySelector("input").value;
    go(f.dataset.go + encodeURIComponent(v));
  });

  go(HOME);

  /* =================== OUTILS =================== */
  function refreshImageLists() {
    const opts = state.seen.length
      ? state.seen.map(f => `<option value="${f}">${f}</option>`).join("")
      : `<option value="">(aucune image vue pour l'instant)</option>`;
    ["#exif-select", "#rev-select"].forEach(s => { const el = $(s), v = el.value; el.innerHTML = opts; if (state.seen.includes(v)) el.value = v; });
  }

  /* ---- Lecteur EXIF ---- */
  const TAGS = {
    0x010e: "Description de l'image", 0x010f: "Fabricant", 0x0110: "Modèle", 0x0131: "Logiciel", 0x0132: "Date de modification",
    0x013b: "Auteur (Artist)", 0x8298: "Copyright", 0x9003: "Date de prise de vue", 0x9286: "Commentaire (UserComment)",
    0xa430: "Propriétaire de l'appareil", 0xa431: "N° de série du boîtier",
  };
  function parseExif(buf) {
    const dv = new DataView(buf);
    if (dv.getUint16(0) !== 0xffd8) throw new Error("Ce n'est pas un fichier JPEG.");
    let off = 2;
    while (off < dv.byteLength) {
      const marker = dv.getUint16(off), size = dv.getUint16(off + 2);
      if (marker === 0xffe1 && dv.getUint32(off + 4) === 0x45786966) return readTiff(dv, off + 10);
      if ((marker & 0xff00) !== 0xff00 || marker === 0xffda) break;
      off += 2 + size;
    }
    return null;
  }
  function readTiff(dv, start) {
    const le = dv.getUint16(start) === 0x4949;
    const u16 = o => dv.getUint16(start + o, le), u32 = o => dv.getUint32(start + o, le);
    const out = {}, gps = {};
    const val = (type, count, o) => {
      const sizes = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 10: 8 };
      const len = (sizes[type] || 1) * count;
      const p = len > 4 ? u32(o) : o;
      if (type === 2 || type === 7) {
        let s = ""; for (let i = 0; i < count; i++) { const c = dv.getUint8(start + p + i); s += String.fromCharCode(c); }
        if (type === 7 && /^(ASCII|UNICODE)/.test(s)) s = s.slice(8);
        return decodeURIComponent(escape(s.replace(/\0+$/, ""))).trim();
      }
      if (type === 3) return u16(p);
      if (type === 4) return u32(p);
      if (type === 5 || type === 10) { const a = []; for (let i = 0; i < count; i++) a.push(u32(p + i * 8) / u32(p + i * 8 + 4)); return a; }
      return null;
    };
    const ifd = (o, target, cb) => {
      const n = u16(o);
      for (let i = 0; i < n; i++) {
        const e = o + 2 + i * 12, tag = u16(e), type = u16(e + 2), count = u32(e + 4);
        if (cb && cb(tag, u32(e + 8))) continue;
        try { target[tag] = val(type, count, e + 8); } catch (err) {}
      }
    };
    let exifPtr = 0, gpsPtr = 0;
    ifd(u32(4), out, (tag, v) => { if (tag === 0x8769) { exifPtr = v; return true; } if (tag === 0x8825) { gpsPtr = v; return true; } });
    if (exifPtr) ifd(exifPtr, out);
    if (gpsPtr) ifd(gpsPtr, gps);
    return { out, gps };
  }
  function showExif(buf, name) {
    const box = $("#exif-out");
    try {
      const r = parseExif(buf);
      if (!r) { box.innerHTML = `<b>${esc(name)}</b> : aucune métadonnée EXIF. La plateforme les a probablement supprimées.`; return; }
      let rows = Object.keys(r.out).map(Number).filter(t => TAGS[t]).map(t => `<tr><td>${TAGS[t]}</td><td>${esc(r.out[t])}</td></tr>`).join("");
      if (r.gps[2] && r.gps[4]) {
        const dmsTxt = (a, ref) => `${a[0]}°${a[1]}'${a[2].toFixed(2)}"${ref}`;
        const dec = (a, ref) => (a[0] + a[1] / 60 + a[2] / 3600) * (/[SW]/.test(ref) ? -1 : 1);
        const la = dec(r.gps[2], r.gps[1]), lo = dec(r.gps[4], r.gps[3]);
        rows += `<tr><td>GPS (DMS)</td><td>${dmsTxt(r.gps[2], r.gps[1])} ${dmsTxt(r.gps[4], r.gps[3])}</td></tr>
<tr><td>GPS (décimal)</td><td>${la.toFixed(5)}, ${lo.toFixed(5)} → <a data-href="cartolibre.fic/?q=${la.toFixed(5)}, ${lo.toFixed(5)}">ouvrir dans CartoLibre</a></td></tr>`;
      }
      box.innerHTML = `<b>${esc(name)}</b><table>${rows || "<tr><td colspan=2>EXIF présent mais vide.</td></tr>"}</table>`;
    } catch (e) { box.textContent = "Erreur : " + e.message; }
  }
  $("#exif-run").addEventListener("click", async () => {
    const f = $("#exif-select").value;
    if (!f) return;
    try { const res = await fetch("img/" + f); showExif(await res.arrayBuffer(), f); }
    catch (e) { $("#exif-out").innerHTML = "Impossible de lire le fichier depuis le site (ouvert en <code>file://</code> ?). Télécharge l'image et importe-la ci-dessous."; }
  });
  $("#exif-file").addEventListener("change", e => {
    const file = e.target.files[0]; if (!file) return;
    const fr = new FileReader(); fr.onload = () => showExif(fr.result, file.name); fr.readAsArrayBuffer(file);
  });

  /* ---- Recherche inversée ---- */
  $("#rev-run").addEventListener("click", () => {
    const f = $("#rev-select").value; if (!f) return;
    const hits = REVERSE[f] || [];
    $("#rev-out").innerHTML = `<b>${esc(f)}</b><br>` + (hits.length
      ? hits.map(([u, t]) => `• <a data-href="${u}">${esc(t)}</a><br><small style="color:#8fa0bb">${u}</small>`).join("<br>")
      : "Aucune autre correspondance trouvée sur le web indexé.");
  });

  /* ---- Décodeur ---- */
  $$("[data-dec]").forEach(b => b.addEventListener("click", () => {
    const s = $("#dec-in").value.trim(); let r = "";
    try {
      if (b.dataset.dec === "b64") r = decodeURIComponent(escape(atob(s.replace(/\s+/g, ""))));
      if (b.dataset.dec === "rot13") r = s.replace(/[a-z]/gi, c => String.fromCharCode((c <= "Z" ? 90 : 122) >= (c = c.charCodeAt(0) + 13) ? c : c - 26));
      if (b.dataset.dec === "hex") r = s.replace(/[^0-9a-f]/gi, "").match(/../g).map(h => String.fromCharCode(parseInt(h, 16))).join("");
      if (b.dataset.dec === "url") r = decodeURIComponent(s);
    } catch (e) { r = "⚠️ Impossible de décoder avec cette méthode."; }
    $("#dec-out").textContent = r;
  }));

  /* ---- QR ---- */
  $("#qr-file").addEventListener("change", async e => {
    const file = e.target.files[0], out = $("#qr-out"); if (!file) return;
    if (!("BarcodeDetector" in window)) { out.innerHTML = "Ton navigateur ne sait pas lire les QR codes (essaie Chrome ou Edge), ou scanne l'écran avec l'appareil photo de ton téléphone."; return; }
    try {
      const bmp = await createImageBitmap(file);
      const codes = await new BarcodeDetector({ formats: ["qr_code"] }).detect(bmp);
      out.innerHTML = codes.length ? codes.map(c => `Contenu : <code>${esc(c.rawValue)}</code>`).join("<br>") : "Aucun QR code détecté. Essaie de recadrer l'image.";
    } catch (err) { out.textContent = "Erreur de lecture : " + err.message; }
  });

  /* =================== DÉFIS =================== */
  function renderChallenges() {
    $("#challenges").innerHTML = CHALLENGES.map((c, i) => {
      const done = state.solved.includes(i + 1);
      return `<div class="ch ${done ? "done" : ""}"><div class="num">Défi ${i + 1}</div><span class="pts">${c.p} pts</span>
<h3>${c.t}</h3><span class="cat">${c.c}</span>${done ? '<span class="check">✔ résolu</span>' : ""}
<p>${c.d}</p><details><summary>Indice</summary>${c.h}</details></div>`;
    }).join("");
    const pts = state.solved.reduce((s, n) => s + CHALLENGES[n - 1].p, 0);
    const total = CHALLENGES.reduce((s, c) => s + c.p, 0);
    $("#score").textContent = pts; $("#count").textContent = state.solved.length;
    $("#progress-bar").style.width = (pts / total * 100) + "%";
  }
  function solve(n) {
    if (state.solved.includes(n)) return false;
    state.solved.push(n); save(); renderChallenges(); return true;
  }
  $("#flag-form").addEventListener("submit", e => {
    e.preventDefault();
    const v = $("#flag-input").value.trim(), msg = $("#flag-msg");
    const idx = HASHES.indexOf(sha256(v));
    if (idx === -1) { msg.className = "flag-msg bad"; msg.textContent = "✘ Ce flag n'est pas valide."; return; }
    const n = idx + 1;
    if (solve(n)) { msg.className = "flag-msg ok"; msg.textContent = `✔ Défi ${n} « ${CHALLENGES[idx].t} » résolu ! +${CHALLENGES[idx].p} pts`; toast("🚩 +" + CHALLENGES[idx].p + " points"); }
    else { msg.className = "flag-msg ok"; msg.textContent = "Déjà validé 👍"; }
    $("#flag-input").value = "";
  });

  $("#final-form").addEventListener("submit", e => {
    e.preventDefault();
    const words = norm($("#final-input").value).split(" ");
    const hs = new Set(words.map(sha256));
    const msg = $("#final-msg");
    if (!FINAL.need.every(h => hs.has(h))) {
      msg.className = "flag-msg bad";
      msg.textContent = FINAL.need.some(h => hs.has(h)) ? "Tu chauffes… il manque une partie de la réponse (le bâtiment ET l'endroit)." : "✘ Ce n'est pas là. Relis tes indices.";
      return;
    }
    const key = sha256(FINAL.need.join("|"));
    const bytes = atob(FINAL.cipher).split("").map(c => c.charCodeAt(0));
    const flag = bytes.map((b, i) => String.fromCharCode(b ^ parseInt(key.substr((i % 32) * 2, 2), 16))).join("");
    msg.className = "flag-msg";
    msg.innerHTML = `<div class="win"><b>📁 Dossier clos.</b><br>Léa est en sécurité à la maison du Guetteur, au pied du phare de Kerval, sur l'île où son grand-père était gardien.
Elle voulait simplement disparaître des réseaux quelques semaines. Mathis lui apporte des courses le samedi, et elle a prévu d'écrire à Camille début décembre.<br><br>
<b>Leçon :</b> un alt oublié, une photo pas nettoyée, un vieux pseudo, un mot de passe réutilisé… chaque petite trace suffit. Pense à la tienne.<br><br>
Flag final : <code>${esc(flag)}</code></div>`;
    if (sha256(flag) === HASHES[14] && solve(15)) toast("🏆 Dossier clos ! +300 points");
  });

  $("#reset").addEventListener("click", () => {
    const b = $("#reset");
    if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "Clique encore pour tout effacer"; setTimeout(() => { delete b.dataset.sure; b.textContent = "Réinitialiser ma progression"; }, 3000); return; }
    delete b.dataset.sure; b.textContent = "Réinitialiser ma progression";
    state = { solved: [], seen: [] }; save(); renderChallenges(); refreshImageLists();
  });

  renderChallenges();
  refreshImageLists();
})();
