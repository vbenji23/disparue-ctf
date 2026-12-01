/* =========================================================
   DISPARUE — contenu du mini-internet fictif
   Tous les personnages, lieux et sites sont inventés.
   ========================================================= */

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const L = (url, txt) => `<a data-href="${url}">${txt || url}</a>`;
const flagbox = n => `<div style="margin:14px 0;padding:10px 14px;border:2px dashed #e8b04b;background:#fff8e6;color:#5a4200;font:600 14px ui-monospace,Menlo,monospace;border-radius:8px">🏁 ${F(n)}</div>`;
const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

/* ---------------------------------------------------------
   Pixagram
   --------------------------------------------------------- */
const PIX_LEA = [
  { img: "ferry.jpg", date: "14 novembre 2026", alt: "Un ferry blanc et bleu sur la mer, vu depuis le quai.",
    cap: "Cap sur l'inconnu 🌊 Pas de réseau pendant un moment, ne vous inquiétez pas 🤍",
    cm: [["m_verdier", "Bon vent 😉"], ["camille.mrl", "Tu vas où ??"], ["luna.wanders", "@camille.mrl je t'expliquerai 😘"], ["voyageuse_92", "On veut savoir où !!"]] },
  { img: "cafe.jpg", date: "12 novembre 2026", alt: "Une tasse de café sur une table en bois, devant une fenêtre donnant sur le port.",
    cap: "Dernier café avant le grand saut ☕ (photo en HD sur Chirp)",
    cm: [["m_verdier", "Le meilleur kouign-amann du port 😋"], ["lucas.trvl", "c'est quel café ?"], ["luna.wanders", "@lucas.trvl secret 🤫"]] },
  { img: "coucher_recadre.jpg", date: "10 novembre 2026", alt: "Coucher de soleil orange sur la mer.",
    cap: "Bientôt chez moi 🏠 📷 photo : @m_verdier",
    cm: [["camille.mrl", "chez toi ? t'habites à Port-Sablon 😅"], ["m_verdier", "🤫"]] },
  { img: "bureau.jpg", date: "3 novembre 2026", alt: "Un ordinateur portable couvert de stickers, dont un QR code.",
    cap: "Nouveau sticker sur le PC 👀 Il mène quelque part… mais c'est réservé aux amis proches 💚",
    cm: [["voyageuse_92", "j'ai scanné et ça marche pas 😭"], ["luna.wanders", "@voyageuse_92 normal, t'es pas dans la liste 😇"]] },
  { img: "plage.jpg", date: "20 octobre 2026", alt: "Plage de sable avec un parasol rouge. Note pour moi-même : " + F(2),
    cap: "Dernière baignade de la saison 🥶🌊",
    cm: [["camille.mrl", "t'es folle elle est gelée"]] },
  { img: "marche.jpg", date: "5 octobre 2026", alt: "Étals colorés d'un marché sous des auvents rayés.",
    cap: "Samedi = marché. Rien ne bat les fraises de la dame du fond ❤️", cm: [] },
  { img: "rando.jpg", date: "21 septembre 2026", alt: "Sentier de randonnée entre des collines vertes.",
    cap: "Les vieilles habitudes de randonneuse reviennent 🥾 #sentiers", cm: [["lucas.trvl", "magnifique"]] },
];

function pixPost(p, user, av) {
  const cms = p.cm.map(([u, t]) => `<div class="cm"><b>${L("pixagram.fic/" + u, u)}</b>${esc(t)}</div>`).join("");
  return `<div class="post">
  <div class="hd"><img src="img/${av}" alt="">${user}</div>
  <img src="img/${p.img}" alt="${esc(p.alt)}">
  <div class="bd"><b>${user}</b> ${esc(p.cap)}${cms}<div class="date">${p.date}</div></div>
</div>`;
}

function pixProfile(o) {
  return `<div class="s-pix">
<div class="ph">Pixagram</div>
<div class="prof">
  <img src="img/${o.av}" alt="Photo de profil de ${o.user}">
  <div>
    <h2>${o.user}</h2>
    <div class="stats"><span><b>${o.posts.length}</b> publications</span><span><b>${o.followers}</b> abonnés</span><span><b>${o.following}</b> abonnements</span></div>
    <div><b>${o.name}</b></div>
    <div class="bio">${o.bio}</div>
  </div>
</div>
<div class="feed">${o.posts.map(p => pixPost(p, o.user, o.av)).join("")}</div>
</div>`;
}

/* ---------------------------------------------------------
   Pages du mini-internet
   Chaque page : title + render() (+ mount() pour l'interactif)
   --------------------------------------------------------- */
const PAGES = {

  /* ---------------- moteur de recherche ---------------- */
  "cherche.fic": {
    title: "Cherche — le moteur de recherche",
    render(q) {
      const query = q.get("q") || "";
      let res = "";
      if (query) {
        const toks = norm(query).split(" ").filter(Boolean);
        const hits = SEARCH.filter(e => {
          const hay = " " + norm(e.title + " " + e.snip + " " + e.url + " " + e.kw) + " ";
          return toks.every(t => hay.includes(t));
        });
        res = hits.length
          ? `<p class="hint">${hits.length} résultat(s) pour « ${esc(query)} »</p>` + hits.map(e => `<div class="res"><div class="u">${e.url}</div>${L(e.url, esc(e.title))}<p>${esc(e.snip)}</p></div>`).join("")
          : `<p class="hint">Aucun résultat pour « ${esc(query)} ». Essaie d'autres mots-clés (nom, pseudo, lieu…).</p>`;
      } else {
        res = `<p class="hint">Astuce : cherche un nom, un pseudo, un lieu… ou un type de service (« carte », « archive web », « pseudo », « fuite de données »).</p>`;
      }
      return `<div class="s-search">
<div class="logo"><span>C</span><span>h</span><span>e</span><span>r</span><span>c</span><span>h</span>e</div>
<form data-go="cherche.fic/?q="><input name="q" value="${esc(query)}" placeholder="Rechercher sur le web fictif"><button>🔍</button></form>
${res}</div>`;
    }
  },

  /* ---------------- Pixagram ---------------- */
  "pixagram.fic": {
    title: "Pixagram",
    render: () => `<div class="s-pix"><div class="ph">Pixagram</div><div class="err"><h1>Connecte-toi pour voir le fil d'actualité.</h1><p>Les profils publics restent accessibles par leur adresse : <code>pixagram.fic/nom_du_compte</code></p></div></div>`
  },
  "pixagram.fic/luna.wanders": {
    title: "Léa ✈️ (@luna.wanders) • Pixagram",
    render: () => pixProfile({
      user: "luna.wanders", av: "avatar_lea.jpg", name: "Léa ✈️", followers: "87,4 k", following: "312",
      bio: "Voyages lents & bons cafés ☕\nPort-Sablon 🌊\nAussi sur Chirp : @lunawanders",
      posts: PIX_LEA
    })
  },
  "pixagram.fic/luna.wanders/amis-proches": {
    title: "Story — Amis proches • Pixagram",
    render: () => `<div class="s-pix"><div class="ph">Pixagram</div>
<div class="story">
  <div class="cf">★ AMIS PROCHES · 3 personnes</div>
  <p>Si vous voyez ça : je vais bien 🤍</p>
  <p>Je pars au calme quelques semaines, là où papy m'emmenait. Pas de réseau, pas de notifs.</p>
  <p>Ne dites rien sur internet, je préviendrai Camille moi-même.</p>
  <p style="font-size:13px;opacity:.85;margin-top:40px">${F(14)}</p>
</div></div>`
  },
  "pixagram.fic/m_verdier": {
    title: "Mathis Verdier (@m_verdier) • Pixagram",
    render: () => pixProfile({
      user: "m_verdier", av: "avatar_mathis.jpg", name: "Mathis Verdier", followers: "2 108", following: "540",
      bio: "📷 Photographe · Port-Sablon\nPortfolio : objectif-mathis.fic\nChirp : @mverdier_photo",
      posts: [
        { img: "marche.jpg", date: "6 octobre 2026", alt: "Marché coloré.", cap: "Le marché du samedi, toujours aussi photogénique.", cm: [["luna.wanders", "on était au même endroit 😂"]] },
        { img: "rando.jpg", date: "22 septembre 2026", alt: "Sentier.", cap: "Sortie rando avec une vieille amie d'enfance 🥾", cm: [["luna.wanders", "vieille toi-même 🙄"]] },
      ]
    })
  },
  "pixagram.fic/camille.mrl": {
    title: "Camille (@camille.mrl) • Pixagram",
    render: () => pixProfile({
      user: "camille.mrl", av: "avatar_camille.jpg", name: "Camille M.", followers: "418", following: "290",
      bio: "Grande sœur à plein temps 🙃",
      posts: [
        { img: "avatar_camille.jpg", date: "27 novembre 2026", alt: "Photo de Camille.", cap: "Léa, si tu vois ça, appelle-moi s'il te plaît. Même juste un message. ❤️ Si quelqu'un a des nouvelles de ma sœur, écrivez-moi.", cm: [["voyageuse_92", "courage 🙏"], ["m_verdier", "Je suis sûr qu'elle va bien Camille. Elle t'écrira bientôt."]] },
      ]
    })
  },
  "pixagram.fic/voyageuse_92": { title: "voyageuse_92 • Pixagram", render: () => `<div class="s-pix"><div class="ph">Pixagram</div><div class="err"><div class="big">🔒</div><h1>Ce compte est privé.</h1></div></div>` },
  "pixagram.fic/lucas.trvl": { title: "lucas.trvl • Pixagram", render: () => `<div class="s-pix"><div class="ph">Pixagram</div><div class="err"><div class="big">🔒</div><h1>Ce compte est privé.</h1></div></div>` },

  /* ---------------- Chirp ---------------- */
  "chirp.fic": {
    title: "Chirp",
    render: () => `<div class="s-chirp"><div class="ch-top">🐦 Chirp</div><div class="err"><h1>Ce qui se passe, maintenant.</h1><p>Les profils sont à l'adresse <code>chirp.fic/pseudo</code> (sans le @).</p></div></div>`
  },
  "chirp.fic/lunawanders": {
    title: "Léa (@lunawanders) / Chirp",
    render: () => `<div class="s-chirp"><div class="ch-top">🐦 Chirp</div>
<div class="banner"></div>
<div class="who"><img src="img/avatar_lea.jpg" alt=""><h2>Léa ✈️</h2><div class="h">@lunawanders</div>
<div class="bio">Voyages, cafés et silence. Anciennement <b>lea.mrl</b> sur les forums de rando 🥾</div>
<div class="h">📍 Port-Sablon · Inscrite en mars 2020</div></div>

<div class="deleted">🗑️ Ce chirp a été supprimé par son auteur.<br><small>13 nov. 2026 · 22:14</small></div>

<div class="tw"><img class="av" src="img/avatar_lea.jpg" alt=""><div>
<div class="n">Léa ✈️ <span>@lunawanders · 13 nov. 2026, 08:50</span></div>
<div class="t">Dernier café ☕ avant de tout couper. Photo originale, pas compressée, pour une fois 📸</div>
<img class="media" src="img/cafe_original.jpg" alt="Café sur une table devant le port">
<div class="note">ℹ️ Chirp conserve les fichiers d'origine des photos publiées.</div>
</div></div>

<div class="tw"><img class="av" src="img/avatar_lea.jpg" alt=""><div>
<div class="n">Léa ✈️ <span>@lunawanders · 11 nov. 2026</span></div>
<div class="t">Quelqu'un a déjà fait une vraie déconnexion ? Genre un mois sans téléphone, sans rien ?</div>
</div></div>

<div class="tw"><img class="av" src="img/avatar_lea.jpg" alt=""><div>
<div class="n">Léa ✈️ <span>@lunawanders · 2 nov. 2026</span></div>
<div class="t">87k 🥹 merci à vous. Et un peu fatiguée de tout ça, pour être honnête.</div>
</div></div>
</div>`
  },
  "chirp.fic/mverdier_photo": {
    title: "Mathis (@mverdier_photo) / Chirp",
    render: () => {
      const b64 = btoa("Tout est pret. Ferry de 7h15 demain, je t'attends a l'embarcadere. " + F(10));
      return `<div class="s-chirp"><div class="ch-top">🐦 Chirp</div>
<div class="banner" style="background:linear-gradient(120deg,#333,#777)"></div>
<div class="who"><img src="img/avatar_mathis.jpg" alt=""><h2>Mathis Verdier</h2><div class="h">@mverdier_photo</div>
<div class="bio">Photographe · Port-Sablon · Portfolio : ${L("objectif-mathis.fic")}</div></div>

<div class="tw"><img class="av" src="img/avatar_mathis.jpg" alt=""><div>
<div class="n">Mathis Verdier <span>@mverdier_photo · 22 nov. 2026</span></div>
<div class="t">Nouvelle série « Lumière d'hiver » en ligne sur le portfolio 📷 Lumière rasante, bord de mer, silence total.</div>
</div></div>

<div class="tw"><img class="av" src="img/avatar_mathis.jpg" alt=""><div>
<div class="n">Mathis Verdier <span>@mverdier_photo · 13 nov. 2026, 23:02</span></div>
<div class="t">En réponse à ${L("chirp.fic/lunawanders", "@lunawanders")}<br><span style="font-family:ui-monospace,Menlo,monospace;font-size:13px">${b64}</span><br>(private joke 🤫)</div>
</div></div>

<div class="tw"><img class="av" src="img/avatar_mathis.jpg" alt=""><div>
<div class="n">Mathis Verdier <span>@mverdier_photo · 1 nov. 2026</span></div>
<div class="t">Je cherche un modèle pour un shooting au phare, au coucher du soleil. Quelqu'un ? 😏</div>
</div></div>
</div>`;
    }
  },

  /* ---------------- Forumix ---------------- */
  "forumix.fic": {
    title: "Sentiers & Embruns — Forum de randonnée",
    render: () => `<div class="s-forum"><div class="fh"><b>🥾 Sentiers &amp; Embruns</b><div>Le forum des randonneurs du littoral · propulsé par Forumix</div></div>
<div class="wrap">
<div class="notice">⚠️ ${L("forumix.fic/t/131", "Annonce importante de l'administration (2022)")}</div>
<table><tr><th>Sujet</th><th>Auteur</th><th>Réponses</th><th>Date</th></tr>
<tr><td>${L("forumix.fic/t/131", "⚠️ Fuite de données sur le forum")}</td><td>admin_gwen</td><td>34</td><td>08/03/2022</td></tr>
<tr><td>${L("forumix.fic/t/124", "Je lance mon blog !")}</td><td>${L("forumix.fic/u/lea.mrl", "lea.mrl")}</td><td>6</td><td>12/04/2021</td></tr>
<tr><td>${L("forumix.fic/t/88", "Tour de l'Île de Kerval à pied (18 km)")}</td><td>${L("forumix.fic/u/lea.mrl", "lea.mrl")}</td><td>11</td><td>30/08/2020</td></tr>
<tr><td>Quelles chaussures pour le GR34 ?</td><td>Pierrot29</td><td>52</td><td>14/05/2020</td></tr>
</table>
<p>Profils : <code>forumix.fic/u/pseudo</code></p></div></div>`
  },
  "forumix.fic/u/lea.mrl": {
    title: "Profil de lea.mrl — Sentiers & Embruns",
    render: () => `<div class="s-forum"><div class="fh"><b>🥾 Sentiers &amp; Embruns</b><div>Profil membre</div></div>
<div class="wrap"><table>
<tr><th colspan="2">Profil de lea.mrl</th></tr>
<tr><td>Inscription</td><td>17/06/2019</td></tr>
<tr><td>Dernière visite</td><td>09/03/2022</td></tr>
<tr><td>Localisation</td><td>Port-Sablon (56)</td></tr>
<tr><td>Messages</td><td>143</td></tr>
<tr><td>Adresse e-mail (publique)</td><td>lea.mrl56@courriel.fic</td></tr>
<tr><td>Sujets lancés</td><td>${L("forumix.fic/t/88", "Tour de l'Île de Kerval")} · ${L("forumix.fic/t/124", "Je lance mon blog !")}</td></tr>
<tr><td>Signature</td><td><i>Marcher, respirer, recommencer. — ${F(5)}</i></td></tr>
</table></div></div>`
  },
  "forumix.fic/t/88": {
    title: "Tour de l'Île de Kerval à pied (18 km) — Sentiers & Embruns",
    render: () => `<div class="s-forum"><div class="fh"><b>🥾 Sentiers &amp; Embruns</b><div>Tour de l'Île de Kerval à pied (18 km)</div></div><div class="wrap">
<div class="msg"><div class="side"><b>${L("forumix.fic/u/lea.mrl", "lea.mrl")}</b>Randonneuse confirmée<br>143 messages</div><div class="body">
Salut à tous ! Je vous partage mon tour préféré : l'Île de Kerval, 18 km de sentier côtier. On prend le ferry à Port-Sablon (50 min de traversée).<br><br>
Petite histoire perso : mon grand-père était <b>gardien du phare de Kerval</b> jusqu'à son automatisation. Sa maison est juste en dessous du phare, toute la famille l'appelle <b>« le Guetteur »</b>. On y passait tous nos étés.<br><br>
Côté ouest il n'y a <b>aucun réseau</b> : pour moi c'est le paradis 😄
<div class="sig">Marcher, respirer, recommencer.</div></div></div>
<div class="msg"><div class="side"><b>Pierrot29</b>Membre<br>802 messages</div><div class="body">Super retour ! Le sentier au nord est glissant l'hiver, attention.</div></div>
<div class="msg"><div class="side"><b>lea.mrl</b>Randonneuse confirmée</div><div class="body">Merci Pierrot ! Et si un jour je disparais, cherchez-moi là-bas 😂</div></div>
</div></div>`
  },
  "forumix.fic/t/124": {
    title: "Je lance mon blog ! — Sentiers & Embruns",
    render: () => `<div class="s-forum"><div class="fh"><b>🥾 Sentiers &amp; Embruns</b><div>Je lance mon blog !</div></div><div class="wrap">
<div class="msg"><div class="side"><b>${L("forumix.fic/u/lea.mrl", "lea.mrl")}</b>Randonneuse confirmée</div><div class="body">
Coucou ! Je me lance : j'ouvre un blog pour raconter mes randos et mes voyages. Ça s'appelle « Les Carnets de Léa » : <b>lea-carnets.fic</b><br>Soyez indulgents 🙈</div></div>
<div class="msg"><div class="side"><b>MarieKer</b>Membre</div><div class="body">Bravo ! Abonnée 💪</div></div>
<div class="msg"><div class="side"><b>lea.mrl</b>Randonneuse confirmée</div><div class="body">(edit 2024) J'ai fermé le blog, je suis passée sur Pixagram 😅</div></div>
</div></div>`
  },
  "forumix.fic/t/131": {
    title: "Fuite de données sur le forum — Sentiers & Embruns",
    render: () => `<div class="s-forum"><div class="fh"><b>🥾 Sentiers &amp; Embruns</b><div>Annonce</div></div><div class="wrap">
<div class="msg"><div class="side"><b>admin_gwen</b>Administratrice</div><div class="body">
Bonjour à tous,<br><br>Nous avons été victimes d'une intrusion le 6 mars 2022. La base des membres (pseudos, e-mails et <b>mots de passe</b>) a été copiée.
Honte à nous : les mots de passe étaient stockés <b>en clair</b> (sans hachage). La liste circule déjà sur des sites de recherche de fuites.<br><br>
👉 <b>Si vous utilisez le même mot de passe ailleurs, changez-le partout.</b></div></div>
<div class="msg"><div class="side"><b>Pierrot29</b>Membre</div><div class="body">Sérieusement… en clair, en 2022 ?!</div></div>
<div class="msg"><div class="side"><b>lea.mrl</b>Randonneuse confirmée</div><div class="body">Oups. Bon, je change… un jour 🙃</div></div>
</div></div>`
  },

  /* ---------------- blog mort ---------------- */
  "lea-carnets.fic": {
    title: "Erreur",
    render: () => `<div class="err"><div class="big">🔌</div><h1>Impossible de trouver l'adresse du serveur de lea-carnets.fic</h1><p>Ce nom de domaine a expiré ou n'existe plus.<br><small>DNS_PROBE_FINISHED_NXDOMAIN</small></p></div>`
  },

  /* ---------------- Archivum ---------------- */
  "archivum.fic": {
    title: "Archivum — la mémoire du web",
    render(q) {
      const u = (q.get("url") || "").trim();
      let out = "";
      if (u) {
        const key = cleanUrl(u).split("/")[0] === "lea-carnets.fic" ? "lea-carnets.fic" : cleanUrl(u);
        const snaps = ARCHIVE[key];
        out = snaps
          ? `<p><b>${Object.keys(snaps).length}</b> capture(s) trouvée(s) pour <code>${esc(key)}</code> :</p>` +
            Object.keys(snaps).map(d => `<a class="snap" data-href="archivum.fic/web/${d}/${key}">📸 ${d.slice(6)}/${d.slice(4, 6)}/${d.slice(0, 4)}</a>`).join("")
          : `<p>Aucune capture pour <code>${esc(u)}</code>. Ce site n'a jamais été archivé.</p>`;
      }
      return `<div class="s-arch"><div class="ah"><b>ARCHIVUM</b><span>Machine à remonter le web</span></div><div class="wrap">
<p>Entre l'adresse d'un site pour voir à quoi il ressemblait dans le passé.</p>
<form data-go="archivum.fic/?url="><input name="url" value="${esc(u)}" placeholder="ex. : site.fic/page"><button>Explorer</button></form>
<div style="margin-top:20px">${out}</div></div></div>`;
    }
  },
};

/* Captures d'Archivum */
const ARCHIVE = {
  "lea-carnets.fic": {
    "20210412": () => `<div class="s-blog"><h1>Les Carnets de Léa</h1><div class="tag">randos, voyages &amp; petits riens</div>
<article><p>Bienvenue sur mon tout nouveau blog ! Premier vrai article très bientôt… 🥾</p></article></div>`,
    "20230602": () => `<div class="s-blog"><h1>Les Carnets de Léa</h1><div class="tag">randos, voyages &amp; petits riens</div>
<article><h2>Le Guetteur</h2>
<img src="img/phare_1998.jpg" alt="Le phare de Kerval et la maison du gardien en 1998">
<div class="cap">Papy devant son phare, Île de Kerval, été 1998.</div>
<p>Il y a une maison au pied du phare de Kerval. Mon grand-père Yann y a vécu trente ans, à guetter la mer. Toute la famille l'appelle « le Guetteur ».</p>
<p>Pas de réseau, un poêle à bois, le bruit des vagues. Quand tout va trop vite, c'est là que j'ai envie d'être.</p>
<p><b>Le jour où j'aurai besoin de disparaître, c'est là que j'irai.</b></p>
<!-- brouillon : penser à enlever ça avant de publier → ${F(6)} -->
</article></div>`,
  },
  "chirp.fic/lunawanders": {
    "20261020": () => `<div class="s-chirp"><div class="ch-top">🐦 Chirp</div><div class="who" style="padding-top:20px"><h2>Léa ✈️</h2><div class="h">@lunawanders</div></div>
<div class="tw"><div><div class="n">Léa ✈️ <span>@lunawanders · 19 oct. 2026</span></div><div class="t">Les couchers de soleil d'octobre, je ne m'en lasse pas 🧡</div></div></div></div>`,
    "20261113": () => `<div class="s-chirp"><div class="ch-top">🐦 Chirp</div><div class="who" style="padding-top:20px"><h2>Léa ✈️</h2><div class="h">@lunawanders</div></div>
<div class="tw"><div><div class="n">Léa ✈️ <span>@lunawanders · 13 nov. 2026, 22:14</span></div>
<div class="t">Si quelqu'un me cherche : je retourne là où tout a commencé, sous la lumière qui tourne. 🗼 Pas de réseau là-bas, et c'est tant mieux.</div></div></div>
<div class="tw"><div><div class="n">Léa ✈️ <span>@lunawanders · 13 nov. 2026, 08:50</span></div><div class="t">Dernier café ☕ avant de tout couper.</div></div></div>
<div style="padding:0 24px">${flagbox(7)}</div></div>`,
  },
  "pixagram.fic/luna.wanders": {
    "20261101": () => `<div class="s-pix"><div class="ph">Pixagram</div><div class="err"><h1>luna.wanders</h1><p>86,9 k abonnés · capture partielle, images non archivées.</p></div></div>`,
  },
};

/* ---------------- CartoLibre ---------------- */
// Projection simple du monde fictif : lon [-5.20 ; -4.80] → x [0 ; 800], lat [47.05 ; 47.25] → y [500 ; 0]
const PLACES = [
  { id: "port-sablon", name: "Port-Sablon", type: "Ville", lat: 47.0950, lon: -4.8800, pub: true,
    html: () => `<p>Ville portuaire de 12 400 habitants. Point de départ des liaisons maritimes vers l'Île de Kerval.</p>` },
  { id: "cafe-des-embruns", name: "Café des Embruns", type: "Café", lat: 47.0912, lon: -4.8873, pub: true,
    addr: "3 quai des Sardiniers, Port-Sablon",
    html: () => `<p>★ 4,6 · Café · Vue sur la gare maritime</p>
<div class="box">📶 Wi-Fi clients : <b>Embruns-Invites</b><br>Mot de passe : <code>${F(4)}</code></div>
<div class="rv"><b>luna.wanders</b> ★★★★★<br>Mon QG avant chaque départ. Le kouign-amann 🤤</div>
<div class="rv"><b>Yvon K.</b> ★★★★<br>On voit les ferries partir depuis la terrasse.</div>` },
  { id: "gare-maritime", name: "Gare maritime de Port-Sablon", type: "Embarcadère", lat: 47.0930, lon: -4.8930, pub: true,
    html: () => `<p>Embarcadère des liaisons vers les îles.</p><p>Lignes au départ : ${L("cartolibre.fic/lieu/ligne-ar-vag", "Ligne Ar-Vag → Île de Kerval")}</p>` },
  { id: "ligne-ar-vag", name: "Ligne maritime Ar-Vag", type: "Ferry", kw: "ar vag ii arvag ferry bateau navire liaison kerval", lat: 47.1450, lon: -4.9900, pub: false,
    html: () => `<p>Liaison <b>Port-Sablon ↔ Île de Kerval</b>, assurée par le navire <b>AR-VAG II</b>.</p>
<p>Horaires d'hiver : départs à <b>7h15</b> et 17h30 · traversée : 50 min.</p>${flagbox(8)}` },
  { id: "ile-de-kerval", name: "Île de Kerval", type: "Île", lat: 47.2000, lon: -5.1050, pub: true,
    html: () => `<p>Île de 3 km², 41 habitants l'hiver. Sentier côtier de 18 km.</p><p>⚠️ Aucune couverture mobile sur la moitié ouest de l'île.</p>` },
  { id: "phare-de-kerval", name: "Phare de Kerval", type: "Phare", lat: 47.1988, lon: -5.1101, pub: true,
    html: () => `<p>Phare de 34 m, feu tournant blanc. Automatisé en 2003.</p><p>Dernier gardien : <b>Yann Marchal</b> (1973-2003).</p>` },
  { id: "le-guetteur", name: "Habitation privée « le Guetteur »", type: "Habitation privée", lat: 47.2014, lon: -5.1023, pub: false,
    html: () => `<p>Ancienne maison du gardien du phare, au pied du phare de Kerval. Surnommée <b>« le Guetteur »</b>.</p><p>Propriété privée (famille Marchal). Ne figure pas sur la carte publique.</p>` },
];

/* ---------------- Index du moteur de recherche ---------------- */
const SEARCH = [
  { url: "pixagram.fic/luna.wanders", title: "Léa ✈️ (@luna.wanders) • Pixagram", snip: "Voyages lents & bons cafés ☕ Port-Sablon. 87,4 k abonnés.", kw: "lea marchal influenceuse voyage luna wanders" },
  { url: "chirp.fic/lunawanders", title: "Léa (@lunawanders) / Chirp", snip: "Voyages, cafés et silence.", kw: "lea marchal lunawanders chirp" },
  { url: "pixagram.fic/camille.mrl", title: "Camille (@camille.mrl) • Pixagram", snip: "Léa, si tu vois ça, appelle-moi…", kw: "camille marchal soeur lea" },
  { url: "courrier-sablon.fic/faits-divers/influenceuse", title: "Port-Sablon : sans nouvelles d'une influenceuse locale", snip: "Le Courrier de Sablon — La famille de Léa Marchal, 24 ans, s'inquiète…", kw: "lea marchal disparition disparue influenceuse port sablon camille" },
  { url: "pixagram.fic/m_verdier", title: "Mathis Verdier (@m_verdier) • Pixagram", snip: "📷 Photographe · Port-Sablon", kw: "mathis verdier photographe" },
  { url: "objectif-mathis.fic", title: "Objectif Mathis — photographie", snip: "Portfolio de Mathis Verdier, photographe à Port-Sablon.", kw: "mathis verdier photographe portfolio photo" },
  { url: "forumix.fic", title: "Sentiers & Embruns — forum de randonnée", snip: "Le forum des randonneurs du littoral.", kw: "forum randonnee rando sentiers kerval" },
  { url: "cartolibre.fic", title: "CartoLibre — carte libre et collaborative", snip: "Cherche un lieu, une adresse ou des coordonnées GPS.", kw: "carte map plan gps coordonnees lieu adresse port sablon kerval ferry" },
  { url: "archivum.fic", title: "Archivum — la machine à remonter le web", snip: "Consulte d'anciennes versions des sites, même supprimés.", kw: "archive web archives ancien site supprime wayback" },
  { url: "pseudoscan.fic", title: "PseudoScan — où ce pseudo est-il utilisé ?", snip: "Vérifie un nom d'utilisateur sur des dizaines de sites.", kw: "pseudo username utilisateur compte recherche osint" },
  { url: "fuites.fic", title: "Ai-je fuité ? — vérifie si ton e-mail est dans une fuite", snip: "Recherche ton adresse e-mail dans les fuites de données connues.", kw: "fuite fuites donnees email mail mot de passe breach leak" },
  { url: "nuage.fic", title: "Nuage — ton stockage en ligne", snip: "Stocke tes fichiers et tes notes dans le nuage.", kw: "nuage cloud stockage fichiers notes" },
  { url: "cartolibre.fic/lieu/ile-de-kerval", title: "Île de Kerval — CartoLibre", snip: "Île de 3 km², 41 habitants l'hiver. Phare automatisé.", kw: "kerval ile phare" },
  { url: "cartolibre.fic/lieu/ligne-ar-vag", title: "Ligne maritime Ar-Vag — CartoLibre", snip: "Liaison Port-Sablon ↔ Île de Kerval, navire AR-VAG II.", kw: "ar vag ii arvag ferry bateau navire liaison" },
];

/* ---------------- Pages dynamiques supplémentaires ---------------- */
Object.assign(PAGES, {
  "courrier-sablon.fic/faits-divers/influenceuse": {
    title: "Le Courrier de Sablon",
    render: () => `<div class="s-news"><div class="nh"><b>Le Courrier de Sablon</b><div>Faits divers · 29 novembre 2026</div></div>
<article><h1>Port-Sablon : la famille d'une influenceuse locale sans nouvelles depuis deux semaines</h1>
<div class="by">Par la rédaction</div>
<p>Léa Marchal, 24 ans, suivie par près de 90 000 personnes sur Pixagram sous le pseudo « luna.wanders », n'a plus donné signe de vie depuis le 14 novembre. Sa sœur aînée, Camille, a signalé sa disparition.</p>
<p>« Elle parlait beaucoup de se déconnecter », confie une proche. La jeune femme évoquait souvent ses souvenirs d'enfance auprès de son grand-père, ancien gardien de phare dans l'archipel.</p>
<p>Aucun élément ne laisse penser à un acte criminel à ce stade.</p></article></div>`
  },

  "cartolibre.fic": {
    title: "CartoLibre",
    render(q, sub) {
      const query = q.get("q") || "";
      const place = sub ? PLACES.find(p => p.id === sub) : null;
      let side = "";
      if (place) {
        side = `<h2>${place.name}</h2><div class="addr">${place.type}${place.addr ? " · " + place.addr : ""}<br>📍 ${place.lat.toFixed(4)}, ${place.lon.toFixed(4)}</div>${place.html()}`;
      } else if (query) {
        const c = parseCoords(query);
        let hits = [];
        if (c) hits = PLACES.filter(p => Math.abs(p.lat - c[0]) < 0.003 && Math.abs(p.lon - c[1]) < 0.003);
        else { const toks = norm(query).split(" ").filter(Boolean); hits = PLACES.filter(p => { const hay = " " + norm(p.name + " " + p.id + " " + p.type + " " + (p.kw || "")) + " "; return toks.every(x => hay.includes(" " + x)); }); }
        side = c ? `<p>Coordonnées : <b>${c[0].toFixed(5)}, ${c[1].toFixed(5)}</b></p>` : "";
        side += hits.length ? `<div class="res">${hits.map(p => L("cartolibre.fic/lieu/" + p.id, "📍 " + p.name)).join("")}</div>` : `<p>Aucun lieu trouvé.</p>`;
      } else {
        side = `<h2>Bienvenue sur CartoLibre</h2><p>Cherche un lieu par son nom, ou colle des <b>coordonnées GPS</b> :</p>
<ul><li>décimales : <code>47.1234, -4.5678</code></li><li>degrés-minutes-secondes : <code>47°7'24.2"N 4°34'4.1"W</code></li></ul><p>Clique sur un marqueur pour voir la fiche du lieu.</p>`;
      }
      return `<div class="s-map"><div class="mh"><b>🗺️ CartoLibre</b><form data-go="cartolibre.fic/?q="><input name="q" value="${esc(query)}" placeholder="Lieu ou coordonnées GPS"><button>Chercher</button></form></div>
<div class="body">${mapSvg(place)}<div class="side">${side}</div></div></div>`;
    }
  },

  "pseudoscan.fic": {
    title: "PseudoScan",
    render(q) {
      const u = (q.get("u") || "").trim().replace(/^@/, "").toLowerCase();
      let out = "";
      if (u) {
        const sites = [
          ["Pixagram", "pixagram.fic/"], ["Chirp", "chirp.fic/"], ["Forumix (Sentiers & Embruns)", "forumix.fic/u/"],
          ["Nuage", "nuage.fic/"], ["Courriel.fic (adresse mail)", ""], ["Vidéotube", ""], ["Musicaly", ""], ["GitFic", ""]
        ];
        const found = PSEUDOS[u] || [];
        out = `<p>&gt; scan de <b>${esc(u)}</b> sur ${sites.length} sites…</p>` + sites.map(([n, base]) => {
          const hit = found.includes(n);
          if (!hit) return `<div class="l no">[-] ${n} : introuvable</div>`;
          if (n.startsWith("Nuage")) return `<div class="l">[+] ${n} : compte existant (connexion requise) → ${L("nuage.fic")}</div>`;
          if (n.startsWith("Courriel")) return `<div class="l">[+] ${n} : ${esc(u)}@courriel.fic existe</div>`;
          return `<div class="l">[+] ${n} : ${L(base + u)}</div>`;
        }).join("");
      }
      return `<div class="s-pseudo"><h1>$ pseudoscan</h1><p style="color:#8b949e">Les gens réutilisent souvent le même pseudo partout. Vérifie où il existe.</p>
<form data-go="pseudoscan.fic/?u="><input name="u" value="${esc(u)}" placeholder="nom d'utilisateur"><button>scan</button></form><div style="margin-top:16px">${out}</div></div>`;
    }
  },

  "fuites.fic": {
    title: "Ai-je fuité ?",
    render(q) {
      const e = (q.get("e") || "").trim().toLowerCase();
      let out = "";
      if (e) {
        if (e === "lea.mrl56@courriel.fic") {
          out = `<div class="r bad"><b>⚠️ Mauvaise nouvelle : cette adresse apparaît dans 1 fuite.</b><br><br>
<b>Forumix — « Sentiers & Embruns »</b> (mars 2022) · 48 312 comptes<br>
Données exposées : pseudo, e-mail, <b>mot de passe en clair</b><br>
Extrait public : <code>lea.mrl</code> · <code>lea.mrl56@courriel.fic</code> · <code>Guetteur1998!</code></div>${flagbox(12)}`;
        } else if (!e.includes("@")) {
          out = `<div class="r">Entre une adresse e-mail complète.</div>`;
        } else {
          out = `<div class="r good"><b>✅ Bonne nouvelle : aucune fuite connue pour cette adresse.</b></div>`;
        }
      }
      return `<div class="s-leak"><div style="font-size:50px">🕳️</div><h1>Ai-je <span>fuité</span> ?</h1><p>Vérifie si ton adresse e-mail apparaît dans une fuite de données publique.</p>
<form data-go="fuites.fic/?e="><input name="e" value="${esc(e)}" placeholder="adresse@mail.fic"><button>Vérifier</button></form>${out}</div>`;
    }
  },

  "nuage.fic": {
    title: "Nuage — connexion",
    render: () => NUAGE.logged ? nuageFiles() : `<div class="s-cloud"><div class="login"><h1>☁️ Nuage</h1>
<form id="nuage-login"><input name="u" placeholder="Identifiant ou e-mail" autocomplete="off"><input name="p" type="password" placeholder="Mot de passe"><div class="e" id="nuage-err"></div><button>Se connecter</button></form>
<p style="font-size:12px;color:#888;text-align:center">Mot de passe oublié ? Un lien sera envoyé à l'adresse du compte.</p></div></div>`,
    mount(root, go) {
      const f = root.querySelector("#nuage-login");
      if (!f) return;
      f.addEventListener("submit", ev => {
        ev.preventDefault();
        const u = f.u.value.trim().toLowerCase(), p = f.p.value;
        if ((u === "lea.mrl56" || u === "lea.mrl56@courriel.fic") && p === "Guetteur1998!") { NUAGE.logged = true; go("nuage.fic"); }
        else root.querySelector("#nuage-err").textContent = u === "lea.mrl56" || u === "lea.mrl56@courriel.fic" ? "Mot de passe incorrect." : "Identifiant inconnu.";
      });
    }
  },
  "nuage.fic/notes": {
    title: "Nuage — notes.txt",
    render: () => NUAGE.logged ? `<div class="s-cloud"><div class="files"><h2>📄 notes.txt</h2><pre>PLAN — novembre

- Couper TOUT. Plus de notifs, plus de stats, plus rien.
- Le Guetteur (la maison de papy, sous le phare de Kerval). La clé est toujours sous la pierre plate.
- Ferry Ar-Vag le 14, celui de 7h15.
- Seul Mathis est au courant. Il m'apporte des courses le samedi.
- Écrire à Camille début décembre. Elle va m'en vouloir... mais elle comprendra.
- Story "amis proches" pour rassurer les 3 personnes qui comptent.

${F(13)}</pre>${L("nuage.fic", "← retour")}</div></div>` : `<div class="err"><h1>🔒 Connexion requise</h1>${L("nuage.fic", "Se connecter")}</div>`
  },

  "objectif-mathis.fic": {
    title: "Objectif Mathis — photographie",
    render: () => folio(`<div class="g">
<figure>${L("objectif-mathis.fic/galerie/lumiere-hiver", `<img src="img/lumiere_hiver.jpg" alt="Lumière d'hiver">`)}<figcaption>Lumière d'hiver · nov. 2026</figcaption></figure>
<figure><img src="img/rando.jpg" alt="Sentier"><figcaption>Sentiers · sept. 2026</figcaption></figure>
<figure><img src="img/marche.jpg" alt="Marché"><figcaption>Le marché · oct. 2026</figcaption></figure>
</div><p style="padding:0 40px 30px;color:#777;font-size:13px">Certaines séries privées ne sont accessibles que par lien direct.</p>`)
  },
  "objectif-mathis.fic/galerie/lumiere-hiver": {
    title: "Lumière d'hiver — Objectif Mathis",
    render: () => folio(`<div class="about"><h2>Lumière d'hiver</h2><img src="img/lumiere_hiver.jpg" alt="Une personne avec un mug devant une fenêtre donnant sur un phare" style="width:100%">
<p>Série réalisée en novembre 2026. Lumière rasante, bord de mer, silence total.</p>
<p><a href="img/lumiere_hiver.jpg" download style="color:#e8b04b">⬇ Télécharger le fichier original (JPEG)</a></p></div>`)
  },
  "objectif-mathis.fic/galerie/kerval-crepuscule": {
    title: "Kerval au crépuscule — Objectif Mathis",
    render: () => folio(`<div class="about"><h2>Kerval au crépuscule (série privée)</h2><img src="img/coucher_complet.jpg" alt="Coucher de soleil sur une île avec un phare et une petite maison" style="width:100%">
<p>Tirage limité · le phare de Kerval et la maison du gardien au coucher du soleil. Photo offerte à une amie d'enfance, la petite-fille du dernier gardien.</p>
<p>N° de tirage : <code style="color:#e8b04b">${F(9)}</code></p></div>`)
  },
  "objectif-mathis.fic/a-propos": {
    title: "À propos — Objectif Mathis",
    render: () => folio(`<div class="about"><h2>À propos</h2><p>Je m'appelle Mathis Verdier, photographe à Port-Sablon depuis 2019. Je photographie le littoral, les îles et les gens qui y vivent.</p>
<p>Contact : m.verdier@courriel.fic · Chirp : ${L("chirp.fic/mverdier_photo", "@mverdier_photo")}</p></div>`)
  },
});

function folio(inner) {
  return `<div class="s-folio"><nav><b>OBJECTIF MATHIS</b><span>${L("objectif-mathis.fic", "Galerie")}${L("objectif-mathis.fic/a-propos", "À propos")}</span></nav>${inner}</div>`;
}

const NUAGE = { logged: false };
function nuageFiles() {
  return `<div class="s-cloud"><div class="files"><h2>☁️ Bonjour lea.mrl56</h2>
<div class="f" data-href="nuage.fic/notes">📄 notes.txt <small style="color:#888">· modifié le 12/11/2026</small></div>
<div class="f">🎫 billet_ferry_14-11.pdf <small style="color:#888">· aperçu indisponible</small></div>
<div class="f">📁 photos_famille/ <small style="color:#888">· 214 éléments</small></div></div></div>`;
}

/* Pseudos connus */
const PSEUDOS = {
  "luna.wanders": ["Pixagram"],
  "lunawanders": ["Chirp"],
  "lea.mrl": ["Forumix (Sentiers & Embruns)"],
  "lea.mrl56": ["Nuage", "Courriel.fic (adresse mail)"],
  "m_verdier": ["Pixagram"],
  "mverdier_photo": ["Chirp"],
  "camille.mrl": ["Pixagram"],
};

/* Recherche inversée : image → où on la retrouve */
const REVERSE = {
  "cafe.jpg": [["pixagram.fic/luna.wanders", "Pixagram — luna.wanders (version compressée)"], ["chirp.fic/lunawanders", "Chirp — lunawanders (version d'origine, plus grande)"]],
  "cafe_original.jpg": [["chirp.fic/lunawanders", "Chirp — lunawanders"], ["pixagram.fic/luna.wanders", "Pixagram — luna.wanders (version compressée)"]],
  "coucher_recadre.jpg": [["objectif-mathis.fic/galerie/kerval-crepuscule", "Objectif Mathis — « Kerval au crépuscule » (image plus grande, non recadrée)"]],
  "coucher_complet.jpg": [["pixagram.fic/luna.wanders", "Pixagram — luna.wanders (version recadrée)"]],
  "ferry.jpg": [],
  "lumiere_hiver.jpg": [],
  "bureau.jpg": [],
  "phare_1998.jpg": [["archivum.fic/web/20230602/lea-carnets.fic", "Archivum — Les Carnets de Léa (2023)"]],
};

/* ---------------- Carte SVG ---------------- */
function toXY(lat, lon) { return [((lon + 5.2) / 0.4) * 800, 500 - ((lat - 47.05) / 0.2) * 500]; }
function mapSvg(sel) {
  const mk = PLACES.filter(p => p.pub || (sel && sel.id === p.id)).map(p => {
    const [x, y] = toXY(p.lat, p.lon);
    const on = sel && sel.id === p.id;
    return `<g class="mk" data-href="cartolibre.fic/lieu/${p.id}"><circle cx="${x}" cy="${y}" r="${on ? 9 : 6}" fill="${on ? "#d9483b" : "#2e7d5b"}" stroke="#fff" stroke-width="2"/><title>${p.name}</title>${on || p.id === "port-sablon" || p.id === "ile-de-kerval" ? `<text x="${x + 12}" y="${y + (p.id === "ile-de-kerval" || p.id === "port-sablon" ? -12 : 20)}" font-size="13" font-weight="600" font-family="system-ui" fill="#1d2a22">${p.name}</text>` : ""}</g>`;
  }).join("");
  const [gx, gy] = toXY(47.093, -4.893);
  return `<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice">
<path d="M600 0 L800 0 L800 500 L560 500 C590 450 650 430 610 390 C580 360 640 330 620 290 C600 250 660 200 630 150 C610 110 650 60 600 0Z" fill="#e8e3cf" stroke="#c9c1a2"/>
<path d="M130 120 C140 80 200 70 240 95 C275 115 262 160 225 170 C185 182 120 165 130 120Z" fill="#e8e3cf" stroke="#c9c1a2"/>
<path d="M${gx} ${gy} C500 330 330 220 245 145" fill="none" stroke="#3a6f9a" stroke-width="2" stroke-dasharray="6 6"/>
<text x="400" y="255" font-size="12" fill="#3a6f9a" font-family="system-ui" font-style="italic">ligne Ar-Vag</text>
<text x="30" y="470" font-size="14" fill="#5d8aa6" font-family="Georgia" font-style="italic">Mer d'Iroise (fictive)</text>
${mk}</svg>`;
}
function parseCoords(s) {
  const t = s.replace(/,/g, " ").trim();
  const dec = t.match(/^(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)$/);
  if (dec) return [parseFloat(dec[1]), parseFloat(dec[2])];
  const re = /(\d+)\s*°\s*(\d+)\s*['’]\s*([\d.]+)\s*(?:"|''|”)?\s*([NSEWO])/gi;
  const parts = [...s.matchAll(re)];
  if (parts.length === 2) {
    const v = parts.map(m => { let d = +m[1] + m[2] / 60 + m[3] / 3600; if (/[SWO]/i.test(m[4])) d = -d; return d; });
    return v;
  }
  return null;
}
function cleanUrl(u) {
  return String(u).trim().replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/+$/, "").replace(/^\/+/, "").toLowerCase();
}

/* ---------------- Défis ---------------- */
const CHALLENGES = [
  { t: "Le dossier", c: "Bienvenue", p: 50, d: "Avant de commencer, lis le dossier. Les bons enquêteurs lisent aussi ce qui n'est pas affiché à l'écran…", h: "Affiche le code source de la page du CTF lui-même (Ctrl+U)." },
  { t: "Ce que disent les images", c: "Réseaux sociaux", p: 50, d: "Trouve le profil Pixagram de Léa. Chaque image a une description cachée pour l'accessibilité. L'une d'elles en dit trop.", h: "Bouton « Code source » du navigateur, regarde les attributs alt des images." },
  { t: "Le dernier café", c: "Métadonnées", p: 100, d: "Pixagram supprime les métadonnées des photos. Toutes les plateformes ne le font pas. Retrouve la version d'origine de la photo du café.", h: "Chirp garde les originaux. Analyse la photo avec Outils > Lecteur EXIF (ou exiftool)." },
  { t: "Où était ce café ?", c: "Géolocalisation", p: 100, d: "Grâce aux coordonnées GPS de la photo, trouve le nom du café. Ses clients connaissent le mot de passe du Wi-Fi.", h: "Colle les coordonnées dans la recherche de CartoLibre (trouve son adresse avec cherche.fic)." },
  { t: "Un pseudo pour les relier tous", c: "Pseudos", p: 150, d: "Avant Pixagram, Léa avait une autre vie en ligne. Retrouve son ancien pseudo et son ancien compte.", h: "Lis la bio Chirp de Léa, puis utilise PseudoScan." },
  { t: "Internet n'oublie rien", c: "Archives", p: 150, d: "Léa avait un blog. Il n'existe plus… officiellement.", h: "Le forum donne l'adresse du blog. Archivum garde les vieilles versions. Pense au code source." },
  { t: "Le chirp supprimé", c: "Archives", p: 150, d: "Le 13 novembre au soir, Léa a publié puis supprimé un message. Que disait-il ?", h: "Archivum a aussi capturé des profils Chirp." },
  { t: "Le bateau", c: "Géolocalisation", p: 150, d: "La photo du 14 novembre montre un ferry. Quelle ligne Léa a-t-elle prise ?", h: "Lis le nom peint sur la coque et cherche-le sur CartoLibre." },
  { t: "Ce coucher de soleil n'est pas d'elle", c: "Recherche inversée", p: 200, d: "La photo « Bientôt chez moi » a été recadrée. Trouve la version complète et ce qu'elle montre.", h: "Outils > Recherche d'image inversée sur coucher_recadre.jpg." },
  { t: "Private joke", c: "Encodage", p: 150, d: "Quelqu'un a répondu à Léa avec un message illisible, la veille de son départ.", h: "Profil Chirp de Mathis. Le texte est encodé en Base64 : utilise le Décodeur." },
  { t: "La photo de trop", c: "Métadonnées", p: 200, d: "Un proche a publié une photo récente qu'il n'aurait jamais dû mettre en ligne. Ses métadonnées le trahissent.", h: "Portfolio de Mathis, série « Lumière d'hiver ». Lecteur EXIF : description, commentaire, GPS, date." },
  { t: "Ton mail a fuité", c: "Fuites de données", p: 150, d: "L'adresse e-mail de Léa apparaît-elle dans une fuite de données publique ?", h: "L'e-mail est sur son profil Forumix. Vérifie-le sur fuites.fic." },
  { t: "Même mot de passe partout", c: "Réutilisation", p: 250, d: "Les gens réutilisent leurs mots de passe. Léa aussi ?", h: "PseudoScan sur l'identifiant de son e-mail. Puis connecte-toi à nuage.fic avec le mot de passe qui a fuité." },
  { t: "Amis proches seulement", c: "Analyse d'image", p: 200, d: "Un sticker sur l'ordinateur de Léa mène à une page réservée à ses amis proches.", h: "Scanne le QR code de la photo du 3 novembre (téléphone ou Outils > Lecteur QR), puis tape l'adresse dans le navigateur." },
  { t: "Dossier clos", c: "Final", p: 300, d: "Rassemble tous les indices et réponds à la question finale en bas de cette page : où se trouve Léa ?", h: "Le nom de la maison + le nom de l'île." },
];
