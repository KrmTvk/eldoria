// ELDORIA 1.1.0: başarımlar ve unvanlar. Her başarım bir kez ödül verir; bazıları unvan kazandırır.
import { yontem, sar, olay, Box, Text, Btn, Icon, KOMUT, TOZ, oyun, tam } from "./yenilikler.js";
import { PENCERE, MENU_EK, DEFTER, PATRONLAR } from "./yasam.js";
import { bitenBolum } from "./gorev.js";
const { U, E } = window.eldoria;

const bit = (n) => { let t = 0; for (n >>>= 0; n; n &= n - 1) t++; return t; };
const patron = (c) => DEFTER.reduce((t, id, i) => t + (PATRONLAR.has(id) ? c.Ek.d?.[i] ?? 0 : 0), 0);
const arti = (c) => Math.max(0, ...[...c.Equip, ...c.Bag].map((s) => (s?.Def.IsEquipment ? s.Plus : 0)));
const av = (c) => (c.Ek.q?.length === 4 ? c.Ek.q[0] : 0);
/** Kaç sınıfın hikâyesi bitti (hikaye.js: Ek.hk) */
const boss = (i) => (c) => c.Ek.db?.n[i] ?? 0;
const zn = (c, i) => [0, 9, 18].reduce((n, k) => n + (c.Ek.zd?.n[i + k] ?? 0), 0);
const efsane = (c) => c.Equip.filter((x) => x?.Def.Efsane).length;
const bitenHikaye = (c) => Object.values(c.Ek.hk ?? {}).filter((x) => Array.isArray(x) && x[0] >= 6).length;
/* [ad, ne istenir, simge, ölçü, hedef, altın, toz, unvan] — sıra kayıtta kullanılır, sonuna eklenir */
export const BASARIM = [
  ["İlk Kan", "50 yaratık yen", "fang", (c) => c.Kills, 50, 100, 0],
  ["Av Peşinde", "1.000 yaratık yen", "fang", (c) => c.Kills, 1000, 600, 3, "Avcı"],
  ["Sürülerin Korkusu", "5.000 yaratık yen", "fang", (c) => c.Kills, 5000, 2500, 8, "Av Ustası"],
  ["Büyük Av", "10 boss yen", "patron", patron, 10, 400, 3],
  ["Dev Deviren", "60 boss yen", "patron", patron, 60, 2000, 8, "Dev Deviren"],
  ["Yola Çıkan", "10. seviyeye ulaş", "sword", (c) => c.Level, 10, 300, 2],
  ["Eşik", "20. seviyeye ulaş", "sword", (c) => c.Level, 20, 1500, 6, "Usta"],
  ["Ustalık Yolu", "Bir beceride ustalaş", "kupa", (c) => Math.max(...(c.Ek.yt?.k ?? [1])), 5, 1500, 6, "Büyük Usta"],
  ["Sıcak Demir", "Bir eşyanı +7 yap", "ors", arti, 7, 500, 4],
  ["Efsane Demir", "Bir eşyanı +9 yap", "ors", arti, 9, 2000, 8, "Demir Dövücü"],
  ["İlk Dost", "Bir yoldaş kazan", "yoldas", (c) => bit((c.Ek.y?.[0] ?? 0) & 30), 1, 200, 1],
  ["Kalabalık Aile", "Dört yoldaşı da kazan", "yoldas", (c) => bit((c.Ek.y?.[0] ?? 0) & 30), 4, 2000, 8, "Yoldaşların Dostu"],
  ["Göğe Çıkan", "Uçan bir binek kazan", "binek", (c) => bit((c.Ek.n?.[0] ?? 0) & 30), 1, 500, 3, "Göğe Çıkan"],
  ["Ejder Binicisi", "Krallık Ejderi'ni kazan", "ejder", (c) => ((c.Ek.n?.[0] ?? 0) >> 4) & 1, 1, 2500, 8, "Ejder Binicisi"],
  ["Sabırlı Olta", "50 balık tut", "olta", (c) => c.Ek.u?.[1] ?? 0, 50, 300, 2],
  ["Göllerin Efendisi", "300 balık tut", "olta", (c) => c.Ek.u?.[1] ?? 0, 300, 1500, 6, "Balıkçı"],
  ["Kulenin Yarısı", "Kor Kulesi'nde 5. katı geç", "flame", (c) => c.Ek.k ?? 0, 5, 500, 3],
  ["Kulenin Tepesi", "Kor Kulesi'ni bitir", "flame", (c) => c.Ek.k ?? 0, 10, 2000, 8, "Kuleyi Aşan"],
  ["Ayakta Kalan", "Kadim Sınama'da 15 dalga geç", "whirl", (c) => c.Ek.r, 15, 1200, 6, "Sarsılmaz"],
  ["Yeni Bir Miras", "Hikâyenin ilk bölümünü bitir", "scroll", bitenBolum, 1, 400, 3],
  ["Savaşın Tanığı", "Hikâyenin dört bölümünü bitir", "scroll", bitenBolum, 4, 4000, 12, "Savaşın Tanığı"],
  ["Meydan Okuyan", "Arenada 10 maç kazan", "arena", (c) => c.Ek.a?.[1] ?? 0, 10, 600, 4, "Meydan Okuyan"],
  ["Altın Kılıç", "Arenada 1.300 puana ulaş", "arena", (c) => c.Ek.a?.[7] ?? 0, 1300, 1200, 6, "Altın Kılıç"],
  ["Arena Efsanesi", "Arenada 1.800 puana ulaş", "arena", (c) => c.Ek.a?.[7] ?? 0, 1800, 4000, 12, "Arena Efsanesi"],
  ["Fırtınayı Aşan", "Gök Avı'nı bir kez bitir", "gokavi", av, 1, 500, 4],
  ["Göklerin Hâkimi", "Gök Avı'nı 20 kez bitir", "gokavi", av, 20, 3000, 10, "Göklerin Hâkimi"],
  ["Meraklı", "Defterde 20 tür tanı", "defter", (c) => (c.Ek.d ?? []).filter(Boolean).length, 20, 500, 3, "Gezgin"],
  ["Sancaktar", "Loncanı 5. seviyeye çıkar", "guild", (c) => c.Ek.l?.v ?? 0, 5, 1000, 5, "Sancaktar"],
  ["Ağ Yırtan", "Örümcek Yuvası'nı bitir", "orumcek", (c) => zn(c, 0), 1, 500, 3],
  ["Ejder Avcısı", "Ejderha Yuvası'nı 5 kez bitir", "ejder_ini", (c) => zn(c, 2), 5, 3000, 10, "Ejder Avcısı"],
  ["Hisar Fatihi", "Kara Hisar'ı fethet", "kale", (c) => c.Ek.kb?.f ?? 0, 1, 1200, 6, "Hisar Fatihi"],
  ["Sancak Bekçisi", "Kara Hisar'ı 5 kez savun", "kale", (c) => c.Ek.kb?.d ?? 0, 5, 2500, 8, "Sancak Bekçisi"],
  ["Köprüyü Tutan", "Kızıl Köprü'de 10 savaş kazan", "kopru", (c) => c.Ek.kp?.[3] ?? 0, 10, 1500, 6, "Köprü Muhafızı"],
  ["Ovanın Adı", "Kızıl Ova'da 100 kişi devir", "ova", (c) => c.Ek.ov?.[3] ?? 0, 100, 2500, 8, "Kızıl Kılıç"],
  ["Damar Damar", "200 cevher çıkar", "kazma", (c) => c.Ek.md?.[1] ?? 0, 200, 1200, 6, "Madenci"],
  ["Simyacı", "Simyada altı yuvayı da doldur", "simya", (c) => c.Ek.sm?.t.filter(Boolean).length ?? 0, 6, 1200, 6, "Simyacı"],
  ["Dolu Dolap", "Beş kostüm topla", "kostum", (c) => bit(c.Ek.ko?.[0] ?? 0), 5, 1500, 5],
  ["Gönül Eri", "Nikâh kıy", "evlilik", (c) => c.Ek.ev?.[2] ?? 0, 1, 1000, 5, "Gönül Eri"],
  ["Kendi Hikâyen", "Sınıfının hikâyesini bitir", "hikaye", (c) => bitenHikaye(c), 1, 1500, 6, "Sönen Gecenin Tanığı"],
  ["Üç Kuş, Tek Yuva", "Altı kahraman hikâyesinin altısını da bitir", "hikaye", (c) => bitenHikaye(c), 6, 8000, 20, "Üçüncü Sancağın Varisi"],
  ["Yarı Yol", "40. seviyeye ulaş", "sword", (c) => c.Level, 40, 8000, 12, "Sınır Aşan"],
  ["Yolun Yarısı", "60. seviyeye ulaş", "sword", (c) => c.Level, 60, 25000, 18, "Ayaz Görmüş"],
  ["Zirve", "80. seviyeye ulaş", "kupa", (c) => c.Level, 80, 100000, 30, "Zirvedeki"],
  ["İki Krallığın Mirası", "Hikâyenin altı bölümünü de bitir", "scroll", bitenBolum, 6, 30000, 20, "Mührün Bekçisi"],
  ["İlk Efsane", "Efsanevi bir eşya kuşan", "ef_yuzuk", efsane, 1, 10000, 10, "Efsane Taşıyan"],
  ["Dört Köşe", "Dört efsanevi eşyayı birden kuşan", "ef_zirh", efsane, 4, 60000, 25, "Yaşayan Efsane"],
  ["Ateşi Susturan", "Ignar'ı yen", "c_dragon", boss(0), 1, 6000, 8, "Ateşi Susturan"],
  ["Gölgeyi Yaran", "Morvax'ı yen", "c_morvax", boss(1), 1, 15000, 12, "Gölgeyi Yaran"],
  ["Mührü Kapatan", "Azhur'u yen", "c_azhur", boss(2), 1, 60000, 25, "Mührü Kapatan"],
  ["Eldoria'nın Zirvesi", "100. seviyeye ulaş", "kupa", (c) => c.Level, 100, 250000, 40, "Eldoria'nın Zirvesi"],
  ["Beş Kapı", "Beş ayrı zindan bitir", "orumcek", (c) => [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((i) => zn(c, i)).length, 5, 40000, 20, "Beş Kapının Anahtarı"],
  ["Lahit Kıran", "Lanetli Mahzen'i 5 kez bitir", "c_vordak", (c) => zn(c, 1), 5, 6000, 8, "Lahit Kıran"],
  ["Zorun Ustası", "Zor'da 10 zindan bitir", "kupa", (c) => (c.Ek.zd?.n ?? []).slice(9).reduce((n, k) => n + k, 0), 10, 30000, 20, "Zorun Ustası"],
  ["Taş Fatihi", "30 savaş taşı al", "stone", (c) => c.Ek.sn?.y[0] ?? 0, 30, 8000, 8, "Taş Fatihi"],
  ["Sınır Gazisi", "300 düşman askeri yen", "sword", (c) => c.Ek.sn?.y[1] ?? 0, 300, 12000, 10, "Sınır Gazisi"],
  ["Savaş Kurdu", "40 savaş görevi bitir", "sinir", (c) => c.Ek.sn?.t ?? 0, 40, 15000, 12, "Savaş Kurdu"],
  ["Sınırın Adı", "Haftalık krallık sıralamasını ilk 10'da bitir", "kupa", (c) => (c.Ek.sn?.e && c.Ek.sn.e <= 10 ? 1 : 0), 1, 10000, 10, "Sınırın Adı"],
  ["Krallık Şampiyonu", "Haftalık krallık sıralamasını birinci bitir", "kupa", (c) => (c.Ek.sn?.e === 1 ? 1 : 0), 1, 50000, 30, "Krallık Şampiyonu"],
  ["Sancak Diken", "20 bölge karakolu al ya da savun", "hakimiyet", (c) => (c.Ek.bh?.n ?? []).reduce((a, b) => a + b, 0), 20, 12000, 10, "Sancak Diken"],
  ["Söz Sahibi", "Loncanda komutan ya da lider ol, katkın 4.000 olsun", "guild", (c) => (c.Ek.l && c.Ek.l.r <= 1 ? c.Ek.l.k : 0), 4000, 10000, 10, "Söz Sahibi"],
];
/* 3.4.0'ın altı başarımı. Balıkçılık ve deniz başarımlarından (balikci.js, seyir.js) SONRA eklenmeli: sıra kayıtta durur. meslek.js ekler */
export const BASARIM_34 = [
  ["Sekiz Kapı", "Sekiz zindanın hepsini bitir", "c_arachna", (c) => [1, 2, 3, 4, 5, 6, 7, 8].filter((i) => zn(c, i)).length, 8, 80000, 25, "Kapıların Efendisi"],
  ["Usta İşi", "Usta zorluğunda 8 zindan bitir", "kupa", (c) => (c.Ek.zd?.n ?? []).slice(18).reduce((n, k) => n + k, 0), 8, 90000, 30, "Zindan Ustası"],
  ["Meclisi Dağıtan", "Ejderha Meclisi'ni bitir", "c_dragon", (c) => c.Ek.ak?.n[0] ?? 0, 1, 25000, 15, "Meclisi Dağıtan"],
  ["Dağı Uyutan", "Barhun'un Uyanışı'nı bitir", "c_guardian", (c) => c.Ek.ak?.n[1] ?? 0, 1, 35000, 18, "Dağı Uyutan"],
  ["Zincirleri Tutan", "Loncanla Harkon'u düşür", "guild", (c) => c.Ek.lb?.s ?? 0, 1, 20000, 15, "Zincirleri Tutan"],
  ["Yaratık Bilgini", "Yaratık Kitabı'nda 60 hatıra topla", "defter", (c) => c.Ek.yk?.length ?? 0, 60, 40000, 20, "Yaratık Bilgini"],
];
/* Kayıtta her sözcük otuz başarım taşır; dördüncü sözcük sürüm işaretidir, sonrakiler ondan sonra gelir */
const sozcuk = (i) => { const k = Math.floor(i / 30); return k < 3 ? k : k + 1; };
export const alindi = (c, i) => ((c.Ek.o?.[sozcuk(i)] ?? 0) >> i % 30) & 1;
/* Sınıf hikâyeleri 2.0.0'da kalktı: onları bitirmiş olan başarımını ve unvanını korur, ötekiler listede görmez */
export const KALKAN = new Set(["Kendi Hikâyen", "Üç Kuş, Tek Yuva"]);
export const gorunur = (c, i) => !KALKAN.has(BASARIM[i][0]) || !!alindi(c, i) || hazir(c, i);
export const hazir = (c, i) => !alindi(c, i) && BASARIM[i][3](c) >= BASARIM[i][4];
export const unvan = (c) => (c.Ek.v ? BASARIM[c.Ek.v - 1]?.[7] ?? "" : "");

/* Kayıt: Ek.o = alınan başarımlar (30'ar bit), Ek.v = seçili unvanın başarım sırası + 1 */
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const o = JSON.parse(ham.ToString());
    if (Array.isArray(o.o)) {
      c.Ek.o = [0, 1, 2].map((i) => tam(o.o[i], 0, 2 ** 30 - 1));
      if (o.o[3] !== 5) c.Ek.o[2] &= 255; // 3.4.0'da sıra altı kaymıştı: 68 ve sonrası o kayıtlarda güvenilir değil
      c.Ek.o[3] = 5;
      for (let k = 4; k < 4 + Math.ceil((BASARIM.length - 90) / 30); k++) c.Ek.o[k] = tam(o.o[k], 0, 2 ** 30 - 1);
    }
    if (o.v) c.Ek.v = tam(o.v, 0, BASARIM.length);
    if (c.Ek.v && !(BASARIM[c.Ek.v - 1][7] && alindi(c, c.Ek.v - 1))) c.Ek.v = 0;
  } catch {}
  return c;
});
/** N: başarımın sırası; ödülü bir kez verir. */
KOMUT.bsr = function (p, k) {
  const c = p.C, b = BASARIM[k.N];
  if (!b || !hazir(c, k.N)) return;
  const o = (c.Ek.o ??= [0, 0, 0, 5]);
  while (o.length <= sozcuk(k.N)) o.push(0);
  o[sozcuk(k.N)] |= 1 << k.N % 30;
  if (b[7] && !c.Ek.v) c.Ek.v = k.N + 1;
  this.Odullendir(p, { altin: b[5], xp: 0, esya: b[6] ? [[TOZ, b[6]]] : [] });
  this.Emit(olay({ T: "bas", N: k.N, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
};
/** N: başarımın sırası + 1, 0 unvanı kaldırır. */
KOMUT.unv = function (p, k) {
  if (k.N !== 0 && !(BASARIM[k.N - 1]?.[7] && alindi(p.C, k.N - 1))) return;
  p.C.Ek.v = k.N;
  p.Touch();
};
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "bas");

yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T !== "bas") return eski(o);
  const b = BASARIM[o.N];
  this.fx.Column(this.fx.Ground(new E.Vec2().$ctor(o.X, o.Z)), new U.Color(1, 0.85, 0.4));
  this.hud.Banner(b[0], b[7] ? `Yeni unvan: ${b[7]}` : "Başarım ödülün çantanda", 3);
  this.sound.Play("levelup", 1, 0, 1.15);
});

/* ---------- Pencere ---------- */
PENCERE.basarim = function () {
  const c = this.s.Self, biten = BASARIM.filter((_, i) => alindi(c, i)).length;
  this.title.text = "Başarımlar";
  this.note.text = `${biten}/${BASARIM.filter((_, i) => gorunur(c, i)).length}`;
  const unvanlar = BASARIM.map((b, i) => [b[7], i]).filter(([u, i]) => u && alindi(c, i));
  this.body.Add(Text("Unvanın", "section first"));
  if (!unvanlar.length) this.body.Add(Text("Başarım topladıkça unvan kazanırsın. Seçtiğin unvan adının altında görünür.", "text muted"));
  else {
    const s = Box("unvanlar", []);
    for (const [u, i] of [["Yok", -1], ...unvanlar]) s.Add(Btn(u, "unvan" + ((c.Ek.v ?? 0) === i + 1 ? " on" : ""), () => this.s.Request("unv", 0, i + 1, "")));
    this.body.Add(s);
  }
  this.body.Add(Text("Hedefler", "section"));
  const sira = BASARIM.map((_, i) => i).filter((i) => gorunur(c, i)).sort((a, b) => (hazir(c, b) - hazir(c, a)) || (alindi(c, a) - alindi(c, b)) || 0);
  for (const i of sira) {
    const [ad, ne, ikon, olcu, hedef, altin, toz, u] = BASARIM[i], n = Math.min(hedef, olcu(c)), a = alindi(c, i);
    const dolu = Box("bas-dolu", []);
    dolu.style.width = U.Length.Percent((n / hedef) * 100);
    const govde = Box("item-row-body", [Text(ad, "item-row-title"), Text(ne + (u ? ` · unvan: ${u}` : ""), "item-row-sub")]);
    if (!a) govde.Add(Box("bas-cubuk", [dolu]));
    const sag = a ? Text("Alındı", "text muted") : hazir(c, i) ? Btn("Al", "btn small primary", () => this.s.Request("bsr", 0, i, "")) : Text(`${this.Num(n)}/${this.Num(hedef)}`, "text gold");
    this.body.Add(Box("item-row yoldas-satir" + (a ? " bas-bitti" : ""), [Icon(ikon, "bas-ikon"), govde, sag]));
  }
  this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
};
const bekleyen = (c) => BASARIM.some((_, i) => hazir(c, i));
MENU_EK.push(["basarim", "Başarımlar", "basarim", (c) => bekleyen(c)]);

/* ---------- Ekran: adının altında unvan, tamamlanınca haber ---------- */
yontem(E.Hud, "$ctor", function (eski, kok) {
  eski(kok);
  const ad = kok.Q("player-name").el;
  this.$unvan = document.createElement("div");
  this.$unvan.className = "unvan-serit";
  ad.parentNode.style.position = "relative";
  ad.parentNode.append(this.$unvan);
  return this;
});
yontem(E.Hud, "Begin", function (eski, s) {
  this.$basarim = null;
  this.$unvanYazi = null;
  eski(s);
});
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  eski(s, ...a);
  const c = s.Self, u = unvan(c);
  if (u !== this.$unvanYazi) {
    this.$unvan.textContent = this.$unvanYazi = u;
    this.$unvan.style.display = u ? "" : "none";
  }
  if (U.Time.unscaledTime < (this.$basSonra ?? 0) && U.Time.unscaledTime > (this.$basSonra ?? 0) - 9) return;
  this.$basSonra = U.Time.unscaledTime + 2;
  const simdi = new Set(BASARIM.map((_, i) => i).filter((i) => hazir(c, i)));
  if (this.$basarim) for (const i of simdi) if (!this.$basarim.has(i)) this.Toast(`Başarım: ${BASARIM[i][0]}. Ödülü Menü'de.`, true);
  this.$basarim = simdi;
  this.root.Q("btn-menu")?.EnableInClassList("alert", simdi.size > 0);
});
/* Başının üstünde unvan */
yontem(E.WorldRenderer, "Sync", function (eski, dt) {
  eski(dt);
  const s = this.session, u = unvan(s.Self), ben = u && this.Find(s.Latest.SelfId);
  if (!this.$unvanEl && !ben) return;
  if (!this.$unvanEl) {
    this.$unvanEl = document.createElement("div");
    this.$unvanEl.className = "gezgin-ad unvan-bas";
    this.hud.world.el.append(this.$unvanEl);
  }
  const e = this.$unvanEl;
  let gor = false;
  if (ben && this.rig?.Camera && !oyun().Panels.Open) {
    const p = ben.transform.position, q = this.rig.Camera.WorldToViewportPoint(new U.Vector3(p.x, p.y + 2.2, p.z));
    if (q.z > 1 && q.x > 0.05 && q.x < 0.95 && q.y > 0.1 && q.y < 0.95) {
      gor = true;
      e.style.transform = `translate(-50%,-100%) translate(${(q.x * 100).toFixed(2)}vw,${((1 - q.y) * U.Screen.height).toFixed(1)}px)`;
      if (e.$u !== u) e.textContent = e.$u = u;
    }
  }
  if (e.$g !== gor) e.style.display = (e.$g = gor) ? "" : "none";
});
yontem(E.WorldRenderer, "End", function (eski) {
  this.$unvanEl?.remove();
  this.$unvanEl = null;
  eski();
});
