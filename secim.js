// ELDORIA 3.0.0: yeni oyun ekranı. Açılış hikâyesi, krallık, karakter ve gelişim yolu, isim. Dikeyde alt alta, yatayda yan yana dizilir.
import { yontem, Btn, Icon, oyun } from "./yenilikler.js";
import { KRALLIK } from "./krallik.js";
import { KARAKTER, YOL, YOL_SIRA, karakterNo } from "./yol.js";
import { modelAdi } from "./kadin.js";
import { yuz } from "./arayuz.js";
const { U, E } = window.eldoria;
const FS = E.FrontScreens.prototype;

/* ---------- Açılış hikâyesi (tasarım dosyasından) ---------- */
const HIKAYE = [
  { yazi: "Bir zamanlar aynı topraklarda yaşayan iki büyük halk, güç ve hâkimiyet mücadelesi yüzünden birbirine düşman oldu." },
  { yazi: "Dünyanın merkezinde, yaşamın ve büyünün kaynağı olduğuna inanılan Kadim Çekirdek bulunuyordu.", alt: "Kadim bilginler onun enerjisini iki büyük krallığın atalarına emanet etti." },
  { yazi: "İlk krallık düzeni, cesareti ve insan iradesini temsil ediyordu. İkinci krallık büyüyü, bilinmeyeni ve karanlık enerjiyi araştırıyordu.", alt: "İşte iki krallığın ayrılığı böyle başladı." },
  { yazi: "Bugün iki krallık hâlâ savaşıyor.", alt: "Onları savaşa sürükleyen güç, sandıklarından çok daha eski ve tehlikeli." },
];

/* ---------- Yapı taşları ---------- */
const el = (ad, sinif, ...ic) => {
  const e = document.createElement(ad);
  if (sinif) e.className = sinif;
  e.append(...ic.filter((x) => x !== null && x !== undefined && x !== false));
  return e;
};
const dugme = (sinif, is, ...ic) => {
  const b = Btn("", sinif, is).el;
  b.append(...ic);
  return b;
};
const ikon = (ad, sinif) => Icon(ad, sinif).el;
const KRISTAL = `<svg viewBox="-70 -130 140 260" aria-hidden="true"><defs><linearGradient id="kc1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cfe6ff"/><stop offset="1" stop-color="#3d7fee"/></linearGradient><linearGradient id="kc2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ecd2ff"/><stop offset="1" stop-color="#8a34e6"/></linearGradient><linearGradient id="kc3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#b7b4ff"/></linearGradient></defs>
<g stroke="#ffffff66" stroke-width="1.2" stroke-linejoin="round"><path fill="url(#kc1)" d="M0-120-56-14-17 6Z"/><path fill="url(#kc3)" d="M0-120-17 6 17 6Z"/><path fill="url(#kc2)" d="M0-120 17 6 56-14Z"/><path fill="#2a66da" d="M-56-14-17 6 0 120Z"/><path fill="#8f86f0" d="M-17 6 17 6 0 120Z"/><path fill="#6a24c4" d="M17 6 56-14 0 120Z"/></g>
<path class="yarik" fill="none" stroke="#170a26" stroke-width="3.4" stroke-linejoin="bevel" d="M8-96-6-62 9-34-9-4 6 22-7 52 5 92M-6-62-26-44M9-34 30-22M-9-4-34 2M6 22 24 40"/></svg>`;
const kristal = (sinif) => {
  const k = el("div", "sc-kristal " + (sinif ?? ""));
  k.innerHTML = KRISTAL;
  return k;
};
/** Ekranın kenar payları: ön yüz güvenli alana göre içeriden başlar, resimler ekranı tam kaplasın */
const kenar = (f, kok) => {
  const s = f.safe.el.style;
  for (const k of ["left", "right", "top", "bottom"]) kok.style.setProperty("--" + k, s[k] || "0px");
};

/* ---------- Ekranlar ---------- */
const EKRAN = {
  hikaye(f, D) {
    const kok = el("div", "sc sc-hikaye"), yazi = el("p", "sc-yazi"), alt = el("p", "sc-alt"), nokta = el("div", "sc-nokta", ...HIKAYE.map(() => el("i")));
    const ciz = () => {
      const h = HIKAYE[D.h];
      kok.dataset.h = D.h;
      for (const [e, t] of [[yazi, h.yazi], [alt, h.alt ?? ""]]) {
        e.textContent = t;
        e.style.animation = "none";
        void e.offsetWidth;
        e.style.animation = "";
      }
      [...nokta.children].forEach((n, i) => n.classList.toggle("on", i === D.h));
    };
    kok.append(
      el("div", "sc-gok"),
      el("div", "sc-sahne", el("div", "sc-arma ice"), kristal(), el("div", "sc-arma shadow")),
      el("div", "sc-metin", yazi, alt),
      el("div", "sc-dip", nokta, el("span", "sc-dokun", "Devam etmek için dokun")),
      dugme("sc-gec", () => (D.adim = "krallik", f.$ciz()), "Geç"),
    );
    kok.addEventListener("click", (o) => {
      if (o.target.closest(".Button")) return;
      f.Clicked?.();
      if (++D.h >= HIKAYE.length) (D.adim = "krallik"), f.$ciz();
      else ciz();
    });
    ciz();
    return kok;
  },

  krallik(f, D) {
    const kok = el("div", "sc sc-krallik" + (D.k ? " ac ac-" + D.k : ""));
    const kart = (k) => {
      const K = KRALLIK[k];
      const b = el("div", "sc-k " + k,
        el("div", "sc-resim"), el("div", "sc-perde"),
        el("div", "sc-ic",
          el("div", "sc-bas", el("div", "sc-arma " + k), el("div", "", el("h3", "", K.ad), el("span", "sc-tur", K.tur))),
          el("p", "sc-soz", "“" + K.soz + "”"),
          el("div", "sc-siniflar", ...Object.values(KARAKTER).map((x) => el("span", "", x.ad))),
          el("div", "sc-ek", el("div", "",
            el("p", "sc-anlat", K.yazi),
            el("p", "sc-baskent", el("b", "", "Başkent "), K.baskent),
            el("p", "sc-yemin", "“" + K.yemin + "”"),
            dugme("btn primary sc-katil", () => {
              f.faction = k;
              D.adim = "sinif";
              f.$ciz();
            }, K.ad + (k === "ice" ? "'ya katıl" : "'ya katıl")),
          )),
        ));
      b.addEventListener("click", (o) => {
        if (o.target.closest(".Button") || D.k === k) return;
        D.k = k;
        f.faction = k;
        for (const x of YOL_SIRA) modelAdi(f.data.Class(x), true); // sıradaki ekranın dokuları şimdiden insin
        kok.className = "sc sc-krallik ac ac-" + k;
        f.Clicked?.();
      });
      return b;
    };
    kok.append(kart("ice"), el("div", "sc-orta", kristal()), kart("shadow"), el("div", "sc-tepe", f.$geri("start"), el("h2", "", "Krallığını seç")));
    return kok;
  },

  sinif(f, D) {
    const k = f.faction, K = KRALLIK[k], no = karakterNo(f.cls), P = KARAKTER[no], s = YOL[f.cls], kok = el("div", "sc sc-sinif " + k);
    const sec = (id) => {
      if (f.cls === id) return;
      f.cls = id;
      (D.yol ??= {})[karakterNo(id)] = id; // karaktere dönünce son bakılan yol açılır
      f.$ciz();
      f.Clicked?.();
    };
    kok.append(
      el("div", "sc-cevir"),
      el("div", "sc-tepe", f.$geri("krallik"), el("div", "sc-arma " + k), el("div", "", el("h2", "", P.ad), el("span", "sc-tur", P.tur + " · " + K.ad))),
      el("div", "sc-panel",
        el("div", "sc-uc", ...Object.entries(KARAKTER).map(([n, x]) => {
          const id = D.yol?.[n] ?? x.yol[0], b = dugme("sc-yuz" + (n === no ? " on" : ""), () => sec(id), ikon(yuz(n === no ? f.cls : id, f.$kadin), "sc-yuz-resim"), el("b", "", x.ad));
          b.dataset.k = n;
          return b;
        })),
        el("div", "sc-yollar", ...P.yol.map((id) => {
          const b = dugme("sc-yol" + (id === f.cls ? " on" : ""), () => sec(id), el("b", "", YOL[id].ad), el("span", "", YOL[id].oz));
          b.dataset.y = id;
          return b;
        })),
        el("p", "sc-anlat", s.yazi),
        el("p", "sc-silah", el("span", "", el("b", "", "Silah: "), s.silah)),
        el("div", "sc-son",
          el("div", "sc-cins", ...[[false, "Erkek", "♂"], [true, "Kadın", "♀"]].map(([v, ad, im]) => {
            const b = dugme(!!f.$kadin === v ? "on" : "", () => {
              if (!!f.$kadin === v) return;
              f.$kadin = v;
              const o = oyun();
              if (o) o.previewKey = "";
              f.$ciz();
              f.Clicked?.();
            }, el("i", "", im));
            b.setAttribute("aria-label", ad);
            return b;
          })),
          dugme("btn primary sc-ileri", () => ((D.adim = "ad"), f.$ciz(), f.Clicked?.()), "Devam"),
        ),
      ),
    );
    /* Modeli henüz inmediyse yerinde bir satır yazı durur */
    const yok = () => window.eldoria.assets.models[f.$onizleme()]?.$yok;
    if (yok()) {
      const b = el("div", "sc-bekle", "Kahraman geliyor");
      kok.append(b);
      const z = setInterval(() => (!kok.isConnected || !yok()) && (clearInterval(z), b.remove()), 250);
    }
    cevir(f, kok.querySelector(".sc-cevir"));
    return kok;
  },

  ad(f, D) {
    const k = f.faction, K = KRALLIK[k], C = f.data.Class(f.cls), kok = el("div", "sc sc-sinif sc-ad " + k), hata = el("p", "sc-hata");
    const alan = E.FrontScreens.Input("Kahramanının adı", f.draftName, false, 16, (l) => ((f.draftName = l), (hata.textContent = "")));
    const basla = () => {
      const d = f.draftName.trim();
      if (!E.Character.ValidName(d)) return void (hata.textContent = "İsim 2 ile 16 harf arasında olmalı. Harf ve rakam kullanabilirsin.");
      if (f.joinId != null) {
        const p = f.joinId;
        f.joinId = null;
        f.JoinNew?.(p, d, k, f.cls);
      } else f.CreateOffline?.(d, k, f.cls);
    };
    kok.append(
      el("div", "sc-cevir"),
      el("div", "sc-tepe", f.$geri("sinif"), el("div", "sc-arma " + k), el("div", "", el("h2", "", C.Name), el("span", "sc-tur", YOL[f.cls].ad + " · " + K.ad))),
      el("div", "sc-panel", el("p", "sc-soz", "“" + K.soz + "”"), alan.el, hata, dugme("btn primary sc-basla", basla, "Maceraya başla")),
    );
    cevir(f, kok.querySelector(".sc-cevir"));
    return kok;
  },
};
/* Kahramanı parmakla çevir */
const cevir = (f, alan) => {
  let x = null;
  alan.addEventListener("pointerdown", (o) => ((x = o.clientX), alan.setPointerCapture?.(o.pointerId)));
  alan.addEventListener("pointermove", (o) => x !== null && ((f.$don = (f.$don ?? 0) - (o.clientX - x) * 0.7), (x = o.clientX)));
  for (const ad of ["pointerup", "pointercancel"]) alan.addEventListener(ad, () => (x = null));
};

FS.$geri = function (nere) {
  const b = dugme("sc-geri", () => {
    this.Clicked?.();
    if (nere === "start") {
      this.DropOnline();
      this.joinId = null;
      return void this.Page("start");
    }
    this.$s.adim = nere;
    this.$ciz();
  });
  b.append(ikon("back", "sc-geri-ikon"));
  b.setAttribute("aria-label", "Geri");
  return b;
};
FS.$ciz = function () {
  const D = (this.$s ??= { adim: "hikaye", h: 0, k: "" }), yer = this.safe.el;
  yer.querySelector(":scope > .sc")?.remove();
  const e = EKRAN[D.adim](this, D);
  kenar(this, e);
  yer.append(e);
  /* Resimle kaplı ekranlarda arkadaki dünya boşuna çizilmesin */
  window.eldoria.$cizme = D.adim === "krallik" || D.adim === "hikaye";
};
FS.Create = function () {
  this.$s = { adim: "hikaye", h: 0, k: "" };
  this.$don = 0;
  if (this.faction === "fire") this.faction = "ice";
  if (!YOL[this.cls]) this.cls = YOL_SIRA[0];
  this.$ciz();
};
const kapat = (f) => {
  f.safe?.el.querySelector(":scope > .sc")?.remove();
  window.eldoria.$cizme = false;
};
yontem(E.FrontScreens, "Build", function (eski) {
  kapat(this);
  eski();
});
yontem(E.FrontScreens, "Hide", function (eski) {
  kapat(this);
  eski();
});
/* Ekran dönünce kenar payı değişir */
window.addEventListener("resize", () => setTimeout(() => {
  const f = oyun()?.Front, e = f?.safe?.el.querySelector(":scope > .sc");
  if (e) kenar(f, e);
}, 120));
window.eldoria.secim = { EKRAN, U };
