// ELDORIA 1.14.0: sade ekran. Pencere düğmeleri altta kutucuklu çubukta, Ayarlar haritanın köşesinde,
// yetenekler küçük bir halkada, yazılar az ve üst üste binmeden. Teknik ayarlar da burada tutulur.
import { yontem, sar, Box, Text, Btn, Icon, Show, oyun } from "./yenilikler.js";
import { uyelik } from "./grup.js";
const { U, E, R } = window.eldoria;
const G = E.GameSettings;

/* ---------- Ayarların saklanması ---------- */
/* anahtar: [varsayılan, en büyük değer]. Görüntü ayarlarının varsayılanı seçili grafik düzeyinden gelir. */
const DUZEY = [
  { golge: 0, cim: 0, parla: 0, hava: 1, halk: 0, uzak: 0 },
  { golge: 2, cim: 2, parla: 1, hava: 1, halk: 1, uzak: 1 },
  { golge: 2, cim: 3, parla: 1, hava: 1, halk: 1, uzak: 1 },
];
const TANIM = {
  net: [0, 3], golge: [2, 2], cim: [2, 3], uzak: [1, 2], parla: [1, 1], hava: [1, 1], halk: [1, 2],
  dugme: [1, 2], saydam: [0, 2], isim: [1, 2], sohbet: [1, 2], kazanc: [1, 2], hasar: [1, 1], gorev: [1, 1], kilitli: [0, 1], haber: [0, 1], kare: [0, 1],
  otoiksir: [0, 1], iksir: [0, 1], solak: [0, 1], takip: [1, 1], kalk: [1, 1], suzgec: [1, 1],
};
const DUZEN = [
  { isim: 1, sohbet: 1, kazanc: 1, hasar: 1, gorev: 1, kilitli: 0, haber: 0, iksir: 0 },
  { isim: 2, sohbet: 2, kazanc: 2, hasar: 1, gorev: 1, kilitli: 1, haber: 1, iksir: 1 },
  { isim: 0, sohbet: 0, kazanc: 0, hasar: 0, gorev: 0, kilitli: 0, haber: 0, iksir: 0 },
];
export const A = {};
const oku = () => {
  const d = DUZEY[G.Quality] ?? DUZEY[1];
  for (const k in TANIM) A[k] = G.Get("s." + k, d[k] ?? TANIM[k][0], TANIM[k][1]);
};
const yaz = (o) => {
  for (const k in o) U.PlayerPrefs.SetInt("eldoria.s." + k, o[k]);
  U.PlayerPrefs.Save();
  oku();
  uygula(Object.keys(o).some((k) => k in DUZEY[0] || k === "net"));
};

/* ---------- Görüntü ---------- */
let kAnahtar = "", kDeger = null;
/** Motorun kalite satırı (k) üzerine oyuncunun seçtikleri. n: uyarlama sonrası düzey, düşükse o sınır geçilmez. */
globalThis.$kalite = (k, n) => {
  const s = `${A.net}${A.golge}${A.cim}${A.parla}${n}`;
  if (s === kAnahtar) return kDeger;
  kAnahtar = s;
  const dusuk = n < Math.min(2, U.$quality ?? 1), tam = Math.min(3, window.devicePixelRatio || 1), g = [0, 1024, 2048][A.golge], c = [0, 3200, 7000, 16000][A.cim];
  return (kDeger = {
    dpr: A.net ? [0, tam * 0.5, tam * 0.72, tam][A.net] : k.dpr,
    shadow: dusuk ? Math.min(g, k.shadow) : g,
    post: !!A.parla && (!dusuk || k.post),
    msaa: k.msaa,
    grass: dusuk ? Math.min(c, k.grass) : c,
  });
};
const UZAK = [0.6, 1, 1.4], ISIM = [0, 12, 22];
/* Öteki modüllerin okuduğu değerler */
const D = (window.eldoria.ayar = { uzak: 1, isim: 12, hava: 1, halk: 1 });
const govde = () => document.querySelector(".hud");
function uygula(goruntu) {
  D.uzak = UZAK[A.uzak];
  D.isim = ISIM[A.isim];
  D.hava = A.hava;
  D.halk = A.halk;
  D.suzgec = A.suzgec;
  const h = govde();
  if (h) {
    const c = h.classList;
    for (const [ad, n] of [["dugme", 3], ["saydam", 3], ["isim", 3], ["sohbet", 3]]) for (let i = 0; i < n; i++) c.toggle(`${ad}-${i}`, A[ad] === i);
    c.toggle("gorev-yok", !A.gorev);
    c.toggle("hasar-yok", !A.hasar);
    c.toggle("kilitli-yok", !A.kilitli);
    c.toggle("tek-iksir", !A.iksir);
    c.toggle("solak", !!A.solak);
    c.toggle("kare-var", !!A.kare);
  }
  if (!goruntu) return;
  globalThis.$sabit = A.net > 0;
  if (A.net) try { localStorage.removeItem("eldoria.tempo"); } catch {}
  kAnahtar = "";
  U.$onQuality?.();
}
oku();
globalThis.$sabit = A.net > 0;
uygula(false);
sar(G, "Set", (eski, ad, n) => {
  /* Hazır grafik düzeyi seçilince alttaki ayarlar da ona uyar */
  if (ad === "quality") for (const k in DUZEY[n]) U.PlayerPrefs.SetInt("eldoria.s." + k, DUZEY[n][k]);
  eski(ad, n);
  if (ad === "quality") oku(), uygula(true);
});

/** Saklanan ayarları yeniden okur ve uygular (denemelerde de kullanılır). */
export const yenile = () => (oku(), uygula(true));

/* ---------- Ekranın kuruluşu ---------- */
const PH = E.Hud.prototype;
const KUTU = [["btn-bag", "Çanta"], ["btn-char", "Karakter"], ["btn-quest", "Görevler"], ["auto"], ["btn-chat", "Sohbet", "sohbet"], ["btn-etkinlik", "Buyruklar"], ["btn-menu", "Menü"]];
yontem(E.Hud, "$ctor", function (eski, kok) {
  eski(kok);
  const h = kok.Q("hud")?.el ?? document.querySelector(".hud"), q = (ad) => kok.Q(ad)?.el;
  /* Alt çubuk: var olan düğmeler buraya taşınır, davranışları değişmez */
  const cubuk = document.createElement("div");
  cubuk.className = "altcubuk";
  for (const [ad, yazi, ikon] of KUTU) {
    const b = q(ad);
    if (!b) continue;
    if (yazi) {
      b.classList.add("kutu");
      const s = Object.assign(document.createElement("span"), { className: "kutu-ad", textContent: yazi });
      b.append(s);
      if (ikon) E.UiRoot.SetIcon(kok.Q(ad).Q(null, "menu-icon"), ikon);
    }
    cubuk.append(b);
  }
  h.append(cubuk);
  /* Haritanın köşesinde Ayarlar */
  const a = q("btn-settings");
  a.classList.remove("menude");
  a.classList.add("ayar-dugme");
  h.append(a);
  /* Binek düğmesi yürüme halkasının üstünde */
  const bn = h.querySelector(".act.binek");
  if (bn) h.append(bn);
  /* Son konuşulan söz: çubuğun üstünde tek satır */
  /* Sol üstte ne varsa alt alta dizilir; biri çıkınca öteki kayar, üst üste binmez */
  const sol = document.createElement("div");
  sol.className = "sol-ust";
  h.append(sol);
  for (const x of [".target", ".war", ".tracker", ".grup-cerceve", ".don-rozet", ".ek-cik"]) for (const e of kok.el.querySelectorAll(x)) sol.append(e);
  const soz = document.createElement("button");
  soz.type = "button";
  soz.className = "soz";
  soz.addEventListener("click", () => this.MenuPressed?.("chat"));
  h.append(soz);
  const kare = Object.assign(document.createElement("div"), { className: "kare-sayac" });
  h.append(kare);
  this.$sade = { h, soz, kare, sozler: [], kn: 0, kt: 0, kutular: KUTU.filter((x) => x[1]).map(([ad]) => [q(ad), ad.slice(4)]).filter((x) => x[0]), kazanc: null, bekleyen: [], adlar: new Map(), adT: 0 };
  uygula(false);
  return this;
});
/* Telefonun alt payı (ana ekran çizgisi) çubuğun altında kalır */
yontem(E.UiRoot, "Refresh", function (eski, t) {
  eski(t);
  const h = this.safe?.[0]?.el;
  if (!h || !this.Root) return;
  const p = parseFloat(h.style.bottom) || 0;
  if (this.$alt !== p) this.Root.el.style.setProperty("--alt", (this.$alt = p) + "px");
  this.Root.el.classList.toggle("ui-buyuk", G.UiSize === 2);
});

/* ---------- Yazılar ---------- */
const KAZANC = { deneyim: "#d9c2ff", altın: "#ffd778", madalya: "#ffb380" };
const htmlYaz = (l) => l.map(([ad, n]) => `<span style="color:${KAZANC[ad]}">+${n.toLocaleString("tr-TR")} ${ad}</span>`).join("  ");
yontem(E.Hud, "Line", function (eski, yazi, renk) {
  const S = this.$sade, n = U.Time.unscaledTime;
  if (!S) return eski(yazi, renk);
  /* Sohbet: çubuğun üstündeki satıra gider (rengi motorda sabittir) */
  if (renk.b === 1 && Math.abs(renk.r - 0.75) < 0.01 && yazi.includes(": ")) return void this.$sozYaz(yazi);
  /* Uzaktaki savaş taşlarının haberi yalnız istenirse ya da cephedeyken */
  const s = oyun()?.Session;
  if (!A.haber && s && !E.Hud.$cephe(s) && s.Data.Zone.Stones.a.some((t) => yazi.startsWith(t.Name))) return;
  const k = /^\+(\d+) (altın|deneyim|madalya)$/.exec(yazi);
  if (!A.kazanc) return;
  if (k && A.kazanc === 1) {
    let z = S.kazanc;
    if (!z || n > z.son || !z.satir[0].el.isConnected) {
      eski(" ", renk);
      z = S.kazanc = { satir: this.lines.a[this.lines.Count - 1], t: new Map() };
      z.satir[0].el.classList.add("kazanc");
    }
    z.t.set(k[2], (z.t.get(k[2]) ?? 0) + +k[1]);
    z.satir[0].el.innerHTML = htmlYaz([...z.t]);
    z.son = n + 1.6;
    z.satir[1] = n + 3.2;
    return;
  }
  eski(yazi, renk);
  this.lines.a[this.lines.Count - 1][1] = n + (A.kazanc === 2 ? 5 : 3.2);
  const cok = A.kazanc === 2 ? 5 : 3;
  while (this.lines.Count > cok) this.lines.a[0][0].RemoveFromHierarchy(), this.lines.RemoveAt(0);
});
E.Hud.$cephe = (s) => s.SelfPos.Length < 90;
PH.$sozYaz = function (yazi) {
  if (!A.sohbet) return;
  const S = this.$sade, i = yazi.indexOf(": "), d = document.createElement("div");
  d.append(Object.assign(document.createElement("b"), { textContent: yazi.slice(0, i) }), " " + yazi.slice(i + 2));
  S.sozler.push({ d, t: U.Time.unscaledTime + 6.5 });
  S.soz.append(d);
  while (S.sozler.length > (A.sohbet === 2 ? 3 : 1)) S.sozler.shift().d.remove();
};
/* Büyük yazı ekrandayken küçük yazı sırasını bekler */
yontem(E.Hud, "Toast", function (eski, t, iyi) {
  const S = this.$sade;
  if (!S || U.Time.unscaledTime >= this.bannerUntil) return eski(t, iyi);
  if (!S.bekleyen.some((x) => x[0] === t)) S.bekleyen.push([t, iyi]);
  if (S.bekleyen.length > 2) S.bekleyen.shift();
});
yontem(E.Hud, "Banner", function (eski, t, e, n) {
  /* Az önce çıkan küçük yazı, büyüğünün altında kalmasın */
  if (this.$sade && U.Time.unscaledTime < this.toastUntil) {
    this.$sade.bekleyen.unshift([this.toastText.text, this.toast.ClassListContains("good")]);
    this.toastUntil = 0;
  }
  eski(t, e, Math.min(n, 1.2 + n * 0.55));
});
/* Görev kutusu: "dokun" demeye gerek yok, yalnız gerçek ipucu kalır */
yontem(E.Hud, "Track", function (eski, s) {
  eski(s);
  if (this.trackHint.text.startsWith("Dokun")) Show(this.trackHint, false);
});
sar(E.Tips, "Text", (eski, t) => (t === "spec" ? "Beceri puanın kendiliğinden dağılıyor. Kendin vermek istersen Menü, Beceriler" : eski(t)));
sar(E.Tips, "Ready", (eski, t, s) => (t === "spec" ? s.Self.Level >= 5 : eski(t, s)));

/* ---------- İsimler ---------- */
/* Motor listesi gibi davranan süzgeç: hem .a hem .Count okunuyor */
const suz = (l, f) => { const a = l.a.slice(0, l.Count ?? l.a.length).filter(f); return { a, Count: a.length }; };
yontem(E.Hud, "Plates", function (eski, t, e, n, i) {
  if (A.isim < 2) {
    /* Grubundakilerin canı sol üstteki çerçevede zaten var */
    const o = t.SelfPos, u = D.isim, g = uyelik(t.Self).map((no) => "er_" + no), hd = t.Latest.TargetId;
    n = suz(n, (v) => {
      const k = v.Snap.Kind;
      if (v.Snap.Id === hd) return true;
      if (k === 1) return !g.length || !g.includes(t.Data.Monsters.a[v.Snap.Def].Id);
      return !(k === 0 || k === 2 || k === 4) || (u > 0 && Math.hypot(v.Pos.X - o.X, v.Pos.Z - o.Z) < (k === 2 ? u + 3 : u));
    });
  }
  /* Yakındakinin ismi önce yerleşsin: seçili hedef, sonra yakından uzağa */
  {
    const o = t.SelfPos, hd = t.Latest.TargetId, l = n.a.slice(0, n.Count ?? n.a.length);
    for (const v of l) v.$ns = v.Snap.Id === hd ? -1 : Math.round(Math.hypot(v.Pos.X - o.X, v.Pos.Z - o.Z) * 2) + (v.Snap.Id % 97) / 100;
    l.sort((x, y) => x.$ns - y.$ns);
    n = { a: l, Count: l.length };
  }
  eski(t, e, n, i);
  ayikla(this.plates.a);
  const S = this.$sade, z = U.Time.unscaledTime;
  if (!S) return;
  /* Görevlilerin unvanı yanlarına gelince */
  if (z > S.adT) {
    S.adT = z + 0.3;
    S.adlar.clear();
    for (const v of n.a) if (v.Snap.Kind === 2) S.adlar.set(t.Data.Npcs.a[v.Snap.Def].Name, Math.hypot(v.Pos.X - t.SelfPos.X, v.Pos.Z - t.SelfPos.Z) < 7.5);
  }
  /* Ekrandaki büyük yazının arkasında kalan isimler çekilir. Yer ölçümü yalnız yazı varken yapılır */
  const yz = z < this.bannerUntil ? this.banner.el : z < this.toastUntil ? this.toast.el : null;
  let ust = 0, alt = 0, H = 0;
  if (yz) (H = this.root.el.clientHeight), (ust = yz.offsetTop - 8), (alt = yz.offsetTop + yz.offsetHeight + 26);
  for (const x of this.plates.a) {
    if (x.Box.el.style.display === "none") continue;
    const y = yz ? H - (parseFloat(x.Box.el.style.bottom) || 0) : 0, arka = !!yz && y > ust && y < alt, uz = A.isim < 2 && S.adlar.get(x.Name.text) === false;
    if (x.$arka !== arka) x.Box.el.classList.toggle("arka", (x.$arka = arka));
    if (x.$uz !== uz) x.Box.el.classList.toggle("unvansiz", (x.$uz = uz));
  }
});

/* Üst üste binen isimler: arkadaki biraz yukarı kayar, yer yoksa yalnız can çubuğu kalır, o da sığmazsa gizlenir */
const dolu = [];
const bosMu = (x, y, g, h) => {
  for (const d of dolu) if (x - g < d[0] + d[2] && x + g > d[0] - d[2] && y < d[1] + d[3] && y + h > d[1]) return false;
  return true;
};
const ayikla = (l) => {
  dolu.length = 0;
  for (const p of l) {
    const el = p.Box.el, st = el.style;
    if (st.display === "none") continue;
    /* Canı tam olan dostun çubuğu ekranı doldurmasın */
    const gizli = (q) => q.el.classList.contains("hidden");
    const tam = !gizli(p.Bar) && el.classList.contains("friend") && !el.classList.contains("boss") && parseFloat(p.Fill.el.style.width) >= 100;
    if (p.$tam !== tam) el.classList.toggle("tamcan", (p.$tam = tam));
    const x = parseFloat(st.left) || 0, y = parseFloat(st.bottom) || 0, cubuk = !tam && !gizli(p.Bar);
    const ad = p.Name.text ?? "", un = !gizli(p.Title) && !p.$uz ? p.Title.text ?? "" : "", isaret = !gizli(p.Mark);
    const g = Math.max(ad.length * 3.5, un.length * 2.7, cubuk ? 32 : 0) + 3, h = (ad ? 15 : 0) + (un ? 11 : 0) + (cubuk ? 8 : 0) + (isaret ? 24 : 0);
    let kay = 0, hal = 0;
    while (kay <= 30 && !bosMu(x, y + kay, g, h)) kay += 6;
    if (kay > 30) {
      kay = 0;
      hal = cubuk && bosMu(x, y, 32, 8) ? 1 : 2;
    }
    if (hal < 2) dolu.push(hal ? [x, y, 32, 8] : [x, y + kay, g, h]);
    if (p.$kay !== kay) st.translate = (p.$kay = kay) ? `0 ${-kay}px` : "";
    if (p.$hal !== hal) el.classList.toggle("adsiz", hal === 1), el.classList.toggle("sigmaz", hal === 2), (p.$hal = hal);
  }
};
/* Hasar sayıları: aynı yerden art arda çıkanlar yan yana açılır */
const SERIT = [0, -30, 30, -15, 15, -44, 44];
yontem(E.Hud, "PopNumber", function (eski, yer, yazi, sinif) {
  const once = this.numbers.Count;
  eski(yer, yazi, sinif);
  if (this.numbers.Count === once) return;
  const L = this.numbers.a[this.numbers.Count - 1].L.el, n = U.Time.unscaledTime, s = (this.$serit = (this.$serit ?? []).filter((q) => n - q.t < 0.42));
  let i = 0;
  while (i < SERIT.length - 1 && s.some((q) => q.i === i && Math.hypot(q.x - yer.x, q.z - yer.z) < 2.2)) i++;
  s.push({ x: yer.x, z: yer.z, t: n, i });
  L.style.translate = `${SERIT[i]}px ${i > 2 ? -16 : 0}px`;
});

/* ---------- Her karede ---------- */
const VURUS = { warrior: "attack", zihin: "attack", ninja: "attack", rune: "attack", archer: "bow", mage: "staff", ejder: "staff", shaman: "staff" };
const iksirVar = (c, ad) => c.CountOf(ad) > 0;
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  eski(s, ...a);
  const S = this.$sade;
  if (!S) return;
  const n = U.Time.unscaledTime, L = s.Latest, c = s.Self;
  /* Sözler */
  while (S.sozler.length && n > S.sozler[0].t) S.sozler.shift().d.remove();
  /* Bekleyen küçük yazı */
  if (S.bekleyen.length && n > this.bannerUntil + 0.15 && n > this.toastUntil) this.Toast(...S.bekleyen.shift());
  /* Tek iksir düğmesi: hangisi gerekiyorsa o */
  const can = L.Hp / Math.max(1, L.MaxHp), oz = L.Mp / Math.max(1, L.MaxMp), h = iksirVar(c, "health_potion"), m = iksirVar(c, "mana_potion");
  const mp = !A.iksir && m && ((can > 0.8 && oz < 0.6) || (!h && oz < 0.98));
  if (S.mp !== mp || S.sv !== s.SelfVersion) {
    if (S.mp !== mp) E.UiRoot.SetIcon(this.root.Q("potion-hp").Q(null, "act-icon"), mp ? "potion_mp" : "potion_hp");
    /* Vuruş düğmesinde elindeki silah */
    const sl = c.Equip[0]?.Def.Icon ?? VURUS[c.Class.Id];
    if (S.silah !== sl) E.UiRoot.SetIcon(this.root.Q("attack").Q(null, "act-icon"), (S.silah = sl));
    S.mp = mp;
    S.sv = s.SelfVersion;
    this.hpCount.text = String(c.CountOf(mp ? "mana_potion" : "health_potion"));
  }
  if (!S.sarili && this.HpPotion && this.MpPotion) {
    const f = this.HpPotion;
    this.HpPotion = () => (S.mp ? this.MpPotion() : f());
    S.sarili = true;
  }
  if (A.otoiksir && !L.Dead && L.PotionCd < 0.05 && n > (S.otoT ?? 0) && L.InCombat !== false) {
    if (can < 0.45 && h) (S.otoT = n + 1), s.Request("use", 0, -1, "hp");
    else if (oz < 0.22 && m && can > 0.6) (S.otoT = n + 1), s.Request("use", 0, -1, "mp");
  }
  /* Açık pencerenin kutusu yanar */
  const w = oyun().Panels, ac = w.Open ? w.Kind : "";
  if (S.acik !== ac) {
    S.acik = ac;
    for (const [e, k] of S.kutular) e.classList.toggle("on", k === ac);
  }
  /* Kare sayacı ve Ayarlar'daki ölçüm */
  S.kn++;
  if (n - S.kt > 0.75) {
    this.$kareSn = Math.round(S.kn / Math.max(0.01, n - S.kt));
    S.kn = 0;
    S.kt = n;
    if (A.kare) S.kare.textContent = this.$kareSn;
    const o = document.querySelector(".ay-olcum b");
    if (o) o.textContent = olcum(this);
  }
});
yontem(E.Hud, "Begin", function (eski, s) {
  eski(s);
  const S = this.$sade;
  if (!S) return;
  for (const x of S.sozler) x.d.remove();
  Object.assign(S, { sozler: [], bekleyen: [], kazanc: null, sv: -1 });
});
yontem(E.Hud, "PopNumber", function (eski, ...a) {
  if (A.hasar || a[2] === "heal") eski(...a);
});

/* ---------- Ayarlar penceresi ---------- */
const olcum = (h) => {
  const b = R.cizer?.()?.domElement;
  return `${h.$kareSn ?? "…"} kare/sn · ${b ? b.width + "×" + b.height : ""}`;
};
const SEKME = [["goruntu", "Görüntü"], ["ekran", "Ekran"], ["ses", "Ses"], ["kontrol", "Kontrol"], ["kayit", "Kayıt"]];
yontem(E.Panels, "Settings", function (eski) {
  const sk = (this.$aySekme ??= "goruntu"), P = this;
  const tabs = Box("ay-sekme", []);
  for (const [k, ad] of SEKME) tabs.Add(Btn(ad, "ay-sekme-btn" + (sk === k ? " on" : ""), () => ((P.$aySekme = k), P.Clicked?.(), P.Rebuild(), P.body.el.scrollTo?.(0, 0))));
  if (sk === "kayit") {
    eski();
    /* Asıl pencerenin yalnız "Kaydı taşı" bölümü kalır */
    const l = [...this.body.el.children], i = l.findIndex((x) => x.textContent === "Kaydı taşı");
    l.slice(0, i < 0 ? l.length : i).forEach((x) => x.remove());
    this.body.el.prepend(tabs.el);
    this.body.Add(Text(`Sürüm ${U.Application.version}`, "text muted"));
    return;
  }
  this.title.text = "Ayarlar";
  this.body.Add(tabs);
  const satir = (ad, icerik, not) => {
    const d = document.createElement("div");
    d.className = "ay-satir" + (not === true ? " genis" : "");
    const y = document.createElement("div");
    y.className = "ay-ad";
    y.append(Object.assign(document.createElement("b"), { textContent: ad }));
    if (typeof not === "string") y.append(Object.assign(document.createElement("span"), { textContent: not }));
    d.append(y, icerik);
    this.body.el.append(d);
  };
  const tik = () => (P.Clicked?.(), P.Rebuild());
  const sec = (ad, l, i, fn, not) => {
    const g = document.createElement("div");
    g.className = "ay-sec";
    l.forEach((t, k) => {
      const [yz, dg] = Array.isArray(t) ? t : [t, k], b = Object.assign(document.createElement("button"), { type: "button", textContent: yz, className: dg === i ? "on" : "" });
      b.addEventListener("click", () => (fn(dg), tik()));
      g.append(b);
    });
    satir(ad, g, l.length > 3 ? true : not);
  };
  const ac = (ad, i, fn, not) => {
    const b = Object.assign(document.createElement("button"), { type: "button", className: "ay-anahtar" + (i ? " on" : "") });
    b.setAttribute("aria-label", ad);
    b.addEventListener("click", () => (fn(i ? 0 : 1), tik()));
    satir(ad, b, not);
  };
  const Z = (k) => (v) => yaz({ [k]: v });
  if (sk === "goruntu") {
    const o = document.createElement("div");
    o.className = "ay-olcum";
    o.append("Şu an ", Object.assign(document.createElement("b"), { textContent: olcum(oyun().Hud) }));
    this.body.el.append(o);
    sec("Grafik", ["Düşük", "Orta", "Yüksek"], G.Quality, (v) => (G.Quality = v), "Alttakileri topluca ayarlar");
    sec("Netlik", [["Otomatik", 0], ["Tasarruf", 1], ["Dengeli", 2], ["Tam", 3]], A.net, Z("net"));
    sec("Kare hızı", ["30", "60"], G.FrameRate, (v) => (G.FrameRate = v), "30 pili korur");
    sec("Gölge", ["Kapalı", "Yumuşak", "Keskin"], A.golge, Z("golge"));
    sec("Çimen", ["Yok", "Az", "Normal", "Sık"], A.cim, Z("cim"));
    sec("Görüş uzaklığı", ["Yakın", "Normal", "Uzak"], A.uzak, Z("uzak"));
    sec("Köy kalabalığı", ["Az", "Normal", "Çok"], A.halk, Z("halk"));
    ac("Işık parlaması", A.parla, Z("parla"));
    ac("Yağmur, kar ve fırtına", A.hava, Z("hava"));
  } else if (sk === "ekran") {
    const hangi = DUZEN.findIndex((d) => Object.keys(d).every((k) => A[k] === d[k]));
    sec("Düzen", [["Bomboş", 2], ["Sade", 0], ["Dolu", 1]], hangi, (v) => yaz(DUZEN[v]), "Alttakileri topluca ayarlar");
    sec("Yazı ve pencere", ["Küçük", "Orta", "Büyük"], G.UiSize, (v) => (G.UiSize = v));
    sec("Dövüş düğmeleri", ["Küçük", "Orta", "Büyük"], A.dugme, Z("dugme"));
    sec("Düğme saydamlığı", ["Yok", "Az", "Çok"], A.saydam, Z("saydam"));
    sec("İsimler", ["Kapalı", "Yakın", "Hepsi"], A.isim, Z("isim"));
    sec("Sohbet satırı", ["Kapalı", "Tek", "Üç"], A.sohbet, Z("sohbet"));
    ac("Kötü söz süzgeci", A.suzgec, Z("suzgec"), "Sohbette ve mesajlarda");
    sec("Kazanç yazıları", ["Kapalı", "Kısa", "Hepsi"], A.kazanc, Z("kazanc"));
    ac("Hasar sayıları", A.hasar, Z("hasar"));
    ac("Görev kutusu", A.gorev, Z("gorev"));
    ac("Kilitli yetenekler", A.kilitli, Z("kilitli"), "Açılmamış düğmeler de görünsün");
    ac("Cephe haberleri", A.haber, Z("haber"));
    ac("Kare sayacı", A.kare, Z("kare"));
    sec("Ekran yönü", ["Otomatik", "Dikey", "Yatay"], G.Orientation, (v) => (G.Orientation = v));
  } else if (sk === "ses") {
    sec("Ses", ["Kapalı", "Kısık", "Orta", "Yüksek"], G.Volume, (v) => (G.Volume = v));
    ac("Müzik", G.Music, (v) => (G.Music = v));
    ac("Titreşim", G.Haptics, (v) => (G.Haptics = v));
  } else {
    sec("Kamera hızı", ["Yavaş", "Orta", "Hızlı"], G.Look, (v) => (G.Look = v));
    ac("Ekran sarsıntısı", G.Shake, (v) => (G.Shake = v));
    ac("Görevde kendiliğinden yürü", A.takip, Z("takip"), "Bitince teslime, yeni görevi alınca hedefe");
    ac("Düşünce kendiliğinden kalk", A.kalk, Z("kalk"), "OTO ya da görev sürerken; günde üç kez bedava, sonra altınla");
    ac("Kendiliğinden iksir", A.otoiksir, Z("otoiksir"), "Dövüşte canın ya da manan azalınca içer");
    sec("İksir düğmesi", ["Tek", "İki"], A.iksir, Z("iksir"), "Tek düğme gerekeni seçer");
    sec("Düğmelerin yeri", ["Sağda", "Solda"], A.solak, Z("solak"), "Solak oyuncu için");
    if (E.Rooms.Current != null) sec("Dünyam", ["Bana özel", "Açık"], G.OpenWorld, (v) => (G.OpenWorld = v), "Arkadaşların girebilir");
  }
  if (this.s != null) this.foot.Add(Btn("Ana menüye dön", "btn", () => this.QuitToMenu?.()));
});

/* ---------- Görünüş ---------- */
/* Denemelerde sürekli dönen süsler durur (yazılımla çizilen ekranı yavaşlatıyor) */
if (location.hash.startsWith("#test")) document.documentElement.classList.add("deneme");
/* Vuruş düğmesinin çevresi: [düğme, çap, merkezden uzaklık, açı (0 sağ, 90 yukarı)] */
const HALKA = [["attack", 82, 0, 0], ["skill-0", 49, 77, 196], ["skill-1", 49, 77, 152], ["skill-2", 49, 77, 108], ["skill-3", 49, 77, 64], ["skill-5", 45, 124, 155], ["skill-6", 45, 124, 131.5], ["skill-4", 45, 124, 108], ["potion-hp", 40, 122, 85.5], ["takla", 40, 123, 178], ["potion-mp", 40, 167, 96]];
const yer = (yon) => HALKA.map(([ad, c, u, a]) => {
  const x = 57 - u * Math.cos((a * Math.PI) / 180) - c / 2, y = 49 + u * Math.sin((a * Math.PI) / 180) - c / 2;
  return `.actions .${ad}{width:calc(var(--k)*${c}px);height:calc(var(--k)*${c}px);border-radius:50%;${yon}:calc(var(--k)*${x.toFixed(1)}px);${yon === "right" ? "left" : "right"}:auto;bottom:calc(var(--k)*${y.toFixed(1)}px)}`;
});
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.portrait,.landscape{--pay:max(5px,calc(var(--alt,0px) - 15px));--cubuk:calc(53px + var(--pay));--ust:calc(var(--cubuk) - var(--alt,0px))}
.hud{--k:1}
.hud.dugme-0{--k:.88}.hud.dugme-2{--k:1.13}
.hud>.menu{display:none}

/* Alt çubuk */
.altcubuk{position:absolute;left:0;right:0;bottom:calc(-1*var(--alt,0px));height:var(--cubuk);box-sizing:border-box;padding:3px 4px 0;display:flex;flex-direction:row;justify-content:center;align-items:flex-start;gap:3px;z-index:3;pointer-events:auto;background:linear-gradient(180deg,#2a1d18e6,#0d090bf5 60%),url('assets/ui/zemin.webp');box-shadow:0 -1px 0 #0a0709,0 -2.5px 0 #b98a43,0 -3.5px 0 #3a240f,0 -12px 18px -6px #000a}
.altcubuk .kutu{position:relative;flex:1 1 49px;max-width:49px;min-width:0;height:49px;margin:0;padding:0;border:0;border-radius:2px;background:url('assets/ui/yuva.webp') center/100% 100% no-repeat;box-shadow:none;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;overflow:visible}
.altcubuk .kutu::after{display:none}
.altcubuk .kutu:active{background:url('assets/ui/yuva.webp') center/100% 100% no-repeat;filter:brightness(1.5)}
.altcubuk .kutu .menu-icon{width:28px;height:28px;margin:4px 0 0;filter:drop-shadow(0 1px 2px #000)}
.kutu-ad{display:block;margin-top:0;font:10px/12px 'AlegreyaSans-ExtraBold',sans-serif;letter-spacing:-.1px;color:#f0dcb4;text-shadow:0 1px 2px #000,0 0 3px #000;white-space:nowrap}
.ui-buyuk .kutu-ad{font-size:9px;letter-spacing:-.2px}
.altcubuk .kutu.alert{box-shadow:none}
.altcubuk .kutu.alert::before{content:"";position:absolute;right:-1px;top:-2px;width:10px;height:10px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffb09a,#d8321e 45%,#7a0f08);box-shadow:0 0 0 1px #2a0d06,0 0 0 2px #e0b060,0 1px 4px #000;z-index:1}
.altcubuk .act.auto{position:relative;left:auto;right:auto;bottom:auto;flex:0 0 56px;width:56px;height:56px;margin:-9px 2px 0;border-radius:50%;box-shadow:0 0 0 2px #0a0709,0 3px 8px #000}
.altcubuk .act.auto.on{box-shadow:0 0 0 2px #0a0709,0 0 0 4px #6fe8a0,0 0 17px 3px #3fe08a}
.altcubuk .act.auto.on .act-icon{animation:oto 5s linear infinite}
@keyframes oto{to{transform:rotate(360deg)}}
.altcubuk .act.auto::after{background-image:url('assets/ui/halka.webp');inset:-3px}
.altcubuk .auto .auto-text{bottom:7px;font:11px/11px 'AlegreyaSans-ExtraBold',sans-serif}

.altcubuk .kutu.on{filter:brightness(1.18)}
.altcubuk .kutu.on::before{content:"";position:absolute;inset:3px;width:auto;height:auto;border-radius:1px;background:none;box-shadow:inset 0 0 0 1.5px #ffd98a,inset 0 0 12px #ffb04088;z-index:0}
/* Pencere açıkken çubuk altta açık kalır: bir pencereden ötekine tek dokunuşla geçilir */
.portrait [data-n="panel"]{bottom:var(--cubuk)!important;padding-bottom:4px!important;height:auto}
.portrait [data-n="panel"] .card{height:91%}
.card-foot .btn{height:40px;padding:0 11px;margin-left:5px;font-size:14.5px}
.kusam-guc{gap:0 5px;padding-left:2px;padding-right:2px;font-size:11.5px}.kusam-guc b{font-size:13px}

/* Haritanın köşesinde Ayarlar */
.map-box{right:19px;transform:scale(.8);transform-origin:100% 0}
.map-box .region{font-size:13px;max-width:150px}
.hud .ayar-dugme{display:flex;position:absolute;right:3px;top:1px;width:35px;height:35px;margin:0;z-index:2;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 30%,#5a4231,#140e10 74%);box-shadow:0 2px 6px #000b}
.hud .ayar-dugme .menu-icon{width:27px;height:27px;filter:brightness(1.35) drop-shadow(0 1px 1px #000)}
.hud .ayar-dugme::before{content:"";position:absolute;inset:-7px}

/* Karakter ve görev */
.frame{transform:scale(.9);transform-origin:0 0}
.sol-ust{position:absolute;left:8px;top:70px;display:flex;flex-direction:column;align-items:flex-start;gap:6px;pointer-events:none}
.sol-ust>*{pointer-events:auto}
.portrait .sol-ust>*{position:relative!important;left:auto!important;top:auto!important;right:auto;bottom:auto;margin:0}
.sol-ust .hidden{display:none}
.target{width:210px;min-height:36px;padding:4px 9px 4px 46px}
.target .hedef-yuz{left:3px;top:50%;width:36px;height:36px;margin-top:-18px}
.target-hint{display:none}
.target-name{font-size:13px;line-height:15px}.target-level{font-size:11.5px}
.bar.enemy{height:8px;margin:3px 0 1px}
.portrait .tracker{width:auto;min-width:96px;max-width:214px;padding:4px 14px 5px 11px;background:linear-gradient(90deg,#120c0ed0,#120c0e70 70%,#120c0e00)}
.track-title{font-size:11.5px}.track-text{font-size:13px;line-height:15px}.track-hint{font-size:11px}
.gorev-yok .tracker{display:none}
.sinama:not(.yarik):not(.hidden) ~ .tracker{display:none}
.portrait .war{height:28px}

/* Yazılar */
.portrait .banner{top:198px}
.banner-title{font-size:22px;margin-top:2px}.banner-text{font-size:13.5px;margin:0 0 3px}
.banner::before,.banner::after{width:180px;height:8px;background-size:100% 100%}
.portrait .toast{top:208px}
.toast-text{font-size:13px;padding:4px 26px}
.portrait .tip{top:132px;right:8px;left:auto;max-width:160px;padding:5px 10px;font-size:13px}
.portrait .feed{left:10px;width:190px;height:60px;bottom:calc(var(--ust) + 186px)}
.feed-line{margin:0 0 1px;padding:0;background:none;font-size:12.5px;line-height:15px;text-shadow:0 1px 2px #000,0 0 3px #000}
.feed-line.kazanc{display:block;white-space:pre}
.soz{position:absolute;left:6px;right:6px;bottom:calc(var(--ust) + 9px);display:flex;flex-direction:column;align-items:flex-start;margin:0;padding:0;border:0;background:none;pointer-events:none;z-index:1}
.soz div{max-width:100%;box-sizing:border-box;padding:0 6px;font:12px/16px 'AlegreyaSans-Medium',sans-serif;color:#d6e8f6;text-align:left;text-shadow:0 1px 2px #000,0 0 3px #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:linear-gradient(90deg,#0a070a80,#0a070a40 70%,#0a070a00);pointer-events:auto;animation:soz .25s}
.soz b{font:12px/16px 'AlegreyaSans-ExtraBold',sans-serif;color:#ffd98a}
@keyframes soz{from{opacity:0;transform:translateY(5px)}}
.plate-name{font-size:12px}.plate-title{font-size:9.5px}
.plate.unvansiz .plate-title{display:none}
.plate.arka,.plate.sigmaz{visibility:hidden}
.plate.tamcan .plate-bar{display:none!important}
.plate.adsiz .plate-name,.plate.adsiz .plate-title,.plate.adsiz .plate-mark{display:none!important}
.isim-0 .gezgin-ad:not(.unvan-bas),.isim-0 .levha{display:none!important}
.hasar-yok .number:not(.heal){display:none!important}
.kare-sayac{position:absolute;left:50%;top:2px;transform:translateX(-50%);font:11px/13px 'AlegreyaSans-ExtraBold',sans-serif;color:#b7f0a8;text-shadow:0 1px 2px #000,0 0 3px #000;display:none;pointer-events:none}
.kare-var .kare-sayac{display:block}

.deneme .altcubuk *,.deneme .takip-ok,.deneme .tracker{animation:none!important}
/* Dövüş düğmeleri */
.actions{width:calc(var(--k)*200px);height:calc(var(--k)*200px)}
.portrait .actions{right:2px;bottom:calc(var(--ust) + 18px)}
${yer("right").join("\n")}
.solak .actions{right:auto;left:2px}
${yer("left").map((x) => ".solak " + x).join("\n")}
.act{box-shadow:0 2px 6px #0009}
.act.skill-4{box-shadow:0 0 0 1px #ffcf72,0 0 9px #ffaa3c80}
.act-text{font-size:17px}.act-count{font-size:12px;bottom:3px}
.kilitli-yok .skill.locked{display:none}
.tek-iksir .potion-mp{display:none}
.hud>.binek{right:auto;left:12px;width:40px;height:40px;bottom:calc(var(--ust) + 146px)}
.solak>.binek{left:auto;right:12px}
.portrait .stick{width:170px;height:170px;bottom:calc(var(--ust) + 4px)}
.stick-ring{left:29px;top:29px;width:112px;height:112px;opacity:.42}
.stick-knob{left:61px;top:61px;width:48px;height:48px;opacity:.78}
.stick:active .stick-ring{opacity:.66}.stick:active .stick-knob{opacity:.95}
.solak .stick{left:auto;right:0}
.saydam-1 .act:not(.auto),.saydam-1 .stick{opacity:.76}.saydam-2 .act:not(.auto),.saydam-2 .stick{opacity:.5}
.saydam-1 .act.pressed,.saydam-2 .act.pressed{opacity:1}
.interact{height:38px;padding:0 13px 0 8px}.interact-icon{width:25px;height:25px;margin-right:6px}.interact-text{font-size:14px}
.portrait .interact,.portrait .interact.olta{right:8px;bottom:calc(var(--ust) + 18px + var(--k)*196px)}
.portrait.solak .interact,.portrait .solak .interact,.portrait .solak .interact.olta{right:auto;left:8px}
.portrait .hud:not(.tek-iksir) .interact,.portrait.hud:not(.tek-iksir) .interact{bottom:calc(var(--ust) + 18px + var(--k)*211px)}
.portrait .solak .feed{left:auto;right:10px;align-items:flex-end}

/* Yatay ekran */
.landscape .altcubuk{left:50%;right:auto;width:398px;transform:translateX(-50%);padding:3px 16px 0;clip-path:polygon(12px -30px,calc(100% - 12px) -30px,100% 100%,0 100%);--pay:max(3px,calc(var(--alt,0px) - 6px));height:calc(53px + var(--pay))}
.landscape .actions{right:4px;bottom:4px}.landscape .solak .actions{right:auto;left:4px}
.landscape .stick{bottom:0;width:170px;height:170px}
.landscape .soz{left:200px;right:210px;bottom:66px}
.landscape .feed{left:214px;bottom:88px;height:60px;width:190px}
.landscape .interact,.landscape .interact.olta{right:max(206px,calc(var(--k)*206px));bottom:70px}
.landscape .war,.landscape .gok{left:206px;top:54px;height:28px}.landscape .yarik{left:206px;top:86px}
.landscape .sol-ust{display:contents}
.landscape .hk-satir{position:absolute;left:8px;top:112px;margin:0}
.landscape .grup-cerceve:not(.hidden) ~ .hk-satir{top:auto;bottom:182px}
.landscape .card:has(.kusam){width:min(730px,92vw)!important;max-width:none!important}
.landscape .card-body:has(>.kusam){display:grid;grid-template-columns:minmax(0,46%) minmax(0,1fr);grid-auto-rows:max-content;column-gap:14px;align-content:start}
.landscape .card-body>.kusam{grid-column:1;grid-row:1/span 40;align-self:start;position:sticky;top:0}
.landscape .card-body:has(>.kusam)>:not(.kusam){grid-column:2;margin-top:0}
.landscape .kusam-yan .slot{width:39px;height:39px}.landscape .kusam-yan .slot-icon{width:35px;height:35px}.landscape .kusam-yan{gap:4px}
.landscape .target{left:206px;top:8px;width:190px}
.landscape .tracker{top:64px;left:8px;width:auto;max-width:210px;padding:4px 14px 5px 11px}
.landscape .grup-cerceve{top:108px!important;left:8px}
.landscape .don-rozet{left:206px;right:auto;top:84px}
.landscape .banner{top:70px}.landscape .toast{top:84px}
.landscape .tip{left:50%;right:auto;top:88px;bottom:auto;max-width:250px;transform:translateX(-50%);padding:5px 10px;font-size:13px}
.landscape .hud>.binek{left:168px;bottom:112px}.landscape .solak>.binek{left:auto;right:168px}

/* Ayarlar penceresi */
.ay-sekme{display:flex;flex-direction:row;gap:3px;margin:0 0 6px;position:sticky;top:0;z-index:2;background:#140e11;padding:0 0 5px}
.ay-sekme::before{content:"";position:absolute;left:0;right:0;bottom:100%;height:15px;background:#140e11}
.ay-sekme-btn{flex:1 1 0;min-width:0;height:33px;margin:0;padding:0;border:0;border-radius:2px;background:linear-gradient(#33272b,#150f12);box-shadow:inset 0 0 0 1px #000,inset 0 0 0 2px #6b4b2caa;font:13px/33px 'AlegreyaSans-ExtraBold',sans-serif;color:#d9c5a0;text-align:center;justify-content:center}
.ay-sekme-btn.on{background:linear-gradient(#a8742e,#5a3412);box-shadow:inset 0 0 0 1px #000,inset 0 0 0 2px #ffd98a;color:#fff6dc}
.ay-satir{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px;min-height:42px;padding:3px 2px;border-bottom:1px solid #ffffff12}
.ay-satir.genis{grid-template-columns:1fr;gap:3px;padding:5px 2px 7px}
.ay-ad b{display:block;font:14px/16px 'AlegreyaSans-ExtraBold',sans-serif;color:#f1e2c2}
.ay-ad span{display:block;font:11.5px/13px 'AlegreyaSans-Medium',sans-serif;color:#b3a389}
.ay-sec{display:flex;border-radius:3px;box-shadow:0 0 0 1px #000,0 0 0 2px #6b4b2c;overflow:hidden;background:#0d090b}
.ay-sec button{flex:1 1 auto;min-width:50px;height:31px;margin:0;padding:0 8px;border:0;border-right:1px solid #3a2a1c;background:none;font:13px/31px 'AlegreyaSans-ExtraBold',sans-serif;color:#bda988;white-space:nowrap}
.ay-sec button:last-child{border-right:0}
.ay-sec button.on{background:linear-gradient(#c08a38,#6e4316);color:#fff8e2;text-shadow:0 1px 1px #000a}
.ay-anahtar{position:relative;width:52px;height:27px;margin:0;padding:0;border:0;border-radius:14px;background:#0d090b;box-shadow:0 0 0 1px #000,0 0 0 2px #6b4b2c,inset 0 2px 4px #000}
.ay-anahtar::after{content:"";position:absolute;left:3px;top:3px;width:21px;height:21px;border-radius:50%;background:radial-gradient(circle at 38% 28%,#cbb999,#6d5a42 60%,#3a2c1e);box-shadow:0 1px 3px #000;transition:transform .14s}
.ay-anahtar.on{background:linear-gradient(#7a5216,#c98f35)}
.ay-anahtar.on::after{transform:translateX(25px);background:radial-gradient(circle at 38% 28%,#fff2c8,#dba84c 58%,#7c5118)}
.ay-olcum{margin:0 0 4px;font:12.5px/16px 'AlegreyaSans-Medium',sans-serif;color:#b3a389;text-align:center}
.ay-olcum b{font-family:'AlegreyaSans-ExtraBold',sans-serif;font-weight:400;color:#bfeeb0}
` }));
