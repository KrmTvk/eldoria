// ELDORIA 3.4.0: dört yeni zindanın yaratıkları, odaları ve bossları; Usta'nın ek hamleleri; haftalık zindanın lanetleri.
//   Kurt Mağarası 8-20 · Kırık Kule 20-32 · Kadim Tapınak 70-86 · Ejderha Kalbi Odası 94-100
//   zindan.js ortak araçlarını (koy, ikizle, YAGMUR, HALKA …) verir, buradan tablolar döner.
import { V, olay } from "./yenilikler.js";
import { PLAN } from "./ekplan.js";
import { uz } from "./er.js";
const { E } = window.eldoria;

/* Taş Sfenks'in bilmeceleri: [soru, doğru, yanlış, yanlış] */
const BILMECE = [
  ["Sabah dört, öğle iki, akşam üç ayakla yürür.", "İnsan", "Kurt", "Ejderha"], ["Ne kadar alırsan o kadar büyür.", "Çukur", "Dağ", "Ateş"], ["Dili yok konuşur, kanadı yok dolaşır.", "Mektup", "Kılıç", "Taş"],
  ["Gündüz kaybolur, gece bin gözle bakar.", "Gökyüzü", "Baykuş", "Kuyu"], ["Beslersen yaşar, su verirsen ölür.", "Ateş", "Ağaç", "Balık"], ["Peşinden gelir, tutamazsın; ışık sönünce gider.", "Gölge", "Rüzgâr", "Köpek"],
  ["Kırılınca işe yarar.", "Yumurta", "Ayna", "Kalkan"], ["Hep önündedir ama göremezsin.", "Yarın", "Dağ", "Kapı"], ["Ne kadar yıkanırsa o kadar kirlenir.", "Su", "Kum", "Altın"], ["Ağzı var yutar, karnı yok doymaz.", "Mağara", "Aslan", "Kaşık"],
];
const RENKLER = [["Kızıl", 5], ["Mavi", 4], ["Altın", 0]];

/* ================================================================ Haftalık zindanın laneti */
export const LANET = [
  ["Kanlı Ay", "Yaratıklar vurdukça can emer."], ["Zehir Sisi", "Tavandan durmadan zehir damlar."], ["Demir Kabuk", "Yaratıklar çok daha dayanıklı."], ["Öfkeli Sürü", "Yaratıklar daha hızlı ve daha sert vurur."], ["Karanlık Yuva", "Arada bir karanlık çöker, ışığa sığın."],
];

export default ({ er, sabit, hukum }) => {
  const Y = [
    /* Kurt Mağarası */
    er("kr_yavru", "Genç Kurt", "wolf", 10, { hp: 210, atk: 18, def: 5, xp: 45, scale: 0.86, speed: 6.1, radius: 0.42, interval: 1.3, range: 1.9 }),
    er("kr_kurt", "Mağara Kurdu", "wolf", 10, { hp: 430, atk: 25, scale: 1.24, speed: 5.8, tint: [0.72, 0.80, 0.98] }),
    er("kr_sirtlan", "İn Sırtlanı", "tazi", 10, { hp: 380, atk: 28, def: 7, scale: 1.26, speed: 6, tint: [1.3, 1.1, 0.8] }),
    er("kr_ayi", "Kovuk Ayısı", "ayi", 10, { hp: 1350, atk: 35, def: 14, xp: 270, behavior: "brute", scale: 1.72, range: 3, windup: 0.65, radius: 0.95, speed: 4.6, title: "Elit" }),
    sabit("kr_in", "Kurt İni", "kurt_ini", 10, 640, 1.5),
    sabit("kr_dikit", "Buz Dikiti", "dikit", 10, 9999, 1, { scale: 1.25 }),
    hukum("kr_gumusdis", "Gümüşdiş", "wolf", 10, { hp: 6300, atk: 41, def: 15, xp: 1750, scale: 2.95, range: 3.6, radius: 1.25, speed: 5.4, interval: 1.9, windup: 0.75, tint: [1.15, 1.25, 1.5], title: "Sürünün efendisi" }),
    /* Kırık Kule */
    er("ku_muhafiz", "Kule Muhafızı", "captain", 18, { hp: 1020, atk: 48, def: 22, xp: 235, scale: 1.12, tint: [0.62, 0.78, 1.25] }),
    er("ku_cirak", "Büyülü Çırak", "mage", 18, { hp: 740, atk: 52, def: 16, xp: 230, scale: 1.05, behavior: "ranged", range: 10, shot: "spirit", interval: 2, tint: [0.66, 0.84, 1.35] }),
    er("ku_ruh", "Kitaplık Ruhu", "hayalet", 18, { hp: 660, atk: 50, def: 14, xp: 220, scale: 0.86, behavior: "ranged", range: 9, shot: "spirit", interval: 1.8, onHit: "slow", tint: [0.7, 0.9, 1.4] }),
    er("ku_gargoyl", "Kule Gargoyli", "guardian", 18, { hp: 2500, atk: 60, def: 28, xp: 570, behavior: "brute", scale: 0.95, range: 3, windup: 0.65, radius: 0.95, speed: 4.4, tint: [0.6, 0.68, 0.88], title: "Elit" }),
    sabit("ku_run", "Yıldırım Rünü", "run_sutunu", 18, 1700, 0.95),
    er("ku_suret", "Meldor'un Sureti", "mage", 18, { hp: 1500, atk: 46, def: 18, xp: 260, scale: 1.55, behavior: "ranged", range: 11, shot: "spirit", interval: 2.1, tint: [0.42, 0.66, 1.7] }),
    hukum("ku_meldor", "Meldor", "mage", 18, { scale: 1.95, radius: 0.95, tint: [1.05, 1.0, 1.25], title: "Kulenin son büyücüsü" }),
    /* Kadim Tapınak */
    er("tp_nobetci", "Kadim Nöbetçi", "mumya", 18, { hp: 1080, atk: 50, def: 22, xp: 245, scale: 1.24 }),
    er("tp_akrep", "Kutsal Akrep", "akrep", 18, { hp: 820, atk: 50, def: 18, xp: 235, scale: 1.16, onHit: "poison", tint: [1.4, 1.1, 0.6] }),
    er("tp_rahip", "Gün Rahibi", "mage", 18, { hp: 760, atk: 54, def: 16, xp: 240, scale: 1.12, behavior: "ranged", range: 10, shot: "ember", interval: 1.9, onHit: "burn", tint: [1.4, 1.15, 0.7] }),
    er("tp_aslan", "Taş Aslan", "aslan", 18, { hp: 2450, atk: 62, def: 30, xp: 580, behavior: "brute", scale: 1.95, range: 3.1, windup: 0.62, radius: 1, speed: 4.9, tint: [1.0, 0.94, 0.84], title: "Elit" }),
    sabit("tp_saat", "Kum Saati Taşı", "muhur_tasi", 18, 9000, 0.9),
    hukum("tp_sfenks", "Nefrah", "aslan", 18, { scale: 3.15, range: 4.4, radius: 1.7, speed: 4.3, tint: [1.28, 1.08, 0.74], title: "Bilmecelerin bekçisi" }),
    /* Ejderha Kalbi Odası */
    er("ka_muhafiz", "Kalp Muhafızı", "ejder_insan", 18, { hp: 1060, atk: 52, def: 22, xp: 255, scale: 1.3, tint: [1.5, 0.62, 0.6] }),
    er("ka_yavru", "Kristal Ejderci", "dragon", 18, { hp: 880, atk: 50, def: 18, xp: 260, scale: 0.34, range: 2.7, radius: 0.75, speed: 5.7, onHit: "burn", tint: [2.0, 0.5, 0.55] }),
    er("ka_golem", "Kan Golemi", "guardian", 18, { hp: 2850, atk: 63, def: 30, xp: 610, behavior: "brute", scale: 1.06, range: 3.1, windup: 0.65, radius: 1, speed: 4.3, tint: [1.55, 0.62, 0.62], title: "Elit" }),
    sabit("ka_damar", "Kalp Damarı", "kalp_damari", 18, 2200, 0.95),
    hukum("ka_eldrakh", "Eldrakh", "dragon", 18, { behavior: "dragon", scale: 1.42, range: 5.6, interval: 2.2, windup: 1.1, radius: 2.9, tint: [2.1, 0.4, 0.42], onHit: "burn", title: "Kalbin Bekçisi" }),
  ];
  const MAL = [
    ["ay_tasi", "Ay Taşı", 8, "rare", 120, "Gümüşdiş'in kayasından. Geceleri avucunun içi aydınlanır."],
    ["run_parcasi", "Rün Parçası", 20, "rare", 260, "Kırık Kule'den. Üstündeki harf her baktığında başka."],
    ["zaman_kumu", "Zaman Kumu", 70, "epic", 1300, "Kadim Tapınak'ın saatinden. Aşağı değil, yukarı akar."],
    ["kalp_kristali", "Kalp Kristali", 94, "legendary", 2800, "Ejderha Kalbi'nden kopan kıymık. Hâlâ atıyor."],
  ];
  return { YARATIK: Y, MAL };
};

/** Odalar, süren tehlikeler, bosslar, Usta'nın ek hamleleri */
export const KURALLAR = (A) => {
  const { koy, ikizle, YAGMUR, HALKA, esik, mesgul, canli, oda, HIZLI, dunya, sarma } = A;
  const R = oda("kurt"), K = oda("kkule"), T = oda("tapinak"), P = oda("kalp");
  const yon = (a) => V(Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180));
  /* Uzun kırmızı yol: süre dolunca üstünde duranlara iner */
  const yolla = (w, m, bas, d, uzun, en, sn, guc, is, ortak = new Set()) => {
    w.Emit(olay({ T: "tl", Src: m.Id, X: bas.X, Z: bas.Z, X2: bas.X + d.X * uzun, Z2: bas.Z + d.Z * uzun, R: en, Dur: sn }));
    (w.sinama.yol ??= []).push({ at: w.Time + sn, m: m.Id, bas: bas.$c(), d, uzun, en, guc, is, ortak }); // ortak: aynı anda inen yollar bir kişiye bir kez vurur
  };
  const yolAdim = (w, s) => {
    if (!s.yol?.length) return;
    s.yol = s.yol.filter((q) => {
      if (w.Time < q.at) return true;
      const m = w.FindMonster(q.m);
      if (!m || m.Dead) return false;
      const ic = (k) => { const x = k.Pos.X - q.bas.X, z = k.Pos.Z - q.bas.Z, o = x * q.d.X + z * q.d.Z; return o > -0.4 && o < q.uzun && Math.abs(x * q.d.Z - z * q.d.X) < q.en / 2 + 0.25; };
      for (const p of [...w.players.Values]) if (!p.Dead && w.Time >= p.SafeUntil && !q.ortak.has(p.Id) && ic(p)) q.ortak.add(p.Id), w.DamagePlayer(p, m, q.guc), q.is?.(p, m);
      for (const k of w.monsters.a.slice(0, w.monsters.Count)) if (k.$er && !k.Dead && !k.$yatar && k.Side !== m.Side && !q.ortak.has(k.Id) && ic(k)) q.ortak.add(k.Id), w.ErYara(k, m, q.guc);
      for (let i = 1; i <= 4; i++) w.Emit(olay({ T: "imp", Src: m.Id, S: q.S ?? "dvi_simsek", X: q.bas.X + q.d.X * q.uzun * (i / 4 - 0.12), Z: q.bas.Z + q.d.Z * q.uzun * (i / 4 - 0.12), R: q.en * 0.62 }));
      return false;
    });
  };
  /* Merkezden dışarı açılan nabız: önce iç daire, sonra dış halka (ters: önce dış) */
  const nabiz = (w, m, ic, dis, guc, ters = false) => {
    const o = m.Pos.$c(), t1 = ters ? 2.7 : 1.4, t2 = ters ? 1.4 : 2.7, n = 9, kay = w.rng.Range(0, 40);
    w.TeleCircle(m, o, ic, t1);
    w.delayed.Add(Object.assign(new E.World_DelayedArea(), { At: w.Time + t1, MonsterId: m.Id, Center: o, Radius: ic, Power: guc }));
    for (let i = 0; i < n; i++) { const d = yon((i / n) * 360 + kay), y = V(o.X + d.X * dis, o.Z + d.Z * dis); w.TeleCircle(m, y, 2.9, t2); w.delayed.Add(Object.assign(new E.World_DelayedArea(), { At: w.Time + t2, MonsterId: m.Id, Center: y, Radius: 2.9, Power: guc })); }
  };
  const usta = (s) => s.zor === 2;
  const enYakin = (w, burada, o) => burada.filter((p) => !p.Dead).sort((a, b) => uz(a.Pos, o) - uz(b.Pos, o))[0];

  const ODALAR = {
    kurt: [
      (w, s, sv) => {
        for (let i = 0; i < 4; i++) koy(w, "kr_kurt", sv, R(0, -70 + i * 47, 7)); koy(w, "kr_yavru", sv, R(0, 10, 9.5)); koy(w, "kr_yavru", sv, R(0, -15, 9.8));
        s.kuyruk.push([2, () => { for (let i = 0; i < 4; i++) koy(w, "kr_yavru", sv, R(0, 30 + i * 90, 8), HIZLI); koy(w, "kr_sirtlan", sv, R(0, 60, 9), HIZLI); w.HerkeseYaz(s, "Uluma yankılandı, sürünün geri kalanı geliyor!"); }]);
      },
      (w, s, sv) => {
        for (let i = 0; i < 3; i++) {
          const a = 60 + i * 110, t = koy(w, "kr_in", sv, R(1, a, 8.8), { sabit: true, yaw: a + 180 });
          t.$dogur = { at: w.Time + 4 + i * 2.4, ara: s.zor ? 10 : 14, is: (m) => { if ([...s.kalan].length < 10) { const d = yon(m.Yaw); koy(w, "kr_yavru", sv, V(m.Pos.X + d.X * 2.2, m.Pos.Z + d.Z * 2.2), { can: 0.7, xp: 0.2, ...HIZLI }); w.Emit(olay({ T: "imp", Src: m.Id, S: "burst", X: m.Pos.X, Z: m.Pos.Z, R: 1.8 })); } } };
        }
        koy(w, "kr_kurt", sv, R(1, 20, 4)); koy(w, "kr_sirtlan", sv, R(1, 200, 5));
        w.Uyar(s, "İnleri yık, sürü durmadan çıkıyor!", 4);
      },
      (w, s, sv) => {
        koy(w, "kr_ayi", sv, R(2, 30, 4)); koy(w, "kr_sirtlan", sv, R(2, 110, 8)); koy(w, "kr_sirtlan", sv, R(2, 280, 8));
        s.sarkit = w.Time + 7;
        s.kuyruk.push([1, () => { koy(w, "kr_ayi", sv, R(2, 200, 8), HIZLI); for (const a of [80, 320]) koy(w, "kr_yavru", sv, R(2, a, 8), HIZLI); w.HerkeseYaz(s, "Kovuğun eşi uyandı!"); }]);
        w.Uyar(s, "Tavandan buz sarkıtı düşüyor, halkalardan çık", 3.5);
      },
      (w, s, sv) => {
        s.dev = koy(w, "kr_gumusdis", sv, R(3, 0, 5), { can: 1.1, hasar: 0.9, xp: 0.5, ozel: { Aggro: 40 } });
        s.dikit = [45, 135, 225, 315].map((a) => { const m = koy(w, "kr_dikit", sv, R(3, a, 10), { sabit: true, xp: 0 }); m.$kilit = true; return m.Id; });
        return true;
      },
    ],
    kkule: [
      (w, s, sv) => {
        for (const a of [-45, 45, 0]) koy(w, "ku_muhafiz", sv, K(0, a, 6)); koy(w, "ku_cirak", sv, K(0, 25, 10)); koy(w, "ku_cirak", sv, K(0, -25, 10));
        s.kuyruk.push([2, () => { for (const a of [60, 180, 300]) koy(w, "ku_muhafiz", sv, K(0, a, 8), HIZLI); koy(w, "ku_ruh", sv, K(0, 120, 9), HIZLI); koy(w, "ku_ruh", sv, K(0, 240, 9), HIZLI); w.HerkeseYaz(s, "Kulenin duvarlarından ruhlar çıkıyor!"); }]);
      },
      (w, s, sv) => {
        const l = [30, 150, 270].map((a) => { const m = koy(w, "ku_run", sv, K(1, a, 8.4), { sabit: true }); m.$kilit = true; return m.Id; });
        s.run = { l: [1, 2, 0].map((i) => l[i]), i: -1, at: w.Time + 1.5 };
        koy(w, "ku_cirak", sv, K(1, 90, 4)); koy(w, "ku_ruh", sv, K(1, 210, 5)); koy(w, "ku_ruh", sv, K(1, 330, 5));
        w.Uyar(s, "Rünler sırayla yanar, yanan rünü kır!", 4);
      },
      (w, s, sv) => {
        koy(w, "ku_cirak", sv, K(2, 0, 9)); koy(w, "ku_muhafiz", sv, K(2, 200, 5)); koy(w, "ku_muhafiz", sv, K(2, 160, 5));
        s.cizgi = w.Time + 6;
        s.kuyruk.push([1, () => { ikizle(w, s, "ku_gargoyl", sv, K(2, 40, 8), K(2, -40, 8), { can: 0.8 })[2].sure = usta(s) ? 20 : 14; w.Uyar(s, "İkiz gargoylleri birlikte düşür!", 4); }]);
      },
      (w, s, sv) => { s.dev = koy(w, "ku_meldor", sv, K(3, 0, 6), { can: 0.4, hasar: 0.9, xp: 0.5, ozel: { Aggro: 45 } }); return true; },
    ],
    tapinak: [
      (w, s, sv) => {
        for (const a of [-40, 0, 40]) koy(w, "tp_nobetci", sv, T(0, a, 6)); koy(w, "tp_akrep", sv, T(0, 90, 7)); koy(w, "tp_akrep", sv, T(0, 270, 7));
        s.kuyruk.push([2, () => { for (const a of [45, 135, 225]) koy(w, "tp_akrep", sv, T(0, a, 7.5), HIZLI); koy(w, "tp_rahip", sv, T(0, 0, 8), HIZLI); koy(w, "tp_rahip", sv, T(0, 180, 6), HIZLI); w.HerkeseYaz(s, "Kum kıpırdadı, altından akrepler çıkıyor!"); }]);
      },
      (w, s, sv) => {
        for (let i = 0; i < 3; i++) {
          const a = 29.8 + i * 120, m = koy(w, "tp_aslan", sv, T(1, a + 60, 7.6), { ozel: { Aggro: 0 } });
          m.$kilit = true;
          m.Yaw = a + 240;
          w.NoktaKoy(s, { ...dunya(T(1, a, 6.2)), R: 2.2, sure: s.zor ? 2.6 : 2.1, tur: 0, kalici: true, bitince: () => { if (m.Dead) return; m.$kilit = false; m.Def = Object.assign(Object.create(Object.getPrototypeOf(m.Def)), m.Def, { Aggro: 40 }); w.Emit(olay({ T: "imp", Src: m.Id, S: "dvi_altin", X: m.Pos.X, Z: m.Pos.Z, R: 3 })); w.HerkeseYaz(s, "Işık taş aslana vurdu, uyandı!"); } });
        }
        koy(w, "tp_rahip", sv, T(1, 0, 3)); koy(w, "tp_nobetci", sv, T(1, 180, 4));
        w.Uyar(s, "Aynaları çevir, ışıkla taş aslanları uyandırıp yen!", 4.5);
      },
      (w, s, sv) => {
        const t = koy(w, "tp_saat", sv, T(2, 0, 0.1), { sabit: true, yaw: 180, xp: 0 });
        t.$kilit = true;
        s.kum = { m: t.Id, bit: w.Time + (usta(s) ? 40 : s.zor ? 36 : 32), sonra: w.Time + 1, akin: w.Time + 3, n: 0, vur: 0 };
        w.Uyar(s, "Kum yükseliyor! Işığın içinde kal, saat boşalana dek dayan", 5);
      },
      (w, s, sv) => { s.dev = koy(w, "tp_sfenks", sv, T(3, 0, 6), { can: 0.46, hasar: 0.9, xp: 0.5, ozel: { Aggro: 45 } }); s.soru = [...BILMECE.keys()].sort(() => w.rng.Next() - 0.5); return true; },
    ],
    kalp: [
      (w, s, sv) => {
        for (const a of [-45, 0, 45]) koy(w, "ka_muhafiz", sv, P(0, a, 7.5)); koy(w, "ka_yavru", sv, P(0, 90, 8)); koy(w, "ka_yavru", sv, P(0, 270, 8));
        s.kuyruk.push([2, () => { koy(w, "ka_golem", sv, P(0, 0, 8), HIZLI); for (const a of [70, 180, 290]) koy(w, "ka_yavru", sv, P(0, a, 8.5), HIZLI); w.HerkeseYaz(s, "Damarlar çatladı, Kan Golemi doğruldu!"); }]);
      },
      (w, s, sv) => {
        for (let i = 0; i < 3; i++) {
          const a = 10 + i * 120, t = koy(w, "ka_damar", sv, P(1, a, 8.8), { sabit: true });
          t.$kalkan = [koy(w, i === 1 ? "ka_golem" : "ka_muhafiz", sv, P(1, a - 14, 6)).Id, koy(w, "ka_yavru", sv, P(1, a + 18, 6)).Id];
          t.$dogur = { at: w.Time + 6 + i * 2, ara: 8, is: (m) => { w.TeleCircle(m, m.Pos.$c(), 4.8, 1.5); w.delayed.Add(Object.assign(new E.World_DelayedArea(), { At: w.Time + 1.5, MonsterId: s.vuran ?? m.Id, Center: m.Pos.$c(), Radius: 4.8, Power: 1 })); } };
        }
        s.vuran = [...s.kalan].find((i) => w.FindMonster(i)?.Def.Id === "ka_golem");
        w.HerkeseYaz(s, "Duvarlar atıyor. Koruyucuları düşür, damarları kes");
      },
      (w, s, sv) => {
        koy(w, "ka_golem", sv, P(2, 40, 6)); koy(w, "ka_muhafiz", sv, P(2, 160, 6)); koy(w, "ka_muhafiz", sv, P(2, 280, 6));
        s.nabiz = w.Time + 7;
        s.kuyruk.push([1, () => { koy(w, "ka_golem", sv, P(2, 220, 8), HIZLI); for (const a of [0, 90, 180]) koy(w, "ka_yavru", sv, P(2, a, 9), HIZLI); w.HerkeseYaz(s, "Kalp yaklaştıkça hızlanıyor!"); }]);
        w.Uyar(s, "Kalp atıyor: önce uzaklaş, sonra içeri gir!", 4);
      },
      (w, s, sv) => { s.dev = koy(w, "ka_eldrakh", sv, P(3, 0, 4), { hasar: 0.92, xp: 0.55, ozel: { Aggro: 48 } }); return true; },
    ],
  };

  const sag = (w, s) => [...s.kalan].map((i) => w.FindMonster(i)).find((k) => k && !k.Dead && k.Def.Atk > 0);
  const ODA_ADIM = {
    kurt(w, s, burada) {
      if (s.dalga !== 3 || w.Time < s.sarkit) return;
      s.sarkit = w.Time + 6;
      const m = sag(w, s);
      if (m) YAGMUR(w, s, m, burada, 3, 2, 0.75, 5);
    },
    kkule(w, s, burada) {
      yolAdim(w, s);
      if (s.dalga === 2 && s.run) {
        const q = s.run, m = q.i >= 0 ? w.FindMonster(q.l[q.i]) : null;
        if (q.i < 0 ? w.Time >= q.at : !m || m.Dead) {
          w.NoktaSil(s, (n) => n.isaret);
          q.i++;
          const y = w.FindMonster(q.l[q.i]);
          if (!y) return void (s.run = null);
          y.$kilit = false;
          w.NoktaKoy(s, { ...dunya(y.Pos), R: 1.9, sure: 999, tur: 4, kalici: true, isaret: true, oto: false });
          q.vur = w.Time + 2.5;
        } else if (m && w.Time >= q.vur) {
          q.vur = w.Time + (s.zor ? 4.6 : 5.6);
          const v = sag(w, s) ?? m;
          w.TeleCircle(m, m.Pos.$c(), 4.4, 1.3);
          w.delayed.Add(Object.assign(new E.World_DelayedArea(), { At: w.Time + 1.3, MonsterId: v.Id, Center: m.Pos.$c(), Radius: 4.4, Power: 0.95 }));
        }
      }
      if (s.dalga === 3 && w.Time >= s.cizgi) {
        s.cizgi = w.Time + (s.zor ? 6 : 7.5);
        const m = sag(w, s), o = K(2, 0, 0), a = w.rng.Range(0, 180);
        if (m) for (const k of usta(s) ? [0, 60, 120] : [0, 90]) { const d = yon(a + k); yolla(w, m, V(o.X - d.X * 12, o.Z - d.Z * 12), d, 24, 2.2, 1.5, 0.9); }
      }
    },
    tapinak(w, s, burada) {
      yolAdim(w, s);
      const q = s.dalga === 3 && s.kum;
      if (!q) return;
      const t = w.Time, m = w.FindMonster(q.m);
      if (!m || m.Dead) return void (s.kum = null);
      if (t >= q.bit) {
        w.NoktaSil(s, (n) => n.isik);
        s.kum = null;
        m.$kilit = false;
        m.Hp = 0;
        w.KillMonster(m);
        return void w.Uyar(s, "Saat boşaldı, kum çekiliyor!", 3, 1);
      }
      if (t >= q.sonra) {
        q.sonra = t + (s.zor ? 6.5 : 7.5);
        const a = (q.n++ * 137) % 360, y = T(2, a, 6.6);
        w.NoktaSil(s, (n) => n.isik);
        w.NoktaKoy(s, { ...dunya(y), R: 3.4, sure: 999, tur: 0, bit: q.bit - t + 0.1, isik: true, herkes: true });
        q.yer = y;
        q.pay = t + 2.6;
      }
      if (t >= q.akin) { q.akin = t + 9; if ([...s.kalan].length < 7) for (let i = 0; i < 2 + (s.zor ? 1 : 0); i++) koy(w, i ? "tp_akrep" : "tp_nobetci", s.sv, T(2, w.rng.Range(0, 360), 8.5), { can: 0.62, xp: 0.2, ...HIZLI }); }
      if (t >= q.vur && t >= q.pay) {
        q.vur = t + 1;
        for (const p of burada) if (!p.Dead && uz(p.Pos, q.yer) > 3.8 && t >= p.SafeUntil) w.HurtPlayer(p, Math.round(p.MaxHp * [0.035, 0.05, 0.07][s.zor || 0]), m, 0);
      }
    },
    kalp(w, s) {
      if (s.dalga !== 3 || w.Time < s.nabiz) return;
      s.nabiz = w.Time + (s.zor ? 8.5 : 10);
      const m = sag(w, s);
      if (m) { const o = { Id: m.Id, Pos: P(2, 0, 0) }; nabiz(w, o, 5.6, 9.4, 0.95, usta(s) && w.rng.Chance(0.5)); }
    },
  };

  const DEV = {
    /* Gümüşdiş: dikitlerin arasında hamle yapar; dikite çarparsa sersemler. Üç kez kayaya çıkıp sürüsünü çağırır */
    kurt(w, s, d, burada) {
      const t = w.Time;
      if (d.$asili) {
        if (s.suru && !canli(w, s.suru)) (s.suru = null), w.AsiliBitir(d), w.Sersemlet(s, d, 5, 1.5), w.Uyar(s, "Sürüsü dağıldı, Gümüşdiş açıkta!", 3, 1);
        return;
      }
      const n = s.hamle ? 0 : esik(s, d, [0.74, 0.46, 0.2]);
      if (n) {
        const y = PLAN.kurt, l = [];
        d.Pos = V(y.x + 1, y.z + 67.5);
        d.Yaw = 180;
        for (let i = 0; i < 3 + n + (usta(s) ? 1 : 0); i++) l.push(koy(w, i % 3 === 2 ? "kr_kurt" : "kr_yavru", s.sv, R(3, 40 + sarma(i), 12.5), { can: 0.9, xp: 0.2, ...HIZLI }).Id);
        s.suru = l;
        for (const id of s.dikit) { const m = w.FindMonster(id); if (!m || m.Dead) { const q = koy(w, "kr_dikit", s.sv, R(3, 45 + 90 * s.dikit.indexOf(id), 10), { sabit: true, xp: 0 }); q.$kilit = true; s.dikit[s.dikit.indexOf(id)] = q.Id; } }
        w.AsiliBasla(d, 2.6, 17, () => { if (!s.suru) return; s.suru = null; s.kacti = (s.kacti ?? 0) + 1; w.Uyar(s, "Gümüşdiş uludu, sürü kudurdu!", 3); w.Kiyim(s, d, [0.2, 0.28, 0.36][s.zor || 0]); });
        return void w.Uyar(s, "Gümüşdiş sürüsünü çağırdı, hepsini temizle!", 4);
      }
      const h = s.hamle;
      if (h) {
        if (!h.gitti && t >= h.at) {
          h.gitti = true;
          /* Yolun üstündeki ilk dikit */
          let en = null, eu = 99;
          for (const id of s.dikit) { const m = w.FindMonster(id); if (!m || m.Dead) continue; const x = m.Pos.X - d.Pos.X, z = m.Pos.Z - d.Pos.Z, o = x * h.d.X + z * h.d.Z; if (o > 0.5 && o < 17 && Math.abs(x * h.d.Z - z * h.d.X) < 2.2 && o < eu) (eu = o), (en = m); }
          const u = en ? Math.max(1, eu - 1.6) : 15, son = w.Zone.Resolve(V(d.Pos.X + h.d.X * u, d.Pos.Z + h.d.Z * u), 1.2);
          h.dikit = en?.Id;
          h.bit = t + u / 30 + 0.08;
          d.$ucus = { a: d.Pos.$c(), b: son, t0: t, t1: h.bit - 0.05 };
          for (const p of burada) { const x = p.Pos.X - d.Pos.X, z = p.Pos.Z - d.Pos.Z, o = x * h.d.X + z * h.d.Z; if (!p.Dead && t >= p.SafeUntil && o > -0.5 && o < u + 1 && Math.abs(x * h.d.Z - z * h.d.X) < 1.9) w.DamagePlayer(p, d, 1.55), w.AddStatus(p, 0, 0.6, 0, d.Id, false); }
        } else if (h.gitti && t >= h.bit) {
          s.hamle = null;
          const m = h.dikit ? w.FindMonster(h.dikit) : null;
          if (m && !m.Dead) {
            m.$kilit = false;
            m.Hp = 0;
            w.KillMonster(m);
            w.Emit(olay({ T: "imp", Src: d.Id, S: "dvi_buz", X: m.Pos.X, Z: m.Pos.Z, R: 3.4 }));
            w.Sersemlet(s, d, 6, 1.5);
            w.Uyar(s, "Dikite çarptı! Bütün gücünle vur!", 3.5, 1);
          } else if (h.kez) s.hm = t + 0.5, (s.hmKez = h.kez - 1);
          else d.State = 1;
        }
        return;
      }
      if (t >= (s.hm ??= t + 8) && d.State !== 0 && !(d.$sersem > t)) {
        const p = burada[w.rng.Int(0, Math.max(0, burada.length - 1))];
        if (p) {
          const x = p.Pos.X - d.Pos.X, z = p.Pos.Z - d.Pos.Z, u = Math.hypot(x, z) || 1, y = V(x / u, z / u), kez = s.hmKez ?? (usta(s) ? 1 : 0), sn = s.zor ? 1.05 : 1.25;
          s.hmKez = undefined;
          s.hamle = { at: t + sn, d: y, kez };
          s.hm = t + (d.Enraged ? 9 : 11.5);
          d.State = 4;
          d.StateUntil = t + sn + 0.7;
          d.Yaw = y.Yaw;
          d.Play(4, t + sn);
          w.Emit(olay({ T: "tl", Src: d.Id, X: d.Pos.X, Z: d.Pos.Z, X2: d.Pos.X + y.X * 16, Z2: d.Pos.Z + y.Z * 16, R: 3.4, Dur: sn }));
          if (!s.hmSoz) (s.hmSoz = true), w.Uyar(s, "Hamle yapacak, bir dikitin önünde dur ve kaç!", 3.4);
        }
      }
      if (t >= (s.pence ??= t + 13) && d.State !== 2 && !s.hamle) (s.pence = t + (d.Enraged ? 11 : 15)), HALKA(w, d, 7, 4.6, 1.3, 2, 0.95, w.rng.Range(0, 50));
    },
    /* Meldor: şimşek yıldızı açar, suretlerinin arkasına saklanır, kuleyi başına yıkmaya çalışır */
    kkule(w, s, d, burada) {
      const t = w.Time;
      yolAdim(w, s);
      if (s.suret) {
        if (!canli(w, s.suret.l)) (s.suret = null), (d.$kalkan = null), w.Sersemlet(s, d, 5), w.Uyar(s, "Suretler söndü, gerçek Meldor bu!", 3, 1);
        else if (t >= s.suret.bit) {
          for (const i of s.suret.l) { const m = w.FindMonster(i); if (m && !m.Dead) (m.$bosa = true), (m.Hp = 0), w.KillMonster(m); }
          s.suret = null;
          d.$kalkan = null;
          s.kacti = (s.kacti ?? 0) + 1;
          w.Uyar(s, "Suretler patladı!", 2.5);
          w.Kiyim(s, d, [0.36, 0.42, 0.52][s.zor || 0]);
        } else if (t >= s.suret.vur) (s.suret.vur = t + 3), YAGMUR(w, s, d, burada, 1, 1.9, 0.6, 3);
      } else if (!s.buyu) {
        const n = esik(s, d, [0.76, 0.5, 0.24]);
        if (n) {
          const kay = w.rng.Range(0, 90), kac = 2 + (n > 1) + (usta(s) ? 1 : 0), yer = Array.from({ length: kac + 1 }, (_, i) => K(3, kay + (i * 360) / (kac + 1), 10)), ben = w.rng.Int(0, kac), l = [];
          yer.forEach((y, i) => { if (i === ben) d.Pos = y; else l.push(koy(w, "ku_suret", s.sv, y, { can: 0.5, xp: 0.2, ...HIZLI }).Id); });
          s.suret = { l, bit: t + (s.zor === 2 ? 15 : 18), vur: t + 3 };
          d.$kalkan = [...l];
          return void w.Uyar(s, "Mavi suretleri sustur, süre dolmadan!", s.zor === 2 ? 15 : 18);
        }
      }
      if (t >= (s.okur ??= t + 21) && !s.suret && !mesgul(s, d)) {
        s.okur = t + (s.zor ? 22 : 27);
        w.BuyuBasla(s, d, { ad: "Kule Çöküşü", sure: s.zor ? 3.4 : 4, bitince: (m) => w.Kiyim(s, m, [0.4, 0.46, 0.56][s.zor || 0]) });
        return void w.Uyar(s, "Meldor kuleyi yıkıyor, büyüsünü boz!", 2.4);
      }
      if (t >= (s.yildiz ??= t + 8) && d.State !== 2 && !s.buyu) {
        s.yildiz = t + (d.Enraged ? 10 : 13);
        const a = w.rng.Range(0, 45), o = d.Pos.$c(), v = new Set();
        for (let i = 0; i < 6; i++) yolla(w, d, o, yon(a + i * 60), 15, 2, 1.45, 1.05, null, v);
        if (usta(s)) s.yildiz2 = { at: t + 1.6, a: a + 30, o };
      }
      if (s.yildiz2 && t >= s.yildiz2.at) { const q = s.yildiz2; s.yildiz2 = null; const v = new Set(); for (let i = 0; i < 6; i++) yolla(w, d, q.o, yon(q.a + i * 60), 15, 2, 1.2, 1.05, null, v); }
    },
    /* Taş Sfenks Nefrah: dört bilmece sorar; doğru renkte duran kurtulur. Kum üfler, kanat çırpar */
    tapinak(w, s, d, burada) {
      const t = w.Time, q = s.bilmece;
      yolAdim(w, s);
      if (q) {
        if (t < q.at) return;
        s.bilmece = null;
        w.NoktaSil(s, (n) => n.plaka);
        w.AsiliBitir(d);
        const ic = (p) => uz(p.Pos, q.yer) <= 3, hepsi = burada.length && burada.every((p) => p.Dead || ic(p));
        if (hepsi) { w.Sersemlet(s, d, 6, 1.5); return void w.Uyar(s, `Doğru: ${q.dogru}. Nefrah sustu, vur!`, 3.5, 1); }
        s.yanlis = (s.yanlis ?? 0) + 1;
        w.Uyar(s, `Yanıt ${q.dogru} idi!`, 3);
        w.Kiyim(s, d, [0.42, 0.52, 0.64][s.zor || 0], { R: 40, haric: ic, erHaric: (e) => uz(e.Pos, q.yer) <= 4 });
        d.Hp = Math.min(d.MaxHp, d.Hp + Math.round(d.MaxHp * 0.03));
        return;
      }
      if (d.$asili) return;
      const n = s.buyu ? 0 : esik(s, d, usta(s) ? [0.85, 0.66, 0.46, 0.28, 0.12] : [0.78, 0.52, 0.27]);
      if (n) {
        const b = BILMECE[s.soru[(n - 1) % s.soru.length]], sn = usta(s) ? 7 : s.zor ? 8 : 9.5, r = [...RENKLER].sort(() => w.rng.Next() - 0.5), yan = [b[1], b[2], b[3]].map((x, i) => ({ x, r: r[i], a: 0 })), ac = [90, 210, 330].sort(() => w.rng.Next() - 0.5);
        yan.forEach((y, i) => { y.yer = T(3, ac[i], 9.4); w.NoktaKoy(s, { ...dunya(y.yer), R: 2.8, sure: 999, tur: y.r[1], kalici: true, plaka: true, oto: i === 0, herkes: true }); });
        for (const p of burada) for (const g of p.Grup ?? []) { const k = w.FindMonster(g.m); if (k && !k.Dead) k.$er.git = { no: -1, X: yan[0].yer.X + w.rng.Range(-1.2, 1.2), Z: yan[0].yer.Z + w.rng.Range(-1.2, 1.2), R: 1.2, bit: t + sn }; }
        s.bilmece = { at: t + sn, yer: yan[0].yer, dogru: `${b[1]} (${yan[0].r[0]})` };
        w.AsiliBasla(d, 1.4, sn + 1, () => 0);
        const sira = RENKLER.map(([ad]) => yan.find((y) => y.r[0] === ad)).map((y) => `${y.r[0]}: ${y.x}`).join(" · ");
        return void w.Uyar(s, `${b[0]} ${sira}`, sn);
      }
      if (t >= (s.kumla ??= t + 9) && d.State !== 2 && !mesgul(s, d)) {
        const p = enYakin(w, burada, d.Pos);
        s.kumla = t + (d.Enraged ? 9 : 12);
        if (p) { const x = p.Pos.X - d.Pos.X, z = p.Pos.Z - d.Pos.Z, u = Math.hypot(x, z) || 1, a = (Math.atan2(x, z) * 180) / Math.PI; for (const k of usta(s) ? [-28, 0, 28] : [0]) yolla(w, d, d.Pos, yon(a + k), 16, 4.4, 1.35, 1.15, (h) => w.AddStatus(h, 1, 2.2, 0.45, d.Id, false)); }
      }
      if (t >= (s.kanat ??= t + 16) && d.State !== 2 && !mesgul(s, d)) {
        s.kanat = t + 19;
        w.TeleCircle(d, d.Pos.$c(), 6, 1.4);
        s.kanatAt = t + 1.4;
      }
      if (s.kanatAt && t >= s.kanatAt) {
        s.kanatAt = 0;
        w.HitCircle(d, d.Pos.$c(), 6, 0.8);
        for (const p of burada) if (!p.Dead && uz(p.Pos, d.Pos) < 6.4) { const x = p.Pos.X - d.Pos.X, z = p.Pos.Z - d.Pos.Z, u = Math.hypot(x, z) || 1; p.Pos = w.Zone.Resolve(V(d.Pos.X + (x / u) * 11, d.Pos.Z + (z / u) * 11), 0.42); E.World.ClearIntent(p); }
      }
    },
    /* Eldrakh: Kalp atışıyla dalga yollar; üç kez havalanıp damarlardan beslenir */
    kalp(w, s, d, burada) {
      const t = w.Time;
      if (d.$asili) {
        if (s.damar && !canli(w, s.damar)) (s.damar = null), w.AsiliBitir(d), w.Sersemlet(s, d, 7, 1.5), w.Uyar(s, "Damarlar kesildi, Eldrakh düştü!", 4, 1);
        else if (t >= s.ates) (s.ates = t + (s.zor ? 2.1 : 2.8)), YAGMUR(w, s, d, burada, 2, 2.4, 0.7, 6);
        return;
      }
      const n = s.buyu ? 0 : esik(s, d, [0.76, 0.5, 0.24]);
      if (n) {
        const er = burada.reduce((q, p) => q + 1 + (p.Grup?.length ?? 0), 0), l = [], kac = Math.min(6, 2 + (n > 1) + Math.floor(er / 2) + (usta(s) ? 1 : 0)), sn = usta(s) ? 19 : s.zor ? 22 : 26;
        for (let i = 0; i < kac; i++) l.push(koy(w, "ka_damar", s.sv, P(3, 60 + (i * 300) / kac, 13), { sabit: true, can: 0.3, xp: 0.1 }).Id);
        for (let i = 0; i < (er > 1 ? n : 1); i++) koy(w, "ka_yavru", s.sv, P(3, 90 + sarma(i), 11), { can: 0.8, xp: 0.2, ...HIZLI });
        s.damar = l;
        s.ates = t + 2.4;
        w.AsiliBasla(d, 6, sn, () => { if (!s.damar) return; for (const i of s.damar) { const m = w.FindMonster(i); if (m && !m.Dead) (m.$bosa = true), (m.Hp = 0), w.KillMonster(m); } s.damar = null; s.kacti = (s.kacti ?? 0) + 1; w.Uyar(s, "Eldrakh Kalp'ten doydu!", 2.6); d.Hp = Math.min(d.MaxHp, d.Hp + Math.round(d.MaxHp * 0.08)); w.Kiyim(s, d, [0.36, 0.48, 0.6][s.zor || 0]); });
        return void w.Uyar(s, "Eldrakh damarlardan besleniyor, damarları kes!", 5);
      }
      if (t >= (s.okur ??= t + 24) && !mesgul(s, d)) {
        s.okur = t + (s.zor ? 24 : 29);
        w.BuyuBasla(s, d, { ad: "Kalp Çarpıntısı", sure: s.zor ? 3.4 : 4, bitince: (m) => w.Kiyim(s, m, [0.45, 0.56, 0.66][s.zor || 0]) });
        return void w.Uyar(s, "Kalp çarpıyor, büyüyü boz!", 2.4);
      }
      if (t >= (s.atis ??= t + 10) && d.State !== 2 && !s.buyu) {
        s.atis = t + (d.Enraged ? 10 : 13.5);
        nabiz(w, d, 7.2, 11.4, 1.05, usta(s) && w.rng.Chance(0.5));
        if (!s.atisSoz) (s.atisSoz = true), w.Uyar(s, "Önce uzaklaş, sonra içeri gir!", 2.6);
      }
    },
  };

  /* Usta: eski bossların ek hamlesi [ara, iş] */
  const USTA = {
    magara: [15, (w, s, d, burada) => { YAGMUR(w, s, d, burada, 4, 2.1, 0.8, 6); w.HerkeseYaz(s, "Tavandan zehir damlıyor!"); }],
    mahzen: [14, (w, s, d, burada) => { for (const p of burada) for (let i = 0; i < 4; i++) { const a = w.rng.Range(0, 360), y = V(p.Pos.X + yon(a).X * i * 1.7, p.Pos.Z + yon(a).Z * i * 1.7), t = 1 + i * 0.35; w.TeleCircle(d, y, 1.8, t); w.delayed.Add(Object.assign(new E.World_DelayedArea(), { At: w.Time + t, MonsterId: d.Id, Center: y, Radius: 1.8, Power: 0.85 })); } w.HerkeseYaz(s, "Mezarlardan eller uzanıyor!"); }],
    in: [16, (w, s, d) => { const a = w.rng.Range(0, 180), u = yon(a), y = yon(a + 90), o = d.Pos; for (const k of [-7, 0, 7]) yolla(w, d, V(o.X + y.X * k - u.X * 15, o.Z + y.Z * k - u.Z * 15), u, 30, 3, 1.7, 1); w.HerkeseYaz(s, "Lav dalgası geliyor!"); }],
    ucurum: [15, (w, s, d) => { const a = w.rng.Range(0, 90), o = d.Pos; for (const k of [0, 90]) { const u = yon(a + k); yolla(w, d, V(o.X - u.X * 16, o.Z - u.Z * 16), u, 32, 2.6, 1.4, 1); } }],
    muhur: [17, (w, s, d, burada) => { for (const p of burada) if (!p.Dead && uz(p.Pos, d.Pos) > 5) { const x = p.Pos.X - d.Pos.X, z = p.Pos.Z - d.Pos.Z, u = Math.hypot(x, z) || 1; p.Pos = w.Zone.Resolve(V(d.Pos.X + (x / u) * 4.4, d.Pos.Z + (z / u) * 4.4), 0.42); E.World.ClearIntent(p); } w.TeleCircle(d, d.Pos.$c(), 6.4, 1.7); w.delayed.Add(Object.assign(new E.World_DelayedArea(), { At: w.Time + 1.7, MonsterId: d.Id, Center: d.Pos.$c(), Radius: 6.4, Power: 1.35 })); w.Uyar(s, "Boşluk seni çekti, uzaklaş!", 1.7); }],
  };
  return { ODALAR, ODA_ADIM, DEV, USTA, yolAdim };
};
