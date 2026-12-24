// ELDORIA 1.16.0: hikâyenin ekrandaki yüzü. Sahneleri açar, izleri ve eşyaları koyar, yolu gösterir, Hikâyem penceresini çizer.
import { yontem, V, Text, Btn, Icon, Show, oyun } from "./yenilikler.js";
import { PENCERE, MENU_EK } from "./yasam.js";
import { diyar, havaTazele } from "./diyar.js";
import { A } from "./sade.js";
import { KONU } from "./oyuncular.js";
import { takip } from "./takip.js";
import { HIKAYE, SV, SONEN_GECE, SINIF, YADIGAR, hikaye, hikayeBitti, yeri, nokta, ustaYeri, uzk, kisiId, GORUNUS, havaKur, odada, parcalar, ISIK, ILERI } from "./hikaye.js";
import { sahne, sahneOynat, secimSor, perdeAc, sonra } from "./sahne.js";
const { U, E, R, assets } = window.eldoria;
const T = R.THREE, GR = E.GameRoot.prototype;
const an = () => U.Time.unscaledTime;
const testte = location.hash.startsWith("#test");
const vk = (a) => V(a[0], a[1]);

/* ---------- Yazı: yer tutucular ve satırlar ---------- */
const EK = { fire: ["Korhisar", "Korhisar'da", "Korhisar'a", "Korhisar'ın"], ice: ["Karakule", "Karakule'de", "Karakule'ye", "Karakule'nin"], shadow: ["Sisorman", "Sisorman'da", "Sisorman'a", "Sisorman'ın"] };
export const doldur = (c, t) => t.replaceAll("{ad}", c.Name).replace(/\{(S|Sde|Sye|Snin)\}/g, (_, k) => EK[c.Faction.Id][["S", "Sde", "Sye", "Snin"].indexOf(k)]);
const satirla = (c, s, l) =>
  l.map((t) => {
    if (t.startsWith("- ")) return { kim: "", yazi: doldur(c, t.slice(2)) };
    const i = t.indexOf(": "), kim = t.slice(0, i), k = HIKAYE[s].kisi[kim];
    return { kim, ad: kim === "ben" ? c.Name : k[0], unvan: kim === "ben" ? "" : k[1] ?? "", yazi: doldur(c, t.slice(i + 2)) };
  });

/* ---------- Durum ---------- */
const BOS = { anahtar: "", oturum: null, devam: 0, sonra: 0, dalga: null, son: 0, duyuru: new Set(), dekor: [], isik: [], fener: [], leke: [], kur: 0, bakilan: -1, alev: 0, hedef: null, soz: 0 };
const D = { ...BOS };
export const oyku = D;
const izli = () => takip.izle === "hk";
const Y3 = (x, z) => oyun().Data.Zone.Height(x, z);
/* Sahnede arkada görünen yer */
const BAK = [[0, 11.2, 2.4], [0, 12.2, 2], [0, 9.4, 1.4], [0, 4.6, 1.6], [0, 12, 1.4], [0, 8.4, 2]];

/** Kişinin ekrandaki yeri */
const bulucu = (s, q) => (kim) => {
  if (kim === "ben") {
    const v = oyun().world.Find(s.PlayerId ?? s.Latest.SelfId), p = v?.transform.position;
    return { x: p?.x ?? s.SelfPos.X, z: p?.z ?? s.SelfPos.Z, yaw: s.Latest.Yaw };
  }
  if (!HIKAYE[q.s].kisi[kim]?.[2]) return null;
  const id = kisiId(q.s, kim);
  const v = oyun().world.Views.a.find((x) => x.Snap.Kind === 2 && s.Data.Npcs.a[x.Snap.Def].Id.startsWith(id));
  return v ? { x: v.Pos.X, z: v.Pos.Z, yaw: v.Yaw, boy: GORUNUS[kim]?.[0] ?? 1 } : null;
};
const oynat = (s, q, satir, son, ek = {}) => {
  const f = s.Self.Faction.Index, y = yeri(q), b = y?.oda !== undefined ? BAK[y.oda] : null, o = b ? nokta(f, y, b) : y ? nokta(f, y, [0, 5]) : ustaYeri(f), bul = bulucu(s, q);
  const ilk = satir.find((x) => x.ad && x.kim !== "ben" && bul(x.kim))?.kim;
  sahne.kisiler = () => (ilk ? { a: bul(ilk) } : {});
  s.Request("hki", 0, 5, ilk ?? "");
  oyun().StopRoute();
  sahneOynat({ satir, bul, bak: { x: o[0], z: o[1] }, son: () => (s.Request("hki", 0, 6, ""), son?.()), ...ek });
};

/* ---------- Yolculuk: kararıp öykü yerinde açılır ---------- */
const sur = () => takip.acik && izli() && (D.devam ||= an() + 0.1);
const yolculuk = (o, s, q, oda) => {
  if (s.Latest.InCombat && !odada(s.SelfPos)) return void (D.devam = an() + 1.2);
  const c = s.Self;
  if (oda) {
    const h = q.bolum[2][yeri(q).i];
    perdeAc(h.ad, h.alt, () => s.Request("hki", 0, 2, ""), sur);
  } else perdeAc(doldur(c, "{S}"), "Bugün", () => s.Request("hki", 0, 3, ""), sur, 0.9);
};

/* ---------- Adım değişince ---------- */
const temizle = () => {
  for (const g of D.dekor) U.Object.Destroy(g.o);
  for (const m of D.isik) R.scene.remove(m), m.geometry.dispose(), m.material.dispose();
  for (const m of D.fener) R.scene.remove(m), m.geometry.dispose(), m.material.dispose();
  for (const m of D.leke ?? []) R.scene.remove(m), m.geometry.dispose(), m.material.map.dispose(), m.material.dispose();
  D.dekor = [];
  D.isik = [];
  D.fener = [];
  D.leke = [];
};
/* Yerdeki izler: tuvale çizilir, zemine serilir */
const LEKE = {
  ayak_izi(c) {
    const ayak = (x, y, b, sol, r) => {
      c.save();
      c.translate(x, y);
      c.rotate(r);
      c.scale(sol ? -b : b, b);
      c.beginPath();
      c.ellipse(0, 13, 7.5, 9, 0, 0, 7);
      c.ellipse(-1.6, -6, 10, 13, 0.12, 0, 7);
      for (const [a, e, z] of [[-8, -23, 4.2], [-1.5, -25.5, 3.3], [4, -24.5, 3], [8.4, -21.5, 2.7], [11.6, -17, 2.4]]) c.moveTo(a + z, e), c.arc(a, e, z, 0, 7);
      c.fill();
      c.restore();
    };
    [[96, 1], [186, 1.18], [268, 0.86], [352, 1.05], [428, 0.94]].forEach(([x, b], i) => { for (let j = 0; j < 7; j++) ayak(x + (j % 2 ? 13 : -13) * b + Math.sin(i * 7 + j) * 4, 478 - j * 70 * b - (i % 3) * 16, b * 0.92, j % 2 === 0, Math.sin(i * 3 + j * 2) * 0.13); });
  },
  pence_izi(c) {
    c.save();
    c.translate(256, 300);
    c.beginPath();
    c.moveTo(-92, 40);
    c.bezierCurveTo(-96, -30, -40, -74, 4, -72);
    c.bezierCurveTo(56, -70, 98, -20, 92, 46);
    c.bezierCurveTo(60, 92, 26, 62, 0, 74);
    c.bezierCurveTo(-30, 62, -62, 92, -92, 40);
    for (const [x, y, r] of [[-104, -92, -0.42], [-38, -146, -0.12], [104, -92, 0.42]]) {
      c.moveTo(x + 30, y);
      c.ellipse(x, y, 30, 44, r, 0, 7);
      const ux = x + Math.sin(r) * 62, uy = y - Math.cos(r) * 62;
      c.moveTo(ux - 9, uy);
      c.lineTo(ux + Math.sin(r) * 44, uy - Math.cos(r) * 44);
      c.lineTo(ux + 9, uy);
    }
    c.fill();
    c.restore();
  },
};
const lekeKoy = (ad, k, boy, no) => {
  const cv = Object.assign(document.createElement("canvas"), { width: 512, height: 512 }), c = cv.getContext("2d"), g = new T.PlaneGeometry(boy, boy, 10, 10);
  c.shadowColor = "rgba(236,226,206,.55)";
  c.shadowBlur = 5;
  c.shadowOffsetX = c.shadowOffsetY = 3;
  c.fillStyle = "rgba(20,13,8,.86)";
  LEKE[ad](c);
  g.rotateX(-Math.PI / 2);
  const a = g.attributes.position, y0 = Y3(k[0], k[1]);
  for (let i = 0; i < a.count; i++) a.setY(i, Y3(k[0] - a.getX(i), k[1] + a.getZ(i)) - y0 + 0.035);
  const m = new T.Mesh(g, new T.MeshLambertMaterial({ map: Object.assign(new T.CanvasTexture(cv), { colorSpace: T.SRGBColorSpace, anisotropy: 4 }), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
  m.position.set(-k[0], y0, k[1]);
  m.rotation.y = Math.PI;
  m.userData.no = no;
  m.renderOrder = 2;
  R.scene.add(m);
  D.leke.push(m);
};
const esya = (m, k, don, boy, no = -1, sonuk = false) => {
  const o = assets.spawn(m, oyun().transform);
  o.transform.position = new U.Vector3(k[0], Y3(k[0], k[1]), k[1]);
  o.transform.rotation = U.Quaternion.Euler(0, don, 0);
  o.transform.localScale = new U.Vector3(boy, boy, boy);
  const g = { o, no, k, sonuk, isikli: [] };
  if (no >= 0) (o.$o ?? o.gameObject.$o).traverse((x) => { if (x.isMesh && x.material?.isMeshBasicMaterial) g.isikli.push(x); });
  D.dekor.push(g);
  return g;
};
const PARLA = () => new T.ShaderMaterial({
  transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false, uniforms: { uT: { value: 0 } },
  vertexShader: "varying vec2 vU; varying float vK; void main(){ vU = uv; vec4 p = modelViewMatrix * vec4( position, 1. ); vec3 n = normalize( normalMatrix * normal ); vK = abs( dot( n, normalize( p.xyz ) ) ); gl_Position = projectionMatrix * p; }",
  fragmentShader: "uniform float uT; varying vec2 vU; varying float vK; void main(){ float a = pow( max( 1. - vU.y, 0. ), 1.6 ) * smoothstep( 0., .16, vU.y ) * pow( max( vK, 0. ), 1.7 ) * ( .78 + .22 * sin( uT * 2.4 ) ); gl_FragColor = vec4( vec3( 1., .72, .32 ) * a * .7, 1. ); }",
});
const isikKoy = (k, no) => {
  const m = new T.Mesh(new T.CylinderGeometry(0.34, 0.5, 2.5, 26, 1, true), PARLA());
  m.position.set(-k[0], Y3(k[0], k[1]) + 1.2, k[1]);
  m.userData.no = no;
  m.renderOrder = 6;
  R.scene.add(m);
  D.isik.push(m);
};
/* Yanık kenarlı, el yazılı sayfa */
let sayfaDokusu;
const sayfaResmi = () => {
  if (sayfaDokusu) return sayfaDokusu;
  const cv = Object.assign(document.createElement("canvas"), { width: 300, height: 404 }), c = cv.getContext("2d");
  let t = 7;
  const r = () => ((t = Math.imul(t ^ (t >>> 15), 2246822519) + 2654435769), ((t ^ (t >>> 13)) >>> 0) / 4294967296);
  const kenar = (ic) => {
    c.beginPath();
    for (let i = 0; i <= 90; i++) {
      const q = (i / 90) * 4, k = Math.floor(q) % 4, u = q - Math.floor(q), z = ic + 5 * Math.sin(i * 1.7) + 4 * Math.sin(i * 0.61 + 2) + (k === 1 ? 16 * Math.exp(-((u - 0.75) ** 2) * 18) : 0) + (k === 2 ? 30 * Math.exp(-((u - 0.2) ** 2) * 14) : 0);
      const [x, y] = [[u * 300, z], [300 - z, u * 404], [300 - u * 300, 404 - z], [z, 404 - u * 404]][k];
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.closePath();
  };
  kenar(9), (c.fillStyle = "#1a0f08"), c.fill();
  kenar(15), (c.fillStyle = "#6b4522"), c.fill();
  kenar(21), (c.fillStyle = "#d9c48f"), c.fill();
  c.save();
  c.clip();
  for (let i = 0; i < 60; i++) (c.fillStyle = `rgba(${r() < 0.5 ? "120,82,40" : "246,232,190"},${0.05 + r() * 0.08})`), c.beginPath(), c.ellipse(r() * 300, r() * 404, 10 + r() * 46, 8 + r() * 30, r() * 3, 0, 7), c.fill();
  c.strokeStyle = "#2a1a10";
  c.lineCap = "round";
  for (let y = 62, s = 0; y < 330; y += 27, s++) {
    let x = 44 + r() * 6;
    const son = s === 9 ? 130 : 246 + r() * 16;
    while (x < son) {
      const n = 2 + Math.floor(r() * 5);
      c.lineWidth = 2.1 + r() * 1.3;
      c.beginPath();
      c.moveTo(x, y);
      for (let j = 0; j < n; j++) {
        const h = r() < 0.24 ? 15 : r() < 0.2 ? -9 : 7;
        c.bezierCurveTo(x + 1, y - h, x + 5, y - h, x + 5.4, y - 2);
        c.quadraticCurveTo(x + 6, y + 1.6, x + 8.4, y - 1);
        x += 8.2;
      }
      c.stroke();
      x += 8 + r() * 5;
    }
  }
  c.restore();
  return (sayfaDokusu = Object.assign(new T.CanvasTexture(cv), { colorSpace: T.SRGBColorSpace, anisotropy: 4 }));
};
const kagitKoy = (k, no) => {
  const m = new T.Mesh(new T.PlaneGeometry(0.46, 0.62), new T.MeshLambertMaterial({ map: sayfaResmi(), emissive: 0x2c2214, transparent: true, alphaTest: 0.35, side: T.DoubleSide }));
  m.position.set(-k[0], Y3(k[0], k[1]) + 1.1, k[1]);
  Object.assign(m.userData, { no, kagit: true });
  R.scene.add(m);
  D.isik.push(m);
};
const kur = (s, q) => {
  temizle();
  D.hedef = null;
  D.dalga = null;
  if (!q.adim || !q.acik) return;
  const f = s.Self.Faction.Index, y = yeri(q), x = q.adim, don = y?.y?.ev ? f * 120 : 0;
  if (y) for (let i = y.i; i <= q.a; i++) for (const [m, dx, dz, r, b] of q.bolum[2][i].dekor ?? []) esya(m, nokta(f, y, [dx, dz]), r + don, b);
  (x.t === "iz" || x.t === "ayin" ? x.nokta : []).forEach(([k, , , model], i) => {
    const p = nokta(f, y, k);
    if (x.mangal || x.isik) esya("brazier", p, 0, x.isik ? 0.5 : 0.85, i, true);
    else if (LEKE[model]) lekeKoy(model, p, model === "ayak_izi" ? 2.5 : 1.5, i);
    else if (model === "oklu_agac") esya("dead_tree", p, i * 70 + don, 1, i), (esya("sapli_ok", p, 0, 1.1, i).ok = true);
    else if (model) esya(model, p, i * 70 + don, model === "loot_tas" || model === "loot_bag" ? 1.3 : 1, i);
    if (x.kagit) kagitKoy(p, i);
    else isikKoy(p, i);
  });
};
const tazele = (q) => {
  const x = q.adim, l = x?.t === "iz" || x?.t === "ayin";
  let sira = -1;
  if (l) for (let i = 0; i < x.nokta.length && sira < 0; i++) if (!(q.n & (1 << i))) sira = i;
  for (const g of D.dekor) if (g.sonuk) for (const m of g.isikli) m.visible = !!(q.n & (1 << g.no));
  for (const m of D.isik) m.visible = !!(m.userData.kagit && sahne.acik && m.userData.no === D.bakilan) || !!(l && (!sahne.acik || m.userData.kagit) && !(q.n & (1 << m.userData.no)) && (!x.sira || m.userData.no === sira));
};

/* ---------- Hedef: şimdi nereye? ---------- */
/** { k: nokta, no: iz sırası, ad } */
const hedefi = (s, q) => {
  if (!q.adim || !q.acik) return null;
  const f = s.Self.Faction.Index, x = q.adim, y = yeri(q), ben = s.SelfPos;
  if (x.t === "usta") return odada(ben) ? null : { k: ustaYeri(f), ad: HIKAYE[q.s].kisi.usta[0], usta: true };
  if (y?.oda !== undefined && !odada(ben)) return null;
  if (x.t === "iz" || (x.t === "ayin" && q.n !== (1 << x.nokta.length) - 1)) {
    let en = null, u = 1e9;
    for (let i = 0; i < x.nokta.length; i++) {
      if (q.n & (1 << i)) continue;
      const k = nokta(f, y, x.nokta[i][0]), m = x.sira ? 0 : uzk(ben, k);
      if (m < u) (u = m), (en = { k, no: i, ad: x.nokta[i][1] });
      if (x.sira) break;
    }
    return en;
  }
  if (x.t === "sessiz") return { k: nokta(f, y, x.nokta[Math.min(q.n, x.nokta.length - 1)]), ad: "Siper", siper: true };
  if (x.t === "gir") return null;
  return y ? { k: nokta(f, y), ad: "" } : null;
};
const incele = (s, q, i) => s.Request("hki", 0, 10 + i, q.anahtar);
const etiket = (c, q) => {
  const x = q.adim, h = HIKAYE[q.s];
  if (!q.acik) return `${SV[q.b]}. seviyede sürecek`;
  switch (x.t) {
    case "usta": return q.a ? `${h.kisi.usta[0]} seni bekliyor` : `${h.kisi.usta[0]} ile konuş`;
    case "gir": return `${x.ad} seni bekliyor`;
    case "sahne": return "Dinle";
    case "secim": return "Kararını ver";
    case "iz": { const n = [...Array(x.nokta.length).keys()].filter((i) => q.n & (1 << i)).length; return doldur(c, x.yazi) + (x.nokta.length > 1 ? `  ${n}/${x.nokta.length}` : "") + (D.son > an() ? `  ${Math.ceil(D.son - an())} sn` : ""); }
    case "ayin": if (q.n !== (1 << x.nokta.length) - 1) { const n = [...Array(x.nokta.length).keys()].filter((i) => q.n & (1 << i)).length; return `${x.yazi}  ${n}/${x.nokta.length}`; } return x.son + (D.dalga && D.dalga[1] > 1 ? `  ${D.dalga[0]}/${D.dalga[1]}` : "");
    case "sessiz": return `${x.yazi}  ${q.n}/${x.nokta.length}`;
    default: return doldur(c, x.yazi) + (D.dalga && D.dalga[1] > 1 ? `  ${D.dalga[0]}/${D.dalga[1]}` : "");
  }
};

/* ---------- Yol: göreve git ---------- */
GR.$hikayeGit = function () {
  const s = this.Session;
  if (!s?.InWorld || s.Latest.Dead || sahne.acik || sahne.perde) return;
  const q = hikaye(s.Self), ben = s.SelfPos;
  if (this.Panels.Open) this.Panels.Close();
  if (!q.bolum) return void this.Hud.Toast("Hikâyen tamamlandı", true);
  if (!q.acik) return void this.Hud.Toast(`Hikâyen ${SV[q.b]}. seviyede sürecek`, false);
  if (this.Hud.$sinama || (diyar(ben)?.ek && !odada(ben) && diyar(ben).id !== "liman")) return void this.Hud.Toast("Önce buradaki mücadeleyi bitir", false);
  this.StopRoute();
  Object.assign(takip, { izle: "hk", acik: true, av: false, git: 0, yol: null, teslim: null, bos: an(), sonYer: null, is: () => this.$hikayeGit() });
  D.devam = 0;
  const f = s.Self.Faction.Index, y = yeri(q), x = q.adim;
  if (x.t === "usta") return odada(ben) ? yolculuk(this, s, q, false) : this.WalkTo(vk(ustaYeri(f)), kisiId(q.s, "usta"));
  if (x.t === "gir" || (y?.oda !== undefined && !odada(ben))) return yolculuk(this, s, q, true);
  const h = hedefi(s, q);
  if (!h) return;
  if (x.t === "sessiz") return; // siperden sipere yürüyüşü her karede yonet() verir
  if (h.no !== undefined && uzk(ben, h.k) < 2.2) return incele(s, q, h.no);
  const dovus = x.t === "savas" || x.t === "duello" || (x.t === "ayin" && h.no === undefined);
  if (dovus && uzk(ben, h.k) < 7) return void (s.Latest.AutoHunt || s.Request("auto", 0, 1, ""));
  this.WalkTo(vk(h.k), null);
  if (takip.yol) return;
  this.routeAct = "hk";
  if (this.route == null) this.Arrive("hk");
};
yontem(E.GameRoot, "Arrive", function (eski, is) {
  if (is !== "hk") return eski(is);
  const s = this.Session, q = hikaye(s.Self), h = hedefi(s, q);
  if (h?.no !== undefined && uzk(s.SelfPos, h.k) < 4.4) incele(s, q, h.no);
  else if (h && !h.usta) D.devam = an() + 0.35;
});
yontem(E.GameRoot, "WalkToGoal", function (eski) {
  if (!izli() || !hikaye(this.Session.Self).acik) return eski();
  if (this.route != null || takip.yol) return this.StopRoute(), Object.assign(takip, { acik: false, yol: null, git: 0 }), void this.Hud.Toast("Durdun", true);
  this.$hikayeGit();
});
/* Ekrandaki görev kutusu hikâyeyi de izleyebilir */
const SANAL = Object.assign(new E.QuestDef(), { Index: -1, Id: "hk", Name: "", Giver: "", TurnIn: "", Text: "", Done: "", ObjectiveType: "hk", Target: "", Label: "", Next: "", Count: 1, Items: [] });
yontem(E.Character, "Tracked", function (eski, veri, yeni) {
  if (izli() && oyun()?.Session?.Self === this) {
    if (hikaye(this).acik) return (yeni.v = false), SANAL;
    takip.izle = "";
  }
  return eski(veri, yeni);
});
yontem(E.GameRoot, "Goal", function (eski, t) {
  const s = this.Session;
  if (!s?.InWorld || !izli() || !hikaye(s.Self).acik) return eski(t);
  t.v = null;
  const h = hedefi(s, hikaye(s.Self));
  return h ? vk(h.k) : null;
});
yontem(E.Hud, "Track", function (eski, s) {
  eski(s);
  if (!izli() || !hikaye(s.Self).acik) return;
  const q = hikaye(s.Self);
  this.trackTitle.text = q.bolum[0];
  this.trackText.text = etiket(s.Self, q);
  Show(this.trackHint, false);
});

/* ---------- Elle inceleme düğmesi ---------- */
yontem(E.GameRoot, "FindInteraction", function (eski) {
  eski();
  const s = this.Session, q = hikaye(s.Self);
  if (this.interactKind === "npc" && this.interactNpc.Role === "hikaye" && !this.interactNpc.Id.endsWith("_usta")) this.interactKind = null;
  if (this.Panels.Open || !q.adim || !q.acik) return;
  const h = hedefi(s, q);
  if (h?.no !== undefined && uzk(s.SelfPos, h.k) < 2.7) (this.interactKind = "hk"), (this.interactId = h.no);
});
yontem(E.GameRoot, "Interact", function (eski) {
  if (this.interactKind !== "hk") return eski();
  incele(this.Session, hikaye(this.Session.Self), this.interactId);
});
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  /* Dalga, süre ve izlenen iş değişince görev kutusu hemen yenilensin */
  if (an() > (this.$hkTz ?? 0) || this.$hkIz !== izli()) (this.$hkTz = an() + 0.3), (izli() || this.$hkIz !== izli()) && this.Track(s), (this.$hkIz = izli());
  if (oyun().interactKind === "hk") {
    const q = hikaye(s.Self), x = q.adim;
    a[4] = `${x?.nokta?.[oyun().interactId]?.[1] ?? ""}: ${(x?.fiil ?? "İncele").toLocaleLowerCase("tr")}`;
    a[5] = "defter";
  }
  eski(s, ...a);
});

/* ---------- Ustayla konuşma ---------- */
yontem(E.Panels, "OpenNpc", function (eski, n) {
  if (n.Role !== "hikaye") return eski(n);
  const s = this.s, c = s.Self, q = hikaye(c), h = HIKAYE[q.s];
  if (sahne.acik || sahne.perde || !n.Id.endsWith("_usta")) return;
  if (q.adim?.t === "usta" && q.acik) {
    const x = q.adim, ilk = !q.b && !q.a && !c.Ek.hk?.g;
    const l = [...(ilk ? h.giris : []), ...(x.a ? (q.karar === 2 ? x.b : x.a) : []), ...x.s];
    if (ilk) s.Request("hki", 0, 4, "");
    return oynat(s, q, satirla(c, q.s, l), () => s.Request("hki", 0, 1, q.anahtar));
  }
  const soz = q.bolum && !q.acik ? [`usta: Sıradaki iş ağır, {ad}. ${SV[q.b]}. seviyeye gelince yine uğra.`] : [h.soz[D.soz++ % h.soz.length]];
  oynat(s, q, satirla(c, q.s, soz), null);
});

/* ---------- Yönetmen ---------- */
const golgeVer = (o, s) => {
  /* Öykü kişilerinin boyu ve rengi */
  for (const v of o.world.Views.a) {
    if (v.Snap.Kind !== 2) continue;
    const id = s.Data.Npcs.a[v.Snap.Def].Id;
    if (!id.startsWith("hk_")) continue;
    const g = GORUNUS[id.split("_")[2]], e = o.world.Find(v.Snap.Id);
    if (!g || !e || e.$hk === id) continue;
    e.$hk = id;
    e.Setup(g[0], -1, g[1] ? new U.Color(...g[1]) : U.Color.white);
  }
};
const nobetIsigi = (o, s) => {
  const l = o.world.Views.a.filter((v) => v.Snap.Kind === 1 && s.Data.Monsters.a[v.Snap.Def].Id === "hk_nobet");
  while (D.fener.length < l.length) {
    const m = new T.Mesh(new T.CircleGeometry(1, 40), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, vertexShader: "varying vec2 vU; void main(){ vU = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }", fragmentShader: "varying vec2 vU; void main(){ float r = length( vU ); float a = smoothstep( 1., .7, r ) * ( .26 - .10 * r ) + smoothstep( .05, .0, abs( r - .95 ) ) * .30; gl_FragColor = vec4( vec3( 1., .60, .22 ) * a * .8, 1. ); }" }));
    m.rotation.x = -Math.PI / 2;
    m.renderOrder = 4;
    R.scene.add(m);
    D.fener.push(m);
  }
  D.fener.forEach((m, i) => {
    const v = l[i];
    m.visible = !!v;
    if (!v) return;
    const a = (v.Yaw * Math.PI) / 180, x = v.Pos.X + Math.sin(a) * ILERI, z = v.Pos.Z + Math.cos(a) * ILERI;
    m.position.set(-x, Y3(x, z) + 0.09, z);
    m.scale.setScalar(ISIK);
  });
  return l;
};
/** Siperden sipere: ışık yoldan uzaktayken koş, değilse bekle */
const gizliYuru = (o, s, q, l) => {
  const h = hedefi(s, q), b = s.SelfPos;
  if (!h || o.route != null || s.Latest.Dead) return;
  const u = uzk(b, h.k), hiz = Math.max(3, s.Latest.Speed), n = Math.ceil(u / 0.9);
  for (let i = 0; i <= n; i++) {
    const t = ((i / n) * u) / hiz, x = b.X + ((h.k[0] - b.X) * i) / n, z = b.Z + ((h.k[1] - b.Z) * i) / n;
    for (const v of l) {
      const a = (v.Yaw * Math.PI) / 180, yurur = v.Snap.Anim === 1 ? 1.55 * t : 0;
      if (Math.hypot(x - v.Pos.X - Math.sin(a) * (ILERI + yurur), z - v.Pos.Z - Math.cos(a) * (ILERI + yurur)) < ISIK + 0.7) return;
    }
  }
  o.WalkTo(vk(h.k), null);
};
const yonet = (o, s) => {
  const n = an(), c = s.Self, q = hikaye(c), L = s.Latest;
  if (D.oturum !== s) {
    temizle();
    Object.assign(D, BOS, { oturum: s, duyuru: new Set(), dekor: [], isik: [], fener: [], leke: [], sonra: n + 1.2 });
    if (!testte && hikaye(c).h && !c.Ek.hk?.g && c.Level === 1 && !c.Completed.Count) D.giris = true;
  }
  const a = q.anahtar + (q.acik ? "" : "-");
  if (a !== D.anahtar) {
    const ayni = D.anahtar && D.anahtar.split(".")[0] === a.split(".")[0];
    D.anahtar = a;
    D.son = 0;
    /* Son ize bakılırken eşyası yerinde dursun: yeni adım sahne kapanınca kurulur */
    if (D.dekor.some((g) => g.no >= 0) || D.leke.length || D.isik.length) D.kur = n + 0.4;
    else kur(s, q);
    tazele(q);
    D.n = q.n;
    if (ayni && izli() && takip.acik && A.takip) D.devam = n + 0.45;
    else if (!ayni && izli()) Object.assign(takip, { acik: false }, q.acik ? {} : { izle: "" });
  } else if (D.n !== q.n) {
    D.n = q.n;
    tazele(q);
    if (izli() && takip.acik && A.takip) D.devam = n + 0.5;
  }
  if (D.kur && n >= D.kur && !sahne.acik && !sahne.perde) (D.kur = 0), kur(s, q), tazele(q);
  golgeVer(o, s);
  const fenerci = nobetIsigi(o, s);
  /* Yanan raflar */
  const sonraki = q.bolum?.[2][q.a + 1], yanik = q.adim?.yanik ? q.adim : sonraki?.yanik && sahne.acik && sahne.i >= 3 ? sonraki : null;
  if (yanik && n > D.alev && odada(s.SelfPos)) {
    D.alev = n + 0.13;
    yanik.nokta.forEach(([, , , , k], i) => {
      if (yanik === q.adim && q.n & (1 << i)) return;
      const p = nokta(c.Faction.Index, yeri(q), k);
      window.eldoria.efekt?.alevler(-p[0] + (Math.random() - 0.5) * 1.6, p[1] + (Math.random() - 0.5) * 0.6, 0.5, 2, 1.7, { om: 0.9, hiz: 1.2 });
    });
  }
  if (D.sahnede !== sahne.acik) (D.sahnede = sahne.acik), !sahne.acik && (D.bakilan = -1), tazele(q);
  for (const m of D.isik) {
    if (m.userData.kagit && sahne.acik && m.userData.no === D.bakilan && sahne.cekim) (m.rotation.y = (-sahne.cekim.yaw * Math.PI) / 180 + 0.24), (m.rotation.x = 0.03 * Math.sin(n * 1.3)), (m.position.y = Y3(-m.position.x, m.position.z) + 1.16 + 0.02 * Math.sin(n * 1.6));
    else if (m.userData.kagit) (m.rotation.y = n * 0.9 + m.userData.no), (m.rotation.x = 0.25 * Math.sin(n * 1.7 + m.userData.no)), (m.position.y = Y3(-m.position.x, m.position.z) + 1.1 + 0.12 * Math.sin(n * 2 + m.userData.no));
    else m.material.uniforms.uT.value = n % 1000;
  }
  if (sahne.acik || sahne.perde || L.Dead || n < D.sonra) return;
  if (D.giris) {
    D.giris = false;
    s.Request("hki", 0, 4, "");
    const h = HIKAYE[q.s];
    return oynat(s, q, satirla(c, q.s, h.giris), null);
  }
  if (!q.adim || !q.acik) return;
  /* Yeni bölüm haberi */
  if (!q.a && !q.n && !D.duyuru.has(q.b) && !o.Panels.Open && !L.InCombat && !o.Hud.$sinama && n > o.Hud.bannerUntil + 1.5 && !(c.Level === 2 && q.b === 0 && c.Quests.Count === 0 && c.Completed.Count < 2)) {
    D.duyuru.add(q.b);
    o.Hud.Banner(q.b ? "Hikâyen sürüyor" : "Senin hikâyen", `${HIKAYE[q.s].ad}, ${q.b + 1}. bölüm: ${q.bolum[0]}`, 4);
  }
  if (o.Panels.Open) return;
  const f = c.Faction.Index, y = yeri(q), x = q.adim, orta = y ? nokta(f, y) : null, burada = y?.oda !== undefined ? odada(s.SelfPos) && uzk(s.SelfPos, orta) < 24 : orta && uzk(s.SelfPos, orta) < 18;
  if (x.t === "sahne" && burada) return oynat(s, q, satirla(c, q.s, x.s), () => s.Request("hki", 0, 1, q.anahtar));
  if (x.t === "git" && orta && uzk(s.SelfPos, orta) < 4.8 && (!x.k || Object.keys(x.k).every((k) => bulucu(s, q)(k)))) return oynat(s, q, satirla(c, q.s, x.s), () => s.Request("hki", 0, 1, q.anahtar));
  if (x.t === "secim" && burada) {
    const h = HIKAYE[q.s], bul = bulucu(s, q), b = y?.oda !== undefined ? nokta(f, y, BAK[y.oda]) : orta;
    s.Request("hki", 0, 5, "");
    sahne.kisiler = () => ({});
    return secimSor({ baslik: "Bu kararı bir kez vereceksin", sec: h.secim, bul, bak: { x: b[0], z: b[1] }, son: (i) => (s.Request("hki", 0, 6, ""), s.Request("hki", 0, 21 + i, q.anahtar)) });
  }
  if (x.t === "sessiz" && izli() && takip.acik) gizliYuru(o, s, q, fenerci);
  if (D.devam && n > D.devam) {
    D.devam = 0;
    if (izli() && takip.acik && o.route == null) o.$hikayeGit();
  }
};
yontem(E.GameRoot, "Update", function (eski) {
  eski();
  const s = this.Session;
  if (s?.InWorld) yonet(this, s), isaretle(this, s);
  else if (D.oturum) temizle(), (D.oturum = null), (D.anahtar = "");
});
yontem(E.WorldRenderer, "Park", (eski, v) => {
  if (!U.$dead(v)) v.$hk = undefined;
  eski(v);
});

/* ---------- Sohbet ---------- */
const sec = (l) => l[Math.floor(Math.random() * l.length)];
KONU.push(
  () => ["Dün gece Kartal Geçidi'ne çıktım, kapının önünde hâlâ kandil yanıyor"],
  () => ["Boz Dede'nin çayından içen oldu mu?", sec(["İçtim, iki gün uyuyamadım", "Demli dediği o değilmiş", "Yanında ekmek de verdi"])],
  () => ["Kendi hikâyesini bitiren var mı?", sec(["Beşinci bölümdeyim, anlatmayın", "Bitirdim, kararımı da değiştirmem", "Son bölümde durup düşündüm biraz"])],
  () => ["Üç kuş, tek yuva damgasını gören başka kim var?", sec(["Kalkanımın içinde vardı", "Bende eski bir yayın kabzasında", "Ne demek olduğunu bilen yok"])],
  () => ["Nöbetçinin fenerine basınca baştan başlıyorsun, siperde bekle, sırtını dönünce koş"],
);

/* ---------- Haberler ---------- */
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (!/^hk[bcdgklsyz]$/.test(o.T)) return eski(o);
  const s = this.session, c = s.Self, q = hikaye(c), yer = () => this.fx.Ground(V(o.X, o.Z));
  switch (o.T) {
    case "hky":
      if (o.N >= 0) havaKur(o.N, o.Flag);
      havaTazele();
      this.hud.lastRegion = s.Data.Zone.RegionName(V(o.X, o.Z)); // yerin adı kararan ekranda zaten yazdı
      this.rig.Snap(s.Latest.Yaw);
      return void this.sound.Play("horn", 0.35, 0, 0.62);
    case "hkb": {
      const [ad, ikon] = YADIGAR[q.s];
      this.hud.Banner("Bölüm tamamlandı", HIKAYE[q.s].bolum[o.N][0], 4);
      this.fx.Column(yer(), new U.Color(1, 0.78, 0.36));
      this.sound.Play("levelup", 0.9, 0, 0.85);
      return void this.hud.Toast(o.N === 5 ? `${YADIGAR[q.s][3 + (q.karar || 1)][0]}: ${ad} tamamlandı` : o.N ? `${ad} güçlendi` : `Yadigâr kazandın: ${ad}`, true);
    }
    case "hkd": {
      const d = s.Data.Monsters.a.find((m) => m.Name === o.S && m.Id.startsWith("hk_"));
      this.sound.Play("horn", 0.7, 0, 0.8);
      return void this.hud.Banner(o.S, d?.Title || "Kendinle yüz yüzesin", 3.2);
    }
    case "hkw": return void (D.dalga = [o.N, o.Flag]);
    case "hks": return void (D.son = an() + o.Dur);
    case "hkl": return void altyazi(this.hud, o.S);
    case "hkg":
      this.fx.Ring(yer(), o.S === "siper" ? new U.Color(0.5, 0.9, 0.7) : new U.Color(1, 0.4, 0.2), 0.3, 1.6, 0.6);
      this.sound.Play(o.S === "siper" ? "step" : "growl", 0.6, 0, o.S === "siper" ? 1 : 1.3);
      if (o.S === "yaka") this.rig.Snap(s.Latest.Yaw), this.hud.Toast("Işığa bastın, siperden yeniden dene", false), oyun().StopRoute();
      return;
    case "hkc": case "hkz": {
      const m = /^([a-z]+)(\d)\.(\d+)$/.exec(o.S), x = m && HIKAYE[m[1]].bolum[+m[2]][2][+m[3]];
      if (!x) return;
      if (o.T === "hkc") return oynat(s, q, satirla(c, q.s, x.son), null);
      const [, ad, yazi] = x.nokta[o.N], p = nokta(c.Faction.Index, yeri({ ...q, b: +m[2], a: +m[3], bolum: HIKAYE[m[1]].bolum[+m[2]] }), x.nokta[o.N][0]);
      this.sound.Play(x.mangal || x.isik || x.yanik ? "fire" : "quest", 0.6, 0, x.yanik ? 1.5 : 1.1);
      if (x.mangal || x.isik) this.fx.Sparks(new U.Vector3(p[0], Y3(p[0], p[1]) + 0.9, p[1]), new U.Color(1, 0.6, 0.2), 10, 2);
      if (x.kisa) return void this.hud.Toast(doldur(c, yazi), true);
      const yr = yeri({ ...q, b: +m[2], a: +m[3], bolum: HIKAYE[m[1]].bolum[+m[2]] }), g = x.nokta[o.N][4], w = !g ? p : Array.isArray(x.nokta[o.N][0]) ? nokta(c.Faction.Index, yr, g) : [p[0] + g[0], p[1] + g[1]];
      D.bakilan = o.N;
      for (const e of D.dekor) if (e.ok && e.no === o.N) e.o.transform.rotation = U.Quaternion.Euler(0, (Math.atan2(p[0] - s.SelfPos.X, p[1] - s.SelfPos.Z) * 180) / Math.PI + 168, 0);
      return oynat(s, q, [{ kim: "", ad, unvan: "", yazi: doldur(c, yazi), nokta: { x: w[0], z: w[1], h: g?.[2] ?? (x.kagit ? 1.14 : 0.45), d: g?.[3] ?? (x.kagit ? 1.75 : undefined) } }], null);
    }
    case "hkk":
      this.fx.Column(yer(), o.S === "mavi" ? new U.Color(0.4, 0.7, 1) : o.S === "nine" ? new U.Color(0.5, 1, 1) : new U.Color(1, 0.8, 0.4));
      if (o.S === "nine") this.hud.Toast("Davuldan bir ses: \"Dik dur!\"", true);
      if (o.S === "kirk") this.hud.Toast("Kırklar yanında duruyor", true);
      return;
  }
});
const altyazi = (hud, t) => {
  const e = (hud.$hkAlt ??= (() => { const d = document.createElement("div"); d.className = "hk-altyazi"; hud.root.Q("hud")?.el.append(d) ?? document.querySelector(".hud").append(d); return d; })()), i = t.indexOf(": ");
  e.replaceChildren(Object.assign(document.createElement("b"), { textContent: t.slice(0, i) }), " " + t.slice(i + 2));
  e.classList.add("acik");
  hud.$hkAltSon = an() + 3.6;
};

/* ---------- İşaret: hedefin üstünde küçük altın elmas ---------- */
const v3 = new T.Vector3();
const isaretle = (o, s) => {
  const hud = o.Hud, n = an();
  if (hud.$hkAltSon && n > hud.$hkAltSon) (hud.$hkAltSon = 0), hud.$hkAlt.classList.remove("acik");
  const e = hud.$hkIsaret;
  if (!e) return;
  const q = hikaye(s.Self), h = !sahne.acik && !o.Panels.Open && (izli() || q.a > 0) ? hedefi(s, q) : null, u = h ? uzk(s.SelfPos, h.k) : 99;
  let gor = !!h && u < 60 && !(h.no === undefined && !h.usta && !h.siper) && (izli() || u < 26);
  if (gor) {
    v3.set(-h.k[0], Y3(h.k[0], h.k[1]) + (h.usta ? 2.5 : h.siper ? 1.2 : 2.35) + 0.08 * Math.sin(n * 3), h.k[1]).project(R.camera);
    gor = v3.z < 1 && Math.abs(v3.x) < 1.05 && Math.abs(v3.y) < 1.05;
    if (gor) {
      e.style.left = (v3.x + 1) * 50 + "%";
      e.style.top = (1 - v3.y) * 50 + "%";
      const t = u < 14 ? h.ad : `${Math.round(u)} m`;
      if (hud.$hkT !== t) e.lastChild.textContent = hud.$hkT = t;
    }
  }
  if (hud.$hkGor !== gor) e.classList.toggle("acik", (hud.$hkGor = gor));
  /* Görev kutusunun altındaki tek satır: hikâyen bekliyor */
  const bekler = q.acik && !izli() && !hud.$sinama && !diyar(s.SelfPos)?.ek && !!A.gorev, y = bekler ? q.bolum[0] : "";
  if (hud.$hkSat !== y) {
    hud.$hkSat = y;
    hud.$hkSatir.classList.toggle("acik", bekler);
    if (y) hud.$hkSatir.lastChild.textContent = y;
  }
};
yontem(E.Hud, "$ctor", function (eski, kok) {
  eski(kok);
  const h = kok.el.querySelector(".hud"), i = document.createElement("div");
  i.className = "hk-isaret";
  i.append(document.createElement("i"), document.createElement("span"));
  h.prepend(i);
  const r = document.createElement("button");
  r.type = "button";
  r.className = "hk-satir";
  r.append(Icon("hikaye", "hk-satir-ikon").el, Object.assign(document.createElement("em"), { textContent: "Hikâyen" }), document.createElement("span"));
  r.addEventListener("click", () => oyun().$hikayeGit());
  h.querySelector(".tracker").after(r);
  Object.assign(this, { $hkIsaret: i, $hkSatir: r, $hkSat: "", $hkGor: false, $hkT: "", $hkAlt: null, $hkAltSon: 0 });
  return this;
});

/* ================================================================ Hikâyem penceresi */
const el = (t, c, ...i) => { const e = document.createElement(t); if (c) e.className = c; e.append(...i); return e; };
const sinifAd = (P, s) => P.s.Data.Class(s).Name;
const yadigarGucu = (c, s) => {
  const [ad, , yazi, , g1, g2] = YADIGAR[s], k = c.Ek.hk?.[s] ?? [0, 0, 0, 0];
  return { ad, n: k[0], yazi, son: k[0] >= 6 ? (k[3] === 2 ? g2 : g1) : null };
};
const carp = (yazi, n) => yazi.replace(/%(\d+(?:,\d+)?)/g, (_, x) => "%" + (parseFloat(x.replace(",", ".")) * n).toLocaleString("tr-TR", { maximumFractionDigits: 1 }));
PENCERE.hikaye = function () {
  const c = this.s.Self, q = hikaye(c), h = HIKAYE[q.s], B = this.body.el;
  if (!h) return;
  this.title.text = "Hikâyem";
  this.note.text = `${q.b}/6 bölüm`;
  if (this.$hkOku !== undefined && this.$hkOku < q.b) return okuma.call(this, c, q, h, this.$hkOku);
  this.$hkOku = undefined;
  const bas = el("div", "hk-kapak", el("div", "hk-kapak-ic", el("em", "", `${sinifAd(this, q.s)} hikâyesi`), el("b", "", h.ad)));
  bas.style.backgroundImage = `linear-gradient(180deg, rgba(10,7,9,.05) 0%, rgba(10,7,9,.35) 52%, rgba(10,7,9,.96) 96%), url("${new URL(`./assets/ui/hikaye_${q.s}.webp`, import.meta.url).href}")`;
  B.append(bas);
  if (q.bolum) {
    const d = Btn(q.acik ? (q.a ? "Devam et" : q.b ? "Yeni bölüme başla" : "Hikâyene başla") : `${SV[q.b]}. seviyede sürecek`, "btn primary hk-devam", () => (this.Close(), oyun().$hikayeGit()));
    d.SetEnabled(q.acik);
    B.append(d.el);
    if (q.acik) this.body.Add(Text(`${q.bolum[0]}: ${etiket(c, q)}`, "text muted hk-orta"));
  }
  this.body.Add(Text("Bölümler", "section"));
  h.bolum.forEach(([ad, ozet], i) => {
    const biten = i < q.b, simdi = i === q.b, yazi = biten ? doldur(c, Array.isArray(ozet) ? ozet[(q.karar || 1) - 1] : ozet) : simdi ? (q.acik ? etiket(c, q) : `${SV[i]}. seviyede açılır`) : `${SV[i]}. seviyede`;
    const r = el("button", "hk-bolum" + (biten ? " biten" : simdi ? " simdi" : " kapali"), el("i", "", biten ? "✓" : String(i + 1)), el("div", "", el("b", "", biten || simdi ? ad : "Kilitli bölüm"), el("span", "", yazi)));
    r.type = "button";
    if (biten) r.append(el("em", "", "Oku")), r.addEventListener("click", () => ((this.$hkOku = i), (this.body.scrollOffset = U.Vector2.zero.$c()), this.Rebuild()));
    else if (simdi && q.acik) r.addEventListener("click", () => (this.Close(), oyun().$hikayeGit()));
    else r.disabled = true;
    B.append(r);
  });
  const y = yadigarGucu(c, q.s);
  this.body.Add(Text("Yadigârın", "section"));
  const kart = el("div", "hk-yadigar" + (y.n ? "" : " kapali"), Icon("yad_" + q.s, "hk-yad-ikon").el, el("div", "", el("b", "", y.ad), el("span", "", y.n ? carp(y.yazi, y.n).replace(/^./, (x) => x.toLocaleUpperCase("tr")) : "İlk bölümü bitirince senin olur"), ...(y.son ? [el("span", "guc", `${y.son[0]}: ${y.son[1]}`)] : [])));
  B.append(kart);
  if (!y.son) this.body.Add(Text(`Her bölümde ${y.yazi} kazanır. Altıncı bölümde vereceğin karar ona bir güç daha katar.`, "text muted"));
  const p = parcalar(c);
  this.body.Add(Text(`Sönen Gece  ${p.length}/6`, "section"));
  this.body.Add(Text(p.length === 6 ? "Altı parça birleşti." : "Altı sınıfın hikâyesi aynı geceye bağlı. Bitirdiğin her hikâye o geceden bir parça getirir. Sınıfını eğitmenden değiştirebilirsin, ilerlemen saklanır.", "text muted"));
  const l = el("div", "hk-parcalar");
  for (const s of SINIF) l.append(el("div", "hk-parca" + (p.includes(s) ? "" : " kapali"), Icon("class_" + s, "hk-parca-ikon").el, el("div", "", el("b", "", p.includes(s) ? HIKAYE[s].parca[0] : sinifAd(this, s)), el("span", "", p.includes(s) ? HIKAYE[s].parca[1] : HIKAYE[s].ad))));
  B.append(l);
  if (p.length === 6) B.append(el("div", "hk-son", ...SONEN_GECE.map((t) => el("p", "", t))));
  this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
  this.foot.Add(Btn("Görevler", "btn", () => this.Go("quest")));
};
const okuma = function (c, q, h, b) {
  const B = this.body.el, [ad, , adimlar] = h.bolum[b];
  this.title.text = ad;
  this.note.text = `${b + 1}. bölüm`;
  const yaz = (l) => { for (const x of satirla(c, q.s, l)) B.append(x.ad ? el("p", "hk-soz" + (x.kim === "ben" ? " ben" : ""), el("b", "", x.ad), " " + x.yazi) : el("p", "hk-anlat", x.yazi)); };
  for (const a of adimlar) {
    if (a.t === "gir") B.append(el("h4", "hk-yer", a.ad, el("span", "", a.alt)));
    if (a.t === "secim") B.append(el("p", "hk-karar", `Kararın: ${h.secim[(q.karar || 1) - 1][0]}`));
    if (a.a) yaz(q.karar === 2 ? a.b : a.a);
    if (a.s) yaz(a.s);
    if (a.nokta && a.t !== "sessiz") for (const [, n, t] of a.nokta) B.append(el("p", "hk-iz", el("b", "", n), " " + doldur(c, t)));
    if (a.t === "savas" || a.t === "duello") B.append(el("p", "hk-dovus", doldur(c, a.yazi)));
    if (Array.isArray(a.son)) yaz(a.son);
  }
  this.foot.Add(Btn("Geri", "btn", () => ((this.$hkOku = undefined), (this.body.scrollOffset = U.Vector2.zero.$c()), this.Rebuild())));
  if (b + 1 < q.b) this.foot.Add(Btn("Sonraki bölüm", "btn primary", () => ((this.$hkOku = b + 1), (this.body.scrollOffset = U.Vector2.zero.$c()), this.Rebuild())));
};
yontem(E.Panels, "Begin", function (eski, t) {
  this.$hkOku = undefined;
  eski(t);
});
MENU_EK.push(["hikaye", "Hikâyem", "hikaye", (c) => { const q = hikaye(c); return q.acik && !q.a; }]);
/* Görevler penceresinin başında */
yontem(E.Panels, "Quests", function (eski) {
  eski();
  const c = this.s.Self, q = hikaye(c), h = HIKAYE[q.s], B = this.body.el;
  if (!q.bolum) return;
  const b = el("button", "grv hk-grv" + (izli() ? " izlenen" : "") + (q.acik ? "" : " kapali"), Icon("yad_" + q.s, "grv-ikon").el, el("div", "grv-ic", el("b", "", `${h.ad}: ${q.bolum[0]}`), el("span", "", etiket(c, q)), el("i", "", Object.assign(el("u"), { style: `width:${Math.round((q.a / q.bolum[2].length) * 100)}%` }))));
  b.type = "button";
  if (q.acik) b.append(el("em", "", q.a ? "Sürdür" : "Başla")), b.addEventListener("click", () => (this.Clicked?.(), oyun().$hikayeGit()));
  else b.addEventListener("click", () => this.Go("hikaye"));
  const bas = Text("Senin hikâyen", "section first").el;
  B.querySelector(".section.first")?.classList.remove("first");
  B.prepend(bas, b);
});

document.head.append(Object.assign(document.createElement("style"), { textContent: `
.hk-satir{display:none;align-items:center;gap:5px;max-width:212px;height:27px;margin-top:3px;padding:0 11px 0 4px;border:0;border-radius:2px;background:linear-gradient(90deg,#3a2410e0,#2a190c90 72%,#2a190c00);box-shadow:inset 2px 0 0 #ffce73;font:800 13px/27px 'AlegreyaSans-ExtraBold',sans-serif;color:#ffe3a8;text-shadow:0 1px 3px #000;white-space:nowrap;pointer-events:auto}
.hk-satir.acik{display:flex}.hk-satir em{font-style:normal;color:#ffce73}.hk-satir span{overflow:hidden;text-overflow:ellipsis;font-family:'AlegreyaSans-Medium',sans-serif;font-weight:500;color:#f0e2c8}
.hk-satir-ikon{width:21px;height:21px;background-size:contain;background-position:center;background-repeat:no-repeat;flex:0 0 auto}
.sinama:not(.hidden) ~ .hk-satir,.gorev-yok .hk-satir{display:none}
.hk-isaret{position:absolute;display:none;width:0;height:0;pointer-events:none;z-index:1}
.hk-isaret.acik{display:block}
.hk-isaret i{position:absolute;left:-8px;top:-16px;width:16px;height:16px;transform:rotate(45deg);border-radius:2px;background:linear-gradient(135deg,#fff3c4,#e2a13a 55%,#8c5412);box-shadow:0 0 0 1.5px #2a1606,0 0 10px #ffb84a99}
.hk-isaret span{position:absolute;left:-70px;width:140px;bottom:20px;text-align:center;font:800 13px/16px 'AlegreyaSans-ExtraBold',sans-serif;color:#ffe9bd;text-shadow:0 0 3px #000,0 1px 3px #000}
.hk-altyazi{position:absolute;left:50%;transform:translateX(-50%);top:30%;width:max-content;max-width:300px;padding:7px 15px;background:linear-gradient(90deg,#0000,#0a0607d0 14% 86%,#0000);font:500 17px/21px 'AlegreyaSans-Medium',sans-serif;color:#f6ead2;text-align:center;text-shadow:0 1px 3px #000;opacity:0;transition:opacity .25s;pointer-events:none;z-index:3}
.hk-altyazi.acik{opacity:1}.hk-altyazi b{color:#ffbe7a;font-family:'AlegreyaSans-ExtraBold',sans-serif}
.landscape .hk-altyazi{top:24%;max-width:420px}
.hk-kapak{position:relative;height:178px;margin:-2px 0 10px;background-size:cover;background-position:50% 42%;border-radius:2px;box-shadow:inset 0 0 0 1px #000,inset 0 0 0 2px #8a6334aa,0 2px 8px #000a}
.hk-kapak-ic{position:absolute;left:14px;right:14px;bottom:11px}
.hk-kapak em{display:block;font:800 13px/16px 'AlegreyaSans-ExtraBold',sans-serif;font-style:normal;color:#e9c27c}
.hk-kapak b{display:block;font:700 27px/32px 'Cinzel-Bold',serif;color:#ffe7b4;text-shadow:0 2px 7px #000}
.sol-ust .ek-cik{position:static;transform:none;margin-top:4px;align-self:flex-start;pointer-events:auto}
.hk-devam{display:flex;width:100%;margin:0 0 6px}.hk-parca div:not(.hk-parca-ikon),.hk-yadigar div:not(.hk-yad-ikon){flex:1 1 auto;min-width:0;white-space:normal}.hk-orta{text-align:center}
.hk-bolum{display:flex;align-items:center;gap:10px;width:100%;margin:0 0 6px;padding:8px 9px;border:0;border-radius:2px;background:linear-gradient(#2c2125,#150f12);box-shadow:inset 0 0 0 1px #000,inset 0 0 0 2px #6b4b2caa;text-align:left;color:inherit;font:inherit}
.hk-bolum i{flex:0 0 30px;height:30px;border-radius:50%;background:radial-gradient(circle at 50% 30%,#5b3d1c,#23140a 78%);box-shadow:0 0 0 1px #000,0 0 0 2px #a97c3e;font:700 14px/30px 'Cinzel-Bold',serif;font-style:normal;text-align:center;color:#ffdf9c}
.hk-bolum.simdi{background:linear-gradient(#4a3413,#22150a);box-shadow:inset 0 0 0 1px #000,inset 0 0 0 2px #ffd977,0 0 10px #ffb84a40}
.hk-bolum.kapali{opacity:.55}.hk-bolum div{flex:1 1 auto;min-width:0}
.hk-bolum b{display:block;font:800 16px/20px 'AlegreyaSans-ExtraBold',sans-serif;color:#ffe6b8}
.hk-bolum span{display:block;font:500 14px/18px 'AlegreyaSans-Medium',sans-serif;color:#cdbfa4}
.hk-bolum em{flex:0 0 auto;font:800 13px/16px 'AlegreyaSans-ExtraBold',sans-serif;font-style:normal;color:#e9c27c}
.hk-yadigar,.hk-parca{display:flex;align-items:center;gap:10px;margin:0 0 6px;padding:8px 9px;border-radius:2px;background:linear-gradient(#2c2125,#150f12);box-shadow:inset 0 0 0 1px #000,inset 0 0 0 2px #6b4b2caa}
.hk-yadigar.kapali,.hk-parca.kapali{filter:grayscale(.8);opacity:.62}
.hk-yad-ikon{flex:0 0 56px;height:56px;background-size:contain;background-position:center;background-repeat:no-repeat}
.hk-parca-ikon{flex:0 0 46px;width:46px;height:46px;box-shadow:0 0 0 1px #000,0 0 0 2px #8a6334;border-radius:50%;background-size:cover;background-position:center}
.hk-yadigar b,.hk-parca b{display:block;font:800 16px/20px 'AlegreyaSans-ExtraBold',sans-serif;color:#ffe6b8}
.hk-yadigar span,.hk-parca span{display:block;font:500 14px/18px 'AlegreyaSans-Medium',sans-serif;color:#cdbfa4}.hk-yadigar .guc{margin-top:3px;color:#9fe0a8}
.hk-son p{margin:0 4px 9px;font:500 16px/22px 'AlegreyaSans-Medium',sans-serif;color:#f3e4c2;text-align:center}
.hk-son{padding:12px 8px 4px;background:radial-gradient(closest-side,#3a240f,#0000)}
.hk-soz,.hk-anlat,.hk-iz,.hk-dovus,.hk-karar{margin:0 4px 9px;font:500 16px/22px 'AlegreyaSans-Medium',sans-serif;color:#efe4cd}
.hk-soz b,.hk-iz b{color:#ffd58c;font-family:'AlegreyaSans-ExtraBold',sans-serif;margin-right:3px}.hk-soz.ben b{color:#bcd6ff}
.hk-anlat{color:#b9aa8d}.hk-iz{padding-left:10px;box-shadow:inset 2px 0 0 #8a6334}
.hk-dovus{color:#e39a78;text-align:center}.hk-karar{padding:9px;text-align:center;color:#ffe3a8;background:#3a240f88;border-radius:2px}
.hk-yer{margin:14px 0 9px;font:700 18px/22px 'Cinzel-Bold',serif;color:#ffe0a0;text-align:center}.hk-yer span{display:block;font:500 14px/18px 'AlegreyaSans-Medium',sans-serif;color:#b8a688}
` }));
