// ELDORIA 1.16.0: sinema gibi konuşma sahneleri. Ekran yazıları çekilir, kamera konuşanın yüzüne döner, dokununca sıradaki söz gelir.
import { ayar as kes } from "./kamera.js";
import { yontem, oyun, V } from "./yenilikler.js";
const { U, E } = window.eldoria;
const an = () => U.Time.unscaledTime;

/* ---------- Durum ---------- */
const K = { acik: false, l: [], i: -1, bul: null, bak: null, son: null, t: 0, cekim: null, yan: 1, anl: 0, eski: null, el: null, perde: 0, gizli: false };
export const sahne = K;
const kuyruk = []; // [zaman, iş]: karelere bağlı bekleyen işler
export const sonra = (sn, is) => kuyruk.push([an() + sn, is]);
export const sahneTemizle = () => {
  kuyruk.length = 0;
  if (K.acik) kapat(false);
  K.perde = 0;
  K.el?.perde.classList.remove("acik");
};

/* ---------- Ekran ---------- */
const kur = (kok) => {
  const y = (t, c, yazi) => Object.assign(document.createElement(t), { className: c, ...(yazi ? { textContent: yazi } : {}) });
  const el = y("div", "sinema"), kutu = y("div", "sine-kutu"), ad = y("b", "sine-ad"), unvan = y("em", "sine-unvan"), yazi = y("p", "sine-yazi"), ok = y("i", "sine-ok"), gec = y("button", "sine-gec", "Geç"), secim = y("div", "sine-secim"), bas = y("div", "sine-bas");
  gec.type = "button";
  bas.append(ad, unvan);
  kutu.append(bas, yazi, ok);
  el.append(y("i", "sine-ust"), y("i", "sine-alt"), kutu, secim, gec);
  const perde = y("div", "sine-perde"), pa = y("b", ""), pb = y("span", "");
  perde.append(pa, y("i", ""), pb);
  kok.append(el, perde);
  for (const o of ["pointerdown", "pointermove", "pointerup", "touchstart", "touchmove", "wheel"]) for (const q of [el, perde]) q.addEventListener(o, (e) => e.stopPropagation(), { passive: true });
  el.addEventListener("click", (e) => {
    e.stopPropagation();
    if (e.target.closest("button")) return;
    if (an() - K.t > 0.22) ilerle();
  });
  gec.addEventListener("click", (e) => (e.stopPropagation(), gecSahne()));
  K.el = { kok, el, kutu, ad, unvan, yazi, gec, secim, perde, pa, pb };
};
yontem(E.Hud, "$ctor", function (eski, kok) {
  eski(kok);
  kur(kok.el);
  return this;
});
/* Sahne sürerken tuşlar oyuna geçmez */
addEventListener("keydown", (e) => {
  if (!K.acik) return;
  e.stopImmediatePropagation();
  if (K.secili !== undefined) return;
  if (e.code === "Space" || e.code === "Enter" || e.code === "KeyF") e.preventDefault(), !e.repeat && an() - K.t > 0.15 && ilerle();
  else if (e.code === "Escape") gecSahne();
}, true);
/* Parmağı çubukta kalan oyuncu sahnede yürümesin */
yontem(E.GameRoot, "ReadMove", function (eski, dt) {
  const r = eski(dt);
  if (!K.acik && !K.perde) return r;
  this.moveWorld = U.Vector2.zero.$c();
  return V(0, 0);
});

/** satir: [{kim, ad, unvan, yazi, nokta}], bul(kim): {x, z, yaw} ya da null, bak: anlatımda bakılan yer {x, z, h}, son(): bitince */
export const sahneOynat = ({ satir, bul, bak = null, son }) => {
  if (!satir.length) return void son?.();
  oyun().$binektenIn?.(); // konuşma sahnesi yaya geçer
  if (K.acik) kapat(false);
  const g = oyun().rig;
  Object.assign(K, { acik: true, l: satir, i: -1, bul, bak, son, anl: 0, cekim: null, secili: undefined, eski: { yaw: g.yaw, pitch: g.pitch, zoom: g.zoom } });
  K.el.el.classList.remove("secimde");
  K.el.kok.classList.add("sinemada");
  ilerle();
};
const ilerle = () => {
  if (++K.i >= K.l.length) return kapat(true);
  const q = K.l[K.i], el = K.el;
  K.t = an();
  el.ad.textContent = q.ad ?? "";
  el.unvan.textContent = q.unvan ?? "";
  el.yazi.textContent = q.yazi;
  el.kutu.className = "sine-kutu " + (q.ad ? (q.kim === "ben" ? "s-ben" : "s-soz") : "s-anlat");
  el.kutu.getAnimations?.({ subtree: true }).forEach((a) => (a.currentTime = 0));
  cek(q);
};
const gecSahne = () => {
  if (!K.acik || K.secili !== undefined) return;
  K.i = K.l.length;
  kapat(true);
};
const kapat = (bitti) => {
  const son = K.son, g = oyun()?.rig;
  K.acik = false;
  K.son = null;
  gizle(false);
  K.secili = undefined;
  K.el.kok.classList.remove("sinemada");
  if (g && K.eski) (g.yaw = K.eski.yaw), (g.pitch = K.eski.pitch), (g.zoom = K.eski.zoom), (g.snapped = false);
  if (bitti) son?.();
};

/** İki yol arasında karar: önce seçilir, sonra onaylanır. */
export const secimSor = ({ baslik, sec, bul, bak, son, kam }) => {
  sahneOynat({ satir: [{ yazi: baslik, kam }], bul, bak, son: null });
  const { el, secim } = K.el;
  K.secili = -1;
  el.classList.add("secimde");
  const onay = Object.assign(document.createElement("button"), { type: "button", className: "btn primary sine-onay", textContent: "Kararımı verdim", disabled: true });
  const l = sec.map(([ad, yazi], i) => {
    const b = Object.assign(document.createElement("button"), { type: "button", className: "sine-yol" });
    b.append(Object.assign(document.createElement("b"), { textContent: ad }), Object.assign(document.createElement("span"), { textContent: yazi }));
    b.addEventListener("click", () => {
      K.secili = i;
      l.forEach((x, j) => x.classList.toggle("secili", j === i));
      onay.disabled = false;
    });
    return b;
  });
  onay.addEventListener("click", () => {
    if (K.secili < 0) return;
    const i = K.secili;
    kapat(false);
    son(i);
  });
  secim.replaceChildren(...l, onay);
};

/* ---------- Kararıp açılma ---------- */
export const perdeAc = (ad, alt, orta, son, sure = 1.7) => {
  const { perde, pa, pb } = K.el;
  pa.textContent = ad;
  pb.textContent = alt ?? "";
  perde.classList.add("acik");
  K.perde = an() + 0.45 + sure;
  sonra(0.4, orta);
  sonra(0.45 + sure, () => {
    perde.classList.remove("acik");
    K.perde = 0;
  });
  if (son) sonra(0.85 + sure, son);
};

/* ---------- Kamera ---------- */
const V3 = (x, y, z) => new U.Vector3(x, y, z);
const kapaliydi = kes.kapali;
kes.kapali = () => K.acik || !!kapaliydi?.();
const yerY = (x, z) => oyun().Data.Zone.Height(x, z);
/* Her söz için bir çekim: konuşanın yüzü, incelenen eşya ya da geniş açı */
const cek = (q) => {
  const ben = K.bul("ben");
  if (!ben) return;
  const eski = K.cekim;
  let c;
  if (q.kam) c = { kim: "kam" + q.kam.yaw + q.kam.h, gizle: true, ...q.kam }; // kendi çekimi (konsept_oyun.js)
  else if (q.nokta) {
    const yon = (Math.atan2(q.nokta.x - ben.x, q.nokta.z - ben.z) * 180) / Math.PI;
    c = { kim: "nokta" + q.nokta.x, x: q.nokta.x, z: q.nokta.z, h: q.nokta.h, yaw: yon + 20, pitch: q.nokta.h > 0.8 ? 5 : 24, d: q.nokta.d ?? (q.nokta.h > 0.8 ? 3 : 3.3), fov: 42, gizle: true };
  } else {
    const k = q.ad ? K.bul(q.kim) : null;
    if (k) {
      if (eski?.kim === q.kim) return void (eski.t = eski.t ?? K.t); // aynı kişi sürdürüyor: kamera yavaşça yaklaşmaya devam eder
      const karsi = q.kim === "ben" ? Object.values(K.kisiler?.() ?? {})[0] : ben;
      /* Konuşan karşısındakine bakar; kamera omuz hizasında, biraz yandan */
      const bakis = karsi && Math.hypot(karsi.x - k.x, karsi.z - k.z) > 0.6 ? (Math.atan2(karsi.x - k.x, karsi.z - k.z) * 180) / Math.PI : k.yaw;
      K.yan = -K.yan;
      const b = k.boy ?? 1;
      c = { kim: q.kim, x: k.x, z: k.z, h: 1.3 * b, yaw: bakis + 180 + K.yan * 27, pitch: 3, d: 3.05 * b, fov: 40 };
    } else {
      const n = K.anl++;
      if (eski?.kim === "genis" && n % 2) return;
      const o = K.bak ?? { x: ben.x + Math.sin((ben.yaw * Math.PI) / 180) * 8, z: ben.z + Math.cos((ben.yaw * Math.PI) / 180) * 8 };
      const yon = (Math.atan2(o.x - ben.x, o.z - ben.z) * 180) / Math.PI;
      c = q.ad ? { kim: "ses", x: ben.x, z: ben.z, h: 1.25, yaw: ben.yaw + 180 - 34, pitch: 2, d: 3.3, fov: 40 }
        : { kim: "genis", x: ben.x + (o.x - ben.x) * 0.12, z: ben.z + (o.z - ben.z) * 0.12, h: 1.7, yaw: yon + [14, -58, 40][Math.floor(n / 2) % 3], pitch: [7, 12, 9][Math.floor(n / 2) % 3], d: 6.4, fov: 50 };
    }
  }
  K.cekim = Object.assign(c, { t: K.t });
  gizle(!!c.gizle);
};
/* Eşyaya yakından bakarken karakterin kendisi kadraja girmesin */
const gizle = (g) => {
  if (K.gizli === g) return;
  const o = oyun(), v = o?.Session?.InWorld ? o.world.Find(o.Session.Latest.SelfId) : null;
  K.gizli = g;
  if (v && !U.$dead(v)) v.gameObject.SetActive(!g);
};
yontem(E.CameraRig, "Follow", function (eski, t, zone, hareket, dt) {
  const c = K.acik ? K.cekim : null;
  if (!c) return eski(t, zone, hareket, dt);
  const yatay = U.Screen.width > U.Screen.height, s = an() - c.t, k = 1 - Math.exp(-s * 0.16);
  this.Camera.fieldOfView = c.fov * (yatay ? 0.74 : 1);
  this.focus = V3(c.x, yerY(c.x, c.z) + c.h, c.z);
  this.yaw = c.yaw + 5 * k * (c.kim === "genis" ? 2.4 : 1);
  const d = Math.max(1.5, this.Reach(c.pitch, c.d * (1.06 - 0.12 * k) * (yatay ? 1.12 : 1)));
  const p = U.Vector3.op_Addition(this.focus, U.Vector3.op_Multiply(U.Quaternion.op_Multiply(U.Quaternion.Euler(c.pitch, this.yaw, 0), U.Vector3.back), d));
  const y = yerY(p.x, p.z) + 0.3;
  if (p.y < y) p.y = y;
  this.transform.SetPositionAndRotation(p.$c(), U.Quaternion.LookRotation(U.Vector3.op_Subtraction(this.focus, p)));
  this.distance = d;
  this.snapped = false;
});
/* Yakından bakılan eşya, kamerayı kapatıyor sanılıp gizlenmesin */
const UZAK = new U.Vector3(0, 900, 9000);
yontem(E.Scenery, "Unblock", function (eski, kamera, odak) {
  if (K.acik && K.cekim?.gizle) eski(UZAK, UZAK);
  else eski(kamera, odak);
});
yontem(E.GameRoot, "Update", function (eski) {
  eski();
  const n = an();
  for (let i = 0; i < kuyruk.length; i++) if (n >= kuyruk[i][0]) kuyruk.splice(i--, 1)[0][1]();
});
yontem(E.GameRoot, "Leave", function (eski, ...a) {
  sahneTemizle();
  return eski(...a);
});

document.head.append(Object.assign(document.createElement("style"), { textContent: `
.sinema,.sine-perde{position:absolute;inset:0;z-index:60;display:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
.sinemada>.sinema{display:block;pointer-events:auto;animation:snAc .3s both}
.sinema button{pointer-events:auto}
.sinemada>*:not(.sinema):not(.sine-perde){opacity:0!important;pointer-events:none!important}
@keyframes snAc{from{opacity:0}}
.sine-ust,.sine-alt{position:absolute;left:0;right:0;pointer-events:none}
.sine-ust{top:0;height:11%;background:linear-gradient(#000 45%,#0000)}
.sine-alt{bottom:0;height:46%;background:linear-gradient(#0000,#050304c4 34%,#050304f2 62%,#050304)}
.sine-kutu{position:absolute;left:24px;right:24px;bottom:calc(46px + var(--alt,0px));min-height:150px;animation:snSoz .32s both}
@keyframes snSoz{from{opacity:0;transform:translateY(7px)}}
.sine-bas{display:flex;align-items:baseline;gap:9px;padding-bottom:7px;margin-bottom:9px;border-bottom:1px solid #b98a4699}
.sine-ad{font:700 19px/24px 'Cinzel-Bold',serif;color:#ffdf9c;text-shadow:0 2px 5px #000;white-space:nowrap}
.sine-unvan{font:500 13px/18px 'AlegreyaSans-Medium',sans-serif;font-style:normal;color:#b8a688;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sine-yazi{margin:0;font:500 19px/26px 'AlegreyaSans-Medium',sans-serif;color:#f5ecd9;text-shadow:0 1px 4px #000;white-space:normal}
.sine-kutu.s-ben .sine-ad{color:#cfe3ff}.sine-kutu.s-ben .sine-bas{border-color:#7ea3cf88}
.sine-kutu.s-anlat .sine-bas{display:none}.sine-kutu.s-anlat .sine-yazi{padding-top:40px;text-align:center;color:#d9ccb2;font-size:19px}
.sine-ok{position:absolute;right:0;bottom:-20px;width:12px;height:12px;border-right:2px solid #ffd98a;border-bottom:2px solid #ffd98a;transform:rotate(45deg);animation:snOk 1.2s ease-in-out infinite}
.sine-kutu.s-anlat .sine-ok{right:calc(50% - 6px)}
@keyframes snOk{50%{opacity:.25;translate:0 4px}}
.sine-gec{position:absolute;right:14px;top:calc(12px + var(--ust,0px));padding:7px 15px;border:0;border-radius:2px;background:#120c0ec4;box-shadow:inset 0 0 0 1px #000,inset 0 0 0 2px #8a6334aa;font:800 14px/18px 'AlegreyaSans-ExtraBold',sans-serif;color:#e8d6b2}
.sine-secim{display:none;position:absolute;left:18px;right:18px;bottom:calc(30px + var(--alt,0px));flex-direction:column;gap:10px}
.secimde .sine-secim{display:flex}.secimde .sine-ok,.secimde .sine-gec{display:none}
.secimde .sine-kutu{bottom:auto;top:15%;min-height:0}.secimde .sine-kutu.s-anlat .sine-yazi{padding:0;font:700 21px/28px 'Cinzel-Bold',serif;color:#ffe3a8}
.secimde .sine-alt{height:62%}
.sine-yol{display:block;width:100%;padding:12px 14px;border:0;border-radius:3px;text-align:left;background:linear-gradient(#2c2125f2,#150f12f2);box-shadow:inset 0 0 0 1px #000,inset 0 0 0 2px #6b4b2c,0 3px 10px #000a}
.sine-yol b{display:block;font:700 17px/22px 'Cinzel-Bold',serif;color:#ffe3a8}
.sine-yol span{display:block;margin-top:3px;font:500 15px/19px 'AlegreyaSans-Medium',sans-serif;color:#d9ccb2}
.sine-yol.secili{background:linear-gradient(#4a3413f5,#22150af5);box-shadow:inset 0 0 0 1px #000,inset 0 0 0 2px #ffd977,0 0 16px #ffb84a55}
.sine-onay{align-self:center;min-width:210px;margin-top:4px}.sine-onay:disabled{opacity:.4;filter:grayscale(.6)}
.sine-perde{display:flex;flex-direction:column;align-items:center;justify-content:center;background:#000;opacity:0;pointer-events:none;transition:opacity .4s;z-index:61}
.sine-perde.acik{opacity:1;pointer-events:auto}
.sine-perde b{font:700 27px/34px 'Cinzel-Bold',serif;color:#ffe0a0;letter-spacing:.5px;text-align:center;padding:0 20px}
.sine-perde i{width:190px;height:1px;margin:11px 0;background:linear-gradient(90deg,#0000,#c99a50,#0000)}
.sine-perde span{font:500 17px/22px 'AlegreyaSans-Medium',sans-serif;color:#c3b496}
.landscape .sine-kutu{left:18%;right:18%;bottom:26px;min-height:104px}.landscape .sine-yazi{font-size:18px;line-height:23px}.landscape .sine-kutu.s-anlat .sine-yazi{padding-top:22px}
.landscape .sine-alt{height:58%}.landscape .sine-secim{left:14%;right:14%;bottom:14px;flex-flow:row wrap;justify-content:center}.landscape .sine-yol{flex:1 1 40%;width:auto}.landscape .secimde .sine-kutu{top:9%}
.deneme .sine-kutu,.deneme .sinema,.deneme .sine-ok{animation:none!important}.deneme .sine-perde{transition:none}
` }));
