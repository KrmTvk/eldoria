// ELDORIA 3.6.0: arkadaş listesi, özel mesajlar, oyuncu profili, engelleme, şikâyet ve sohbet süzgeci.
//   Öteki oyuncular yapay zekâdır; bu, listede, profilde ve sorulunca mesajda da yazar.
//   Kayıt: Ek.ar = { d: [arkadaş no], g: [[no, zaman]] giden istek, b: [no] gelen istek, e: [no] engellenen, s: [[no, neden, zaman]] şikâyet, m: [[no, okunmamış, cevap bekliyor, [[zaman, ben mi, yazı]]]], t: son istek zamanı }
import { yontem, sar, olay, tam, Text, Btn, Icon, KOMUT, oyun, AYAR } from "./yenilikler.js";
import { PENCERE, MENU_EK, simdi, sureYaz } from "./yasam.js";
import { kadro, hal, yzPuan, yzDurum, yzIsik, gucPuani, ILK_PUAN, CEVAP } from "./oyuncular.js";
import { uyelik } from "./grup.js";
import { takim } from "./gorev.js";
import { DIYARLAR } from "./diyar.js";
import { unvan, BASARIM, alindi, gorunur } from "./unvan.js";
import { bitenBolum, BOLUM_SAYI } from "./gorev.js";
import { el, sayi, kar } from "./cuzdan.js";
import { KRALLIK } from "./krallik.js";
const { U, E } = window.eldoria;
const W = E.World.prototype;
const TAVAN = 40, KISI = 8, SATIR = 12, UZUN = 140;
const SEVIYE = 3;
const sec = (l) => l[Math.floor(Math.random() * l.length)];

/* ================================================================ Kayıt */
const bos = () => ({ d: [], g: [], b: [], e: [], s: [], m: [], t: 0 });
export const ar = (c) => (c.Ek.ar ??= bos());
const oku = (c) => c.Ek.ar ?? bos();
const no_ = (x) => Array.isArray(x) ? [...new Set(x.map((n) => tam(n, 0, 61)))] : [];
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const o = JSON.parse(ham.ToString()).ar;
    if (o) c.Ek.ar = {
      d: no_(o.d).slice(0, TAVAN), b: no_(o.b).slice(0, 5), e: no_(o.e), t: tam(o.t, 0, 4e9),
      g: (Array.isArray(o.g) ? o.g : []).slice(0, 12).map((x) => [tam(x?.[0], 0, 61), tam(x?.[1], 0, 4e9)]),
      s: (Array.isArray(o.s) ? o.s : []).slice(-20).map((x) => [tam(x?.[0], 0, 61), tam(x?.[1], 0, 9), tam(x?.[2], 0, 4e9)]),
      m: (Array.isArray(o.m) ? o.m : []).slice(0, KISI).map((x) => [tam(x?.[0], 0, 61), tam(x?.[1], 0, 99), tam(x?.[2], 0, 4e9), (Array.isArray(x?.[3]) ? x[3] : []).slice(-SATIR).map((y) => [tam(y?.[0], 0, 4e9), y?.[1] ? 1 : 0, String(y?.[2] ?? "").slice(0, UZUN)])]),
    };
  } catch {}
  return c;
});

/* ================================================================ Kim, nerede, ne yapıyor */
const dilim = (o) => Math.floor((simdi() + o.no * 617) / 2400);
/** Kırk dakikalık dilimlerle girip çıkarlar */
export const cevrimici = (o) => kar(o.no * 97 + dilim(o) * 13 + 5) < 0.66;
const IS = ["Zindanda", "Pazarda", "Avda", "Avda", "Avda", "Balık tutuyor", "Görevde", "Maden kazıyor"];
export const nerede = (o) => {
  if (!cevrimici(o)) return `${sureYaz(600 + Math.floor(kar(o.no * 31 + dilim(o)) * 18000))} önce buradaydı`;
  const sv = hal(o).sv, l = DIYARLAR.filter((d) => (!d.k || d.k === o.f) && sv >= d.sv[0] - 2 && sv <= d.sv[1] + 4), is = IS[Math.floor(kar(o.no * 11 + dilim(o) * 7) * IS.length)];
  return l.length ? `${is} · ${l[Math.floor(kar(o.no * 5 + dilim(o) * 3) * l.length)].ad}` : `${is} · ${o.f === 1 ? "Taçkent" : "Noxar"}`;
};
const kisi = (no) => kadro(oyun().Data)[no];
const bulAd = (ad) => kadro(oyun().Data).find((o) => o.ad === ad);
/** Yapay zekânın unvanı: seviyesinin yettiği başarımlardan biri */
const UNVAN = BASARIM.map((b, i) => [b[7], b[0], i]).filter(([u]) => u);
const yzUnvan = (o) => { const sv = hal(o).sv, l = UNVAN.slice(0, Math.max(1, Math.round((UNVAN.length * sv) / 110))); return kar(o.no * 19) < 0.25 ? "" : l[Math.floor(kar(o.no * 23 + 1) * l.length)][0]; };
export const engelli = (c, no) => oku(c).e.includes(no);
const okunmamis = (c) => oku(c).m.reduce((n, x) => n + x[1], 0);

/* ================================================================ İstekler */
const haber = (w, p, S, N, yazi = "") => w.Emit(olay({ T: "ark", S, N, X: p.Pos.X, Z: p.Pos.Z, Dst: p.Id, R: 0, OnlyFor: p.Id, Id: 0, ...(yazi ? { S: S + "|" + yazi } : {}) }));
const konusmaAc = (a, no) => { let k = a.m.find((x) => x[0] === no); if (!k) { k = [no, 0, 0, []]; a.m.unshift(k); if (a.m.length > KISI) a.m.length = KISI; } return k; };
const yazdir = (w, p, no, ben, yazi) => {
  const a = ar(p.C), k = konusmaAc(a, no);
  k[3].push([Math.floor(simdi()), ben ? 1 : 0, yazi.slice(0, UZUN)]);
  if (k[3].length > SATIR) k[3].splice(0, k[3].length - SATIR);
  if (!ben) k[1] = Math.min(99, k[1] + 1);
  a.m.splice(a.m.indexOf(k), 1), a.m.unshift(k);
};
/** N: oyuncu, S: ekle, geri, kabul, ret, sil, engel, ac, sikayet:<neden>, oku, temizle */
KOMUT.ark = function (p, k) {
  const c = p.C, a = ar(c), no = k.N, o = kadro(this.Data)[no], [is, ek] = String(k.S).split(":");
  if (!o) return;
  const cik = (l) => { const i = l.indexOf(no); if (i >= 0) l.splice(i, 1); };
  const g = a.g.findIndex((x) => x[0] === no);
  if (is === "ekle") {
    if (c.Level < SEVIYE) return this.Fail(p, `Arkadaşlar ${SEVIYE}. seviyede açılır.`);
    if (a.d.includes(no) || g >= 0) return;
    if (o.f !== c.Faction.Index) return this.Fail(p, "Karşı krallığın savaşçısıyla arkadaş olunmaz.");
    if (a.d.length >= TAVAN) return this.Fail(p, `Listen dolu: en çok ${TAVAN} arkadaş.`);
    cik(a.e);
    if (a.b.includes(no)) return cik(a.b), a.d.push(no), haber(this, p, "dost", no), p.Touch();
    a.g.push([no, Math.floor(simdi())]);
    if (a.g.length > 12) a.g.shift();
    this.Toast(p, `${o.ad} oyuncusuna istek gönderildi`, 1);
  } else if (is === "geri") g >= 0 && a.g.splice(g, 1);
  else if (is === "kabul") { if (!a.b.includes(no) || a.d.length >= TAVAN) return; cik(a.b); a.d.push(no); haber(this, p, "dost", no); }
  else if (is === "ret") cik(a.b);
  else if (is === "sil") cik(a.d);
  else if (is === "ac") cik(a.e);
  else if (is === "oku") { const m = a.m.find((x) => x[0] === no); if (!m?.[1]) return; m[1] = 0; }
  else if (is === "temizle") a.m = a.m.filter((x) => x[0] !== no);
  else if (is === "engel" || is === "sikayet") {
    if (is === "sikayet") a.s.push([no, tam(ek, 0, 9), Math.floor(simdi())]), a.s.splice(0, a.s.length - 20);
    cik(a.d), cik(a.b), g >= 0 && a.g.splice(g, 1);
    a.m = a.m.filter((x) => x[0] !== no);
    if (!a.e.includes(no)) a.e.push(no);
    if (uyelik(c).includes(no)) KOMUT.gck.call(this, p, { N: no });
    this.Toast(p, is === "engel" ? `${o.ad} engellendi` : "Şikâyetin bu cihazda kaydedildi, oyuncu engellendi", 1);
  } else return;
  p.Touch();
};
/** Arkadaşını ya da seçtiğin oyuncuyu doğrudan gruba çağırır */
KOMUT.arg = function (p, k) {
  const c = p.C, o = kadro(this.Data)[k.N], l = uyelik(c);
  if (!o || l.includes(k.N)) return;
  if (o.f !== c.Faction.Index) return this.Fail(p, "Karşı krallığın savaşçısı grubuna giremez.");
  if (!cevrimici(o)) return this.Fail(p, `${o.ad} şu an çevrimdışı.`);
  if (l.length >= 4) return this.Fail(p, "Grubun dolu, önce birini çıkar.");
  c.Ek.gr = [...l, k.N];
  (p.$grupAt ??= {})[k.N] = this.Time + 1;
  p.RefreshStats();
  p.Touch();
  this.Toast(p, `${o.ad} yola çıktı`, 1);
};

/* ================================================================ Mesajlar */
const norm = (s) => s.toLocaleLowerCase("tr").replace(/[^\p{L}\p{N}+ ?]/gu, " ");
const SORU_YZ = /yapay|robot|\bbot\b|botsun|botmusun|gerçek (mi|kişi|oyuncu|insan)|insan mı/;
const GENEL = ["Haklısın", "Olabilir, bir denerim", "Ben de öyle düşünüyorum", "Bunu bilmiyordum", "Akşam bakarım ona", "Güzel, devam et", "Anladım"];
const yanit = (o, c, m) => {
  const q = norm(m), h = hal(o);
  if (SORU_YZ.test(q)) return "Ben yapay zekâyım, beni oyun yönetiyor. Buradaki öteki oyuncular da öyle.";
  if (/nerede|neredesin|napıyo|ne yapıyo/.test(q)) return `${nerede(o).replace(" · ", ", ")}. Sen neredesin?`;
  if (/grup|zindan|birlikte|yardım|\bgel(ir|sene|in)?\b|akın/.test(q)) return sec(["Olur, profilimden gruba çağır, hemen gelirim", "Gruba çağır, geliyorum", "Tamam, çağır beni"]);
  if (/kaç(ıncı)? sev|seviyen|kaç lev|\bsv\b/.test(q)) return `${h.sv}. seviyedeyim`;
  if (/lonca/.test(q)) return `Ben ${o.lonca} loncasındayım`;
  if (/hediye|altın ver|eşya ver/.test(q)) return "Pazara ucuza koyarım, bir bak istersen";
  const t = CEVAP.find(([r]) => r.test(q));
  if (t) { const l = t[1](c.Name); return l[Math.floor(Math.random() * l.length)]; }
  return /\?/.test(m) ? "Emin değilim, Rehber'de yazıyor olabilir" : sec(GENEL);
};
/** N: kime, S: yazı */
KOMUT.msj = function (p, k) {
  const c = p.C, o = kadro(this.Data)[k.N], yazi = temizle(String(k.S).replace(/\s+/g, " ").trim()).slice(0, UZUN);
  if (!o || !yazi || engelli(c, k.N)) return;
  yazdir(this, p, k.N, true, yazi);
  const m = konusmaAc(ar(c), k.N);
  /* Çevrimiçiyse birazdan, değilse dönünce yazar */
  m[2] = Math.floor(simdi()) + 2 + Math.floor(Math.random() * 4);
  p.Touch();
};
const DAVET = [
  (o) => `Zindana giriyoruz, bir kişi eksik. Gelirsen beni gruba çağır`, () => "Bugünün buyruklarını bitirdin mi? Ben sonuncudayım", (o, c) => (c.Level % 10 === 0 ? `${c.Level} olmuşsun, helal` : "Seviyen iyi gidiyor"),
  () => "Pazarda ucuza bileklik gördüm, bakmak istersen", () => "İstila başlarsa haber ver, birlikte tutalım", (o) => `${nerede(o).split(" · ")[1] ?? "Bizim orada"} bugün kalabalık, av çok`,
];
yontem(E.World, "StepPlayer", function (eski, p) {
  eski(p);
  if (this.Tick % 20 !== 9 || !p.C.Ek.ar && p.C.Level < 5) return;
  const c = p.C, a = c.Ek.ar ??= bos(), t = Math.floor(simdi()), K = kadro(this.Data);
  /* Cevap bekleyen konuşmalar */
  for (const m of a.m) {
    if (!m[2] || t < m[2]) continue;
    const o = K[m[0]];
    if (!cevrimici(o)) continue;
    const son = [...m[3]].reverse().find((x) => x[1]);
    m[2] = 0;
    if (son) { const y = yanit(o, c, son[2]); yazdir(this, p, o.no, false, y); haber(this, p, "msj", o.no, y); p.Touch(); }
    return;
  }
  /* Giden istekler: çevrimiçi olan yarım dakikada karar verir */
  const g = a.g.find(([no, z]) => t - z > 14 + (no % 5) * 6 && cevrimici(K[no]));
  if (g) {
    a.g.splice(a.g.indexOf(g), 1);
    if (kar(g[0] * 41 + Math.floor(g[1] / 60)) < 0.88 && a.d.length < TAVAN) { a.d.push(g[0]); const y = sec(["Eklediğin için sağ ol", "Selam, birlikte zindana gireriz", "Memnun oldum, ava çıkarsan çağır"]); yazdir(this, p, g[0], false, y); haber(this, p, "dost", g[0]); }
    else haber(this, p, "ret", g[0]);
    return p.Touch();
  }
  /* Arada bir seviyene yakın biri istek gönderir, arkadaşların da yazar */
  if (this.sinama || c.Level < 5 || E.GameSettings.$sessiz) return;
  if (!a.t || a.t > t + 7200) return void (a.t = t + 420);
  if (t < a.t) return;
  a.t = t + 1500 + Math.floor(Math.random() * 1500);
  const dost = a.d.map((n) => K[n]).filter(cevrimici);
  if (dost.length && Math.random() < 0.55) { const o = sec(dost), y = sec(DAVET)(o, c); yazdir(this, p, o.no, false, y); haber(this, p, "msj", o.no, y); }
  else if (a.b.length < 3 && a.d.length < 25) {
    const l = K.filter((o) => o.f === c.Faction.Index && cevrimici(o) && !a.d.includes(o.no) && !a.b.includes(o.no) && !a.e.includes(o.no) && !a.g.some((x) => x[0] === o.no)).sort((x, y) => Math.abs(hal(x).sv - c.Level) - Math.abs(hal(y).sv - c.Level)).slice(0, 8);
    if (l.length) { const o = sec(l); a.b.push(o.no); haber(this, p, "istek", o.no); }
  }
  p.Touch();
});
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "ark");
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T !== "ark") return eski(o);
  const [S, ...y] = String(o.S).split("|"), k = kisi(o.N), P = oyun().Panels;
  if (!k) return;
  if (S === "msj") {
    if (P.Open && P.kind === "mesaj" && P.$mk === o.N) return void mesajEkle(P, o.N);
    this.hud.$arBildir?.(k, y.join("|"));
    return void this.sound.Play("ui", 0.6, 0, 1.25);
  }
  this.hud.Toast(S === "dost" ? `${k.ad} ile arkadaş oldunuz` : S === "istek" ? `${k.ad} arkadaşlık isteği gönderdi` : `${k.ad} isteğini kabul etmedi`, S !== "ret");
  if (S === "dost") this.sound.Play("levelup", 0.5, 0, 1.3);
});

/* ================================================================ Sohbet süzgeci: sövgüyü yıldızlar */
const KOTU = /(?<![\p{L}])(am[ıi]na|amk|aq|orospu\p{L}*|piç\p{L}*|sikt?i\p{L}*|sikey?i?m\p{L}*|yarr?a[kğ]\p{L}*|göt\p{L}{0,4}|ibne\p{L}*|kahpe\p{L}*|pezevenk\p{L}*|gavat\p{L}*|şerefsiz\p{L}*|salak\p{L}{0,3}|gerizekal[ıi]\p{L}*|aptal\p{L}{0,3})(?![\p{L}])/giu;
export const temizle = (m) => (window.eldoria.ayar?.suzgec === 0 ? m : m.replace(KOTU, (x) => x[0] + "*".repeat(Math.max(2, x.length - 1))));
yontem(E.LocalSession, "SendChat", function (eski, m) { return eski(temizle(String(m))); });
/* Engellenenin yazdığı görünmez */
yontem(E.Panels, "AddChat", function (eski, n) {
  const c = this.s?.Self, o = c?.Ek.ar?.e.length && bulAd(n.From);
  if (o && engelli(c, o.no)) return;
  n.Text = temizle(n.Text);
  eski(n);
});

/* ================================================================ Pencereler */
const yuz = (o) => Icon(window.eldoria.yuz(o.sinif.Id, o.kadin), "ar-yuz f" + o.f).el;
const satir = (o, alt, ...sag) => {
  const on = cevrimici(o), d = el("div", "ar-satir" + (on ? "" : " yok"), yuz(o), el("div", "ar-govde", el("b", "", o.ad, el("i", on ? "on" : "")), el("span", "", alt)), ...sag.filter(Boolean).map((x) => x.el ?? x));
  d.addEventListener("click", (e) => { if (!e.target.closest(".btn")) profilAc(o.no); });
  return d;
};
export const profilAc = (no) => { const P = oyun().Panels; P.$pr = no; P.$prS = null; P.Go("profil"); };
export const mesajAc = (no) => { const P = oyun().Panels; P.$mk = no; P.Go("mesaj"); };
window.eldoria.$profilAc = (ad) => { const o = bulAd(ad); if (o) profilAc(o.no); return !!o; };
const SEKME = ["Arkadaşlar", "İstekler", "Bul", "Engellenen"];
PENCERE.arkadas = function () {
  const s = this.s, c = s.Self, a = oku(c), B = this.body.el, D = s.Data, K = kadro(D), no = (this.$arS ??= 0), is = (n, k) => () => s.Request("ark", 0, n, k);
  this.title.text = "Arkadaşlar";
  this.note.text = `${a.d.filter((n) => cevrimici(K[n])).length}/${a.d.length} çevrimiçi`;
  this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
  this.foot.Add(Btn("Profilim", "btn", () => profilAc(-1)));
  this.foot.Add(Btn("Mesajlar" + (okunmamis(c) ? ` (${okunmamis(c)})` : ""), "btn primary", () => ((this.$mk = null), this.Go("mesaj"))));
  if (c.Level < SEVIYE) return void this.body.Add(Text(`Arkadaşlar ${SEVIYE}. seviyede açılır.`, "text"));
  const cub = el("div", "ln-sekme ar-sekme");
  SEKME.forEach((ad, i) => { const n = i === 1 ? a.b.length : 0, b = el("button", i === no ? "on" : "", ad, ...(n ? [el("i", "", n)] : [])); b.type = "button"; b.addEventListener("click", () => ((this.$arS = i), this.Clicked?.(), this.Rebuild())); cub.append(b); });
  B.append(cub);
  if (no === 0) {
    const l = a.d.map((n) => K[n]).sort((x, y) => cevrimici(y) - cevrimici(x) || hal(y).sv - hal(x).sv);
    if (!l.length) this.body.Add(Text("Listen boş. Bul sekmesinden ya da sohbette bir isme dokunarak arkadaş ekleyebilirsin.", "text muted"));
    for (const o of l) { const g = uyelik(c).includes(o.no); B.append(satir(o, `Sv ${hal(o).sv} · ${cevrimici(o) ? nerede(o).split(" · ")[0] : nerede(o)}`, Btn("Mesaj", "btn small", () => mesajAc(o.no)), cevrimici(o) ? Btn(g ? "Grupta" : "Çağır", "btn small" + (g ? "" : " primary"), () => !g && s.Request("arg", 0, o.no, "")) : null)); }
  } else if (no === 1) {
    if (a.b.length) this.body.Add(Text("Gelen istekler", "section first"));
    for (const n of a.b) B.append(satir(K[n], `Sv ${hal(K[n]).sv} ${K[n].sinif.Name}`, Btn("Reddet", "btn small", is(n, "ret")), Btn("Kabul", "btn small primary", is(n, "kabul"))));
    if (a.g.length) this.body.Add(Text("Gönderdiğin istekler", "section" + (a.b.length ? "" : " first")));
    for (const [n] of a.g) B.append(satir(K[n], cevrimici(K[n]) ? "Cevap bekleniyor" : "Çevrimdışı, dönünce görecek", Btn("Geri al", "btn small", is(n, "geri"))));
    if (!a.b.length && !a.g.length) this.body.Add(Text("Bekleyen istek yok.", "text muted"));
  } else if (no === 2) {
    const ara = el("input", "pn-ara"), liste = el("div", "");
    ara.type = "search"; ara.placeholder = "Oyuncu ara"; ara.autocomplete = "off"; ara.value = this.$arA ?? ""; ara.setAttribute("enterkeyhint", "search");
    const ciz = () => {
      const q = (this.$arA ?? "").trim().toLocaleLowerCase("tr");
      const l = K.filter((o) => o.f === c.Faction.Index && !a.d.includes(o.no) && !a.e.includes(o.no) && (!q || o.ad.toLocaleLowerCase("tr").includes(q) || o.lonca.toLocaleLowerCase("tr").includes(q))).sort((x, y) => cevrimici(y) - cevrimici(x) || Math.abs(hal(x).sv - c.Level) - Math.abs(hal(y).sv - c.Level)).slice(0, q ? 30 : 14);
      liste.replaceChildren(...l.map((o) => satir(o, `Sv ${hal(o).sv} ${o.sinif.Name} · ${o.lonca}`, a.g.some((x) => x[0] === o.no) ? Text("Gönderildi", "text muted") : Btn("Ekle", "btn small primary", is(o.no, "ekle")))));
      if (!l.length) liste.append(el("p", "text muted", "Bu adla kimse yok."));
    };
    ara.addEventListener("input", () => ((this.$arA = ara.value), ciz()));
    ara.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") ara.blur(); });
    B.append(ara, liste);
    ciz();
  } else {
    if (!a.e.length) this.body.Add(Text("Engellediğin kimse yok. Birini profilinden engelleyebilirsin; mesajı ve sohbeti sana görünmez.", "text muted"));
    for (const n of a.e) { const s_ = a.s.find((x) => x[0] === n); B.append(satir(K[n], s_ ? `Şikâyet ettin: ${NEDEN[s_[1]]}` : "Engelli", Btn("Kaldır", "btn small", is(n, "ac")))); }
  }
  this.body.Add(Text("Öteki oyuncular yapay zekâdır.", "text muted"));
};
yontem(E.Panels, "Rebuild", function (eski) {
  /* Yazı yazılırken pencere yeniden kurulmaz */
  const a = document.activeElement;
  if ((this.kind === "arkadas" || this.kind === "mesaj") && a?.tagName === "INPUT" && this.panel.el.contains(a) && !this.$arZorla) return void (this.seen = this.s.SelfVersion);
  eski();
});

/* ---------- Mesajlar ---------- */
const saatYaz = (t) => { const d = new Date(t * 1000), iki = (n) => String(n).padStart(2, "0"); return simdi() - t < 72000 ? `${iki(d.getHours())}:${iki(d.getMinutes())}` : `${sureYaz(simdi() - t)} önce`; };
const balon = ([t, ben, yazi]) => el("div", "mj-balon" + (ben ? " ben" : ""), el("span", "", yazi), el("i", "", saatYaz(t)));
const mesajEkle = (P, no) => {
  const k = oku(P.s.Self).m.find((x) => x[0] === no), l = P.body.el.querySelector(".mj-liste");
  if (!k || !l) return;
  l.replaceChildren(...k[3].map(balon), ...(k[2] ? [el("p", "mj-bekle", cevrimici(kisi(no)) ? "Yazıyor..." : "Çevrimdışı, dönünce görecek")] : []));
  P.body.el.scrollTop = 1e6;
  if (k[1]) P.s.Request("ark", 0, no, "oku");
};
PENCERE.mesaj = function () {
  const s = this.s, c = s.Self, a = oku(c), B = this.body.el, K = kadro(s.Data), no = this.$mk;
  if (no == null || engelli(c, no)) {
    this.title.text = "Mesajlar";
    this.note.text = okunmamis(c) ? `${okunmamis(c)} yeni` : "";
    if (!a.m.length) this.body.Add(Text("Henüz mesajın yok. Arkadaşlarından birine yazabilirsin.", "text muted"));
    for (const k of a.m) { const o = K[k[0]], son = k[3].at(-1), d = satir(o, son ? (son[1] ? "Sen: " : "") + son[2] : ""); if (k[1]) d.append(el("i", "mj-say", k[1])); const y = d.cloneNode(true); y.addEventListener("click", () => mesajAc(o.no)); B.append(y); }
    this.foot.Add(Btn("Arkadaşlar", "btn primary", () => this.Go("arkadas")));
    return;
  }
  const o = K[no], k = a.m.find((x) => x[0] === no);
  this.title.text = o.ad;
  this.note.text = cevrimici(o) ? "çevrimiçi" : "çevrimdışı";
  const l = el("div", "mj-liste", ...(k?.[3] ?? []).map(balon));
  if (!k?.[3].length) l.append(el("p", "mj-bekle", `${o.ad} ile ilk mesajını yaz.`));
  else if (k[2]) l.append(el("p", "mj-bekle", cevrimici(o) ? "Yazıyor..." : "Çevrimdışı, dönünce görecek"));
  B.append(l);
  const g = el("input", "pn-ara mj-yaz");
  g.type = "text"; g.maxLength = UZUN; g.placeholder = "Mesaj yaz"; g.autocomplete = "off"; g.setAttribute("enterkeyhint", "send");
  const yolla = () => { const y = g.value.trim(); if (!y) return; g.value = ""; s.Request("msj", 0, no, y); setTimeout(() => oyun().Panels === this && this.kind === "mesaj" && mesajEkle(this, no), 120); };
  g.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") yolla(); });
  for (const t of ["keyup", "keypress"]) g.addEventListener(t, (e) => e.stopPropagation());
  const alt = el("div", "mj-alt", g, Btn("Gönder", "btn primary", yolla).el);
  this.foot.el.append(alt);
  if (k?.[1]) setTimeout(() => s.Request("ark", 0, no, "oku"), 60);
  requestAnimationFrame(() => (B.scrollTop = 1e6));
  const ust = el("div", "mj-ust", Btn("Listeye dön", "btn small", () => ((this.$mk = null), this.Rebuild())).el, Btn("Profil", "btn small", () => profilAc(no)).el);
  B.prepend(ust);
};

/* ---------- Profil ---------- */
const NEDEN = ["Hakaret", "Rahatsız ediyor", "Hile şüphesi", "Reklam", "Uygunsuz ad"];
const kutu = (ad, deger) => el("div", "pr-kutu", el("b", "", deger), el("span", "", ad));
const YUVA = 11;
/** Yapay zekânın kuşandıkları: seviyesinin takımı, gücünün artısıyla */
const yzEsya = (D, o) => { const h = hal(o), T = takim(h.sv), arti = Math.min(9, Math.round(o.kalite * (2 + Math.min(20, h.sv) * 0.4))), nit = o.kalite > 0.8 ? 2 : o.kalite > 0.5 ? 1 : 0; return T.map((id) => { const d = D.ResolveItem?.(id, o.sinif) ?? D.Item(id); return d && { ikon: d.Icon, ad: d.Name, arti, nit }; }).filter(Boolean); };
const NIT = ["", " nadir", " destansi", " efsanevi", " kadim"];
PENCERE.profil = function () {
  const s = this.s, c = s.Self, D = s.Data, B = this.body.el, ben = this.$pr === -1 || this.$pr == null, o = ben ? null : kadro(D)[this.$pr];
  this.title.text = "Profil";
  this.note.text = ben ? "" : "yapay zekâ oyuncu";
  const f = ben ? c.Faction.Index : o.f, K = KRALLIK[f === 1 ? "ice" : "shadow"], h = ben ? null : hal(o), sinif = ben ? c.Class : o.sinif, u = ben ? unvan(c) : yzUnvan(o);
  const guc = gucPuani(ben ? c.ComputeStats() : yzDurum(D, o, h));
  B.append(el("div", "pr-bas k" + f, Icon(window.eldoria.yuz(sinif.Id, ben ? !!c.Ek.c : o.kadin), "pr-yuz f" + f).el, el("div", "pr-ad", el("b", "", ben ? c.Name : o.ad), u ? el("em", "", u) : "", el("span", "", `Sv ${ben ? c.Level : h.sv} ${sinif.Name} · ${sinif.Yol.ad}`), el("span", "", `${K.ad} · ${ben ? c.Ek.l?.a ?? "Loncasız" : o.lonca}`)), el("div", "sc-arma " + (f === 1 ? "ice" : "shadow"))));
  const bs = BASARIM.map((_, i) => i).filter((i) => gorunur(c, i));
  B.append(el("div", "pr-kutular", kutu("güç", sayi(guc)), kutu("av", sayi(ben ? c.Kills : h.av)), kutu("arena", sayi(ben ? c.Ek.a?.[0] || ILK_PUAN : yzPuan(D, o))), kutu("başarım", ben ? `${bs.filter((i) => alindi(c, i)).length}/${bs.length}` : String(Math.round(4 + h.sv * 0.62 + o.kalite * 9)))));
  const esya = ben ? Array.from({ length: YUVA }, (_, i) => c.Equip[i] && { ikon: c.Equip[i].Def.Icon, ad: c.Equip[i].Def.Name, arti: c.Equip[i].Plus, nit: c.Equip[i].Def.Kadim ? 4 : c.Equip[i].Def.Efsane ? 3 : c.Equip[i].Def.Rarity.Index }).filter(Boolean) : yzEsya(D, o);
  this.body.Add(Text("Kuşandıkları", "section"));
  B.append(el("div", "pr-esya", ...esya.map((x) => { const k = el("div", "pr-yuva" + (NIT[x.nit] ?? ""), Icon(x.ikon, "pr-ikon").el); if (x.arti) k.append(el("i", "", "+" + x.arti)); k.title = x.ad; return k; })));
  if (ben) {
    this.body.Add(Text("Yolculuğun", "section"));
    const st = (ad, d) => this.body.Add(E.Panels.Stat(ad, d, ""));
    st("Hikâye", `${bitenBolum(c)}/${BOLUM_SAYI} bölüm`);
    st("Zindan", `${(c.Ek.zd?.n ?? []).reduce((a, b) => a + b, 0)} kez bitti`);
    st("Akın", `${(c.Ek.ak?.n ?? []).reduce((a, b) => a + b, 0)} zafer`);
    st("Arena", `${c.Ek.a?.[1] ?? 0} galibiyet`);
    st("Balık", `${sayi(c.Ek.u?.[1] ?? 0)} av`);
    st("Arkadaş", String(oku(c).d.length));
    for (const f_ of window.eldoria.$profilEk ?? []) f_(this, c, st);
    this.foot.Add(Btn("Başarımlar", "btn", () => this.Go("basarim")));
    this.foot.Add(Btn("Arkadaşlar", "btn primary", () => this.Go("arkadas")));
    return;
  }
  const a = oku(c), dost = a.d.includes(o.no), dus = o.f !== c.Faction.Index, on = cevrimici(o), eng = engelli(c, o.no);
  this.body.Add(Text(on ? nerede(o) : `Çevrimdışı · ${nerede(o)}`, "text pr-yer " + (on ? "gold" : "muted")));
  const sira = el("div", "pr-dugme"), ekle = (ad, sin, f_) => sira.append(Btn(ad, "btn small" + sin, f_).el);
  if (eng) ekle("Engeli kaldır", " primary", () => s.Request("ark", 0, o.no, "ac"));
  else {
    if (!dus) {
      ekle("Mesaj", " primary", () => mesajAc(o.no));
      if (dost) ekle("Listeden çıkar", "", () => s.Request("ark", 0, o.no, "sil"));
      else if (a.g.some((x) => x[0] === o.no)) ekle("İstek gönderildi", "", () => {});
      else ekle(a.b.includes(o.no) ? "İsteği kabul et" : "Arkadaş ekle", " primary", () => s.Request("ark", 0, o.no, "ekle"));
      if (on && !uyelik(c).includes(o.no)) ekle("Gruba çağır", "", () => s.Request("arg", 0, o.no, ""));
      for (const f_ of window.eldoria.$profilDugme ?? []) f_(this, c, o, ekle);
    }
    ekle("Engelle", "", () => s.Request("ark", 0, o.no, "engel"));
    ekle("Şikâyet et", "", () => ((this.$prS = this.$prS ? null : 1), this.Rebuild()));
  }
  B.append(sira);
  if (this.$prS && !eng) {
    this.body.Add(Text("Neden şikâyet ediyorsun?", "text"));
    const n = el("div", "pr-dugme");
    NEDEN.forEach((ad, i) => n.append(Btn(ad, "btn small", () => ((this.$prS = null), s.Request("ark", 0, o.no, "sikayet:" + i))).el));
    B.append(n);
    this.body.Add(Text("Şikâyet bu cihazda saklanır ve oyuncu engellenir.", "text muted"));
  }
  if (dus) this.body.Add(Text("Karşı krallığın savaşçısına yazılmaz, arkadaş eklenmez.", "text muted"));
  this.foot.Add(Btn("Arkadaşlar", "btn", () => this.Go("arkadas")));
};
MENU_EK.push(["arkadas", "Arkadaşlar", "arkadas", (c) => okunmamis(c) > 0 || oku(c).b.length > 0], ["person", "Profil", () => profilAc(-1)]);

/* ---------- Ekrandaki küçük bildirim: dokununca konuşma açılır ---------- */
yontem(E.Hud, "$ctor", function (eski, kok) {
  eski(kok);
  const d = el("button", "ar-bildir", el("div", "ar-bildir-yuz"), el("div", "", el("b", ""), el("span", "")));
  d.type = "button";
  for (const t of ["pointerdown", "touchstart"]) d.addEventListener(t, (e) => e.stopPropagation(), { passive: true });
  kok.el.append(d);
  let sus = 0;
  this.$arBildir = (o, yazi) => {
    d.querySelector(".ar-bildir-yuz").replaceChildren(yuz(o));
    d.querySelector("b").textContent = o.ad;
    d.querySelector("span").textContent = yazi;
    d.classList.add("acik");
    d.onclick = (e) => (e.stopPropagation(), d.classList.remove("acik"), oyun().Panels.Open || oyun().Menu("arkadas"), mesajAc(o.no));
    clearTimeout(sus);
    sus = setTimeout(() => d.classList.remove("acik"), 5200);
  };
  return this;
});
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.ar-sekme button { position: relative; } .ar-sekme button i { display: inline-block; min-width: 17px; height: 17px; margin-left: 4px; border-radius: 9px; background: #a82c18; color: #fff; font: normal 12px/17px 'AlegreyaSans-ExtraBold'; }
.ar-satir { position: relative; display: flex; align-items: center; gap: 9px; padding: 7px 8px; margin: 0 0 6px; border: 1px solid #43321f; background: linear-gradient(90deg, #221814d9, #120d0ed9); }
.ar-satir.yok { opacity: .72; } .ar-yuz { width: 42px; height: 42px; flex: 0 0 42px; border-radius: 50%; box-shadow: 0 0 0 1px #000, 0 0 0 2.5px #7a5a34; background-size: cover; }
.ar-yuz.f1 { box-shadow: 0 0 0 1px #000, 0 0 0 2.5px #4f78b8; } .ar-yuz.f2 { box-shadow: 0 0 0 1px #000, 0 0 0 2.5px #7b4bb0; }
.ar-govde { flex: 1; min-width: 0; } .ar-govde b { display: flex; align-items: center; gap: 6px; font: 16.5px/1.2 'AlegreyaSans-ExtraBold'; color: #ffe2ab; } .ar-govde b i { width: 8px; height: 8px; border-radius: 50%; background: #5b5148; } .ar-govde b i.on { background: #6fd04e; box-shadow: 0 0 5px #6fd04e; }
.ar-govde span { display: block; font: 14px/1.25 'AlegreyaSans-Medium'; color: #bdae95; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mj-say { flex: 0 0 auto; min-width: 22px; height: 22px; border-radius: 11px; background: #a82c18; color: #fff; text-align: center; font: normal 13.5px/22px 'AlegreyaSans-ExtraBold'; }
.mj-ust { display: flex; justify-content: space-between; margin: 0 0 8px; }
.mj-liste { display: flex; flex-direction: column; gap: 6px; padding: 2px 0 6px; }
.mj-balon { align-self: flex-start; max-width: 82%; padding: 7px 11px 5px; background: #241a17; border: 1px solid #4a3722; } .mj-balon.ben { align-self: flex-end; background: linear-gradient(#5a3c1c, #3a2614); border-color: #a8793c; }
.mj-balon span { display: block; font: 16px/1.3 'AlegreyaSans-Medium'; color: #f4e6c9; overflow-wrap: anywhere; user-select: text; -webkit-user-select: text; } .mj-balon i { display: block; margin-top: 1px; text-align: right; font: normal 12.5px/1.2 'AlegreyaSans-Medium'; color: #a08f78; }
.mj-bekle { margin: 4px 0; font: 14px/1.3 'AlegreyaSans-Medium'; color: #a08f78; }
.mj-alt { display: flex; gap: 8px; width: 100%; } .mj-alt .pn-ara { flex: 1; min-width: 0; margin: 0; }
.pr-bas { display: flex; align-items: center; gap: 12px; padding: 12px; border: 1px solid #6b4b2c; background: linear-gradient(100deg, #1b2742, #120d0e 70%); } .pr-bas.k2 { background: linear-gradient(100deg, #2c1838, #120d0e 70%); } .pr-bas .sc-arma { width: 46px; height: 46px; margin: 0; flex: 0 0 46px; }
.pr-yuz.pr-yuz { width: 74px; height: 74px; flex: 0 0 74px; border-radius: 50%; margin: 0; box-shadow: 0 0 0 1px #000, 0 0 0 3px #b98a48; background-size: cover; }
.pr-ad { flex: 1; min-width: 0; } .pr-ad b { display: block; font: 21px/1.15 'Cinzel-Bold'; color: #ffe2ab; } .pr-ad em { display: block; font: normal 15px/1.25 'AlegreyaSans-ExtraBold'; color: #e9b45c; } .pr-ad span { display: block; font: 14.5px/1.3 'AlegreyaSans-Medium'; color: #cbbca2; }
.pr-kutular { display: flex; gap: 6px; margin: 8px 0 4px; } .pr-kutu { flex: 1; min-width: 0; padding: 7px 3px; text-align: center; border: 1px solid #43321f; background: #140e0fd0; } .pr-kutu b { display: block; font: 16.5px 'AlegreyaSans-ExtraBold'; color: #ffd98a; } .pr-kutu span { font: 14px 'AlegreyaSans-Medium'; color: #a89a86; }
.pr-esya { display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px; } .landscape .pr-esya { grid-template-columns: repeat(11, 1fr); }
.pr-yuva { position: relative; aspect-ratio: 1; border: 1px solid #55504a; background: #171113; } .pr-yuva.nadir { border-color: #3f78c0; } .pr-yuva.destansi { border-color: #8a4fc8; } .pr-yuva.efsanevi { border-color: #e08a2c; } .pr-yuva.kadim { border-color: #ff5a44; box-shadow: 0 0 8px #ff5a4466; }
.pr-ikon.pr-ikon { position: absolute; inset: 8%; width: auto; height: auto; margin: 0; } .pr-yuva i { position: absolute; right: 3px; bottom: 1px; font: normal 13px 'AlegreyaSans-ExtraBold'; color: #ffe2ab; text-shadow: 0 1px 2px #000, 0 0 3px #000; }
.pr-yer { margin-top: 11px; } .pr-dugme { display: flex; flex-wrap: wrap; gap: 7px; margin: 8px 0; }
.ar-bildir { position: absolute; left: 50%; top: calc(env(safe-area-inset-top, 0px) + 10px); z-index: 30; display: flex; align-items: center; gap: 9px; width: 290px; margin-left: -145px; padding: 7px 11px 7px 8px; text-align: left; border: 1px solid #8a683a; background: #140e11f5; opacity: 0; transform: translateY(-80px); transition: transform .28s, opacity .28s; pointer-events: none; }
.ar-bildir.acik { opacity: 1; transform: none; pointer-events: auto; } .ar-bildir > div:last-child { flex: 1; min-width: 0; } .ar-bildir b { display: block; font: 15.5px/1.2 'AlegreyaSans-ExtraBold'; color: #ffe2ab; } .ar-bildir span { display: block; font: 14.5px/1.25 'AlegreyaSans-Medium'; color: #d6c8ae; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
` }));
