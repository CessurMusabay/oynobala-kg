function oynobalaBaslat() {
  "use strict";
  const HAM = window.OYNOBALA;
  const DIL = window.OYNOBALA_DIL || { sayfa: {}, arayuz: {} };
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const som = n => n.toLocaleString("ru-RU").replace(/\s/g, "\u00A0") + "\u00A0сом";
  const IK = {
    ok: '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-ok"/></svg>',
    wa: '<svg viewBox="0 0 24 24" aria-hidden="true" class="dolu"><use href="#i-wa"/></svg>',
    zil: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0"/></svg>',
    bilgi: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
    konum: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    kurye: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="17" r="2.5"/><circle cx="18" cy="17" r="2.5"/><path d="M8.5 17h7M15 17l-2-7h-3M13 10l2-4h3M4 12h5l2 5"/></svg>',
    kamyon: '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-kamyon"/></svg>',
    sepet: '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-sepet"/></svg>',
    soru: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.4M12 17h.01"/></svg>',
    sil: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/></svg>',
    ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-ig"/></svg>',
    kalp: '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-kalp"/></svg>',
    saat: '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-saat"/></svg>',
    odeme: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10.5h18M7 15h3"/></svg>'
  };

  const DK = "oynobala-dil";
  const q = new URLSearchParams(location.search);
  let dil = q.get("til") === "ru" || q.get("til") === "ky" ? q.get("til") : (() => { try { return localStorage.getItem(DK); } catch (_) { return null; } })();
  if (dil !== "ru") dil = "ky";
  let T = DIL.arayuz[dil] || DIL.arayuz.ky;

  function yerel(d) {
    const R = d === "ru" ? HAM.ru || {} : {};
    const ust = (a, b) => b ? { ...a, ...b } : a;
    const modeller = {};
    Object.keys(HAM.modeller).forEach(k => modeller[k] = ust(HAM.modeller[k], (R.modeller || {})[k]));
    const kategoriler = {};
    Object.keys(HAM.kategoriler || {}).forEach(k => kategoriler[k] = ust(HAM.kategoriler[k], (R.kategoriler || {})[k]));
    return {
      ...HAM, modeller, kategoriler,
      model_kutulari: (HAM.model_kutulari || []).map(m => ust(m, (R.model_kutulari || {})[m.model])),
      vitrin: (HAM.vitrin || []).map((v, i) => ust(v, (R.vitrin || [])[i])),
      teslim: (HAM.teslim || []).map(t => ust(t, (R.teslim || {})[t.kod])),
      odeme: R.odeme || HAM.odeme,
      sss: R.sss || HAM.sss,
      urunler: HAM.urunler.map(u => {
        const r = (R.urunler || {})[u.kod] || {};
        return { ...u, ad: r.ad || u.ad, aciklama: r.aciklama || u.aciklama,
          secenekler: u.secenekler.map(s => ust(s, (r.secenekler || {})[s.kod])) };
      })
    };
  }

  let V, MODEL, KAT, TESLIM, URUNLER;
  function veriKur() {
    V = yerel(dil); MODEL = V.modeller; KAT = V.kategoriler; TESLIM = V.teslim;
    URUNLER = V.urunler.filter(u => {
      if (MODEL[u.model]) return true;
      console.warn("Ойнобала: tanımsız model", u.kod, u.model);
      return false;
    });
  }
  veriKur();

  const urunBul = kod => URUNLER.find(u => u.kod === kod);
  const fiyatli = u => MODEL[u.model].fiyat && u.secenekler.length > 0;
  const enUcuz = u => { const a = u.secenekler.filter(s => !s.ek); return Math.min(...(a.length ? a : u.secenekler).map(s => s.fiyat)); };
  const fiyatYazi = u => u.secenekler.length > 1 ? (T.ot || "") + som(enUcuz(u)) + T.dan : som(enUcuz(u));
  const rozet = m => `<span class="rozet ton-${esc(MODEL[m].ton || "gri")}">${esc(MODEL[m].ad)}</span>`;
  const waLink = metin => "https://wa.me/" + (HAM.whatsapp || "") + "?text=" + encodeURIComponent(metin);
  const IG = "https://instagram.com/" + HAM.instagram;

  const turler = Object.keys(HAM.modeller);
  const katlar = Object.keys(HAM.kategoriler || {});
  const filtreAd = f => f === "hepsi" ? T.hepsi_ad : f === "sev" ? T.sevimli : f.startsWith("tur:") ? MODEL[f.slice(4)].ad : KAT[f.slice(4)].ad;
  const filtreGecerli = f => f === "hepsi" || f === "sev" || (f.startsWith("tur:") && MODEL[f.slice(4)]) || (f.startsWith("kat:") && KAT[f.slice(4)]);
  const filtreUyar = (u, f) => f === "hepsi" || (f === "sev" ? sevMi(u.kod) : f.startsWith("tur:") ? u.model === f.slice(4) : u.kategori === f.slice(4) || (u.katlar || []).includes(f.slice(4)));
  const tilEk = () => q.get("til") ? "til=" + dil : "";
  const filtreLink = f => {
    const p = [f === "hepsi" || f === "sev" ? "" : `${f.slice(0, 3)}=${f.slice(4)}`, tilEk()].filter(Boolean).join("&");
    return (p ? "?" + p : "./") + "#katalog";
  };
  const tumFiltreler = [...katlar.map(k => "kat:" + k), ...turler.map(k => "tur:" + k)];
  const say = f => URUNLER.filter(u => filtreUyar(u, f)).length;

  const SV = "oynobala-sevimli";
  let sevimli = [];
  try { sevimli = JSON.parse(localStorage.getItem(SV) || "[]"); } catch (_) { sevimli = []; }
  if (!Array.isArray(sevimli)) sevimli = [];
  const sevMi = kod => sevimli.includes(kod);

  let filtre = q.get("kat") ? "kat:" + q.get("kat") : q.get("tur") ? "tur:" + q.get("tur") : "hepsi";
  if (!filtreGecerli(filtre)) filtre = "hepsi";
  let ara = "";

  const DINAMIK = "#izgara,#filtre,#filtre-bilgi,#katalog-baslik,#kutular,#vitrin,#turler,#teslim-izgara,#sss-liste,#menu-filtre,#alt-kategoriler,#pen,#sepet,#bildirim,#sc-toplam,#sc-say,#sepet-say,.dil";
  const metinler = [], nitelikler = [];
  (function topla() {
    const yuru = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: n => n.nodeValue.trim() && !n.parentElement.closest(DINAMIK + ",script,svg") ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
    });
    while (yuru.nextNode()) { const n = yuru.currentNode; metinler.push({ n, ky: n.nodeValue }); }
    document.querySelectorAll("[placeholder],[aria-label],img[alt]").forEach(el => {
      if (el.closest(DINAMIK)) return;
      ["placeholder", "aria-label", "alt"].forEach(a => { if (el.getAttribute(a)) nitelikler.push({ el, a, ky: el.getAttribute(a) }); });
    });
    const bb = $("sepet-baslik").firstChild; if (bb) metinler.push({ n: bb, ky: bb.nodeValue });
    ["sepet-kapat", "kapat", "paylas", "vitrin", "filtre"].forEach(id => { const el = $(id); if (el) nitelikler.push({ el, a: "aria-label", ky: el.getAttribute("aria-label") }); });
  })();
  const BASLIK_KY = document.title;
  const cevir = s => {
    if (dil === "ky") return s;
    const t = s.trim(), r = DIL.sayfa[t];
    return r ? s.replace(t, r) : s;
  };
  function sayfaCevir() {
    document.documentElement.lang = dil;
    metinler.forEach(x => x.n.nodeValue = cevir(x.ky));
    nitelikler.forEach(x => x.el.setAttribute(x.a, cevir(x.ky)));
    BASLIK = cevir(BASLIK_KY);
    if (!acik) document.title = BASLIK;
    document.querySelectorAll(".dil button").forEach(b => b.setAttribute("aria-pressed", b.dataset.dil === dil));
    document.querySelectorAll("[data-wa-genel]").forEach(a => a.href = waLink(T.genel));
  }

  if (!URUNLER.some(u => u.model === "dayar")) {
    document.querySelectorAll("[data-dayar-varsa]").forEach(el => el.remove());
    $("duyuru").classList.add("uc");
  }

  document.querySelectorAll("[data-ig]").forEach(a => a.href = IG);
  $("yil").textContent = new Date().getFullYear();

  function bolumleriCiz() {
    const gorunur = tumFiltreler.filter(f => say(f) > 0);
    $("menu-filtre").innerHTML = gorunur.filter(f => f.startsWith("kat:") && !KAT[f.slice(4)].goster).map(f => `<a href="${filtreLink(f)}" data-filtre="${f}">${esc(filtreAd(f))}</a>`).join("");
    $("alt-kategoriler").innerHTML = gorunur.map(f => `<li><a href="${filtreLink(f)}" data-filtre="${f}">${esc(filtreAd(f))}</a></li>`).join("");

    const IKN = HAM.ikonlar || {};
    const kutular = [
      ...(IKN.hepsi ? [{ f: "hepsi", ad: T.baary, ikon: IKN.hepsi, renk: "sari" }] : []),
      ...katlar.map(k => ({ f: "kat:" + k, ad: KAT[k].ad, ikon: KAT[k].ikon || KAT[k].resim, renk: KAT[k].renk })).filter(k => say(k.f) > 0),
      ...(V.model_kutulari || []).filter(m => MODEL[m.model] && say("tur:" + m.model) > 0).map(m => ({ f: "tur:" + m.model, ad: MODEL[m.model].ad, ikon: m.ikon || m.resim, renk: m.renk })),
      ...katlar.filter(k => KAT[k].goster && !say("kat:" + k)).map(k => ({ f: "kat:" + k, ad: KAT[k].ad, ikon: KAT[k].ikon || KAT[k].resim, renk: KAT[k].renk, bos: true })),
      ...(IKN.sev ? [{ f: "sev", ad: T.sevimli, ikon: IKN.sev, renk: "pembe" }] : [])
    ];
    $("kutular").innerHTML = kutular.map(k => `<button type="button" class="kutu renk-${esc(k.renk || "sari")}" data-filtre="${k.f}">
        <span class="kutu-ikon">${k.ikon ? `<img src="${esc(k.ikon)}" alt="" width="240" height="240" loading="lazy">` : ""}${k.bos ? `<i class="kutu-yakinda" aria-hidden="true">${esc(T.jakynda)}</i>` : ""}</span>
        <b>${esc(k.ad)}</b></button>`).join("");
    $("kutular").hidden = !kutular.length;
    $("kutular").classList.toggle("az", kutular.length <= 4);

    $("vitrin").innerHTML = (V.vitrin || []).map(v => {
      if (v.link === "instagram") return `<a class="vitrin-kutu renk-${esc(v.renk || "yesil")}" href="${IG}" target="_blank" rel="noopener">
          <span class="vk-resim"><img src="${esc(v.resim || "logo.png")}" alt="" width="800" height="800" loading="lazy"></span>
          <span class="vk-yazi"><b>${esc(v.baslik)}</b><small>${esc(v.alt || "")}</small>
          <span class="dug dug-beyaz dug-kucuk">@${esc(HAM.instagram)}${IK.ok}</span></span></a>`;
      const u = urunBul(v.kod); if (!u) return "";
      const resim = v.resim || u.resim[0];
      return `<button type="button" class="vitrin-kutu renk-${esc(v.renk || "sari")}" data-kod="${esc(u.kod)}">
          <span class="vk-resim"><img src="${esc(resim)}" alt="" width="800" height="800" loading="lazy"></span>
          <span class="vk-yazi"><b>${esc(v.baslik || u.ad)}</b><small>${esc(v.alt || "")}</small>
          ${fiyatli(u) ? `<span class="vitrin-fiyat">${fiyatYazi(u)}</span>` : ""}
          <span class="dug dug-beyaz dug-kucuk">${esc(acDugme(u))}${IK.ok}</span></span></button>`;
    }).join("");
    $("vitrin").hidden = !$("vitrin").innerHTML.trim();

    $("turler").innerHTML = turler.filter(k => MODEL[k] && say("tur:" + k) > 0).map(k => `<div class="tur">${rozet(k)}<p>${esc(MODEL[k].kisa)}</p></div>`).join("");
    $("teslim-izgara").innerHTML = TESLIM.map(t => `<div class="teslim-kart">
        <div class="tk-bas"><span class="ikon-kutu">${IK[t.ikon] || IK.kamyon}</span><h3>${esc(t.ad)}<small>${esc(t.alt)}</small></h3></div>
        <p>${esc(t.metin)}</p>
        ${t.acik ? `<dl class="tk-satir">${t.acik.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>` : ""}
        ${t.adres && V.alis_adresi ? `<p class="adres"><b>${esc(T.dare)}:</b> ${esc(V.alis_adresi)}</p>` : ""}</div>`).join("") +
      (V.odeme ? `<div class="teslim-kart tk-odeme"><div class="tk-bas"><span class="ikon-kutu">${IK.odeme}</span><h3>${esc(T.tolom)}</h3></div><p>${esc(V.odeme)}</p></div>` : "");
    $("sss-liste").innerHTML = (V.sss || []).map(x => `<details><summary>${esc(x.s)}</summary><p>${esc(x.c)}</p></details>`).join("");
  }

  const acDugme = u => fiyatli(u) ? (u.secenekler.length > 1 ? T.tur_tandoo : T.kor) : MODEL[u.model].buton;

  const kucuk = s => s.toLocaleLowerCase(dil);
  const aramaMetni = u => {
    const r = ((HAM.ru || {}).urunler || {})[u.kod] || {}, h = HAM.urunler.find(x => x.kod === u.kod) || u;
    return kucuk([u.kod, u.ad, u.aciklama, h.ad, h.aciklama, r.ad || "", r.aciklama || "", (KAT[u.kategori] || {}).ad || "", ...(u.katlar || []).map(k => (KAT[k] || {}).ad || ""), MODEL[u.model].ad,
      ...u.secenekler.map(s => s.ad + " " + (s.alt || "")), ...h.secenekler.map(s => s.ad + " " + (s.alt || ""))].join(" "));
  };

  function filtreCiz() {
    const dugmeler = ["hepsi", ...(sevimli.length || filtre === "sev" ? ["sev"] : []), ...(HAM.filtre_satiri === false ? [] : tumFiltreler)].filter(f => f === "hepsi" || f === "sev" || say(f) > 0 || f === filtre);
    $("filtre").hidden = dugmeler.length < 2;
    $("filtre").innerHTML = dugmeler.map(f =>
      `<button type="button" data-filtre="${f}" aria-pressed="${f === filtre}"${f === "sev" ? ' class="f-sev"' : ""}>${f === "sev" ? IK.kalp : ""}${esc(f === "hepsi" ? T.baary : filtreAd(f))}<small>${f === "hepsi" ? URUNLER.length : say(f)}</small></button>`).join("");
    document.querySelectorAll(".menu-baglanti [data-filtre], #kutular [data-filtre]").forEach(a => a.setAttribute("aria-current", a.dataset.filtre === filtre && filtre !== "hepsi"));
    $("katalog-baslik").textContent = filtreAd(filtre);
    $("hepsi-link").hidden = filtre === "hepsi" && !ara;
  }

  function kartAlt(u, f) {
    const p = [];
    if (u.yas) p.push(esc(T.yas(u.yas)));
    if (f && u.secenekler.length > 1) p.push(T.turu_bar(u.secenekler.length));
    return p.length ? `<span class="kart-yas">${p.join(" · ")}</span>` : "";
  }

  function izgaraCiz() {
    const k = kucuk(ara.trim());
    const liste = URUNLER.filter(u => (k ? aramaMetni(u).includes(k) : filtreUyar(u, filtre)));
    const bilgi = $("filtre-bilgi");
    if (k) bilgi.innerHTML = `<span>${esc(T.ara_sonuc(ara.trim(), liste.length))}</span><button type="button" data-temizle>${esc(T.tazalo)}</button>`;
    else if (filtre.startsWith("tur:")) bilgi.textContent = MODEL[filtre.slice(4)].kisa;
    else if (filtre.startsWith("kat:")) bilgi.textContent = KAT[filtre.slice(4)].alt || "";
    else bilgi.textContent = "";
    let bas = "", gosterilen = liste;
    if (!liste.length) {
      const kb = !k && filtre.startsWith("kat:") && KAT[filtre.slice(4)];
      if (!(kb && kb.goster)) {
        if (!k && filtre !== "sev") { $("izgara").innerHTML = `<p class="bos">${esc(T.bos_bolum)}</p>`; return; }
        bas = `<div class="bos bos-bolum"><b>${esc(k ? T.bos_ara : T.sev_bos)}</b>
          ${k ? `<p>${esc(T.ara_yaz)}</p><a class="dug dug-wa" href="${waLink(T.ara_msj(ara.trim()))}" target="_blank" rel="noopener">${IK.wa}${esc(T.bolum_yaz)}</a>` : ""}</div>
          <h3 class="bos-alt-baslik">${esc(T.azyrcha_kor)}</h3>`;
        gosterilen = URUNLER;
      } else bas = `<div class="bos bos-bolum">
          ${kb.ikon ? `<img src="${esc(kb.ikon)}" alt="" width="120" height="120">` : ""}
          <b>${esc(kb.bos_baslik || T.bolum_bos)}</b><p>${esc(kb.bos_p || T.bolum_bos_p)}</p>
          <a class="dug dug-wa" href="${waLink(T.bolum_msj(kb.ad))}" target="_blank" rel="noopener">${IK.wa}${esc(T.bolum_yaz)}</a></div>
        ${kb.oyuncak_yok ? "" : `<h3 class="bos-alt-baslik">${esc(T.azyrcha_kor)}</h3>`}`;
      if (kb && kb.goster) gosterilen = kb.oyuncak_yok ? [] : URUNLER;
    }
    $("izgara").innerHTML = bas + gosterilen.map((u, i) => {
      const f = fiyatli(u), m = MODEL[u.model];
      return `<article class="kart">
        <a class="kart-link" href="#${esc(u.kod)}" data-kod="${esc(u.kod)}">
          <div class="kart-resim"><img src="${esc(u.resim[0])}" alt="${esc(u.ad)}" width="800" height="800" ${i > 3 ? 'loading="lazy"' : ""}>${rozet(u.model)}</div>
          <div class="kart-ic"><span class="kart-ad">${esc(u.ad)}</span>${kartAlt(u, f)}
            <span class="kart-alt">${f ? `<span class="fiyat">${fiyatYazi(u)}</span>` : `<span class="fiyat yok">${esc(T.baasy_jakynda)}</span>`}
            ${f && m.muddet ? `<span class="kart-muddet">${IK.saat}${esc(m.muddet)}</span>` : ""}</span></div>
        </a>
        <button type="button" class="kalp-dug" data-sev="${esc(u.kod)}" aria-pressed="${sevMi(u.kod)}" aria-label="${esc(sevMi(u.kod) ? T.sev_cikar : T.sev_ekle)}">${IK.kalp}</button>
        <button type="button" class="kart-dug${f ? "" : " liste"}" data-kod="${esc(u.kod)}" aria-label="${esc(acDugme(u) + ": " + u.ad)}" title="${esc(acDugme(u))}">${f ? IK.sepet : IK.zil}</button>
      </article>`;
    }).join("");
  }

  function filtreSec(f, kaydir, gecmise) {
    if (!filtreGecerli(f)) f = "hepsi";
    filtre = f;
    if (f === "hepsi") { ara = ""; $("ara").value = ""; }
    const url = filtreLink(f).replace("#katalog", "").replace(/^\.\/$/, location.pathname + (tilEk() ? "?" + tilEk() : ""));
    const yeni = url + (location.hash && urunBul(location.hash.slice(1)) ? location.hash : "");
    if (gecmise && (location.pathname + location.search) !== yeni.split("#")[0]) history.pushState({ filtre: f }, "", yeni);
    else history.replaceState(history.state, "", yeni);
    filtreCiz(); izgaraCiz();
    if (kaydir) $("katalog").scrollIntoView({ behavior: "smooth" });
  }

  const pen = $("pen");
  let BASLIK = document.title;
  let acik = null, sec = 0, adet = 1, resimler = [];

  function galeriCiz() {
    $("galeri-iz").innerHTML = resimler.map((r, i) =>
      `<img src="${esc(r)}" alt="${esc(acik.ad)}${resimler.length > 1 ? `, ${T.suret} ${i + 1}` : ""}" width="800" height="800" tabindex="0" role="button" aria-description="${esc(T.buyut)}">`).join("");
    $("galeri-nokta").innerHTML = resimler.length > 1
      ? resimler.map((_, i) => `<button type="button" data-g="${i}" aria-label="${esc(T.suret_n(i + 1))}"></button>`).join("") : "";
    noktaGuncelle(0);
  }
  function noktaGuncelle(i) {
    $("galeri-nokta").querySelectorAll("button").forEach((b, j) => b.setAttribute("aria-current", j === i));
  }
  function resmeGit(src, yumusak = true) {
    const i = resimler.indexOf(src); if (i < 0) return;
    const iz = $("galeri-iz");
    const yakin = Math.abs(i - iz.scrollLeft / Math.max(1, iz.clientWidth)) <= 1.5;
    iz.scrollTo({ left: i * iz.clientWidth, behavior: yumusak && yakin ? "smooth" : "instant" });
    noktaGuncelle(i);
  }

  function penAc(kod, gecmis, korunan) {
    const u = urunBul(kod); if (!u) return;
    acik = u;
    if (korunan) { sec = korunan.sec; adet = korunan.adet; }
    else { adet = 1; sec = u.secenekler.length > 1 ? 1 : 0; }
    resimler = [...new Set([...u.resim, ...u.secenekler.map(s => s.resim).filter(Boolean)])];
    galeriCiz();
    $("pen-rozetler").innerHTML = rozet(u.model) + (u.yas ? `<span class="rozet rozet-yas">${esc(T.yas(u.yas))}</span>` : "");
    $("pen-ad").textContent = u.ad;
    $("pen-model").innerHTML = IK.bilgi + `<span>${esc(MODEL[u.model].not)}</span>`;
    $("pen-aciklama").textContent = u.aciklama;
    $("pen-bilgi").innerHTML = bilgiCiz(u);
    penSevCiz();
    penCiz();
    if (!pen.open) { pen.showModal(); document.documentElement.classList.add("kilit"); }
    if (!korunan) { pen.querySelector(".pen").scrollTop = 0; pen.querySelector(".pen-sag").scrollTop = 0; $("galeri-iz").scrollLeft = 0; }
    const s = u.secenekler[sec];
    if (fiyatli(u) && s && s.resim) requestAnimationFrame(() => resmeGit(s.resim, false));
    if (gecmis === "push") history.pushState({ pen: u.kod }, "", "#" + u.kod);
    else if (gecmis === "yerinde" && history.state && history.state.pen) history.replaceState({ pen: u.kod }, "", "#" + u.kod);
    else if (location.hash !== "#" + u.kod) history.replaceState(null, "", "#" + u.kod);
    document.title = u.ad + " · Ойнобала";
  }

  function penCiz() {
    const u = acik, m = MODEL[u.model], f = fiyatli(u);
    let h = "";
    if (f) {
      if (u.secenekler.length > 1) {
        h += `<span class="etiket" id="et-tur">${esc(T.tur_tanda)}</span><div class="secenekler" role="radiogroup" aria-labelledby="et-tur">` +
          u.secenekler.map((s, i) => `<button type="button" class="secenek" role="radio" data-i="${i}" aria-checked="${i === sec}">
            ${s.resim ? `<img src="${esc(s.resim)}" alt="" width="64" height="64">` : ""}
            <span class="s-yazi"><span class="s-ad">${esc(s.ad)}</span>${s.alt ? `<small>${esc(s.alt)}</small>` : ""}</span>
            <span class="s-fiyat">${som(s.fiyat)}</span><span class="s-isaret" aria-hidden="true"></span></button>`).join("") + `</div>`;
      } else {
        const s = u.secenekler[0];
        h += `<span class="etiket">${esc(T.topton)}</span><div class="secenek secenek-tek"><span class="s-yazi"><span class="s-ad">${esc(s.ad)}</span>${s.alt ? `<small>${esc(s.alt)}</small>` : ""}</span><span class="s-fiyat">${som(s.fiyat)}</span></div>`;
      }
      h += `<div class="satir"><span class="etiket">${esc(T.sany)}</span><div class="adet">
        <button type="button" data-adet="-1" aria-label="${esc(T.azaytuu)}" ${adet <= 1 ? "disabled" : ""}>−</button><output aria-live="polite">${adet}</output><button type="button" data-adet="1" aria-label="${esc(T.kobeytuu)}" ${adet >= 20 ? "disabled" : ""}>+</button></div></div>`;
    }
    $("pen-sec").innerHTML = h;
    const s = u.secenekler[sec];
    $("pen-fiyat").textContent = f ? fiyatYazi(u) : "";
    $("pen-toplam").innerHTML = f && s ? `<small>${u.secenekler.length > 1 ? esc(s.ad) + (adet > 1 ? " × " + adet : "") : esc(T.jalpy)}</small><b>${som(s.fiyat * adet)}</b>` : "";
    const sb = $("pen-sepet"), wa = $("pen-wa");
    sb.hidden = !f; wa.hidden = f;
    if (f) sb.innerHTML = IK.sepet + esc(T.sepete);
    else { wa.innerHTML = IK.zil + esc(m.buton); wa.href = waLink(T.tizme_msj(u.ad, u.kod)); }
  }

  function bilgiCiz(u) {
    const d = [];
    if (TESLIM.length) d.push(`<details><summary>${IK.kamyon}${esc(T.teslim)}</summary><ul>${TESLIM.map(t =>
      `<li><b>${esc(t.ad)} · ${esc(t.alt)}</b><span>${esc(t.metin)}</span></li>`).join("")}</ul></details>`);
    if (V.odeme && MODEL[u.model].fiyat) d.push(`<details><summary>${IK.odeme}${esc(T.tolom)}</summary><p>${esc(V.odeme)}</p></details>`);
    d.push(`<a class="pen-soru" href="${waLink(T.suroo_msj(u.ad, u.kod))}" target="_blank" rel="noopener">${IK.soru}<span>${esc(T.suroo)}</span>${IK.ok}</a>`);
    const benzer = URUNLER.filter(x => x.kod !== u.kod && x.kategori === u.kategori)
      .concat(URUNLER.filter(x => x.kod !== u.kod && x.kategori !== u.kategori)).slice(0, 4);
    if (benzer.length) d.push(`<div class="benzer"><span class="etiket">${esc(T.benzer)}</span><div class="benzer-iz">${benzer.map(x =>
      `<button type="button" class="benzer-kart" data-benzer="${esc(x.kod)}"><img src="${esc(x.resim[0])}" alt="" width="120" height="120" loading="lazy">
        <span>${esc(x.ad)}</span><small>${fiyatli(x) ? fiyatYazi(x) : esc(MODEL[x.model].ad)}</small></button>`).join("")}</div></div>`);
    return d.join("");
  }

  function kapandi() {
    if (!acik) return;
    const kod = acik.kod; acik = null;
    document.documentElement.classList.remove("kilit");
    document.title = BASLIK;
    if (location.hash === "#" + kod) {
      if (history.state && history.state.pen === kod) history.back();
      else history.replaceState(null, "", location.pathname + location.search);
    }
  }
  function kapat() { if (pen.open) { pen.close(); kapandi(); } }
  pen.addEventListener("close", kapandi);
  pen.addEventListener("cancel", e => { e.preventDefault(); kapat(); });

  document.addEventListener("click", e => {
    const d = e.target.closest(".dil [data-dil]");
    if (d) { dilSec(d.dataset.dil); return; }
    const sv = e.target.closest("[data-sev]");
    if (sv) { e.preventDefault(); sevDegis(sv.dataset.sev); return; }
    const f = e.target.closest("[data-filtre]");
    if (f) { e.preventDefault(); const cip = f.closest("#filtre"); filtreSec(f.dataset.filtre, !cip, !cip); if (cip) odakla(`#filtre [data-filtre="${f.dataset.filtre}"]`); return; }
    const k = e.target.closest("[data-kod]");
    if (k && !k.closest("dialog")) { e.preventDefault(); penAc(k.dataset.kod, "push"); return; }
    if (e.target.closest("[data-temizle]")) { ara = ""; $("ara").value = ""; filtreCiz(); izgaraCiz(); }
  });
  $("ara").addEventListener("input", () => { ara = $("ara").value; filtreCiz(); izgaraCiz(); });
  $("ara-form").addEventListener("submit", e => {
    e.preventDefault(); ara = $("ara").value; filtreCiz(); izgaraCiz();
    $("ara").blur(); $("katalog").scrollIntoView({ behavior: "smooth" });
  });
  $("pen-sec").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.i != null) { sec = +b.dataset.i; const r = acik.secenekler[sec].resim; if (r) resmeGit(r); }
    if (b.dataset.adet) adet = Math.min(20, Math.max(1, adet + +b.dataset.adet));
    penCiz();
    const ayni = $("pen-sec").querySelector(b.dataset.i != null ? `[data-i="${b.dataset.i}"]` : `[data-adet="${b.dataset.adet}"]`);
    if (ayni && !ayni.disabled) ayni.focus({ preventScroll: true });
  });
  $("pen-bilgi").addEventListener("click", e => {
    const b = e.target.closest("[data-benzer]");
    if (b) penAc(b.dataset.benzer, "yerinde");
  });
  $("galeri-nokta").addEventListener("click", e => { const b = e.target.closest("[data-g]"); if (b) resmeGit(resimler[+b.dataset.g]); });
  $("galeri-iz").addEventListener("scroll", () => {
    const iz = $("galeri-iz"); noktaGuncelle(Math.round(iz.scrollLeft / Math.max(1, iz.clientWidth)));
  }, { passive: true });
  $("kapat").addEventListener("click", kapat);
  pen.addEventListener("click", e => { if (e.target === pen) kapat(); });

  $("paylas").addEventListener("click", async () => {
    const url = location.origin + location.pathname + (dil === "ru" ? "?til=ru" : "") + "#" + acik.kod;
    if (navigator.share) { try { await navigator.share({ title: acik.ad + " · Ойнобала", url }); } catch (_) {} return; }
    try { await navigator.clipboard.writeText(url); bildir(T.kopyalandi); }
    catch (_) { prompt(T.shilteme, url); }
  });
  let bTimer;
  function bildir(t, dugme) {
    const b = $("bildirim");
    b.innerHTML = `<span>${esc(t)}</span>` + (dugme ? `<button type="button" data-bildirim>${esc(dugme)}</button>` : "");
    b.classList.add("goster");
    clearTimeout(bTimer); bTimer = setTimeout(() => b.classList.remove("goster"), dugme ? 4000 : 2200);
  }

  const SK = "oynobala-sepet";
  let sepet = [];
  try { sepet = JSON.parse(localStorage.getItem(SK) || "[]"); } catch (_) { sepet = []; }
  if (!Array.isArray(sepet)) sepet = [];
  let sTeslim = -1;
  const satirBul = x => { const u = x && urunBul(x.kod); const s = u && fiyatli(u) && u.secenekler.find(c => c.kod === x.sKod); return u && s ? { u, s, adet: x.adet } : null; };
  const satirlar = () => sepet.map(satirBul).filter(Boolean);
  const sepetAdet = () => satirlar().reduce((t, x) => t + x.adet, 0);
  const sepetToplam = () => satirlar().reduce((t, x) => t + x.s.fiyat * x.adet, 0);
  function sepetKaydet() {
    sepet = sepet.filter(x => satirBul(x) && Number.isInteger(x.adet) && x.adet > 0).map(x => ({ ...x, adet: Math.min(20, x.adet) }));
    try { localStorage.setItem(SK, JSON.stringify(sepet)); } catch (_) {}
    sepetGuncelle();
  }
  function sepeteEkle(u, s, n) {
    const var_ = sepet.find(x => x.sKod === s.kod);
    if (var_) var_.adet = Math.min(20, var_.adet + n); else sepet.push({ kod: u.kod, sKod: s.kod, adet: n });
    sepetKaydet();
  }
  function sepetMesaj() {
    const sat = satirlar(), t = TESLIM[sTeslim];
    const m = [T.msj_bas, ""];
    sat.forEach((x, i) => {
      m.push(`${i + 1}. ${x.u.ad}`);
      m.push(`    ${T.msj_tur}: ${x.s.ad}${x.s.alt ? " (" + x.s.alt + ")" : ""}`);
      m.push(`    ${T.msj_kod}: ${x.s.kod}`);
      m.push(`    ${x.adet} × ${som(x.s.fiyat)} = ${som(x.s.fiyat * x.adet)}`);
    });
    m.push("", `💰 ${T.msj_oyuncak}: ${som(sepetToplam())}`);
    if (sat.some(x => x.u.model === "zakaz")) m.push(`ℹ️ ${T.msj_sart}`);
    if (t) m.push(`🚚 ${T.msj_teslim}: ${t.ad}${t.alt ? " (" + t.alt + ")" : ""}`);
    if (t && t.sor) m.push(`📍 ${t.sor}`);
    m.push(`👤 ${T.msj_at}`);
    return m.join("\n");
  }
  function sepetGuncelle() {
    const n = sepetAdet();
    $("sepet-say").textContent = n; $("sepet-say").hidden = !n;
    $("sc-say").textContent = n; $("sc-toplam").textContent = som(sepetToplam());
    $("sepet-cubuk").hidden = !n;
    document.documentElement.classList.toggle("sepet-dolu", n > 0);
    if ($("sepet").open) sepetCiz();
  }
  function sepetCiz() {
    const sat = satirlar();
    if (!sat.length) {
      $("sepet-govde").innerHTML = `<div class="sp-bos"><span class="sp-bos-ikon">${IK.sepet}</span><b>${esc(T.sepet_bos)}</b><p>${esc(T.sepet_bos_p)}</p>
        <button type="button" class="dug dug-turkuaz" data-sepet-katalog>${esc(cevir("Оюнчуктарды көрүү"))}</button></div>`;
      $("sepet-alt").innerHTML = ""; return;
    }
    const t = TESLIM[sTeslim];
    $("sepet-govde").innerHTML = `<ul class="sp-liste">${sat.map(x => `<li>
        <img src="${esc(x.s.resim || x.u.resim[0])}" alt="" width="72" height="72">
        <div class="sp-bilgi"><b>${esc(x.u.ad)}</b><small>${esc(x.s.ad)}${x.s.alt ? " · " + esc(x.s.alt) : ""}</small>
          <div class="sp-sira"><div class="adet adet-kucuk">
            <button type="button" data-s-adet="-1" data-s="${esc(x.s.kod)}" aria-label="${esc(T.azaytuu)}" ${x.adet <= 1 ? "disabled" : ""}>−</button><output>${x.adet}</output><button type="button" data-s-adet="1" data-s="${esc(x.s.kod)}" aria-label="${esc(T.kobeytuu)}" ${x.adet >= 20 ? "disabled" : ""}>+</button></div>
            <span class="sp-fiyat">${som(x.s.fiyat * x.adet)}</span></div></div>
        <button type="button" class="sp-sil" data-s-sil="${esc(x.s.kod)}" aria-label="${esc(T.ochur)}">${IK.sil}</button></li>`).join("")}</ul>
      ${TESLIM.length ? `<span class="etiket" id="et-steslim">${esc(T.teslim)}</span><div class="teslim-sec" role="radiogroup" aria-labelledby="et-steslim">${TESLIM.map((d, i) =>
        `<button type="button" role="radio" data-st="${i}" aria-checked="${i === sTeslim}"><span class="ts-ikon">${IK[d.ikon] || IK.kamyon}</span><span><b>${esc(d.ad)}</b><small>${esc(d.alt)}</small></span></button>`).join("")}</div>
        <p class="teslim-aciklama${t ? "" : " ta-uyari"}">${esc(t ? t.metin : T.teslim_tanda)}</p>` : ""}
      ${MODEL.zakaz ? `<div class="sp-not">${IK.bilgi}<span>${esc(MODEL.zakaz.not)}</span></div>` : ""}`;
    $("sepet-alt").innerHTML = `<dl class="sp-ozet">
        <div><dt>${esc(T.oyuncak_n(sepetAdet()))}</dt><dd>${som(sepetToplam())}</dd></div>
        <div><dt>${esc(T.teslim)}</dt><dd>${esc(t && t.ucret || T.ozuncho)}</dd></div>
        <div class="sp-jalpy"><dt>${esc(T.jalpy)}<small>${esc(T.jalpy_alt)}</small></dt><dd>${som(sepetToplam())}</dd></div></dl>
      <a class="dug dug-wa dug-genis" href="${t ? waLink(sepetMesaj()) : "#et-steslim"}"${t ? ' target="_blank" rel="noopener"' : ' aria-disabled="true"'} data-sepet-gonder>${IK.wa}${esc(T.gonder)}</a>
      <p class="sp-dipnot">${esc(T.dipnot)}</p>`;
    $("sepet-govde").insertAdjacentHTML("beforeend", `<div class="sp-diger"><span>${esc(T.ig_not)}</span>
        <div><button type="button" class="dug dug-kucuk dug-cizgi" data-kopyala>${esc(T.kopyala)}</button>
        <a class="dug dug-kucuk dug-cizgi" href="https://ig.me/m/${esc(HAM.instagram)}" target="_blank" rel="noopener">${IK.ig}${esc(T.ig_yaz)}</a></div></div>`);
  }
  function sepetAc() {
    const penAcikti = pen.open;
    if (penAcikti) kapat();
    sepetCiz();
    if (!$("sepet").open) {
      $("sepet").showModal(); document.documentElement.classList.add("kilit");
      if (!penAcikti) history.pushState({ sepet: 1 }, "", location.href);
    }
  }
  function sepetKapat() {
    if (!$("sepet").open) return;
    $("sepet").close(); document.documentElement.classList.remove("kilit");
    if (history.state && history.state.sepet) history.back();
  }
  addEventListener("popstate", () => {
    if ($("sepet").open && !(history.state && history.state.sepet)) { $("sepet").close(); document.documentElement.classList.remove("kilit"); }
  });
  $("sepet").addEventListener("close", () => document.documentElement.classList.remove("kilit"));
  $("sepet").addEventListener("cancel", e => { e.preventDefault(); sepetKapat(); });
  $("sepet").addEventListener("click", e => {
    if (e.target === $("sepet")) return sepetKapat();
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.sAdet) { const x = sepet.find(y => y.sKod === b.dataset.s); if (x) x.adet = Math.min(20, Math.max(1, x.adet + +b.dataset.sAdet)); sepetKaydet(); }
    else if (b.dataset.sSil) { sepet = sepet.filter(y => y.sKod !== b.dataset.sSil); sepetKaydet(); }
    else if (b.dataset.st != null) { sTeslim = +b.dataset.st; sepetCiz(); }
    else if (b.hasAttribute("data-sepet-katalog")) { sepetKapat(); $("katalog").scrollIntoView({ behavior: "smooth" }); }
  });
  $("sepet").addEventListener("click", e => {
    const a = e.target.closest("[data-sepet-gonder],[data-kopyala]");
    if (!a || TESLIM[sTeslim] || !TESLIM.length) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const g = $("sepet").querySelector(".teslim-sec");
    g.scrollIntoView({ behavior: "smooth", block: "center" });
    g.classList.remove("titre"); void g.offsetWidth; g.classList.add("titre");
    g.querySelector("button").focus({ preventScroll: true });
  }, true);
  $("sepet-kapat").addEventListener("click", sepetKapat);
  $("sepet-ac").addEventListener("click", sepetAc);
  $("sepet-cubuk-dug").addEventListener("click", sepetAc);
  $("pen-sepet").addEventListener("click", () => {
    const u = acik, s = u && u.secenekler[sec]; if (!s) return;
    sepeteEkle(u, s, adet); kapat();
    bildir(T.sepete_kosuldu, T.sepeti_ac);
  });
  $("bildirim").addEventListener("click", e => { if (e.target.closest("[data-bildirim]")) { $("bildirim").classList.remove("goster"); setTimeout(sepetAc, 60); } });
  addEventListener("storage", e => {
    if (e.key === SK) { try { sepet = JSON.parse(e.newValue || "[]"); } catch (_) { sepet = []; } if (!Array.isArray(sepet)) sepet = []; sepetGuncelle(); }
  });


  function odakla(sec) { const el = document.querySelector(sec); if (el) el.focus({ preventScroll: true }); }

  function sevDegis(kod) {
    const ekle = !sevMi(kod);
    sevimli = ekle ? [...sevimli, kod] : sevimli.filter(k => k !== kod);
    try { localStorage.setItem(SV, JSON.stringify(sevimli)); } catch (_) {}
    if (ekle) bildir(T.sev_eklendi);
    filtreCiz(); izgaraCiz();
    if (acik) penSevCiz(); else odakla(`#izgara [data-sev="${kod}"]`);
  }
  function penSevCiz() {
    const b = $("pen-sev"), v = sevMi(acik.kod);
    b.setAttribute("aria-pressed", v); b.setAttribute("aria-label", v ? T.sev_cikar : T.sev_ekle);
  }
  $("pen-sev").addEventListener("click", () => { if (acik) sevDegis(acik.kod); });

  const buyuk = $("buyuk");
  let bIndex = 0;
  function buyukGit(i, yumusak = true) {
    bIndex = Math.max(0, Math.min(resimler.length - 1, i));
    const iz = $("buyuk-iz");
    iz.scrollTo({ left: bIndex * iz.clientWidth, behavior: yumusak ? "smooth" : "auto" });
    buyukSay();
  }
  function buyukSay() {
    $("buyuk-say").textContent = resimler.length > 1 ? `${bIndex + 1} / ${resimler.length}` : "";
    $("buyuk-onceki").hidden = $("buyuk-sonraki").hidden = resimler.length < 2;
    $("buyuk-onceki").disabled = bIndex === 0; $("buyuk-sonraki").disabled = bIndex === resimler.length - 1;
  }
  function buyukAc(i) {
    if (!acik) return;
    $("buyuk-iz").innerHTML = resimler.map((r, j) => `<figure><img src="${esc(r)}" alt="${esc(acik.ad)}${resimler.length > 1 ? `, ${T.suret} ${j + 1}` : ""}"></figure>`).join("");
    buyuk.showModal();
    requestAnimationFrame(() => buyukGit(i, false));
  }
  $("galeri-iz").addEventListener("click", e => {
    const img = e.target.closest("img"); if (img) buyukAc([...$("galeri-iz").children].indexOf(img));
  });
  $("galeri-iz").addEventListener("keydown", e => {
    const img = e.target.closest("img"); if (img && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); buyukAc([...$("galeri-iz").children].indexOf(img)); }
  });
  document.addEventListener("keydown", e => {
    const r = e.target.closest && e.target.closest('[role=radiogroup] [role=radio]');
    if (!r || !["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"].includes(e.key)) return;
    e.preventDefault();
    const grup = r.closest("[role=radiogroup]"), hepsi = [...grup.querySelectorAll("[role=radio]")];
    const yon = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1;
    const hedef = hepsi[(hepsi.indexOf(r) + yon + hepsi.length) % hepsi.length];
    const anahtar = hedef.dataset.i != null ? `[data-i="${hedef.dataset.i}"]` : `[data-st="${hedef.dataset.st}"]`;
    const kim = grup.getAttribute("aria-labelledby");
    hedef.click();
    const yeni = document.querySelector(`[aria-labelledby="${kim}"] ${anahtar}`); if (yeni) yeni.focus();
  });
  $("buyuk-kapat").addEventListener("click", () => buyuk.close());
  $("buyuk-onceki").addEventListener("click", () => buyukGit(bIndex - 1));
  $("buyuk-sonraki").addEventListener("click", () => buyukGit(bIndex + 1));
  buyuk.addEventListener("keydown", e => { if (e.key === "ArrowLeft") buyukGit(bIndex - 1); if (e.key === "ArrowRight") buyukGit(bIndex + 1); });
  $("buyuk-iz").addEventListener("scroll", () => {
    const iz = $("buyuk-iz"); const i = Math.round(iz.scrollLeft / Math.max(1, iz.clientWidth));
    if (i !== bIndex) { bIndex = i; buyukSay(); }
  }, { passive: true });
  $("buyuk-iz").addEventListener("click", e => {
    const img = e.target.closest("img");
    if (!img) { if (e.target.closest("figure")) buyuk.close(); return; }
    if (matchMedia("(hover:none)").matches) return;
    const r = img.getBoundingClientRect();
    img.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
    img.classList.toggle("yakin");
  });
  buyuk.addEventListener("close", () => { $("buyuk-iz").innerHTML = ""; });

  $("sepet").addEventListener("click", async e => {
    if (!e.target.closest("[data-kopyala]")) return;
    try { await navigator.clipboard.writeText(sepetMesaj()); bildir(T.kopyalandi_msj); }
    catch (_) { prompt(T.kopyala, sepetMesaj()); }
  });

  function dilSec(d) {
    if (d !== "ru" && d !== "ky") return;
    dil = d; T = DIL.arayuz[dil] || DIL.arayuz.ky;
    try { localStorage.setItem(DK, dil); } catch (_) {}
    if (q.get("til")) { q.set("til", dil); history.replaceState(history.state, "", "?" + q.toString() + location.hash); }
    const aciktaki = acik && { kod: acik.kod, sec, adet };
    veriKur(); sayfaCevir(); bolumleriCiz(); filtreCiz(); izgaraCiz(); sepetGuncelle();
    if (aciktaki && pen.open) penAc(aciktaki.kod, "yerinde", aciktaki);
  }

  function hashIzle() {
    const kod = decodeURIComponent(location.hash.slice(1));
    if (urunBul(kod)) { if (!pen.open || !acik || acik.kod !== kod) penAc(kod); }
    else if (pen.open) kapat();
  }
  addEventListener("hashchange", hashIzle);
  addEventListener("popstate", () => {
    const p = new URLSearchParams(location.search);
    let f = p.get("kat") ? "kat:" + p.get("kat") : p.get("tur") ? "tur:" + p.get("tur") : "hepsi";
    if (!filtreGecerli(f)) f = "hepsi";
    if (f !== filtre && filtre !== "sev") { filtre = f; filtreCiz(); izgaraCiz(); }
  });

  const yuzen = document.querySelector(".wa-yuzen");
  function kaydir() {
    const altta = innerHeight + scrollY > document.body.scrollHeight - 260;
    yuzen.classList.toggle("gizli", scrollY < 420 || altta);
  }
  addEventListener("scroll", kaydir, { passive: true });

  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add("gorundu"); io.unobserve(x.target); } }), { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".avantaj, .vitrin, .bant, #kantip .kap, #teslim .kap, #sss .kap").forEach(el => {
      if (el.getBoundingClientRect().top > innerHeight) { el.classList.add("goz"); io.observe(el); }
    });
  }

  (function yapisalVeri() {
    const H = yerel("ky"), adres = location.origin + location.pathname;
    const urunler = H.urunler.filter(u => H.modeller[u.model] && H.modeller[u.model].fiyat && u.secenekler.length).map(u => ({
      "@type": "Product", name: u.ad, description: u.aciklama, sku: u.kod, url: adres + "#" + u.kod,
      image: u.resim.map(r => new URL(r, adres).href),
      offers: { "@type": "AggregateOffer", priceCurrency: "KGS", lowPrice: enUcuz(u), highPrice: Math.max(...u.secenekler.map(s => s.fiyat)),
        offerCount: u.secenekler.length, availability: u.model === "dayar" ? "https://schema.org/InStock" : "https://schema.org/PreOrder" }
    }));
    const s = document.createElement("script");
    s.type = "application/ld+json";
    s.textContent = JSON.stringify({ "@context": "https://schema.org", "@graph": [
      { "@type": "OnlineStore", name: "Ойнобала", url: adres, logo: new URL("logo.png", adres).href, sameAs: [IG], areaServed: "KG" }, ...urunler] });
    document.head.appendChild(s);
  })();

  sayfaCevir(); bolumleriCiz(); filtreCiz(); izgaraCiz(); kaydir(); sepetKaydet();
  hashIzle();
}

(function () {
  if (window.OYNOBALA_DIL) return oynobalaBaslat();
  const s = document.createElement("script");
  s.src = "dil.js?v=" + Date.now();
  s.onload = s.onerror = () => oynobalaBaslat();
  document.head.appendChild(s);
})();
