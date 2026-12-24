// ELDORIA 2.6.0: gemiler. Dört tür gemi, geliştirme, dayanıklılık ve tamir, mürettebat, ambar, ticaret, görünüm, kaptanın seferleri, iki krallığın limanı.
//   Sayılar gemi_veri.js'te, sefer deniz.js'te, gemilerin çizimi deniz_yer.js'te.
import { yontem, sar, V, olay, Text, Btn, Icon, KOMUT, ETKINLIK, TOZ, oyun, tam, xpTaban } from "./yenilikler.js";
import { PENCERE, simdi, sureYaz } from "./yasam.js";
import { KONU, CEVAP } from "./oyuncular.js";
import { EKYER, diyar } from "./diyar.js";
import { LIMAN, DENIZ, GEMILER, ORTAK, BOLGELER, ROTA, BALIK, BALIK_ID, YAPIM, balikNadir, balikSeviye, guverteYari, denizHal, denizYaz, ustalik } from "./deniz_veri.js";
import { deniz, gemiKoy, suYuk } from "./deniz_yer.js";
import { OLAY, yakamoz } from "./deniz.js";
import { balikcilar } from "./olta.js";
import { GELISTIR, GTAVAN, bedel, TAYFA, TAYFA_YER, tayfaBedel, YELKEN, BAYRAK, YUK, gmHal, gmYaz, gemiNo, kademeler, govde, govdeTam, ambarGoz, tayfaVar, hizKat, ganimetKat, tutKat, hasarKat, tamirBedel } from "./gemi_veri.js";
import { SEKMELER, ICERIK, KISILER, kart, gerekler, yeter, limanda, limanaGit, denizAc, sandalGit } from "./gemi_ekran.js";
import { amblem } from "./lonca.js";
import { vitrinTuval, VITRIN_KAT } from "./arayuz.js";
import { el, sayi } from "./cuzdan.js";
const { U, E, R, assets } = window.eldoria;
const T = R.THREE;
const W = E.World.prototype;
const karma = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ (h >>> 13)) >>> 0; };
const limandaMi = (p) => diyar(p)?.id === "liman";
const haber = (w, p, S, o = {}) => w.Emit(olay({ T: "gmi", S, OnlyFor: p.Id, X: p.Pos.X, Z: p.Pos.Z, ...o }));

/* ================================================================ Sunucu: gövde, mürettebat, ticaret */
/** Sefere engel varsa nedenini söyler */
W.GemiHazir = function (p, no) {
  const g = gmHal(p.C);
  if (g.o && g.o[2] === no) return "Bu gemi kaptanla seferde.";
  return govde(p.C, no) < govdeTam(p.C, no) * 0.08 ? "Gövde dağılmak üzere, önce tamir et." : "";
};
W.GemiHasar = function (p, s, n) {
  if (s.ortak || s.batti || n <= 0) return;
  const c = p.C, no = s.gemi, g = gmYaz(c), h = n * hasarKat(c, no) * this.rng.Range(0.85, 1.15), once = govde(c, no);
  g.c = { ...g.c, [no]: Math.max(0, once - h) };
  s.hasar += Math.min(h, once);
  if (s.tic) s.tic.kayip = Math.min(0.5, (s.tic.kayip ?? 0) + n * 0.005); // sarsılan ambardan yük eksilir
  if (g.c[no] <= 0) s.batti = true;
  haber(this, p, "hasar", { N: Math.ceil(g.c[no]) });
  p.Touch();
};
const adim0 = ETKINLIK.sefer.adim;
ETKINLIK.sefer.adim = function (burada, s) {
  const p = burada[0], t = this.Time;
  if (p && !s.ortak && this.Tick % 5 === 1) {
    if (s.batti) return this.Toast(p, "Gövde su aldı, gemiyi limana çektiler", 0), this.SeferBitir(p);
    const m = (s.m ??= tayfaVar(p.C, s.gemi)), c = p.C;
    if (m[1] && t >= (s.balikciAt ??= t + 14)) (s.balikciAt = t + (46 - m[1] * 6) / s.tut), this.BalikciTut(p, s, m[1]);
    if (m[2] && t >= (s.tamirAt ??= t + 20)) {
      s.tamirAt = t + 10;
      const T_ = govdeTam(c, s.gemi), v = govde(c, s.gemi);
      if (v < T_ * (0.45 + m[2] * 0.08)) { const g = gmYaz(c); g.c = { ...g.c, [s.gemi]: Math.min(T_, v + 1 + m[2] * 0.7) }; p.Touch(); }
    }
    /* Gözcü sıradakini önceden görür */
    if (m[3] && !s.olay && s.sonraki < 1e8 && s.sonraki - t < 4 + m[3] * 2 && s.haber !== s.sonraki && t < s.bitis - 30) {
      s.haber = s.sonraki;
      s.onTur ??= this.OlaySec(s);
      haber(this, p, "gozcu", { N: Object.keys(OLAY).indexOf(s.onTur) });
    }
    /* Denizci fırtınada bir işi üstlenir */
    const o = s.olay;
    if (m[4] && o?.tur === "firtina" && !o.denizci && t > o.bas + 24 - m[4] * 3) {
      const i = deniz.gorev?.findIndex((q) => !q.ok) ?? -1;
      o.denizci = true;
      if (i >= 0) (deniz.gorev[i].ok = true), haber(this, p, "denizci", { N: i });
    }
  }
  return adim0.call(this, burada, s);
};
W.BalikciTut = function (p, s, lv) {
  const l = BALIK_ID.filter((id) => BALIK[id].yer[s.B.id] > 0.12 && balikNadir(id) < 2), agir = (id) => BALIK[id].yer[s.B.id] * (balikNadir(id) ? 0.5 + lv * 0.12 : 1);
  let r = this.rng.Range(0, l.reduce((a, id) => a + agir(id), 0)), id = l[0];
  for (const q of l) { id = q; if ((r -= agir(q)) <= 0) break; }
  if (!id) return;
  s.tuttu = (s.tuttu ?? 0) + 1;
  this.Ver(p, id, 1);
};
/* Gözcünün gördüğü hazine sandığı, bordadaki balistalar */
const enkaz0 = OLAY.enkaz.kur, korsan0 = OLAY.korsan.kur;
OLAY.enkaz.kur = function (p, s, o) {
  enkaz0.call(this, p, s, o);
  const g = (s.m ?? [])[3] ?? 0;
  if (!s.ortak && this.rng.Chance(0.1 + 0.06 * g)) { const q = deniz.enkaz.l[this.rng.Int(1, deniz.enkaz.l.length - 1)]; (q.tur = 2), (q.haz = true); }
};
OLAY.korsan.kur = function (p, s, o) {
  korsan0.call(this, p, s, o);
  const k = s.ortak ? 0 : kademeler(p.C, s.gemi)[4];
  let n = s.gemi >= 3 && !s.ortak ? (s.gemi === 3 ? 1 : 0) + Math.ceil(k / 2) : 0, vur = 0;
  for (const d of o.l) while (n > 0 && d.length > 1) d.pop(), n--, vur++;
  if (vur) haber(this, p, "balista", { N: vur, Flag: o.yan });
};
sar(KOMUT, "sfr", function (eski, p, k) {
  const q = k.N === 9 ? deniz.enkaz?.l.find((x) => x.id === +k.S) : null, once = q?.al;
  eski.call(this, p, k);
  if (!q?.haz || once || !q.al) return;
  const L = p.C.Level, s = this.sinama, altin = Math.round((220 + L * 34) * this.rng.Range(0.8, 1.3));
  this.Odullendir(p, { altin, xp: 0, esya: [[TOZ, this.rng.Int(2, 4)], ...(L >= 10 && this.rng.Chance(0.5) ? [["yoldas_ozu", 1]] : []), ...(this.rng.Chance(0.35) ? [["yem_parlak", 3]] : [])] });
  if (s?.tur === "sefer") s.altin += altin;
  this.Toast(p, "Hazine sandığı!", 1);
});
/** Sefer bitince: yıpranma, taşınan yükün satışı. Kazanılan altını döndürür. */
W.GemiDondu = function (p, s, tamam) {
  if (s.ortak) return 0;
  const c = p.C, g = gmYaz(c), no = s.gemi;
  g.v++;
  g.c = { ...g.c, [no]: Math.max(1, govde(c, no) - 1.5 - no) };
  if (!s.tic) return 0;
  const para = tamam ? Math.round(s.tic.satis * (1 - (s.tic.kayip ?? 0))) : Math.round(s.tic.alis * 0.5);
  s.tic.para = para;
  c.Gold = E.World.AddGold(c.Gold, para);
  this.Emit(olay({ T: "gold", N: para, Flag: 9, OnlyFor: p.Id }));
  g.k += Math.max(0, para - s.tic.alis);
  if (tamam) this.GainXp(p, Math.round(xpTaban(c.Level) * 0.02));
  return para - s.tic.alis;
};

/* ---------- Ticaret: altı saatte bir üç yük ---------- */
export const DILIM = 21600;
const dilimNo = () => Math.floor((simdi() + 10800) / DILIM);
export const yukler = (c) => {
  const no = gemiNo(c), g = gmHal(c), L = c.Level, d = dilimNo();
  if (!no) return [];
  const goz = ambarGoz(c, no), ust = Math.min(YUK.length - 1, 1 + Math.floor(L / 11)), bl = BOLGELER.filter((b) => b.gemi <= no && L >= b.sv);
  const ilk = karma(`${d}|${c.Name}|y`) % 5;
  return [0, 1, 2].map((i) => {
    const k = karma(`${d}|${c.Name}|${i}`), y = Math.max(0, ust - ((ilk + i * 2) % 5)), [ad, ikon, fiyat, oran] = YUK[y], bi = i === 2 ? bl.length - 1 : (k >>> 9) % bl.length, B = bl[bi];
    const kasa = goz * 2, alis = Math.round((kasa * fiyat * (1 + L * 0.035)) / 10) * 10, kar_ = Math.min(0.95, oran * [1, 1.2, 1.45, 1.7, 2][bi] * (no === 2 ? 1.2 : 1) * (0.88 + ((k >>> 15) % 25) / 100));
    return { i, ad, ikon, B, kasa, alis, satis: Math.round((alis * (1 + kar_)) / 10) * 10, sure: Math.round((200 + 30 * bi) / hizKat(c, no)), tamam: g.t[0] === d && !!(g.t[1] & (1 << i)) };
  });
};
/* ---------- Kaptanın seferi: gemi sensiz gider ---------- */
export const KSURE = [2, 4, 8];
const kaptanOdul = (w, c, [, saat, no, bi]) => {
  const B = BOLGELER[bi], k = Math.pow(saat, 0.86) * (1 + bi * 0.45) * ganimetKat(c, no), r = () => w.rng.Range(0.8, 1.2), y = (x) => Math.floor(x) + (w.rng.Chance(x % 1) ? 1 : 0), l = [];
  const bal = BALIK_ID.filter((id) => BALIK[id].yer[B.id] > 1 && balikNadir(id) < 2).sort((a, b) => BALIK[b].yer[B.id] - BALIK[a].yer[B.id]).slice(0, 3);
  bal.forEach((id, i) => l.push([id, y((2.4 / (i + 1)) * k * tutKat(c, no) * r())]));
  l.push(["dn_kereste", y(4 * k * r())], ["dn_civi", y(2 * k * r())], ["dn_bez", y(1.5 * k * r())], [TOZ, y(0.4 * k * r())]);
  if (c.Level >= 10) l.push(["yoldas_ozu", y(0.22 * k)]);
  if (saat === 8 && bi >= 1 && w.rng.Chance(0.05 + bi * 0.03)) l.push(["dn_dumen", 1]);
  return { altin: Math.round((40 + c.Level * 11) * k * r()), esya: l.filter((x) => x[1] > 0) };
};

/* ---------- Komutlar ----------
   gmc N: gemi seç · gmg N: geliştir · gmt: tamir · gmm N: mürettebat al / yetiştir · gmr S "renk,bayrak" · gma S eşya, N ±adet: ambar
   gmy N: yükü al ve denize açıl · gms S "saat,bölge": kaptanı yolla · gms N 2: karşıla */
const alabilir = (c, b) => c.Gold >= b.altin && Object.entries(b.mal ?? {}).every(([id, n]) => c.CountOf(id) >= n);
const ode = (c, b) => { c.Gold -= b.altin; for (const [id, n] of Object.entries(b.mal ?? {})) c.RemoveItem(id, n); };
KOMUT.gmc = function (p, k) {
  const d = denizHal(p.C), n = tam(k.N, 1, 4);
  if (n > d.g || (this.sinama?.tur === "sefer" && p.$sefer)) return;
  const g = gmYaz(p.C);
  g.s = n;
  const u = denizYaz(p.C);
  u.y = u.y.slice(0, GEMILER[n].kisi - 1);
  p.Touch();
  haber(this, p, "sec", { N: n });
};
KOMUT.gmg = function (p, k) {
  const c = p.C, no = gemiNo(c), i = tam(k.N, 0, GELISTIR.length - 1), G = GELISTIR[i];
  if (!no || !limandaMi(p.Pos)) return this.Fail(p, "Tersane limanda.");
  if (no < (G.gemi ?? 1)) return;
  const v = kademeler(c, no)[i], b = bedel(no, i, v);
  if (v >= GTAVAN) return;
  if (!alabilir(c, b)) return this.Fail(p, c.Gold < b.altin ? "Altının yetmiyor." : "Malzemen eksik.");
  const once = govdeTam(c, no) - govde(c, no);
  ode(c, b);
  const g = gmYaz(c), u = [...kademeler(c, no)];
  u[i]++;
  g.u = { ...g.u, [no]: u };
  if (i === 1) g.c = { ...g.c, [no]: govdeTam(c, no) - once };
  p.Touch();
  haber(this, p, "gelisti", { N: i, Flag: u[i] });
};
KOMUT.gmt = function (p) {
  const c = p.C, no = gemiNo(c), b = no && tamirBedel(c, no);
  if (!b || b.eksik < 1) return;
  if (!limandaMi(p.Pos)) return this.Fail(p, "Tersane limanda.");
  if (!alabilir(c, b)) return this.Fail(p, c.Gold < b.altin ? "Altının yetmiyor." : "Malzemen eksik.");
  ode(c, b);
  const g = gmYaz(c);
  g.c = { ...g.c, [no]: govdeTam(c, no) };
  p.Touch();
  haber(this, p, "tamir");
};
KOMUT.gmm = function (p, k) {
  const c = p.C, i = tam(k.N, 0, 4), g = gmYaz(c), v = g.m[i], altin = tayfaBedel(i, v);
  if (!denizHal(c).g || v >= GTAVAN) return;
  if (v && g.v < v * 4) return this.Fail(p, `Yetişmesi için ${v * 4} sefere çıkmalısın.`);
  if (c.Gold < altin) return this.Fail(p, "Altının yetmiyor.");
  c.Gold -= altin;
  g.m = g.m.map((x, j) => (j === i ? x + 1 : x));
  p.Touch();
  haber(this, p, "tayfa", { N: i, Flag: v + 1 });
};
KOMUT.gmr = function (p, k) {
  const g = gmYaz(p.C), [r, b] = String(k.S).split(",").map(Number);
  g.r = tam(r, 0, YELKEN.length - 1);
  g.b = tam(b, 0, BAYRAK.length - 1);
  p.Touch();
};
KOMUT.gma = function (p, k) {
  const c = p.C, no = gemiNo(c), g = gmYaz(c), d = this.Data.Item(k.S), once = g.a[k.S] ?? 0;
  if (!no || !d || d.IsEquipment) return;
  if (!limandaMi(p.Pos) && !p.$sefer) return this.Fail(p, "Ambara limanda ya da güvertede ulaşırsın.");
  if (k.N > 0) {
    const n = Math.min(k.N, c.CountOf(k.S), 99999 - once);
    if (n <= 0) return;
    if (!once && Object.keys(g.a).length >= ambarGoz(c, no)) return this.Fail(p, "Ambar dolu.");
    c.RemoveItem(k.S, n);
    g.a = { ...g.a, [k.S]: once + n };
  } else {
    let n = Math.min(-k.N, once);
    while (n > 0 && !c.CanAdd(d, n)) n = Math.floor(n / 2);
    if (n <= 0) return this.Fail(p, "Çantanda yer aç.");
    c.AddItem(d, n, 0);
    const a = { ...g.a, [k.S]: once - n };
    if (!a[k.S]) delete a[k.S];
    g.a = a;
  }
  p.Touch();
};
KOMUT.gmy = function (p, k) {
  const c = p.C, no = gemiNo(c), y = yukler(c)[tam(k.N, 1, 3) - 1];
  if (!y || y.tamam || !limandaMi(p.Pos)) return this.Fail(p, "Yük limanda yüklenir.");
  if (this.sinama) return this.Fail(p, "Şu an başka bir mücadele sürüyor.");
  const h = this.GemiHazir(p, no);
  if (h) return this.Fail(p, h);
  if (c.Gold < y.alis) return this.Fail(p, "Altının yetmiyor.");
  const g = gmYaz(c), once = c.Gold;
  KOMUT.sfr.call(this, p, { N: 2, S: y.B.id, tic: { ad: y.ad, ikon: y.ikon, kasa: y.kasa, alis: y.alis, satis: y.satis, sure: y.sure, kayip: 0 } });
  if (!p.$sefer) return;
  c.Gold = once - y.alis;
  g.t = [dilimNo(), (g.t[0] === dilimNo() ? g.t[1] : 0) | (1 << y.i)];
  p.Touch();
};
KOMUT.gms = function (p, k) {
  const c = p.C, g = gmYaz(c), d = denizHal(c);
  if (k.N === 2) {
    if (!g.o || simdi() < g.o[0]) return;
    const o = g.o, r = kaptanOdul(this, c, o);
    g.o = null;
    g.v++;
    g.c = { ...g.c, [o[2]]: Math.max(1, govde(c, o[2]) - (4 + o[1] * 1.6) * (1 + o[3] * 0.3) * hasarKat(c, o[2])) };
    this.Odullendir(p, { altin: r.altin, xp: Math.round(xpTaban(c.Level) * 0.004 * o[1]), esya: r.esya });
    return p.Touch(), haber(this, p, "dondu", { N: o[2] });
  }
  const [saat, bi] = String(k.S).split(",").map(Number), no = gemiNo(c), B = BOLGELER[bi];
  if (g.o || !d.g || !KSURE.includes(saat) || !B || !limandaMi(p.Pos)) return;
  if (!g.m[0]) return this.Fail(p, "Önce bir kaptan tut.");
  if (B.gemi > no) return this.Fail(p, `${B.ad} için ${GEMILER[B.gemi].ad} gerekir.`);
  const h = this.GemiHazir(p, no);
  if (h) return this.Fail(p, h);
  if (govde(c, no) < govdeTam(c, no) * 0.3) return this.Fail(p, "Kaptan bu gövdeyle yola çıkmaz, tamir et.");
  g.o = [simdi() + saat * 3600, saat, no, bi];
  p.Touch();
  haber(this, p, "gitti", { N: no });
};
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "gmi");

/* ================================================================ Görünüm: yelken rengi, bayrak, güvertedeki mürettebat */
const KREM = [1, 3], SANCAK = [0, 0];
const boyali = new Map();
/** Yelken köşelerinin palet hücresini değiştirir; armayla kenar şeridi keten rengine döner */
const yelkenBoya = (o, no, renk) => boyaHucre(o, GEMILER[no].hd + 1.25, YELKEN[renk]?.[1]);
export const boyaHucre = (o, ust, h) => {
  o.traverse((x) => {
    if (!x.isMesh || x.userData.glow || !x.geometry.attributes.uv) return;
    const g0 = (x.$g0 ??= x.geometry);
    if (!h) return void (x.geometry = g0);
    const ak = g0.uuid + h.join();
    let g = boyali.get(ak);
    if (!g) {
      g = g0.clone();
      const v = g0.attributes.uv, y = g0.attributes.position, d = new Float32Array(v.count * 2);
      for (let i = 0; i < v.count; i++) {
        let a = v.getX(i), b = v.getY(i);
        if (y.getY(i) > ust) {
          const cx = Math.floor(a * 16 + 1e-4), cy = Math.floor(b * 8 + 1e-4);
          if (cx === KREM[0] && cy === KREM[1]) (a += (h[0] - KREM[0]) / 16), (b += (h[1] - KREM[1]) / 8);
          else if (cx === SANCAK[0] && cy === SANCAK[1]) (a += (KREM[0] - SANCAK[0]) / 16), (b += (KREM[1] - SANCAK[1]) / 8);
        }
        (d[i * 2] = a), (d[i * 2 + 1] = b);
      }
      g.setAttribute("uv", new T.BufferAttribute(d, 2));
      boyali.set(ak, g);
    }
    x.geometry = g;
  });
};
/* Bayrak: kıç direğinde dalgalanır */
const FK = ["#7a1f1a", "#1f3f86", "#3d1f66", "#5a4a32"], bayrakDoku = new Map();
const bayrakResim = (b, c, son) => {
  const t = Object.assign(document.createElement("canvas"), { width: 320, height: 208 }), g = t.getContext("2d"), f = c.Faction.Index, tur = b === 7 ? 0 : 1;
  g.fillStyle = tur ? FK[f] : "#16141a";
  g.fillRect(0, 0, 320, 208);
  const s = g.createLinearGradient(0, 0, 320, 0);
  for (const [k, a] of [[0, 0.22], [0.25, 0], [0.5, 0.2], [0.75, 0], [1, 0.24]]) s.addColorStop(k, `rgba(0,0,0,${a})`);
  g.strokeStyle = tur ? "#d8b05a" : "#8a8f98";
  g.lineWidth = 9;
  g.strokeRect(9, 9, 302, 190);
  const bitir = () => { g.fillStyle = s; g.fillRect(0, 0, 320, 208); son(t); };
  const lonca = b === 1 && c.Ek.l?.e, url = lonca ? "data:image/svg+xml;utf8," + encodeURIComponent(amblem(c.Ek.l.e).innerHTML.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg" width="264" height="288"')) : assets.urls["UI/Icons/" + [c.Faction.Id === "ice" ? "arma_ice" : "arma_shadow", "guild", "gemi", "bl_orkinos", "dn_dumen", "blood_oath", "c_dragon", "skull"][b]] ?? new URL(`./assets/ui/arma_${c.Faction.Id}.webp`, import.meta.url).href;
  const r = new Image();
  r.onload = () => { const k = Math.min(200 / r.width, 164 / r.height); try { g.drawImage(r, 160 - (r.width * k) / 2, 104 - (r.height * k) / 2, r.width * k, r.height * k); } catch {} bitir(); };
  r.onerror = bitir;
  r.src = url;
};
const bayraklar = new Set();
const bayrakTak = (o, no, c, vitrin) => {
  const g = GEMILER[no], b = gmHal(c).b, ak = `${b}|${c.Faction.Index}|${b === 1 ? JSON.stringify(c.Ek.l?.e ?? 0) : ""}`, en = 0.9 + g.L * 0.045, kap = new T.Group();
  let d = bayrakDoku.get(ak);
  if (!d) bayrakDoku.set(ak, (d = new T.CanvasTexture(document.createElement("canvas")))), (d.colorSpace = T.SRGBColorSpace), bayrakResim(b, c, (t) => ((d.image = t), (d.needsUpdate = true)));
  const pg = new T.PlaneGeometry(en, en * 0.65, 12, 1);
  pg.translate(en / 2, 0, 0);
  const m = new T.Mesh(pg, new T.MeshStandardMaterial({ map: d, side: T.DoubleSide, roughness: 0.92 })), dk = new T.Mesh(new T.CylinderGeometry(0.022 + g.L * 0.001, 0.034 + g.L * 0.0012, 1, 7), new T.MeshStandardMaterial({ color: 0x5a3b22, roughness: 0.8 })), boy = 1.25 + g.L * 0.085, y0 = g.hd + g.kup;
  const zk = -g.L * 0.5 + 0.12 + (no === 4 ? -0.35 : 0), ek = no === 4 ? 2.35 : 0;
  dk.scale.y = boy;
  dk.position.set(0, y0 + ek + boy / 2 - 0.15, zk);
  dk.rotation.x = -0.16;
  m.position.set(0, y0 + ek + boy - 0.15 - en * 0.33, zk - 0.161 * (boy / 2 - en * 0.33));
  m.rotation.y = Math.PI / 2;
  kap.add(m, dk);
  kap.$m = m;
  kap.$p = pg.attributes.position.array.slice();
  kap.$vit = vitrin;
  if (vitrin) kap.traverse((x) => x.isMesh && x.layers.set(VITRIN_KAT));
  else m.castShadow = dk.castShadow = true;
  o.add(kap);
  bayraklar.add(kap);
  return kap;
};
const bk0 = new T.Vector3();
const bayrakKare = (n) => {
  const km = oyun()?.rig?.transform?.position;
  for (const k of bayraklar) {
    if (!k.parent) { bayraklar.delete(k); k.$m.geometry.dispose(); continue; }
    /* Kamera bayrağın içinden bakmasın */
    if (km && !k.$vit) { k.$m.getWorldPosition(bk0); k.visible = Math.hypot(bk0.x + km.x, bk0.y - km.y, bk0.z - km.z) > (deniz.nav && !deniz.dumen && !deniz.ada ? 10.5 : 5.2); }
    const a = k.$m.geometry.attributes.position, p = k.$p;
    for (let i = 0; i < a.count; i++) { const x = p[i * 3]; a.setXYZ(i, x * 0.97, p[i * 3 + 1] - x * 0.07 + 0.03 * Math.sin(x * 4 - n * 5), Math.sin(x * 3.4 - n * 6.2) * 0.13 * x); }
    a.needsUpdate = true;
  }
};
window.eldoria.$gemiNo = gemiNo;
window.eldoria.$gemiYolda = (c) => { const o = gmHal(c).o; return o ? o[2] : 0; };
window.eldoria.$gemiImza = (c) => { const g = gmHal(c); return [gemiNo(c), g.r, g.b, g.o?.[2] ?? 0].join("."); };
window.eldoria.$gemiSus = (q, no, s) => { const g = gmHal(s.Self); yelkenBoya(q.o, no, g.r); q.$bayrak = bayrakTak(q.o, no, s.Self); };
/* Mürettebatın güvertedeki yeri: [x, z, yön] */
const YER = [null, [[0, 2.2, 0]], [[0, -4.95, 0], [2.05, 1.5, 90], [-0.95, -2.7, 40], [0.1, 4.95, 0], [-1.95, 1.5, 270]], [[0, -7.65, 0], [2.3, -2.6, 90], [-1.5, -3.9, 200], [0, 7.3, 0], [1.0, 4.9, 160]], [[0, -8.55, 0], [3.05, -4.6, 90], [-1.4, -5.6, 120], [0, 10.7, 0], [1.4, 6.6, 160]]];
const G = { l: [], ak: "" };
const tayfaSil = () => { for (const q of G.l) U.Object.Destroy(q.v.gameObject); G.l = []; G.ak = ""; };
yontem(E.WorldRenderer, "Sync", function (eski, dt) {
  eski(dt);
  const s = this.session, yer = diyar(s.SelfPos)?.id, n = U.Time.time;
  if (bayraklar.size) bayrakKare(n);
  const no = deniz.gemi, ak = yer === "deniz" && no !== ORTAK ? `${no}|${tayfaVar(s.Self, no).map((x) => +!!x).join("")}|${s.Self.Faction.Index}` : "";
  if (G.ak !== ak) {
    tayfaSil();
    G.ak = ak;
    if (ak) {
      let j = 0;
      tayfaVar(s.Self, no).forEach((lv, i) => {
        if (!lv) return;
        const y = YER[no][no === 1 ? j++ : i], v = y && E.Art.Spawn(TAYFA[i].model, this.transform)?.GetComponent(E.EntityVisual);
        if (!v) return;
        v.Setup(1, s.Self.Faction.Index, U.Color.white);
        G.l.push({ v, i, y });
      });
    }
  }
  if (!G.l.length) return;
  for (const q of G.l) q.v.Sync(Object.assign(new E.EntityView(), { Snap: Object.assign(new E.EntitySnap(), { Anim: 0, AnimSeq: 0, Hp: 1, MaxHp: 1, Flags: 0, Kind: 2 }), Pos: V(DENIZ.x + q.y[0], DENIZ.z + q.y[1]), Yaw: q.y[2] }), s.Data.Zone, dt);
  const b = G.l.find((q) => q.i === 1);
  if (b && no > 1 && !deniz.korsan && !deniz.dev) balikcilar.l.push({ v: b.v, yon: 90, u: 3.8, y: (a, c) => suYuk(a, c) });
});
yontem(E.WorldRenderer, "End", function (eski) { tayfaSil(); for (const k of bayraklar) k.removeFromParent(); bayraklar.clear(); eski(); });

/* ================================================================ İki krallığın limanı: aynı koy, başka bayrak, başka gök */
const TEMA = { asil: new Set(), kara: new Set() };
const oncekiH = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  oncekiH(metin);
  const z = JSON.parse(metin["Data/zone"]), ek = [], ak = (m, x, zz) => `${m}|${x.toFixed(1)}|${zz.toFixed(1)}`;
  for (const p of z.props) {
    if (Math.hypot(p.x - LIMAN.x, p.z - LIMAN.z) > 80 || !/^(house_a|house_b|tower|bayrak_ip|tezgah_balik|tezgah_kumas|tezgah_meyve|tent)$/.test(p.m)) continue;
    const q = { ...p, x: +(p.x + 0.2).toFixed(2), f: 2 };
    TEMA.asil.add(ak(p.m, p.x, p.z));
    TEMA.kara.add(ak(q.m, q.x, q.z));
    ek.push(q);
  }
  for (const [x, y, d] of [[-7.4, -20.6, 0], [7.4, -20.6, 0], [-3.4, 4.4, 0], [3.4, 4.4, 0], [-29.4, 4.2, 0], [-22.6, 4.2, 0], [23.6, 4.2, 0], [30.4, 4.2, 0]]) for (const [m, f, kume] of [["banner_ice", 1, "asil"], ["banner_shadow", 2, "kara"]]) {
    const q = { m, x: +(LIMAN.x + x + (f === 2 ? 0.2 : 0)).toFixed(2), z: +(LIMAN.z + y).toFixed(2), r: d, s: 0.8, f };
    TEMA[kume].add(ak(m, q.x, q.z));
    ek.push(q);
  }
  z.props.push(...ek);
  metin["Data/zone"] = JSON.stringify(z);
};
const AD = { 1: ["Mavi Liman", "Dülger Nuri", "Oltacı Defne"], 2: ["Kara Liman", "Dülger Boran", "Oltacı Selvi"] };
export const limanAdi = (c) => (AD[c?.Faction.Index] ?? AD[1])[0];
const lim = EKYER.find((d) => d.id === "liman"), HAVA = { 1: lim.hava, 2: [[0.36, 0.3, 0.5], [0.5, 0.43, 0.72], [0.31, 0.27, 0.36], [0.86, 0.76, 1], 46, 280] };
const benF = () => (oyun()?.Session?.Self?.Faction.Index === 2 ? 2 : 1);
Object.defineProperty(lim, "hava", { get: () => HAVA[benF()] });
Object.defineProperty(lim, "ad", { get: () => AD[benF()][0] });
Object.defineProperty(lim, "gokRenk", { get: () => (benF() === 2 ? [0.62, 0.42, 0.78] : undefined) });
Object.defineProperty(lim, "bulut", { get: () => (benF() === 2 ? 0.5 : undefined) });
const temaKur = (s) => {
  const f = s.Self.Faction.Index === 2 ? 2 : 1, D = s.Data;
  for (const r of D.Zone.Regions.a) if (r.Name === AD[1][0] || r.Name === AD[2][0]) r.Name = AD[f][0];
  for (const n of D.Npcs.a) { if (n.Id === "dulger_nuri") n.Name = AD[f][1]; if (n.Id === "oltaci_defne") n.Name = AD[f][2]; }
  KISILER.nuri[1] = AD[f][1];
  KISILER.defne[1] = AD[f][2];
  const F = R.field;
  for (const [k, o] of F.sets ?? []) {
    const m = k.split("|")[0];
    for (const h of o.items) { const a = `${m}|${(-h.x).toFixed(1)}|${h.z.toFixed(1)}`; if (TEMA.asil.has(a)) h.hidden = f === 2; else if (TEMA.kara.has(a)) h.hidden = f !== 2; }
  }
  F.dirty = true;
};
yontem(E.WorldRenderer, "Sync", function (eski, dt) { eski(dt); const s = this.session, i = s.Self.Faction.Index; if (this.$lmTema !== i && R.field?.sets?.size) (this.$lmTema = i), temaKur(s); });

/* ================================================================ Sefer sırasında gövde göstergesi */
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  eski(s, ...a);
  const w = s.World?.sinama, acik = w?.tur === "sefer" && !w.ortak && diyar(s.SelfPos)?.id === "deniz" && !oyun().Panels.Open;
  if (!acik) { if (this.$gmEl?.isConnected) this.$gmEl.remove(); return; }
  const e = (this.$gmEl ??= el("div", "gm-hal", el("i", "", el("u")), el("span", ""), el("em", "")));
  if (!e.isConnected) this.root.el.append(e);
  const c = s.Self, v = Math.ceil(govde(c, w.gemi)), t = govdeTam(c, w.gemi), o = v / t, im = `${v}|${w.tic ? Math.round((1 - w.tic.kayip) * 100) : ""}`;
  if (this.$gmIm === im) return;
  this.$gmIm = im;
  e.querySelector("u").style.width = o * 100 + "%";
  e.classList.toggle("az", o < 0.3);
  e.querySelector("span").textContent = `Gövde ${v}/${t}`;
  e.querySelector("em").textContent = w.tic ? `${w.tic.ad}: yükün %${Math.round((1 - w.tic.kayip) * 100)}'i sağlam` : "";
});
/* ---------- Olaylar ---------- */
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T === "sfr" && o.S === "liman") { this.rig.Snap(0); return void this.hud.Banner(limanAdi(this.session.Self), "Gemiler, tersane, ticaret, olta", 2.8); }
  if (o.T !== "gmi") return eski(o);
  const h = this.hud, s = this.session, g = GEMILER[o.N], altin = new U.Color(1, 0.8, 0.42);
  switch (o.S) {
    case "hasar": return void ((this.rig.shake = Math.max(this.rig.shake ?? 0, 0.5)), this.sound.Play("break", 0.35, 0, 0.7));
    case "sec": h.Toast(`${g.ad} iskeleye yanaştı`, true); return void this.sound.Play("horn", 0.6, 0, 0.9);
    case "gelisti": h.Banner(GELISTIR[o.N].ad, `${o.Flag}. kademe`, 2.6); return void this.sound.Play("levelup", 0.8, 0, 0.95);
    case "tamir": h.Toast("Gövde yenilendi", true); return void this.sound.Play("quest", 0.9, 0, 0.8);
    case "tayfa": h.Banner(TAYFA[o.N].ad, o.Flag > 1 ? `${o.Flag}. kademe` : "Gemine katıldı", 2.8); return void this.sound.Play("quest", 1, 0, 1);
    case "gitti": h.Toast(`${g.ad} kaptanla yola çıktı`, true); return void this.sound.Play("horn", 0.8, 0, 0.8);
    case "dondu": h.Banner(`${g.ad} döndü`, "Getirdikleri çantanda", 3); return void this.sound.Play("loot", 1, 0, 1);
    case "gozcu": h.Toast(`Gözcü: ${["ileride balık sürüsü", "suda sandıklar var", "ufukta kara yelken!", "fırtına geliyor!", "suyun altında bir şey var!"][o.N]}`, o.N < 2); return void this.sound.Play(o.N > 1 ? "horn" : "quest", 0.5, 0, 1.2);
    case "denizci": h.Toast(`Denizci yetişti: ${["yelken toplandı", "su boşaldı", "halat bağlandı"][o.N]}`, true); return void this.sound.Play("quest", 0.6, 0, 1.3);
    case "balista": {
      h.Toast(`Balistalar ${o.N} korsanı vurdu`, true);
      const G_ = GEMILER[deniz.gemi], x = DENIZ.x + o.Flag * (G_.B / 2 + 3);
      for (const z of [-5.2, 0.7, 2.1]) setTimeout(() => { if (oyun()?.world !== this) return; this.fx.Burst(V(x, DENIZ.z + z), 1.6, altin, false); this.sound.Play("break", 0.6, 0, 0.9); }, 2600 + z * 90);
      return void this.sound.Play("swing", 0.9, 0, 0.6);
    }
  }
});

/* ================================================================ Pencere */
const VG = { k: null, ak: "" };
const vitrinGemi = (c, no) => {
  const g = gmHal(c), ak = [no, c.Faction.Index, g.r, g.b, JSON.stringify(c.Ek.l?.e ?? 0)].join("|");
  if (VG.ak === ak && VG.k) return;
  VG.k?.sil();
  VG.ak = ak;
  const q = (VG.k = gemiKoy(GEMILER[no].model, c.Faction.Index)), b = 6 / GEMILER[no].L;
  yelkenBoya(q.o, no, g.r);
  bayrakTak(q.o, no, c, true);
  q.o.traverse((x) => x.isMesh && (x.layers.set(VITRIN_KAT), (x.castShadow = false), (x.frustumCulled = false)));
  q.n.transform.localScale = new U.Vector3(b, b, b);
  VG.no = no;
};
R.hooks.push(() => {
  const s = oyun()?.Session, p = s?.SelfPos;
  if (!VG.k || !p) return;
  const n = U.Time.time;
  VG.k.n.transform.position = new U.Vector3(p.X, s.Data.Zone.Height(p.X, p.Z), p.Z);
  VG.k.n.transform.rotation = U.Quaternion.Euler(1.2 * Math.sin(n * 0.7), 0, 2 * Math.sin(n * 0.9));
});
const AY = { kok: () => VG.k?.o ?? null, uz: () => 15.5, y: () => 1.9, tepe: 0.13, yaw: 0.95, birak() { VG.k?.sil(); VG.k = null; VG.ak = ""; } };
const dugme = (yazi, is, ana, acik = true) => { const b = Btn(yazi, "btn small" + (ana && acik ? " primary" : ""), is); b.SetEnabled(acik); return b.el; };
const cubuk = (v, n, s = "") => { const b = el("i", "pt-cubuk " + s, el("u")); b.firstChild.style.width = Math.min(100, (v / Math.max(1, n)) * 100) + "%"; return b; };
const maliyet = (P, c, b) => el("span", "bk-mal", ...Object.entries(b.mal ?? {}).flatMap(([id, n]) => [el("u", c.CountOf(id) >= n ? "" : "yok", `${n} ${P.s.Data.Item(id).Name}`), ", "]), el("u", c.Gold >= b.altin ? "" : "yok", `${sayi(b.altin)} altın`));
const ist = (P, k, n = 0, s = "") => P.s.Request(k, 0, n, String(s));
const filo = (P, c, h) => {
  const no = gemiNo(c), o = gmHal(c).o, d = el("div", "gm-filo");
  for (let i = 1; i <= h.g; i++) {
    const b = el("button", (i === no ? "on" : "") + (o?.[2] === i ? " yolda" : ""), el("b", "", GEMILER[i].ad), cubuk(govde(c, i), govdeTam(c, i), govde(c, i) < govdeTam(c, i) * 0.3 ? "az" : "govde"), el("span", "", o?.[2] === i ? "Kaptanla seferde" : i === no ? "İskelede bağlı" : "Çağır"));
    b.type = "button";
    b.addEventListener("click", () => ist(P, "gmc", i));
    d.append(b);
  }
  return d;
};
const seferEski = ICERIK.sefer, gemimEski = ICERIK.gemim;
SEKMELER.splice(0, SEKMELER.length, ["sefer", "Sefer"], ["gemim", "Gemi"], ["tayfa", "Tayfa"], ["ticaret", "Ticaret"]);
const yokMu = function (P) { // teknesi olmayana Nuri'nin işini gösterir
  const c = P.s.Self, h = denizHal(c);
  if (h.g) return false;
  gemimEski.call(P);
  return true;
};
let secB = null;
ICERIK.sefer = function () {
  const c = this.s.Self, h = denizHal(c), B = this.body.el;
  if (!h.g) return seferEski.call(this);
  const no = gemiNo(c), g = gmHal(c), D_ = BOLGELER.filter((b) => b.gemi <= no && c.Level >= b.sv);
  B.append(filo(this, c, h));
  this.body.Add(Text("Nereye?", "section"));
  secB = D_.some((b) => b.id === secB) ? secB : D_[D_.length - 1].id;
  const iz = el("div", "dn-bolgeler");
  for (const b of BOLGELER) {
    const acik = b.gemi <= no && c.Level >= b.sv, d = el("button", "dn-bolge " + b.id + (b.id === secB ? " on" : "") + (acik ? "" : " kapali"), el("b", "", b.ad), el("span", "", acik ? b.yazi : no < b.gemi ? `${GEMILER[b.gemi].ad} ister` : `${b.sv}. seviyede açılır`));
    d.type = "button";
    d.disabled = !acik;
    d.addEventListener("click", () => ((secB = b.id), this.Rebuild()));
    iz.append(d);
  }
  B.append(iz);
  /* Kaptanın seferi */
  this.body.Add(Text("Kaptanı yolla", "section"));
  if (g.o) { const kal = g.o[0] - simdi(); B.append(el("div", "bk-r on", Icon("gemi", "bk-ri").el, el("div", "", el("b", "", GEMILER[g.o[2]].ad), el("span", "", kal > 0 ? `${BOLGELER[g.o[3]].ad}, ${sureYaz(kal)} sonra döner` : "Limana girdi, yükü seni bekliyor")), dugme("Karşıla", () => ist(this, "gms", 2), true, kal <= 0))); }
  else if (!g.m[0]) B.append(el("div", "bk-r", Icon("dn_dumen", "bk-ri").el, el("div", "", el("b", "", "Kaptanın yok"), el("span", "", "Kaptan tutarsan gemin sen yokken de çalışır")), dugme("Tayfa", () => ((this.$dnSekme = "tayfa"), this.Rebuild()), false)));
  else {
    const d = el("div", "gm-sure", el("span", "", `${BOLGELER.find((b) => b.id === secB).ad}: balık, kereste, çivi, altın`));
    for (const s of KSURE) d.append(dugme(`${s} saat`, () => ist(this, "gms", 1, `${s},${BOLGELER.findIndex((b) => b.id === secB)}`), false, limanda(this)));
    B.append(d);
  }
  /* Yakamoz */
  const y = yakamoz();
  this.body.Add(Text("Yakamoz", "section"));
  B.append(el("div", "bk-r", Icon("gemi", "bk-ri").el, el("div", "", el("b", "", "İki krallığın ortak gemisi"), el("span", "", `25 kişi, sekiz dakika. ${y.seferde && !y.yeni ? `Sonraki kalkış ${y.saat}` : y.binis ? `Biniş açık, ${sureYaz(y.kalan)}` : `Kalkış ${y.saat}`}`)), ...(limanda(this) && c.Level >= ROTA.sv ? [dugme("Yer ayır", () => (ist(this, "sfr", 1), this.Close()), false, y.binis || y.yeni)] : [])));
  this.foot.Add(limanda(this) ? Btn("Denize açıl", "btn primary", () => (ist(this, "sfr", 2, secB), this.Close())) : limanaGit(this));
};
ICERIK.gemim = function () {
  if (yokMu(this)) return;
  const c = this.s.Self, h = denizHal(c), g = gmHal(c), no = gemiNo(c), G_ = GEMILER[no], B = this.body.el, u = kademeler(c, no), v = Math.ceil(govde(c, no)), t = govdeTam(c, no), lm = limanda(this);
  vitrinGemi(c, no);
  B.append(filo(this, c, h), el("div", "pt-vitrin gm-vitrin", vitrinTuval(AY, "pt-tuval"), el("div", "pt-ad", el("b", "", G_.ad), el("span", "", G_.yazi))));
  const oz = el("div", "gm-oz");
  for (const [ad, d] of [["Kişi", G_.kisi], ["Hız", `%${Math.round((G_.hiz / 2.4) * hizKat(c, no) * 100)}`], ["Ambar", `${ambarGoz(c, no)} göz`], ["Gövde", `${v}/${t}`]]) oz.append(el("div", "", el("b", "", String(d)), el("span", "", ad)));
  B.append(oz, el("p", "bk-not", G_.ek));
  const tm = tamirBedel(c, no);
  if (tm.eksik >= 1) B.append(el("div", "bk-r", Icon("ors", "bk-ri").el, el("div", "", el("b", "", "Tamir"), cubuk(v, t, v < t * 0.3 ? "az" : "govde"), maliyet(this, c, tm)), dugme("Tamir et", () => ist(this, "gmt"), true, lm && alabilir(c, tm))));
  this.body.Add(Text("Geliştir", "section"));
  GELISTIR.forEach((x, i) => {
    if (no < (x.gemi ?? 1)) return;
    const b = bedel(no, i, u[i]), son = u[i] >= GTAVAN;
    B.append(el("div", "bk-r", Icon(x.ikon, "bk-ri").el, el("div", "", el("b", "", `${x.ad} ${u[i]}/${GTAVAN}`), el("span", "", x.yazi(Math.min(GTAVAN, u[i] + 1))), ...(son ? [] : [maliyet(this, c, b)])), ...(son ? [] : [dugme("Geliştir", () => ist(this, "gmg", i), true, lm && alabilir(c, b))])));
  });
  this.body.Add(Text("Yelken", "section"));
  const r = el("div", "gm-renk");
  YELKEN.forEach(([ad], i) => { const b = el("button", g.r === i ? "on" : "", el("i"), el("span", "", ad)); b.type = "button"; b.firstChild.style.background = ["#e8dfc4", c.Faction.Index === 2 ? "#4c2a86" : "#2450a8", "#a32a22", "#25232b", "#2f5a34", "#1f7f8a", "#6a3a9a", "#c98f2c"][i]; b.addEventListener("click", () => ist(this, "gmr", 0, `${i},${g.b}`)); r.append(b); });
  B.append(r);
  this.body.Add(Text("Bayrak", "section"));
  const br = el("div", "gm-renk bayrak");
  BAYRAK.forEach(([ad], i) => { if (i === 1 && !c.Ek.l) return; const b = el("button", g.b === i ? "on" : "", Icon([c.Faction.Id === "ice" ? "arma_ice" : "arma_shadow", "guild", "gemi", "bl_orkinos", "dn_dumen", "blood_oath", "c_dragon", "skull"][i], "gm-bi").el, el("span", "", ad)); b.type = "button"; b.addEventListener("click", () => ist(this, "gmr", 0, `${g.r},${i}`)); br.append(b); });
  B.append(br);
  const y = YAPIM[h.g + 1];
  if (y) {
    const s = GEMILER[h.g + 1];
    this.body.Add(Text(`Tersanede sıradaki: ${s.ad}`, "section"));
    B.append(kart(s.id, s.ad, `${s.kisi} kişi`, el("p", "", s.yazi)), gerekler(this, c, y, [["person", "Seviye", c.Level, y.sv], ["olta", "Balıkçılık", ustalik(h.x).n, y.usta]]));
    const b = Btn(lm ? "Yaptır" : "Yaptırmak için limana gel", "btn dn-genis" + (yeter(this, c, y) ? " primary" : ""), () => ist(this, "sfr", 7));
    b.SetEnabled(lm && yeter(this, c, y));
    B.append(b.el);
  }
  if (!lm) this.foot.Add(limanaGit(this));
};
ICERIK.tayfa = function () {
  if (yokMu(this)) return;
  const c = this.s.Self, h = denizHal(c), g = gmHal(c), no = gemiNo(c), B = this.body.el, v = tayfaVar(c, no), n = g.m.filter(Boolean).length, yer = TAYFA_YER[no];
  this.note.text = `${g.v} sefer`;
  this.body.Add(Text(`Mürettebat  ${Math.min(n, yer)}/${yer}`, "section"));
  TAYFA.forEach((x, i) => {
    const lv = g.m[i], son = lv >= GTAVAN, altin = tayfaBedel(i, lv), sefer = lv * 4, ok = c.Gold >= altin && (!lv || g.v >= sefer);
    const m = son ? el("span", "bk-mal", "En üst kademede") : el("span", "bk-mal", el("u", c.Gold >= altin ? "" : "yok", `${sayi(altin)} altın`), ...(lv ? [", ", el("u", g.v >= sefer ? "" : "yok", `${Math.min(g.v, sefer)}/${sefer} sefer`)] : []));
    B.append(el("div", "bk-r" + (lv && !v[i] ? " kapali" : lv ? " on" : ""), Icon(x.ikon, "bk-ri").el, el("div", "", el("b", "", lv ? `${x.ad} ${lv}/${GTAVAN}` : x.ad), el("span", "", lv && !v[i] ? `${GEMILER[no].ad} bu kadarını taşımaz, kıyıda bekler` : x.yazi(Math.min(GTAVAN, Math.max(1, lv)))), m), ...(son ? [] : [dugme(lv ? "Yetiştir" : "Tut", () => ist(this, "gmm", i), true, ok)])));
  });
  this.tayfaYaz(c, h, GEMILER[no]);
};
ICERIK.ticaret = function () {
  if (yokMu(this)) return;
  const c = this.s.Self, g = gmHal(c), no = gemiNo(c), B = this.body.el, lm = limanda(this), D = this.s.Data, kal = DILIM - ((simdi() + 10800) % DILIM);
  this.note.text = g.k ? `Kazancın ${sayi(g.k)}` : "";
  this.body.Add(Text(`Yük al, varana kadar gemiyi koru, varışta sat. Hasar aldıkça yük eksilir. Yeni yükler ${sureYaz(Math.round(kal))} sonra.`, "text muted"));
  for (const y of yukler(c)) B.append(el("div", "bk-r" + (y.tamam ? " tamam" : ""), Icon(y.ikon, "bk-ri").el, el("div", "", el("b", "", `${y.kasa} kasa ${y.ad}`), el("span", "", `${y.B.ad} üzerinden, ${Math.floor(y.sure / 60)} dk ${y.sure % 60} sn`), el("span", "bk-mal", y.tamam ? "Bu yükü taşıdın" : el("u", c.Gold >= y.alis ? "" : "yok", `Alış ${sayi(y.alis)}`), ...(y.tamam ? [] : [`, satış ${sayi(y.satis)}`]))), ...(y.tamam ? [] : [dugme("Yükle", () => (ist(this, "gmy", y.i + 1), this.Close()), true, lm && c.Gold >= y.alis)])));
  const a = Object.entries(g.a), goz = ambarGoz(c, no);
  this.body.Add(Text(`Ambar  ${a.length}/${goz} göz`, "section"));
  const erisim = lm || oyun().Session.World?.sinama?.tur === "sefer", kutu = (id, n, is, yon) => { const b = el("button", "gm-e", Icon(D.Item(id).Icon, "bk-bi").el, el("em", "", sayi(n)), el("span", "", D.Item(id).Name)); b.type = "button"; b.disabled = !erisim; b.title = yon; b.addEventListener("click", is); return b; };
  const l = el("div", "bk-izgara");
  for (const [id, n] of a) l.append(kutu(id, n, () => ist(this, "gma", -n, id), "Çantaya al"));
  if (a.length) B.append(l);
  else this.body.Add(Text("Ambar boş.", "text muted"));
  const cn = new Map();
  for (const s of c.Bag) if (s && !s.Def.IsEquipment) cn.set(s.Def.Id, (cn.get(s.Def.Id) ?? 0) + s.Count);
  this.body.Add(Text("Çantandan ambara", "section"));
  const l2 = el("div", "bk-izgara");
  for (const [id, n] of cn) l2.append(kutu(id, n, () => ist(this, "gma", n, id), "Ambara koy"));
  B.append(l2);
  if (!erisim) this.body.Add(Text("Ambara limanda ya da kendi güvertende ulaşırsın.", "text muted"));
  if (!lm) this.foot.Add(limanaGit(this));
};
/* Sefer sonu: ticaret ve hasar satırı */
const sonEski = PENCERE.sefersonu;
PENCERE.sefersonu = function () {
  sonEski.call(this);
  const r = deniz.sonuc, B = this.body.el;
  if (!r || r.ortak) return;
  const ilk = B.children[1] ?? null, ekle = (e) => (ilk ? ilk.before(e) : B.append(e));
  if (r.tic) ekle(el("div", "bk-r on", Icon(r.tic.ikon, "bk-ri").el, el("div", "", el("b", "", r.erken ? "Yük yarı fiyatına elden çıktı" : `${r.tic.ad} satıldı`), el("span", "", `Alış ${sayi(r.tic.alis)}, satış ${sayi(r.tic.para)}${r.tic.kayip > 0.01 ? `, yükün %${Math.round(r.tic.kayip * 100)}'i ziyan` : ""}`), el("span", "bk-mal", el("u", r.ticaret >= 0 ? "" : "yok", `${r.ticaret >= 0 ? "Kazanç" : "Zarar"} ${sayi(Math.abs(r.ticaret))} altın`)))));
  const yap = [r.batan && `${r.batan} gemi batırdın`, r.kesif && `${r.kesif} yer keşfettin`, r.adalar && `${r.adalar} adanın beyini yendin`].filter(Boolean);
  if (yap.length) ekle(el("div", "bk-r on", Icon("pusula", "bk-ri").el, el("div", "", el("b", "", "Seyir defteri"), el("span", "", yap.join(", ")))));
  if (r.hasar) ekle(el("p", "bk-not", `Gövde ${r.hasar} hasar aldı. Tersanede tamir edebilirsin.`));
  if (r.kayip) return;
  this.foot.Add(Btn("Gemi", "btn", () => { this.$dnSekme = "gemim"; this.Go("deniz"); }));
};

/* ---------- Sohbet ---------- */
const sec = (l) => l[Math.floor(Math.random() * l.length)];
KONU.push(
  () => ["Tüccar Gemisi'yle baharat taşıdım, yarı yarıya kazandırdı", sec(["Korsan çıkmadı mı?", "Ambarını büyüt, asıl kazanç orada", "Bana da yer ayır"])],
  () => ["Kaptanı sekiz saatliğine yolladım, kereste dolu döndü", sec(["Gövdeyi tamir etmeyi unutma", "Benimki daha acemi"])],
  () => ["Yelkeni kızıla boyattım, uzaktan tanınıyor", sec(["Bayrağın ne?", "Kurukafa çek, korsan sansınlar"])],
);
CEVAP.unshift([/ticaret|kaptan|mürettebat|ambar|balista|tersane|tamir/, () => ["Deniz penceresinde Tayfa sekmesinden kaptan tut, gemin sen yokken de çalışır", "Tüccar Gemisi'nin ambarı en geniş, ticaret için onu seç", "Gövde azalırsa limanda tamir ettir, yoksa yarı yolda kalırsın"]]);

document.head.append(Object.assign(document.createElement("style"), { textContent: `
.gm-filo { display: flex; gap: 6px; margin: 0 0 8px; overflow-x: auto; scrollbar-width: none; } .gm-filo::-webkit-scrollbar { display: none; }
.gm-filo button { flex: 1 0 104px; display: flex; flex-direction: column; gap: 4px; padding: 7px 8px 6px; border: 1px solid #3f3024; background: #161013; color: #e6d8ba; font: inherit; text-align: left; }
.gm-filo b { font: 14px/1.15 'AlegreyaSans-ExtraBold', sans-serif; white-space: nowrap; } .gm-filo span { font-size: 12.3px; color: #a99a80; white-space: nowrap; } .gm-filo .on { border-color: #ffd98a; background: linear-gradient(180deg, #3a2c1a, #1a1316); } .gm-filo .yolda { opacity: .6; }
.pt-cubuk.govde u { background: linear-gradient(180deg, #8fd6ef, #2f7fa6); } .pt-cubuk.az u { background: linear-gradient(180deg, #f08a6a, #a02a1a); }
.gm-vitrin { height: 226px; background: linear-gradient(180deg, #7fa3b8 0, #a9bcc2 46%, #35596a 62%, #132a36 100%); }
.gm-oz { display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; margin: 0 0 4px; } .gm-oz div { padding: 6px 3px; text-align: center; background: #171115; box-shadow: inset 0 0 0 1px #3f3024; } .gm-oz b { display: block; font: 15px 'AlegreyaSans-ExtraBold', sans-serif; color: #ffe3ab; } .gm-oz span { font-size: 12.3px; color: #a99a80; }
.gm-renk { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin: 0 0 6px; } .gm-renk button { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 7px 2px 5px; border: 1px solid #3f3024; background: #161013; color: #e6d8ba; font: 13px 'AlegreyaSans-Medium', sans-serif; } .gm-renk i { width: 42px; height: 24px; box-shadow: inset 0 0 0 1px #0006, inset 10px 0 12px -8px #0008, inset -10px 0 12px -8px #0008; } .gm-renk .on { border-color: #ffd98a; background: linear-gradient(180deg, #3a2c1a, #1a1316); }
.gm-bi { width: 36px; height: 36px; position: static; background-size: contain; background-position: center; background-repeat: no-repeat; }
.gm-sure { display: flex; align-items: center; gap: 6px; margin: 0 0 6px; padding: 7px 9px; background: #171115; box-shadow: inset 0 0 0 1px #3f3024; } .gm-sure span { flex: 1; min-width: 0; font-size: 13.2px; line-height: 1.25; color: #ad9d82; white-space: normal; } .gm-sure .btn { flex: none; margin: 0; padding: 0 9px; }
.gm-e { position: relative; display: flex; flex-direction: column; align-items: center; min-width: 0; padding: 4px 2px 5px; border: 1px solid #3f3024; background: #151013; color: #e6d8ba; font: inherit; } .gm-e:disabled { opacity: .5; } .gm-e .bk-bi { width: 46px; height: 42px; position: static; background-size: contain; background-position: center; background-repeat: no-repeat; } .gm-e span { font-size: 11.8px; line-height: 1.1; min-height: 26px; display: grid; place-items: center; text-align: center; white-space: normal; } .gm-e em { position: absolute; right: 3px; top: 2px; font: normal 12.5px 'AlegreyaSans-ExtraBold', sans-serif; color: #ffe7b4; text-shadow: 0 1px 2px #000; }
.gm-hal { position: absolute; left: 8px; top: 150px; width: 132px; padding: 5px 8px; background: #120e10cc; border: 1px solid #5b4529; pointer-events: none; z-index: 3; } .gm-hal i { display: block; height: 7px; border: 1px solid #5c4830; background: #0d0a0b; } .gm-hal u { display: block; height: 100%; background: linear-gradient(180deg, #8fd6ef, #2f7fa6); } .gm-hal.az u { background: linear-gradient(180deg, #f08a6a, #a02a1a); } .gm-hal span { display: block; margin-top: 3px; font-size: 12.6px; color: #e6dac2; } .gm-hal em { display: block; font-style: normal; font-size: 12px; line-height: 1.2; color: #ffd685; } .gm-hal em:empty { display: none; }
.landscape .gm-hal { top: 162px; } .oltada .gm-hal { opacity: .75; }` }));
