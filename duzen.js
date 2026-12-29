// ELDORIA 1.19.0: sekmeli menü, yakın çekim konuşma, kanallı sohbet, toplu ödül alma.
import { yontem, sar, Text, Btn, Icon, oyun } from "./yenilikler.js";
import { PENCERE } from "./yasam.js";
import { kadro, hal, konusma } from "./oyuncular.js";
import { uyelik } from "./grup.js";
import { diyar } from "./diyar.js";
import { sahne } from "./sahne.js";
const { U, E } = window.eldoria;
const el = (tur, sinif, ...ic) => {
  const e = document.createElement(tur);
  if (sinif) e.className = sinif;
  e.append(...ic);
  return e;
};
const an = () => U.Time.unscaledTime;

/* ---------- Menü: dört sekme, alt çubukta zaten olanlar tekrar edilmez ---------- */
const ALTTA = new Set(["Çanta", "Karakter", "Görevler", "Sohbet", "Etkinlikler"]);
let sekme = 0;
const asilMenu = PENCERE.menu;
PENCERE.menu = function () {
  asilMenu.call(this);
  const B = this.body.el, bol = [];
  for (const k of [...B.children]) {
    if (k.classList.contains("section")) bol.push({ ad: k.textContent, bas: k, ic: [] });
    else bol[bol.length - 1]?.ic.push(k);
  }
  const saat = bol.pop();
  for (const b of bol) for (const kare of b.ic.flatMap((x) => [...x.querySelectorAll(".menu-kare")])) if (ALTTA.has(kare.textContent.trim())) kare.remove();
  const cubuk = el("div", "mn-sekme");
  const goster = () => {
    bol.forEach((b, i) => {
      b.bas.style.display = "none";
      for (const x of b.ic) x.style.display = i === sekme ? "" : "none";
      cubuk.children[i].classList.toggle("on", i === sekme);
    });
    for (const x of [saat.bas, ...saat.ic]) x.style.display = sekme === 0 ? "" : "none";
  };
  bol.forEach((b, i) => {
    const d = el("button", "mn-sekme-btn", b.ad);
    if (b.ic.some((x) => x.querySelector(".menu-kare.uyari"))) d.append(el("i"));
    d.addEventListener("click", () => {
      sekme = i;
      this.Clicked?.();
      B.scrollTop = 0;
      goster();
    });
    cubuk.append(d);
  });
  B.prepend(cubuk);
  goster();
};

/* ---------- Başarımlar: hepsini tek dokunuşla al ---------- */
const asilBasarim = PENCERE.basarim;
PENCERE.basarim = function () {
  asilBasarim.call(this);
  const al = [...this.body.el.querySelectorAll(".item-row .btn.primary")];
  if (al.length < 2) return;
  this.foot.Add(Btn(`Hepsini al (${al.length})`, "btn primary", () => {
    const l = al.slice();
    E.Hud.$sessizBas = l.length; // tek tek büyük yazı yerine bir özet
    for (const b of l) b.click();
  }));
};
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T !== "bas" || !E.Hud.$sessizBas) return eski(o);
  E.Hud.$sessizBas--;
  this.$basSay = (this.$basSay ?? 0) + 1;
  if (E.Hud.$sessizBas) return;
  this.fx.Column(this.fx.Ground(new E.Vec2().$ctor(o.X, o.Z)), new U.Color(1, 0.85, 0.4));
  this.hud.Banner(`${this.$basSay} başarım`, "Ödülleri çantanda", 3);
  this.sound.Play("levelup", 1, 0, 1.15);
  this.$basSay = 0;
});

/* ---------- Konuşma: kamera karşındakine yaklaşır, yazı altta durur ---------- */
const KONUSAN = new Set(["npc"]);
const YUZ = { trainer: "yuz_warrior", officer: "yuz_warrior", merchant: "pazar", smith: "ors", healer: "potion_hp" };
const gorevVar = (s, n) => s.Data.Quests.a.some((q) => (q.TurnIn === n.Id && s.Self.QuestReady(q)) || (q.Giver === n.Id && s.Self.CanAccept(s.Data, q)));
const kon = { yer: null };
const dik = () => U.Screen.height >= U.Screen.width;
yontem(E.Panels, "Rebuild", function (eski) {
  eski();
  const k = KONUSAN.has(this.kind) && !!this.s;
  this.panel.el.classList.toggle("konus", k);
  document.body.classList.toggle("konusuyor", k && dik());
  kon.yer = k ? this.s.Data.Zone.Npcs.a.filter((x) => x.NpcId === this.npc?.Id).sort((a, b) => E.Vec2.Distance(a.Pos, this.s.SelfPos) - E.Vec2.Distance(b.Pos, this.s.SelfPos))[0]?.Pos ?? null : null;
  if (!k) return;
  /* Köşede kapatma işareti var; altta yalnız işe yarayan düğmeler kalsın */
  const d = [...this.foot.el.querySelectorAll(".btn")];
  if (d.length > 1) d.find((x) => x.textContent.trim() === "Kapat")?.remove();
});
yontem(E.Panels, "Close", function (eski, ...a) {
  const r = eski(...a);
  this.panel.el.classList.remove("konus");
  document.body.classList.remove("konusuyor");
  kon.yer = null;
  return r;
});
/* Konuştuğun kişi sana döner */
yontem(E.LocalSession, "Collect", function (eski, l) {
  eski(l);
  const yer = kon.yer ? [{ x: kon.yer.X, z: kon.yer.Z }] : sahne.acik ? [...new Set(sahne.l.filter((q) => q.ad && q.kim && q.kim !== "ben").map((q) => q.kim))].map((k) => sahne.bul(k)).filter(Boolean) : [];
  if (sahne.acik && !kon.yer && yer[0]) { // kahraman da konuştuğu kişiye bakar
    const b = l.a.find((o) => o.Snap.Id === this.Latest.SelfId), y = yer[0], d = b ? Math.hypot(y.x - b.Pos.X, y.z - b.Pos.Z) : 0;
    if (d > 0.4 && d < 9) b.Yaw = (Math.atan2(y.x - b.Pos.X, y.z - b.Pos.Z) * 180) / Math.PI;
  }
  for (const y of yer) for (const o of l.a) if (o.Snap.Kind === 2 && Math.hypot(o.Pos.X - y.x, o.Pos.Z - y.z) < 0.3) o.Yaw = (Math.atan2(this.SelfPos.X - o.Pos.X, this.SelfPos.Z - o.Pos.Z) * 180) / Math.PI;
});
/* Görevi olmayan tüccarla demirci doğrudan işine bakar */
yontem(E.Panels, "OpenNpc", function (eski, n) {
  const dogru = { merchant: "shop", smith: "smith" }[n?.Role];
  if (!dogru || !this.s || gorevVar(this.s, n)) return eski(n);
  this.npc = n;
  this.Begin(dogru);
});
const V3 = (x, y, z) => new U.Vector3(x, y, z);
yontem(E.CameraRig, "Follow", function (eski, t, zone, hareket, dt) {
  const o = oyun(), P = o?.Panels, s = o?.Session;
  const yakin = P?.Open && P.kind === "npc" && s?.InWorld && kon.yer && !sahne.acik && dik() && Math.hypot(kon.yer.X - t.x, kon.yer.Z - t.z) < 9;
  this.$yak = U.Mathf.Lerp(this.$yak ?? 0, yakin ? 1 : 0, 1 - Math.exp(-(yakin ? 6.5 : 9) * dt));
  if (yakin) this.$yakYer = kon.yer;
  if (this.$yak < 0.01 || !this.$yakYer) return eski(t, zone, hareket, dt);
  eski(t, zone, V3(0, 0, 0), dt);
  /* Konuşanın yüzü üst yarıda kalsın: kamera kahramanın omzundan bakar */
  const y = this.$yakYer, zy = zone.Height(y.X, y.Z), yon = Math.atan2(t.x - y.X, t.z - y.Z) + 0.5, d = 3.15;
  const goz = V3(y.X + Math.sin(yon) * d, zy + 1.72, y.Z + Math.cos(yon) * d), bak = V3(y.X, zy + 0.86, y.Z);
  const k = this.$yak * this.$yak * (3 - 2 * this.$yak), p0 = this.transform.position, ileri = this.transform.forward;
  const p = U.Vector3.Lerp(p0, goz, k), b = U.Vector3.Lerp(U.Vector3.op_Addition(p0, U.Vector3.op_Multiply(ileri, 6)), bak, k);
  this.transform.SetPositionAndRotation(p, U.Quaternion.LookRotation(U.Vector3.op_Subtraction(b, p)));
  this.Camera.fieldOfView = U.Mathf.Lerp(this.Camera.fieldOfView, 50, k);
});

/* ---------- Sohbet: kanallar, renkli isimler, fısıltı ---------- */
export const KANAL = { genel: ["Genel", "#ffd98a"], krallik: ["Krallık", "#ff9a7a"], lonca: ["Lonca", "#8fe39a"], grup: ["Grup", "#8fc8ff"], ticaret: ["Ticaret", "#f0b45a"], fisilti: ["Fısıltı", "#d9a4ff"] };
const SANCAK = ["#ff9a7a", "#8fc4ff", "#c9a2ff"];
window.eldoria.$sohbetKanal = (k) => (D.kanal = k); // lonca penceresi kendi kanalını açar
const D = { kanal: "genel", log: [], kime: "", sira: 0 };
sar(E.ChatLine.prototype, "$c", function (eski) {
  const t = eski();
  t.$k = this.$k;
  return t;
});
const kimlik = (ad) => {
  const s = oyun()?.Session;
  if (ad === s?.Self.Name) return { ben: true, f: s.Self.Faction.Index, sv: s.Self.Level };
  const o = kadro(oyun().Data).find((x) => x.ad === ad);
  return o ? { f: o.f, sv: hal(o).sv, o } : null;
};
/* Yapay zekânın konusu hangi kanala düşer */
yontem(E.Panels, "AddChat", function (eski, n) {
  const x = { ad: n.From, m: n.Text, k: KANAL[n.$k] ? n.$k : "genel", no: D.sira++ };
  if (!this.Muted.Contains(n.From)) D.log.push(x);
  if (D.log.length > 120) D.log.shift();
  /* Pencere açıkken yalnız yeni satır eklenir: yazarken klavye kapanmaz */
  if (this.kind !== "chat" || !this.Open || !this.s || this.s.Online) return eski(n);
  if (!gorunur(x, this.s.Self.Name)) return;
  const B = this.body.el, altta = B.scrollHeight - B.scrollTop - B.clientHeight < 60;
  B.querySelector(".sh-bos")?.remove();
  B.append(satir(x, D.kanal));
  if (altta || n.From === this.s.Self.Name) B.scrollTop = 1e6;
});
const gorunur = (x, ben) => D.kanal === "genel" ? x.k !== "fisilti" : x.k === D.kanal && (x.k !== "fisilti" || x.ad === D.kime || x.ad === ben);
yontem(E.Hud, "Begin", function (eski, s) {
  D.log.length = 0;
  D.kime = "";
  eski(s);
});
yontem(E.LocalSession, "SendChat", function (eski, m) {
  if (this.Host) return eski(m);
  konusma.kanal = D.kanal;
  konusma.kime = D.kanal === "fisilti" ? D.kime : "";
  eski(m);
});
const satir = (x, burasi) => {
  const k = kimlik(x.ad), [kad, renk] = KANAL[x.k] ?? KANAL.genel;
  const d = el("div", "sh-satir" + (k?.ben ? " ben" : ""));
  if (x.k !== burasi) d.append(Object.assign(el("i", "sh-kanal", kad), { style: `color:${renk};border-color:${renk}66` }));
  const ad = Object.assign(el("button", "sh-ad", x.ad), { style: `color:${k ? SANCAK[k.f] : "#ffd98a"}` });
  if (k && !k.ben) ad.append(el("small", "", " Sv " + k.sv));
  if (k?.o) ad.addEventListener("click", () => window.eldoria.$profilAc?.(x.ad)); // profilinden mesaj yazılır, eklenir ya da engellenir
  d.append(ad, el("span", "sh-yazi", x.m));
  return d;
};
yontem(E.Panels, "Chat", function (eski) {
  eski();
  if (this.s.Online) return;
  const B = this.body.el, sus = B.querySelector(".sohbet-sus");
  const c = this.s.Self, var_ = { genel: 1, krallik: 1, ticaret: 1, lonca: !!c.Ek.l, grup: uyelik(c).length > 0, fisilti: !!D.kime };
  if (!var_[D.kanal]) D.kanal = "genel";
  const cubuk = el("div", "mn-sekme sh-sekme");
  for (const [k, [ad]] of Object.entries(KANAL)) {
    if (!var_[k]) continue;
    const b = el("button", "mn-sekme-btn" + (D.kanal === k ? " on" : ""), k === "fisilti" ? D.kime : ad);
    b.addEventListener("click", () => ((D.kanal = k), this.Clicked?.(), this.Rebuild()));
    cubuk.append(b);
  }
  const l = D.log.filter((x) => gorunur(x, c.Name)).slice(-60);
  const ust = el("div", "sh-ust", el("span", "", D.kanal === "fisilti" ? `${D.kime} ile aranızda` : "Profili için bir isme dokun"));
  if (sus) sus.className = "sh-sus", ust.append(sus);
  B.replaceChildren(cubuk, ust, ...l.map((x) => satir(x, D.kanal)));
  if (!l.length) B.append(el("p", "sh-bos", D.kanal === "genel" ? "Birazdan konuşmaya başlarlar. İlk selamı sen de verebilirsin." : D.kanal === "fisilti" ? `${D.kime} ile yalnız ikiniz konuşursunuz.` : `${KANAL[D.kanal][0]} kanalında henüz yazan yok.`));
  const g = this.foot.el.querySelector("input");
  if (g) g.placeholder = D.kanal === "fisilti" ? `${D.kime} için yaz` : `${KANAL[D.kanal][0]} kanalına yaz`;
  requestAnimationFrame(() => (B.scrollTop = 1e6));
});
/* Ekrandaki sohbet satırında da isimler kanal renginde */
sar(E.Hud.prototype, "$sozYaz", function (eski, yazi) {
  const S = this.$sade, n = S?.sozler.length ?? 0;
  eski(yazi);
  const son = S?.sozler[S.sozler.length - 1]?.d.querySelector("b"), x = D.log[D.log.length - 1];
  if (son && x) son.style.color = x.k === "genel" ? SANCAK[kimlik(x.ad)?.f] ?? "" : KANAL[x.k][1];
});

document.head.append(Object.assign(el("style"), { textContent: `
.mn-sekme{display:flex;gap:4px;margin:0 0 9px;position:sticky;top:0;z-index:3;padding:0 0 6px;background:#140e11}
.mn-sekme::before{content:"";position:absolute;left:0;right:0;bottom:100%;height:15px;background:#140e11}
.mn-sekme-btn{position:relative;flex:1 1 auto;min-width:0;height:38px;margin:0;padding:0 6px;border:0;border-radius:2px;background:linear-gradient(#33272b,#150f12);box-shadow:inset 0 0 0 1px #000,inset 0 0 0 2px #6b4b2caa;font:14.5px/38px 'AlegreyaSans-ExtraBold',sans-serif;color:#cdbb99;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mn-sekme-btn.on{background:linear-gradient(#a8742e,#5a3412);box-shadow:inset 0 0 0 1px #000,inset 0 0 0 2px #ffd98a;color:#fff6dc}
.mn-sekme-btn i{position:absolute;right:5px;top:5px;width:9px;height:9px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ff9a7a,#c21f10 65%);box-shadow:0 0 0 1px #000}
.menu-izgara{grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
.menu-kare{height:96px}.menu-kare-ikon{width:54px;height:54px}.menu-kare-ad{font-size:14px}
.landscape .menu-izgara{grid-template-columns:repeat(5,minmax(0,1fr))}

/* Konuşma */
.portrait .veil.konus{background:linear-gradient(#0000 38%,#080405b0 64%,#080405e8);align-items:stretch;justify-content:flex-end}
.portrait .konus .card{position:absolute;left:8px;right:8px;top:auto;bottom:8px;width:auto;height:auto;max-height:56%;margin:0;overflow:visible;animation:knAc .22s both}
@keyframes knAc{from{opacity:0;transform:translateY(18px)}}
.konusuyor :is(.sol-ust,.levhalar,[data-n=world-layer],[data-n=frame],[data-n=map-box],[data-n=btn-settings],[data-n=banner],[data-n=toast],[data-n=binek],[data-n=feed],[data-n=actions],[data-n=stick],.soz){visibility:hidden}
.portrait .konus .card-body{flex:0 1 auto;min-height:0;max-height:none}
.portrait .konus .card-body>.Label.text{font-size:16.5px;line-height:1.34}
.portrait .konus .card-body>.section{margin-top:9px}

/* Sohbet */
.sh-sekme .mn-sekme-btn{height:33px;line-height:33px;font-size:13px}
.sh-satir{margin:0 0 6px;padding:5px 8px;font:500 15px/20px 'AlegreyaSans-Medium',sans-serif;color:#eadfca;background:#ffffff08;border-left:2px solid #ffffff18;overflow-wrap:anywhere}
.sh-satir.ben{background:#d6a24a1f;border-color:#d6a24a}
.sh-kanal{display:inline-block;margin:0 6px 0 0;padding:0 5px;border:1px solid;border-radius:2px;font:normal 11px/15px 'AlegreyaSans-ExtraBold',sans-serif;vertical-align:1px}
.sh-ad{display:inline;margin:0 6px 0 0;padding:0;border:0;background:none;font:400 15px/20px 'AlegreyaSans-ExtraBold',sans-serif}
.sh-ad small{font:500 11.5px/1 'AlegreyaSans-Medium',sans-serif;color:#a99c84}
.sh-bos{margin:18px 8px;text-align:center;font:500 15px/20px 'AlegreyaSans-Medium',sans-serif;color:#b3a389}
.sh-ust{display:flex;align-items:center;justify-content:space-between;margin:-2px 2px 7px;font:500 13px/22px 'AlegreyaSans-Medium',sans-serif;color:#a99c84}
.sh-sus{margin:0;padding:0 0 0 14px;border:0;background:none;font:500 13px/22px 'AlegreyaSans-ExtraBold',sans-serif;color:#e0b868}
.card:has(.sh-sekme)>.foot,.card:has(.sh-sekme) [data-n=panel-foot]{flex-wrap:nowrap;align-items:center;gap:8px}
.card:has(.sh-sekme) [data-n=panel-foot] .input{margin:0!important;min-width:0}
` }));

/* ---------- Türkçe adlar ---------- */
const oncekiHazirla = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  oncekiHazirla(metin);
  metin["Data/classes"] = metin["Data/classes"].replaceAll("Berserker", "Kıyıcı").replaceAll("Elementalist", "Element Ustası");
};
