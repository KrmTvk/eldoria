// ELDORIA 2.7.0: denizin ekranı. Dümen, geminin arkasındaki kamera, yaylım düğmesi, pusula, deniz haritası, görev sekmesi, olay yazıları.
//   Kurallar denizler.js'te. Çubuk dümendir: yana çekince döner, yukarı itince yelken açılır.
import { takip } from "./takip.js";
import { yontem, sar, V, Text, Btn, Icon, KOMUT, oyun } from "./yenilikler.js";
import { PENCERE, sureYaz } from "./yasam.js";
import { KONU, CEVAP } from "./oyuncular.js";
import { BASARIM } from "./unvan.js";
import { EKYER, diyar } from "./diyar.js";
import { DENIZ, GEMILER, BOLGELER, denizHal } from "./deniz_veri.js";
import { deniz, yerel, suYuk } from "./deniz_yer.js";
import { isaretler } from "./deniz_dunya.js";
import { gemiNo, tayfaVar, govde, govdeTam } from "./gemi_veri.js";
import { SU, FILO, SEYIR, DGOREV, GUNISI, KAYIP, adaAlani, syHal, gunHal, gunIsleri, gorevi, kesifSay } from "./denizler_veri.js";
import { hedefSec, bordada, MENZIL, dolum, okSay, dumenYeri } from "./denizler.js";
import { ADA } from "./adalar.js";
import { SEKMELER, ICERIK, nerede, perdeKisa, limanda, limanaGit } from "./gemi_ekran.js";
import { el, sayi } from "./cuzdan.js";
const { U, E, R, assets } = window.eldoria;
const RAD = 0.0174533;
const saat = () => oyun().Session?.World?.Time ?? 0;
const ist = (n, s = "") => oyun().Session.Request("dnz", 0, n, String(s));
export const nav = () => (deniz.nav && !deniz.nav.oto && !deniz.ada ? deniz.nav : null);
const dumende = () => !!nav() && !!deniz.dumen && !oyun().Session?.Latest?.Dead;
const D = { son: 0, itti: 0, kap: null, ak: "", rad: null, radAt: 0, ipucu: 0, dus: null };
const YON = ["K", "KD", "D", "GD", "G", "GB", "B", "KB"];

/* ================================================================ Dümen: çubuk gemiyi döndürür */
yontem(E.GameRoot, "ReadMove", function (eski, dt) {
  const v = eski(dt);
  if (!dumende()) { if (D.son && nav()) (D.son = 0), ist(2, 0); return v; }
  const c = this.Touch.Stick;
  let x = c.x, y = c.y;
  if (!x && !y && (v.X || v.Z)) (x = v.X), (y = v.Z); // klavye, kol
  if (this.Panels.Open) x = y = 0;
  const d = Math.abs(x) < 0.14 ? 0 : Math.max(-1, Math.min(1, x * 1.15));
  if (Math.abs(d - D.son) > 0.08 || (!d && D.son)) (D.son = d), ist(2, d.toFixed(2));
  if (Math.abs(y) < 0.4) D.itti = 0;
  else if (!D.itti && Math.abs(y) > 0.68 && Math.abs(y) > Math.abs(x)) (D.itti = 1), ist(3, Math.max(0, Math.min(2, nav().yelken + Math.sign(y))));
  return V(0, 0);
});
/* Dümendeyken yetenek, vuruş ve oto çalışmaz */
for (const ad of ["TapAttack", "UseSkill"]) if (E.GameRoot.prototype[ad]) yontem(E.GameRoot, ad, function (eski, ...a) { if (!dumende()) return eski(...a); });
yontem(E.CameraRig, "Follow", function (eski, t, zone, hareket, dt) {
  const s = oyun()?.Session;
  if (!s?.InWorld || !dumende()) { if (D.kam) (D.kam = 0), (this.snapped = false), (deniz.kesYok = false); return eski(t, zone, hareket, dt); }
  const g = GEMILER[deniz.gemi], a = [this.focusHeight, this.portraitDistance, this.landscapeDistance];
  if (!D.kam) (D.kam = 1), (this.snapped = false), (this.yaw = 0), (this.pitch = 20), (this.zoom = 1), (deniz.kesYok = true);
  const b = U.Time.unscaledTime - this.lastLook;
  /* Dövüşte kamera düşmana doğru döner */
  const nv = nav(), dh = nv?.savas ? hedefSec(nv) : null, hy = dh && dh[0] < 130 ? Math.max(-66, Math.min(66, U.Mathf.DeltaAngle(nv.yon, Math.atan2(dh[1].x - nv.x, dh[1].z - nv.z) / RAD) * 0.62)) : 0;
  if (b > 2.6) (this.yaw += U.Mathf.DeltaAngle(this.yaw, hy) * (1 - Math.exp(-1.1 * dt))), (this.pitch += (20 - this.pitch) * (1 - Math.exp(-0.9 * dt)));
  this.focusHeight = g.hd + 3.4 + g.L * 0.3; this.portraitDistance = 11 + g.L * 1.42; this.landscapeDistance = 8 + g.L * 1.02;
  try { eski(new U.Vector3(DENIZ.x, 0, DENIZ.z + g.L * 0.06), zone, U.Vector2.zero, dt); } finally { [this.focusHeight, this.portraitDistance, this.landscapeDistance] = a; }
  const yat = Math.max(-1, Math.min(1, (nav()?.w ?? 0) / 20));
  D.yat = (D.yat ?? 0) + (yat - (D.yat ?? 0)) * (1 - Math.exp(-2 * dt));
  this.transform.rotation = U.Quaternion.op_Multiply(this.transform.rotation, U.Quaternion.Euler(0, 0, -2.6 * D.yat));
});

/* ================================================================ Dümen ekranı */
const dug = (cls, ikon, yazi, is) => { const b = el("button", "sy-d " + cls, Icon(ikon, "sy-i").el, el("span", "", yazi)); b.type = "button"; b.addEventListener("pointerdown", (e) => { e.stopPropagation(); e.preventDefault(); is(); }); return b; };
const kur = (kok) => {
  const k = el("div", "seyir");
  D.ates = dug("ates", "arrow", "Yaylım", () => ((D.bas = 1), ist(1)));
  for (const o of ["pointerup", "pointercancel", "pointerleave"]) D.ates.addEventListener(o, () => (D.bas = 0));
  D.yel = dug("yel", "dn_bez", "Yelken", () => { const n = nav(); n && ist(3, (n.yelken + 1) % 3); });
  D.hrt = dug("hrt", "pusula", "Harita", () => haritaAc());
  D.ktn = dug("ktn", "dn_dumen", "Kaptan", () => ist(6));
  D.inb = dug("inb", "person", "Güverte", () => ist(7, 0));
  D.is = el("button", "sy-is");
  D.is.type = "button";
  D.is.addEventListener("pointerdown", (e) => { e.stopPropagation(); e.preventDefault(); D.isYap?.(); });
  D.dus = el("div", "sy-dus", el("b"), el("i", "", el("u")), el("span"));
  D.yol = el("div", "sy-yol");
  D.uyr = el("div", "sy-uyari");
  k.append(D.ates, D.yel, D.hrt, D.ktn, D.inb, D.is, D.dus, D.yol, D.uyr);
  D.kap = k;
  D.gec = el("div", "sy-gec", dug("kucuk", "dn_dumen", "Dümen", () => ist(7, 1)), dug("kucuk", "pusula", "Harita", () => haritaAc()));
  kok.append(k, D.gec);
};
const yaz = (e, t) => { if (e.textContent !== t) e.textContent = t; };
const goster = (e, a) => { const v = a ? "" : "none"; if (e.style.display !== v) e.style.display = v; };
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  const o = oyun();
  if (o.interactKind === "dz" && o.$dz) (a[4] = o.$dz[1]), (a[5] = o.$dz[2]);
  eski(s, ...a);
  const kok = this.root.el, n = nav(), id = nerede(s), den = id === "deniz" && !!n && !o.Panels.Open, dm = den && dumende();
  if (!D.kap?.isConnected) kur(kok);
  if (D.ak !== `${den}|${dm}`) (D.ak = `${den}|${dm}`), kok.classList.toggle("dumende", dm), kok.classList.toggle("gemide", den && !s.World?.sinama?.ada), goster(D.kap, dm), goster(D.gec, den && !dm);
  radar(this, s, den);
  if (den) hedefKoy(s, n);
  if (den && !dm) goster(D.gec, !this.$balik && !s.Latest.Dead && !deniz.dev && !(deniz.korsan && !deniz.korsan.git));
  if (!dm) return;
  const c = s.Self, t = saat(), no = deniz.gemi, kal = Math.max(0, n.atesAt - t), dl = dolum(c, no), h = hedefSec(n), y = SEYIR[no];
  D.ates.style.setProperty("--d", kal > 0 ? (kal / dl) * 360 + "deg" : "0deg");
  const hazir = h && h[0] <= MENZIL && !bordada(n, h[1], y);
  D.ates.classList.toggle("hazir", !!hazir && kal <= 0);
  if (D.bas && hazir && kal <= 0 && t > (D.basT ?? 0)) (D.basT = t + 0.4), ist(1); // basılı tutunca doldukça atar
  D.ates.classList.toggle("yok", !h || h[0] > MENZIL);
  yaz(D.ates.lastChild, h && h[0] <= MENZIL * 1.6 ? (hazir ? `${okSay(c, no)} ok` : h[0] > MENZIL ? "Uzak" : "Yan dön") : "Yaylım");
  yaz(D.yel.lastChild, ["Demirde", "Yarım yelken", "Tam yelken"][n.yelken]);
  D.yel.dataset.k = n.yelken;
  const kp = tayfaVar(c, no)[0] > 0;
  goster(D.ktn, kp);
  D.ktn.classList.toggle("on", !!n.kaptan);
  yaz(D.ktn.lastChild, n.kaptan ? "Kaptanda" : "Kaptan");
  yaz(D.yol, n.rota ? `${n.rota.ad || "Rota"} · ${Math.round(Math.hypot(n.rota.x - n.x, n.rota.z - n.z))} m` : `${YON[Math.round(n.yon / 45) % 8]} · ${Math.round(n.hiz * 1.94)} knot`);
  /* En yakın düşman */
  const gor = h && (h[1].hal === "savas" || h[0] < 150);
  goster(D.dus, !!gor);
  if (gor) { const e = h[1], F = FILO[e.tur], ad = e.tur === "dusman" ? (c.Faction.Index === 2 ? "Valtheria " : "Drakonia ") + F.ad : F.ad; yaz(D.dus.children[0], ad); D.dus.children[1].firstChild.style.width = (e.can / e.max) * 100 + "%"; yaz(D.dus.children[2], `${Math.round(h[0])} m${kal > 0 ? `, ok ${kal.toFixed(1)} sn` : ""}`); D.dus.classList.toggle("reis", !!F.reis); }
  /* Yapılacak iş: karaya çık, geçit */
  let is = "", yap = null;
  if (n.yakin && ADA[n.yakin] && !n.savas) (is = `Karaya çık: ${ADA[n.yakin].ad}`), (yap = () => ist(11));
  else if (n.gecit && !n.savas) { const B = BOLGELER.find((b) => b.id === n.gecit); (is = `Geçit: ${B.ad}`), (yap = () => ist(5)); }
  else if (n.rota) (is = "Rotayı bırak"), (yap = () => ist(4, ""));
  D.isYap = yap;
  yaz(D.is, is);
  goster(D.is, !!is);
  D.is.classList.toggle("sade", is === "Rotayı bırak");
  if (!D.ipucu && t > 3) (D.ipucu = 1), this.Toast("Çubuğu yana çek: dümen. Yukarı it: yelken aç", true);
});
/* Bölge adı: açık denizde o denizin adı */
yontem(E.Zone, "RegionName", function (eski, p) { return deniz.nav && diyar(p)?.id === "deniz" ? BOLGELER.find((b) => b.id === deniz.bolge)?.ad ?? eski(p) : eski(p); });
/* Görev yerini gösteren ışıklar */
const hedefYerleri = (c, id) => {
  const l = [], { g } = gorevi(c, id), S = SU[id], h = syHal(c), m = h.k[id] ?? 0;
  if (g) {
    if ((g.t === "is" || g.t === "ada") && g.id) { const a = S.ada.find((x) => x[0] === g.id); a && l.push({ x: a[2], z: a[3], tur: "gorev", ad: a[1], dur: a[4] + 24, id: a[0] }); }
    else if (g.t === "isaret") (S.isaret ?? []).forEach(([, ad, x, z], i) => m & (1 << (7 + i)) || l.push({ x, z, tur: "gorev", ad, dur: 18 }));
    else if (g.t === "kesif") S.ada.forEach((a, i) => m & (1 << i) || l.push({ x: a[2], z: a[3], tur: "gorev", ad: "Bilinmeyen kıyı", dur: a[4] + 60 }));
    else if (g.t === "batir") for (const e of deniz.filo ?? []) if (e.tur === g.id && !e.batti && id === deniz.bolge) l.push({ x: e.x, z: e.z, tur: "av", ad: FILO[e.tur].ad, dur: 70 });
  }
  return l;
};
const hedefKoy = (s, n) => {
  const c = s.Self, id = deniz.bolge, l = hedefYerleri(c, id).filter((x) => x.tur === "gorev" && !/Bilinmeyen/.test(x.ad)), g = SU[id].gecit ?? [], ak = [id, deniz.gizli?.x ?? "", ...l.map((x) => x.ad)].join("|");
  if (isaretler.ak === ak) return;
  isaretler.ak = ak;
  isaretler.l = [...l.map((x) => [x.x, x.z, [1, 0.72, 0.3], 3.4, 90]), ...g.map(([, x, z]) => [x, z, [0.45, 0.72, 1], 7, 46]), ...(deniz.gizli ? [[deniz.gizli.x, deniz.gizli.z, [1, 0.24, 0.16], 3, 90]] : [])];
};

/* ---------- Küçük harita: gemi ortada, pruva yukarıda ---------- */
const RY = 230;
const radar = (hud, s, acik) => {
  const im = hud.mapImage.el, k = im.parentElement;
  if (!acik) { if (D.rad && D.rad.style.display !== "none") (D.rad.style.display = "none"), (im.style.visibility = ""); return; }
  const t = performance.now();
  if (!D.rad?.isConnected) { D.rad = Object.assign(document.createElement("canvas"), { width: 176, height: 176, className: "sy-radar" }); im.after(D.rad); }
  if (D.rad.style.display) D.rad.style.display = "";
  im.style.visibility = "hidden";
  if (t - D.radAt < 90) return;
  D.radAt = t;
  const g = D.rad.getContext("2d"), n = deniz.k, S = SU[deniz.bolge], M = syHal(s.Self).k[deniz.bolge] ?? 0, o = 88, q = 88 / RY, P = (x, z) => { const [a, b] = yerel(x, z); return [o + a * q, o - b * q]; };
  g.clearRect(0, 0, 176, 176);
  g.fillStyle = `rgb(${(S.dip ?? [0.02, 0.1, 0.15]).map((v) => Math.round(20 + v * 420)).join()})`;
  g.fillRect(0, 0, 176, 176);
  g.strokeStyle = "rgba(255,255,255,.14)"; g.lineWidth = 1.5;
  for (const r of [30, 60]) { g.beginPath(); g.arc(o, o, r, 0, 6.3); g.stroke(); }
  [...S.ada.map(adaAlani), ...(deniz.gizli ? [deniz.gizli] : [])].forEach((a, i) => {
    const [x, y] = P(a.x, a.z), r = a.r * q;
    if (Math.hypot(x - o, y - o) > 88 + r) return;
    g.beginPath();
    for (let j = 0; j <= 14; j++) { const w = (j / 14) * 6.283 - n.yon * RAD, u = r * (0.86 + 0.14 * Math.sin(j * 2.4 + a.x)); g.lineTo(x + Math.sin(w) * u, y - Math.cos(w) * u); }
    g.fillStyle = M & (1 << i) || a.kit === "kum" ? "#b49a63" : "#6f6a58"; g.fill(); g.strokeStyle = "#241a10"; g.lineWidth = 2; g.stroke();
  });
  const nk = (x, z, r, renk, kenar) => { let [a, b] = P(x, z); const u = Math.hypot(a - o, b - o); if (kenar && u > 80) (a = o + ((a - o) / u) * 80), (b = o + ((b - o) / u) * 80); else if (u > 88) return; g.beginPath(); g.arc(a, b, r, 0, 6.3); g.fillStyle = renk; g.fill(); g.strokeStyle = "#100c0a"; g.lineWidth = 1.6; g.stroke(); };
  for (const p of deniz.nokta) nk(p.x, p.z, p.tip === "sandik" ? 5 : 4.4, { suru: "#9fe4ff", enkaz: "#d9a35a", sandik: "#ffd257" }[p.tip]);
  for (const [, x, z] of S.gecit ?? []) nk(x, z, 6, "#7db4ff", true);
  if (deniz.gizli) nk(deniz.gizli.x, deniz.gizli.z, 6, "#ff3b22", true);
  for (const h of hedefYerleri(s.Self, deniz.bolge)) nk(h.x, h.z, 6, h.tur === "av" ? "#ff9a3c" : "#ffcf4a", true);
  for (const e of deniz.filo) if (!e.batti) { const [x, y] = P(e.x, e.z); if (Math.hypot(x - o, y - o) > 90) continue; const w = (e.yon - n.yon) * RAD; g.save(); g.translate(x, y); g.rotate(w); g.beginPath(); g.moveTo(0, -8); g.lineTo(5.4, 7); g.lineTo(-5.4, 7); g.closePath(); g.fillStyle = e.hal === "savas" ? "#ff3a28" : "#c4695a"; g.fill(); g.strokeStyle = "#1a0b08"; g.stroke(); g.restore(); }
  g.beginPath(); g.moveTo(o, o - 10); g.lineTo(o + 6.4, o + 8); g.lineTo(o, o + 4); g.lineTo(o - 6.4, o + 8); g.closePath(); g.fillStyle = "#fff"; g.fill(); g.strokeStyle = "#1a1210"; g.lineWidth = 2; g.stroke();
  const kx = o + Math.sin(-n.yon * RAD) * 64, ky = o - Math.cos(-n.yon * RAD) * 64;
  g.fillStyle = "#fff"; g.font = "bold 20px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.strokeStyle = "#000"; g.lineWidth = 4; g.strokeText("K", kx, ky); g.fillText("K", kx, ky);
};

/* ================================================================ Deniz haritası */
const kagit = (() => { let c = null; return () => { // yıpranmış kâğıt
  if (c) return c;
  c = Object.assign(document.createElement("canvas"), { width: 700, height: 700 });
  const g = c.getContext("2d"), z = g.createRadialGradient(350, 350, 120, 350, 350, 500);
  z.addColorStop(0, "#d9c79a"); z.addColorStop(0.7, "#c5ae7c"); z.addColorStop(1, "#8d7246");
  g.fillStyle = z; g.fillRect(0, 0, 700, 700);
  let h = 77; const r = () => ((h = (Math.imul(h, 1103515245) + 12345) >>> 0) / 4294967296);
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.5 ? "rgba(80,52,20,.05)" : "rgba(255,244,206,.06)"; const s = r() * 26; g.beginPath(); g.ellipse(r() * 700, r() * 700, s, s * (0.3 + r()), r() * 3, 0, 6.3); g.fill(); }
  g.strokeStyle = "rgba(74,48,20,.16)"; g.lineWidth = 1;
  for (const [x, y] of [[120, 560], [560, 130]]) for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 900, y + Math.sin(a) * 900); g.stroke(); }
  g.strokeStyle = "rgba(60,38,14,.75)"; g.lineWidth = 3; g.strokeRect(12, 12, 676, 676); g.lineWidth = 1; g.strokeRect(20, 20, 660, 660);
  return c;
}; })();
const cizDeniz = (c, id, s, sec) => {
  const g = c.getContext("2d"), S = SU[id], h = syHal(s.Self), m = h.k[id] ?? 0, k = 318 / (S.R + 40), X = (x) => 350 + x * k, Y = (z) => 350 - z * k, burada = nav() && deniz.bolge === id;
  g.drawImage(kagit(), 0, 0);
  const yazi = (t, x, y, b = 21, renk = "#3a220c") => { g.font = `${b}px 'AlegreyaSans-ExtraBold', sans-serif`; g.textAlign = "center"; g.lineWidth = 5; g.strokeStyle = "rgba(222,204,160,.9)"; g.strokeText(t, x, y); g.fillStyle = renk; g.fillText(t, x, y); };
  /* Dalga çizgileri */
  g.strokeStyle = "rgba(60,72,78,.25)"; g.lineWidth = 1.6;
  for (let i = 0; i < 46; i++) { const x = 40 + ((i * 137.5) % 620), y = 50 + ((i * 89.3) % 600); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 7, y - 6, x + 14, y); g.quadraticCurveTo(x + 21, y + 6, x + 28, y); g.stroke(); }
  S.ada.forEach(([aid, ad, x, z, r], i) => {
    const bil = m & (1 << i), a = X(x), b = Y(z), R_ = r * k * 1.12;
    const kiyi = (e) => { g.beginPath(); for (let j = 0; j <= 26; j++) { const w = (j / 26) * 6.283, u = R_ * e * (0.84 + 0.12 * Math.sin(j * 1.9 + x) + 0.08 * Math.sin(j * 4.1 + z)); g.lineTo(a + Math.sin(w) * u, b - Math.cos(w) * u); } g.closePath(); };
    if (!bil) { kiyi(1); g.setLineDash([6, 7]); g.strokeStyle = "rgba(70,46,18,.6)"; g.lineWidth = 2; g.stroke(); g.setLineDash([]); return yazi("?", a, b + 12, 34, "rgba(70,46,18,.75)"); }
    for (const e of [1.22, 1.11]) { kiyi(e); g.strokeStyle = "rgba(70,60,40,.35)"; g.lineWidth = 1.4; g.stroke(); }
    kiyi(1); g.fillStyle = aid ? "#a8864a" : "#b79c66"; g.fill(); g.strokeStyle = "#3a220c"; g.lineWidth = 2.4; g.stroke();
    g.strokeStyle = "rgba(58,34,12,.7)"; g.lineWidth = 1.8; for (const [p, q, w] of [[-0.2, 0.1, 0.5], [0.24, -0.12, 0.42]]) { g.beginPath(); g.moveTo(a + R_ * (p - w * 0.6), b + R_ * (q + w * 0.45)); g.lineTo(a + R_ * p, b + R_ * (q - w * 0.55)); g.lineTo(a + R_ * (p + w * 0.6), b + R_ * (q + w * 0.45)); g.stroke(); }
    yazi(ad, a, b + R_ + 20);
  });
  (S.isaret ?? []).forEach(([, ad, x, z], i) => { const v = m & (1 << (7 + i)), a = X(x), b = Y(z); g.fillStyle = v ? "#2f8f88" : "#6b5a3a"; g.strokeStyle = "#3a220c"; g.lineWidth = 2; g.beginPath(); g.moveTo(a, b - 15); g.lineTo(a + 6, b + 9); g.lineTo(a - 6, b + 9); g.closePath(); g.fill(); g.stroke(); yazi(ad, a, b + 28, 17); });
  for (const [t, x, z] of S.gecit) { const a = X(x), b = Y(z); g.strokeStyle = "#24507c"; g.lineWidth = 4; g.beginPath(); g.arc(a, b, 13, 0, 6.3); g.stroke(); g.beginPath(); g.arc(a, b, 5, 0, 6.3); g.fillStyle = "#24507c"; g.fill(); yazi(BOLGELER.find((q) => q.id === t).ad, Math.max(96, Math.min(604, a)), b + (z > 0 ? 34 : -20), 18, "#1d3f63"); }
  if (h.h?.[0] === id) { const a = X(h.h[1]), b = Y(h.h[2]); g.strokeStyle = "#a3160c"; g.lineWidth = 7; g.lineCap = "round"; for (const q of [1, -1]) { g.beginPath(); g.moveTo(a - 13, b - 13 * q); g.lineTo(a + 13, b + 13 * q); g.stroke(); } yazi("Hazine", a, b + 34, 19, "#8c1208"); }
  if (burada) {
    const n = nav();
    for (const p of deniz.nokta) { const a = X(p.x), b = Y(p.z); g.fillStyle = { suru: "#2f7ea6", enkaz: "#8a5a22", sandik: "#c48a12" }[p.tip]; g.beginPath(); g.arc(a, b, 5.5, 0, 6.3); g.fill(); }
    for (const e of deniz.filo) if (!e.batti && Math.hypot(e.x - n.x, e.z - n.z) < 260) { g.fillStyle = "#a3160c"; g.beginPath(); g.arc(X(e.x), Y(e.z), 7, 0, 6.3); g.fill(); g.strokeStyle = "#3a0a06"; g.lineWidth = 2; g.stroke(); }
    if (n.rota) { g.setLineDash([10, 8]); g.strokeStyle = "#a3160c"; g.lineWidth = 3.4; g.beginPath(); g.moveTo(X(n.x), Y(n.z)); g.lineTo(X(n.rota.x), Y(n.rota.z)); g.stroke(); g.setLineDash([]); }
    g.save(); g.translate(X(n.x), Y(n.z)); g.rotate(n.yon * RAD); g.beginPath(); g.moveTo(0, -19); g.lineTo(11, 13); g.lineTo(0, 7); g.lineTo(-11, 13); g.closePath(); g.fillStyle = "#163f7a"; g.fill(); g.strokeStyle = "#fff4cf"; g.lineWidth = 2.6; g.stroke(); g.restore();
  }
  for (const q of hedefYerleri(s.Self, id)) if (q.tur === "gorev") { const a = X(q.x), b = Y(q.z) - 26; g.beginPath(); for (let i = 0; i < 10; i++) { const w = (i / 10) * 6.283, u = i % 2 ? 5 : 13; g.lineTo(a + Math.sin(w) * u, b - Math.cos(w) * u); } g.closePath(); g.fillStyle = "#e0a21c"; g.fill(); g.strokeStyle = "#3a220c"; g.lineWidth = 2; g.stroke(); }
  if (sec) { g.strokeStyle = "#a3160c"; g.lineWidth = 3; g.beginPath(); g.arc(X(sec.x), Y(sec.z), 24, 0, 6.3); g.stroke(); }
  /* Pusula gülü */
  g.save(); g.translate(622, 622); for (let i = 0; i < 8; i++) { g.rotate(0.7854); g.beginPath(); g.moveTo(0, i % 2 ? -40 : -24); g.lineTo(6, -6); g.lineTo(-6, -6); g.closePath(); g.fillStyle = i % 2 ? "#5a3614" : "#a07a3e"; g.fill(); } g.restore(); yazi("K", 622, 574, 20);
  return { k, ters: (a, b) => [(a - 350) / k, (350 - b) / k] };
};
export const haritaAc = (id) => { const P = oyun().Panels; if (P.Open) P.Close(); D.hId = id ?? (deniz.nav ? deniz.bolge : "kiyi"); P.Begin("denizharita"); };
PENCERE.denizharita = function (kok) {
  const s = this.s, id = SU[D.hId]?.gecit ? D.hId : "kiyi", B = BOLGELER.find((b) => b.id === id), n = nav(), burada = n && deniz.bolge === id, S = SU[id];
  this.title.text = B.ad;
  this.note.text = `Keşif ${kesifSay(s.Self, id)}/${S.ada.length + (S.isaret?.length ?? 0)}`;
  const l = el("div", "sy-deniz");
  for (const b of BOLGELER) { const x = el("button", b.id === id ? "on" : "", b.ad); x.type = "button"; x.addEventListener("click", () => ((D.hId = b.id), this.Rebuild())); l.append(x); }
  const c = Object.assign(document.createElement("canvas"), { width: 700, height: 700, className: "sy-harita" }), alt = el("p", "bk-not", burada ? "Gitmek istediğin yere dokun, gemi oraya yönelsin." : B.yazi + ".");
  const o = cizDeniz(c, id, s);
  c.addEventListener("click", (e) => {
    if (!burada) return;
    const r = c.getBoundingClientRect(), [x, z] = o.ters(((e.clientX - r.left) / r.width) * 700, ((e.clientY - r.top) / r.height) * 700);
    const m = syHal(s.Self).k[id] ?? 0, y = [
      ...S.ada.map(([aid, ad, ax, az, ar], i) => ({ x: ax, z: az, dur: ar + GEMILER[deniz.gemi].L * 0.5 + 16, id: aid, ad: m & (1 << i) ? ad : "Bilinmeyen kıyı", y: ar })),
      ...S.gecit.map(([t, gx, gz]) => ({ x: gx, z: gz, dur: 24, ad: "Geçit: " + BOLGELER.find((q) => q.id === t).ad, y: 40 })), ...(S.isaret ?? []).map(([, ad, ix, iz]) => ({ x: ix, z: iz, dur: 18, ad, y: 34 })),
      ...(deniz.gizli ? [{ x: deniz.gizli.x, z: deniz.gizli.z, dur: 34, ad: "Kırmızı işaret", id: KAYIP[0], y: 36 }] : []), ...deniz.nokta.map((p) => ({ x: p.x, z: p.z, dur: 12, no: p.no, ad: { suru: "Balık sürüsü", enkaz: "Yüzen enkaz", sandik: "Sandık" }[p.tip], y: 26 })),
    ].map((q) => [Math.hypot(q.x - x, q.z - z), q]).filter(([u, q]) => u < q.y + 14).sort((a, b) => a[0] - b[0])[0]?.[1] ?? { x, z, dur: 12, ad: "Açık deniz" };
    ist(4, [Math.round(y.x), Math.round(y.z), Math.round(y.dur), y.id ?? "", y.no ?? 0, y.ad].join("|"));
    if (!deniz.dumen) ist(7, 1);
    this.Close();
    oyun().Hud.Toast(`Rota: ${y.ad}`, true);
  });
  this.body.el.append(l, c, alt);
  const gv = gorevi(s.Self, id);
  if (gv.g) this.body.el.append(isKart(this, id, gv, true));
  if (burada && !deniz.dumen) this.foot.Add(Btn("Dümene geç", "btn primary", () => (ist(7, 1), this.Close())));
  else if (!deniz.nav) this.foot.Add(Btn("Deniz işleri", "btn", () => { this.$dnSekme = "isler"; this.Go("deniz"); }));
};
/* Haritaya dokununca denizde deniz haritası açılır */
const dz = EKYER.find((d) => d.id === "deniz"), hrt0 = dz.ek.harita;
dz.ek.harita = function (P) { if (!nav()) return hrt0?.call(this, P); D.hId = deniz.bolge; PENCERE.denizharita.call(P); };

/* ================================================================ Görevler sekmesi */
const mal = (P, m) => Object.entries(m).map(([id, n]) => `${n} ${P.s.Data.Item(id).Name}`).join(", ");
const ISIK = { batir: "arrow", is: "ors", ada: "skull", kesif: "pusula", isaret: "harita_eski" };
const isKart = (P, id, { i, p, g }, kisa) => {
  const b = p >= g.n, d = el("div", "bk-r" + (b ? " on" : ""), Icon(ISIK[g.t], "bk-ri").el, el("div", "", el("b", "", g.ad), el("span", "", g.yazi), el("span", "bk-mal", el("u", b ? "" : "yok", `${p}/${g.n}`), kisa ? "" : `  Ödül: ${mal(P, g.mal)}, altın, deneyim`)));
  if (b) { const x = Btn("Ödülü al", "btn small primary", () => (ist(8, id), setTimeout(() => P.Open && P.Rebuild(), 120))); d.append(x.el); }
  return d;
};
SEKMELER.splice(1, 0, ["isler", "İşler"]);
ICERIK.isler = function () {
  const c = this.s.Self, B = this.body.el, h = syHal(c), no = gemiNo(c), d = gunHal(c), l = gunIsleri(c);
  this.note.text = h.b ? `${sayi(h.b)} gemi batırdın` : "";
  if (h.h) B.append(el("div", "bk-r on", Icon("harita_eski", "bk-ri").el, el("div", "", el("b", "", "Hazine haritası"), el("span", "", `Kırmızı işaret ${BOLGELER.find((b) => b.id === h.h[0]).ad} haritasında`))));
  this.body.Add(Text("Bugünün işleri", "section"));
  l.forEach((x, i) => {
    const q = GUNISI[x], v = d[1][i], al = d[2] & (1 << i), b = v >= q.n, r = el("div", "bk-r" + (al ? " tamam" : b ? " on" : ""), Icon({ batir: "arrow", balik: "bl_levrek", sandik: "depo", ada: "skull", suru: "olta", yuk: "dn_bez" }[q.t], "bk-ri").el, el("div", "", el("b", "", q.ad(q.n)), el("span", "bk-mal", al ? "Ödülü aldın" : el("u", b ? "" : "yok", `${v}/${q.n}`), al ? "" : ", Yoldaş Özü, Kadim Kristal, altın")));
    if (b && !al) r.append(Btn("Al", "btn small primary", () => (ist(8, "g" + i), setTimeout(() => this.Open && this.Rebuild(), 120))).el);
    B.append(r);
  });
  for (const b of BOLGELER) {
    const S = SU[b.id], gv = gorevi(c, b.id), acik = no >= b.gemi && c.Level >= b.sv, t = Text(b.ad, "section"), hb = el("button", "sy-kh", `Keşif ${kesifSay(c, b.id)}/${S.ada.length + (S.isaret?.length ?? 0)}`);
    hb.type = "button";
    hb.addEventListener("click", () => haritaAc(b.id));
    this.body.Add(t);
    t.el.append(hb);
    if (!acik) { this.body.Add(Text(no < b.gemi ? `${GEMILER[b.gemi].ad} ister` : `${b.sv}. seviyede açılır`, "text muted")); continue; }
    if (gv.g) B.append(isKart(this, b.id, gv));
    this.body.Add(Text(gv.g ? `${gv.i + 1}. iş, ${DGOREV[b.id].length} işten` : "Bu denizin bütün işlerini bitirdin", "text muted"));
  }
  if (!limanda(this) && !deniz.nav) this.foot.Add(limanaGit(this));
};

/* ================================================================ Dokunulacak yerler */
const yakin = (s) => {
  const p = s.SelfPos, n = nav(), id = nerede(s);
  if (id === "deniz" && n && !dumende()) {
    const y = dumenYeri(deniz.gemi);
    if (Math.hypot(p.X - DENIZ.x - y[0], p.Z - DENIZ.z - y[1]) < 1.7) return [() => ist(7, 1), "Dümene geç", "dn_dumen"];
  }
  if (deniz.ada && ADA[id]) {
    const a = ADA[id], y = a.y, u = (x, z) => Math.hypot(p.X - y.x - x, p.Z - y.z - z), b = y.daire[id === "ada_gizli" ? 1 : 3];
    if (deniz.ada.bey && !deniz.ada.sandik && u(b[0], b[1]) < 3.6) return [() => ist(14), "Sandığı aç", "depo"];
    if (a.is && !deniz.ada.is && u(a.is[1], a.is[2]) < 3.2) return [() => ist(13), a.is[0], "ors"];
    if (u(y.giris[0], y.giris[1] - y.daire[0][2] * 0.6) < 4.4) return [() => ist(12), "Gemiye dön", "gemi"];
  }
  return null;
};
yontem(E.GameRoot, "FindInteraction", function (eski) {
  eski();
  this.$dz = null;
  const s = this.Session;
  if (this.Panels.Open || this.Hud.$balik || s.Latest.Dead || this.interactKind === "npc" || (this.interactKind === "dn" && this.$dn)) return;
  if (dumende()) return void (this.interactKind = null);
  const y = yakin(s);
  if (y) (this.interactKind = "dz"), (this.interactId = 0), (this.$dz = y);
});
yontem(E.GameRoot, "Interact", function (eski) { return this.interactKind === "dz" && this.$dz ? this.$dz[0]() : eski(); });

/* ================================================================ Olaylar */
const W = E.World.prototype;
/* Sunucudaki dümen durumu ekrana geçer; güverteye iş çıkınca dümen bırakılır */
const kom0 = KOMUT.dnz;
KOMUT.dnz = function (p, k) { kom0.call(this, p, k); deniz.dumen = !!p.$dumen; };
yontem(E.World, "SeferBaslat", function (eski, p, o) {
  eski(p, o);
  const s = this.sinama;
  if (s?.tur !== "sefer" || !s.nav || s.nav.oto) return void (deniz.dumen = false);
  KOMUT.dnz.call(this, p, { N: 7, S: "1" });
});
yontem(E.World, "OlayBaslat", function (eski, p, s, tur) {
  eski(p, s, tur);
  if (s.nav && !s.nav.oto && ["korsan", "firtina", "dev"].includes(s.olay?.tur) && p.$dumen) (p.$dumen = deniz.dumen = false), (s.nav.dumen = 0);
});
yontem(E.World, "NoktaBak", function (eski, p, s, n, t) { // dümendeyken enkazın içinden geçmek yeter
  if (p.$dumen) for (const q of [...deniz.nokta]) if (q.tip === "enkaz" && Math.hypot(q.x - n.x, q.z - n.z) < 12 + GEMILER[s.gemi].L * 0.4) {
    deniz.nokta.splice(deniz.nokta.indexOf(q), 1);
    if (n.rota?.no === q.no) n.rota = null;
    this.SandikAl(p, s, { kat: 1.5 });
    this.DnzNokta(s, "enkaz");
  }
  const enk = p.$dumen ? deniz.nokta.filter((q) => q.tip === "enkaz") : [];
  if (enk.length) deniz.nokta = deniz.nokta.filter((q) => q.tip !== "enkaz");
  eski(p, s, n, t);
  if (enk.length) deniz.nokta.push(...enk);
});
const yerd = (x, z) => { const [a, b] = yerel(x, z); return [DENIZ.x + a, DENIZ.z + b]; };
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T !== "dnz") return eski(o);
  const h = this.hud, s = this.session, altin = new U.Color(1, 0.78, 0.36), [x, z] = yerd(o.X, o.Z), fx = this.fx, ses = (a, v = 0.7, p = 1) => this.sound.Play(a, v, 0, p), P = (y) => new U.Vector3(x, y, z);
  const uyar = (t) => { D.uyr.textContent = t; D.uyr.classList.remove("ac"); void D.uyr.offsetWidth; D.uyr.classList.add("ac"); };
  const uzak = Math.hypot(x - DENIZ.x, z - DENIZ.z);
  switch (o.S) {
    case "yaylim": this.rig.shake = Math.max(this.rig.shake ?? 0, 0.35); ses("swing", 1, 0.55); return void setTimeout(() => ses("swing", 0.8, 0.7), 120);
    case "atti": return void ses(o.Flag ? "skill" : "swing", Math.max(0.15, 0.8 - uzak / 160), o.Flag ? 0.5 : 0.62);
    case "su": { for (let i = 0; i < 9; i++) { const a = Math.random() * 6.28; fx.Drift(P(suYuk(x, z) + 0.2), new U.Vector3(Math.sin(a) * 1.4, 3.4 + Math.random() * 3, Math.cos(a) * 1.4), new U.Color(0.86, 0.94, 0.98, 0.75), 0.5 + Math.random() * 0.6, 0.9, false); } return; }
    case "vurdu": fx.Sparks(P(2.4), altin, 16, 7); for (let i = 0; i < 5; i++) fx.Drift(P(2 + Math.random()), new U.Vector3((Math.random() - 0.5) * 4, 2 + Math.random() * 3, (Math.random() - 0.5) * 4), new U.Color(1, 0.55, 0.2, 0.8), 0.7, 0.7, true); return void ses("break", 0.7, 0.75);
    case "yedi": this.rig.shake = Math.max(this.rig.shake ?? 0, 0.9); fx.Sparks(P(2), altin, 14, 6); return void ses("break", 0.9, 0.6);
    case "carpti": this.rig.shake = 1.4; ses("break", 1, 0.5); return void uyar("Karaya oturuyorduk!");
    case "mahmuz": this.rig.shake = 1.6; fx.Sparks(P(1.4), altin, 30, 9); ses("break", 1, 0.45); return void uyar("Mahmuz!");
    case "gordu": ses("horn", 0.8, 0.7); return void uyar(`${o.Name} üstüne geliyor`);
    case "batti": ses("break", 1, 0.4); h.Banner(`${o.Name} ${o.Flag ? "yenildi" : "battı"}`, "Yüzen sandıkları topla", 2.8); return void ses("levelup", 0.6, 0.9);
    case "sandik": return void ses("loot", 0.9, 1);
    case "kesif": h.Banner(o.Name, "Haritana işlendi", 2.8); return void ses("quest", 1, 1.05);
    case "gorev": h.Toast(`${o.Name} tamam. Ödülün Deniz, İşler'de`, true); return void ses("quest", 1, 1.2);
    case "gunis": h.Toast(`Günlük iş tamam: ${o.Name}`, true); return void ses("quest", 0.8, 1.2);
    case "odul": h.Toast(`${o.Name}: ödülünü aldın`, true); return void ses("loot", 1, 1);
    case "harita": h.Banner("Islak Harita", "Oltana bir şişe takıldı. Çantandan aç", 3.4); return void ses("quest", 1, 0.9);
    case "isaret": h.Banner("Kırmızı işaret", `${o.Name} haritana düştü`, 3.2); return void ses("quest", 1, 0.9);
    case "uc": return void uyar("Haritanın sonu, gemi geri dönüyor");
    case "vardi": return void h.Toast(o.Name ? `Vardın: ${o.Name}` : "Vardın", true);
    case "gecti": this.rig.Snap(0); perdeKisa(o.Name, "Yeni sulardasın"); return void ses("horn", 0.9, 0.8);
    case "kaptan": h.Toast(o.N ? "Dövüşte gemiyi kaptan yönetecek" : "Gemi yine sende", true); return;
    case "dumen": deniz.dumen = !!o.N; if (!o.N) this.rig.Snap(0), h.Toast("Güvertedesin. Olta atabilir, gezebilirsin", true); return;
    case "karada": this.rig.Snap(ADA[deniz.ada?.id]?.y.giris[2] ?? 0); perdeKisa(o.Name, "Gemin kıyıda bekliyor"); return void ses("horn", 0.7, 0.85);
    case "gemide": this.rig.Snap(0); return void perdeKisa(GEMILER[deniz.gemi].ad, "Demir alındı");
    case "adais": h.Banner(o.Name, "", 2.8); return void ses(o.X2 === "horn" ? "horn" : "quest", 1, 1);
    case "bekci": this.rig.shake = 1.2; h.Banner("Yaşlı Kabuk", "Kumun altından çıktı", 2.8); return void ses("horn", 1, 0.5);
    case "beyoldu": h.Banner(`${o.Name} yenildi`, "Sandığı aç", 3); return void ses("levelup", 1, 0.9);
    case "adasandik": h.Banner(o.N ? "Hazine senin" : "Sandık açıldı", o.N ? "Kayıp Ada'nın sırrı artık sende" : o.Name, 3); return void ses("loot", 1, 0.9);
  }
});
/* ---------- Başarımlar, sohbet ---------- */
const toplamKesif = (c) => Object.keys(syHal(c).k).reduce((a, id) => a + kesifSay(c, id), 0), biten = (c) => Object.values(syHal(c).g).reduce((a, [i]) => a + i, 0);
BASARIM.push(
  ["Korsan Avcısı", "Yirmi beş gemi batır", "arrow", (c) => syHal(c).b, 25, 20000, 15, "Korsan Avcısı"],
  ["Haritacı", "Denizlerde yirmi yer keşfet", "pusula", toplamKesif, 20, 40000, 20, "Haritacı"],
  ["Beş Denizin Efendisi", "Bütün deniz işlerini bitir", "dn_dumen", biten, 15, 400000, 60, "Beş Denizin Efendisi"],
  ["Kayıp Adanın Sırrı", "Haritayla gizli adayı bul", "harita_eski", (c) => syHal(c).a.ada_gizli?.[1] ?? 0, 1, 15000, 10, "Hazine Avcısı"],
);
const sec = (l) => l[Math.floor(Math.random() * l.length)];
KONU.push(
  () => ["Sisli Deniz'de bir metre önümü göremedim", sec(["Çanın sesini dinle", "Hayalet gemi çıktı mı karşına?", "Gözcü tut, o görür"])],
  () => ["Kara Yelken'i batırdık, bordadan dört ok yetmedi", sec(["Mahmuzla vurdun mu?", "Balistayı geliştir", "Uğurlu olsun kaptan"])],
  () => ["Oltama şişe takıldı, içinden harita çıktı", sec(["Kırmızı işaret nerede?", "Kayıp Ada o, yengeçlere dikkat", "Paylaşalım derim"])],
);
CEVAP.unshift([/dümen|yaylım|hayalet|kara yelken|ada(ya|da)|hazine haritası|geçit/, () => ["Dümeni al, gemiyi düşmana yan çevir, sonra yaylım. Kaptanın varsa ona da bırakabilirsin", "Altın ışık görev yeridir, mavi ışık öteki denizin geçidi", "Islak Harita denizde oltayla ya da batan gemilerin sandığından çıkar"]]);

/* ================================================================ Limanda ve adalarda yürüyüş engelin çevresinden dolaşır (2.7.2) */
const YON_ = 161, YRI = 80, izgaralar = new Map();
const izgara = (d, zone) => { // bir metrelik kareler, yer başına bir kez
  let g = izgaralar.get(d.id);
  if (g) return g;
  g = new Uint8Array(YON_ * YON_);
  for (let i = 0; i < YON_; i++) for (let j = 0; j < YON_; j++) { const x = d.x - YRI + i, z = d.z - YRI + j, q = zone.Resolve(V(x, z), 0.55); if (Math.hypot(q.X - x, q.Z - z) < 0.05) g[i * YON_ + j] = 1; }
  izgaralar.set(d.id, g);
  return g;
};
const dolasik = (d, zone, bas, son) => {
  const g = izgara(d, zone), N = YON_, kare = (p, r) => { let en = -1, u = r; const a = Math.round(p.X - d.x + YRI), b = Math.round(p.Z - d.z + YRI); for (let i = Math.max(0, a - r); i <= Math.min(N - 1, a + r); i++) for (let j = Math.max(0, b - r); j <= Math.min(N - 1, b + r); j++) if (g[i * N + j]) { const m = Math.hypot(i - (p.X - d.x + YRI), j - (p.Z - d.z + YRI)); if (m < u) (u = m), (en = i * N + j); } return en; };
  const gor = (a, b) => { const ax = (a / N) | 0, az = a % N, bx = (b / N) | 0, bz = b % N, n = Math.ceil(Math.hypot(bx - ax, bz - az) * 2); for (let i = 1; i < n; i++) { const x = ax + ((bx - ax) * i) / n, z = az + ((bz - az) * i) / n; if (!g[Math.floor(x) * N + Math.floor(z)] || !g[Math.ceil(x) * N + Math.ceil(z)] || !g[Math.floor(x) * N + Math.ceil(z)] || !g[Math.ceil(x) * N + Math.floor(z)]) return false; } return true; };
  const A = kare(bas, 4), B = kare(son, 5);
  if (A < 0 || B < 0) return null;
  if (gor(A, B)) return [];
  const G = new Float32Array(N * N).fill(1e9), O = new Int32Array(N * N).fill(-1), Q = [[0, A]], bx = (B / N) | 0, bz = B % N, h = (c) => Math.hypot(((c / N) | 0) - bx, (c % N) - bz);
  G[A] = 0;
  while (Q.length) { // ikili yığın
    const [, c] = Q[0], s = Q.pop();
    if (Q.length) { let i = 0; Q[0] = s; for (;;) { let k = 2 * i + 1; if (k >= Q.length) break; if (k + 1 < Q.length && Q[k + 1][0] < Q[k][0]) k++; if (Q[k][0] >= Q[i][0]) break; [Q[k], Q[i]] = [Q[i], Q[k]]; i = k; } }
    if (c === B) break;
    const x = (c / N) | 0, z = c % N;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      const X = x + a, Z = z + b, q = X * N + Z;
      if ((!a && !b) || X < 0 || Z < 0 || X >= N || Z >= N || !g[q] || !g[x * N + Z] || !g[X * N + z]) continue;
      const w = G[c] + (a && b ? 1.4142 : 1);
      if (w >= G[q] - 1e-4) continue;
      (G[q] = w), (O[q] = c);
      let i = Q.push([w + h(q), q]) - 1;
      while (i > 0) { const u = (i - 1) >> 1; if (Q[u][0] <= Q[i][0]) break; [Q[u], Q[i]] = [Q[i], Q[u]]; i = u; }
    }
  }
  if (O[B] < 0) return null;
  const yol = [];
  for (let c = B; c >= 0; c = O[c]) yol.unshift(c);
  const l = [];
  for (let i = 0; i < yol.length - 1; ) { let k = yol.length - 1; while (k > i + 1 && !gor(yol[i], yol[k])) k--; i = k; if (k < yol.length - 1) l.push(V(d.x - YRI + ((yol[k] / N) | 0), d.z - YRI + (yol[k] % N))); }
  return l;
};
/* ================================================================ Görev alırken, verirken ve konuşurken binekten inilir (2.7.3)
   bin N 9: in. Yürüyüşün son adımları yaya atılır; konuşma ya da sahne binekteyken açılırsa orada inilir. */
const bin0 = KOMUT.bin;
KOMUT.bin = function (p, k) {
  if (k.N === 9) return void (p.Binek && ((p.Binek = false), p.Touch()));
  const w = this.sinama;
  /* Geminin üstünde binek olmaz; adada olur */
  if (w?.tur === "sefer" && !w.ada && !p.Binek) return void (k.N === 2 || this.Fail(p, "Gemide bineğe binilmez."));
  return bin0.call(this, p, k);
};
const binekte = (o) => { const id = o.Session?.Latest?.SelfId; return !!((o.world?.Views.a.find((v) => v.Snap.Id === id)?.Snap.Flags ?? 0) & 4096); };
E.GameRoot.prototype.$binektenIn = function () { if (this.Session?.InWorld && binekte(this)) this.Session.Request("bin", 0, 9, ""); };
yontem(E.GameRoot, "FollowRoute", function (eski) {
  const r = this.route;
  if (r?.Count && this.routeNpc != null && performance.now() > (this.$inT ?? 0) && E.Vec2.Distance(r.a[r.Count - 1], this.Session.SelfPos) < 7.5 && binekte(this)) (this.$inT = performance.now() + 700), this.$binektenIn();
  eski();
  if (r && !this.route && takip.acik && !takip.yol) this.$binektenIn(); // görev yerine varınca da iner
});
yontem(E.Panels, "OpenNpc", function (eski, n) { oyun().$binektenIn(); eski(n); });

/* Rıhtımla kumsal dar bir yerden birleşir; o geçit bir kez aranır */
let bogaz = null;
const bogazBul = (d, zone) => {
  if (bogaz) return bogaz;
  const bos = (x, z) => { const q = zone.Resolve(V(d.x + x, d.z + z), 0.43); return Math.hypot(q.X - d.x - x, q.Z - d.z - z) < 0.02; };
  let en = 1e9;
  bogaz = [];
  for (let a = -14; a <= 4; a++) for (let b = -14; b <= 4; b++) {
    const u = Math.abs(a - b) * 2 + Math.abs(a + 5);
    if (u >= en) continue;
    let ok = true;
    for (let i = 0; i <= 24 && ok; i++) ok = bos(-43 - i * 0.25, a + ((b - a) * i) / 24);
    if (ok) (en = u), (bogaz = [V(d.x - 43, d.z + a), V(d.x - 49, d.z + b)]);
  }
  return bogaz;
};
window.eldoria.$bogaz = () => bogaz?.map((q) => [q.X, q.Z]);
yontem(E.GameRoot, "WalkTo", function (eski, hedef, npc) {
  eski(hedef, npc);
  const r = this.route, s = this.Session, d = r && r.Count ? diyar(s.SelfPos) : null;
  if (!d || (d.id !== "liman" && !d.ek?.kara)) return;
  const z = s.Data.Zone, ben = s.SelfPos, bati = (q) => q.X - d.x < -45.5, son = hedef; // motorun yolu engelde yarım kalabilir, asıl hedefe gidilir
  let l = null;
  if (d.id === "liman" && bati(ben) !== bati(son)) {
    const g = [...bogazBul(d, z)];
    if (bati(ben)) g.reverse();
    const a = g.length && dolasik(d, z, ben, g[0]), b = a && dolasik(d, z, g[1], son);
    if (b) l = [...a, ...g, ...b];
  } else l = dolasik(d, z, ben, son);
  if (!l) return;
  while (r.Count) r.RemoveAt(0);
  for (const q of [...l, son]) r.Add(q);
});

document.head.append(Object.assign(document.createElement("style"), { textContent: `
.dumende [data-n="actions"], .dumende [data-n="olta"], .dumende [data-n="interact"], .dumende .ek-cik, .dumende [data-n="tip"] { visibility: hidden !important; } .dumende [data-n="feed"] { opacity: .8; }
.seyir { position: absolute; inset: 0; pointer-events: none; z-index: 4; } .seyir > button { pointer-events: auto; } .sy-gec { position: absolute; left: 8px; top: 214px; display: flex; flex-direction: column; gap: 6px; z-index: 3; }
.sy-d { position: absolute; display: grid; place-items: center; width: 58px; height: 58px; padding: 0; border: 0; border-radius: 50%; color: #f2e4c2; font: 12.4px/1 'AlegreyaSans-ExtraBold', sans-serif; background: radial-gradient(circle at 50% 38%, #3b2f2a, #17110f 72%); box-shadow: 0 0 0 2px #0b0807, 0 0 0 3.5px #8a6a35, 0 3px 8px #000a; touch-action: none; }
.sy-d .sy-i { position: static; width: 60%; height: 60%; margin-top: -4px; background-size: contain; background-position: center; background-repeat: no-repeat; } .sy-d span { position: absolute; left: 50%; bottom: -15px; transform: translateX(-50%); white-space: nowrap; text-shadow: 0 1px 2px #000, 0 0 5px #000; } .sy-d:active { filter: brightness(1.3); transform: scale(.95); }
.sy-d.ates { right: 16px; bottom: 92px; width: 92px; height: 92px; background: radial-gradient(circle at 50% 40%, #7a2a1a, #2a0f0a 74%); font-size: 14px; } .sy-d.ates::before { content: ""; position: absolute; inset: 0; border-radius: 50%; background: conic-gradient(#000b var(--d, 0deg), transparent 0); } .sy-d.ates.hazir { box-shadow: 0 0 0 2px #0b0807, 0 0 0 4.5px #ffd36a, 0 0 22px #ff9a2ecc; } .sy-d.ates.yok { filter: saturate(.45) brightness(.75); }
.sy-d.yel { right: 122px; bottom: 96px; } .sy-d.hrt { right: 108px; bottom: 178px; } .sy-d.ktn { right: 28px; bottom: 206px; } .sy-d.inb { right: 186px; bottom: 150px; width: 50px; height: 50px; } .sy-d.ktn.on { box-shadow: 0 0 0 2px #0b0807, 0 0 0 4px #7fd08a; }
.sy-d.yel::after { content: ""; position: absolute; inset: -5px; border-radius: 50%; border: 3px solid transparent; } .sy-d.yel[data-k="1"]::after { border-left-color: #cfe9ff; } .sy-d.yel[data-k="2"]::after { border-color: #cfe9ff #cfe9ff transparent #cfe9ff; }
.sy-d.kucuk { position: relative; width: 46px; height: 46px; margin-bottom: 14px; pointer-events: auto; }
.sy-is { position: absolute; left: 50%; bottom: 292px; transform: translateX(-50%); min-height: 44px; padding: 8px 20px; border: 1px solid #ffdf9a; background: linear-gradient(180deg, #a8752a, #5f3a12); color: #fff3d2; font: 16.5px 'AlegreyaSans-ExtraBold', sans-serif; text-shadow: 0 1px 2px #000; box-shadow: 0 0 18px #ffb64a66, 0 3px 8px #000a; white-space: nowrap; } .sy-is.sade { border-color: #6d5636; background: #1a1315d9; box-shadow: none; font-size: 14px; }
.sy-dus { position: absolute; left: 50%; top: 116px; transform: translateX(-50%); width: 196px; text-align: center; } .sy-dus b { display: block; font: 15.5px 'AlegreyaSans-ExtraBold', sans-serif; color: #ffd0b8; text-shadow: 0 1px 3px #000; } .sy-dus.reis b { color: #ffc24a; } .sy-dus i { display: block; height: 9px; margin: 3px 0 2px; border: 1px solid #5c2d20; background: #0d0a0bcc; } .sy-dus u { display: block; height: 100%; background: linear-gradient(180deg, #f0714e, #97200f); } .sy-dus span { font-size: 12.6px; color: #e6dac2; text-shadow: 0 1px 2px #000; }
.sy-yol { position: absolute; left: 8px; top: 186px; padding: 3px 9px; font: 13.6px 'AlegreyaSans-ExtraBold', sans-serif; color: #e9f3f7; text-shadow: 0 1px 2px #000; background: #120e10b8; white-space: nowrap; max-width: 150px; overflow: hidden; text-overflow: ellipsis; }
.sy-uyari { position: absolute; left: 0; right: 0; top: 168px; text-align: center; font: 19px 'AlegreyaSans-ExtraBold', sans-serif; color: #ffb48c; text-shadow: 0 1px 3px #000, 0 0 12px #000; opacity: 0; } .sy-uyari.ac { animation: syu 2.6s ease; } @keyframes syu { 0% { opacity: 0; transform: translateY(6px); } 12%, 70% { opacity: 1; transform: none; } 100% { opacity: 0; } }
.sy-radar { position: absolute; inset: 0; width: 100%; height: 100%; }
.landscape .sy-d.ates { right: 22px; bottom: 26px; } .landscape .sy-d.yel { right: 132px; bottom: 28px; } .landscape .sy-d.hrt { right: 122px; bottom: 108px; } .landscape .sy-d.ktn { right: 58px; bottom: 140px; } .landscape .sy-d.inb { right: 204px; bottom: 84px; } .landscape .sy-is { bottom: 86px; } .landscape .sy-dus { top: 30px; } .landscape .sy-uyari { top: 84px; } .landscape .sy-gec { left: 156px; top: 156px; flex-direction: row; gap: 14px; } .landscape .sy-yol { left: calc(env(safe-area-inset-left, 0px) + 8px); top: 198px; } .gemide [data-n="binek"] { display: none !important; } @media (orientation: portrait) { .dumende .soz div { max-width: 178px; } }
.sy-deniz { display: flex; gap: 5px; margin: 0 0 8px; overflow-x: auto; scrollbar-width: none; } .sy-deniz::-webkit-scrollbar { display: none; } .sy-deniz button { flex: none; padding: 7px 11px; border: 1px solid #3f3024; background: #161013; color: #d9caa8; font: 14px 'AlegreyaSans-ExtraBold', sans-serif; } .sy-deniz .on { border-color: #ffd98a; background: linear-gradient(180deg, #3a2c1a, #1a1316); color: #ffe7b4; }
.sy-harita { display: block; width: 100%; aspect-ratio: 1; box-shadow: 0 0 0 1px #5b4529, 0 4px 14px #000a; } .landscape .sy-harita { max-width: 320px; margin: 0 auto; }
.sy-kh { margin-left: auto; padding: 4px 10px; border: 1px solid #5b4529; background: #1a1316; color: #ffd98a; font: 13px 'AlegreyaSans-ExtraBold', sans-serif; letter-spacing: 0; text-transform: none; }` }));
