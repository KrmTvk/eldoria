// ELDORIA 1.19.0: kendiliğinden yedek. Her günün son kaydı telefonun ayrı bir deposunda durur, silinen kayıt oradan geri gelir; istenirse dosya olarak dışarı da çıkar.
import { yontem, Text, Btn, Box } from "./yenilikler.js";
import { kodla, coz } from "./tasima.js";
const { U, E } = window.eldoria;
const GUN = 7, GERI = "eldoria.geri", DIS = "eldoria.disyedek";
const oku = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const yaz = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} };
/* Yedekten dönüş: sayfa yenilenir, kayıt oyun başlamadan yerine konur (oyunun kendi kaydı üstüne yazamaz) */
try {
  const g = JSON.parse(oku(GERI) ?? "null");
  if (g?.k?.startsWith("dosya:") && g.j) yaz(g.k + ".yedek", oku(g.k)), yaz(g.k, g.j);
} catch {}
yaz(GERI, null);

/* ---------- Depo ---------- */
let depo = null;
const ac = () => (depo ??= new Promise((ok, red) => {
  const q = indexedDB.open("eldoria", 1);
  q.onupgradeneeded = () => q.result.createObjectStore("yedek", { keyPath: "id" });
  q.onsuccess = () => ok(q.result);
  q.onerror = () => red(q.error);
}).catch((e) => ((depo = null), Promise.reject(e))));
const is = async (kip, fn) => {
  const d = await ac();
  return new Promise((ok, red) => {
    const t = d.transaction("yedek", kip), r = fn(t.objectStore("yedek"));
    t.oncomplete = () => ok(r?.result);
    t.onerror = t.onabort = () => red(t.error);
  });
};
const gunNo = (t = Date.now()) => Math.floor((t - new Date(t).getTimezoneOffset() * 60000) / 864e5);
export const yedekler = async () => ((await is("readonly", (s) => s.getAll())) ?? []).sort((a, b) => b.t - a.t);
/** on: "" günlük, "x" bir kaydın üstüne yazılmadan önceki hâli */
export const yedekAl = async (json, on = "") => {
  try {
    const c = JSON.parse(json);
    if (!c?.name && !c?.Name) return;
    const t = Date.now();
    await is("readwrite", (s) => s.put({ id: on ? on + t : "g" + gunNo(t), t, ad: c.name ?? c.Name, sv: c.level ?? c.Level ?? 1, json }));
    const l = await yedekler(), at = [...l.filter((y) => y.id[0] === "g").slice(GUN), ...l.filter((y) => y.id[0] !== "g").slice(3)];
    if (at.length) await is("readwrite", (s) => at.forEach((y) => s.delete(y.id)));
  } catch {}
};
const S = { son: 0, sv: 0 };
yontem(E.GameRoot, "SaveOffline", function (eski) {
  eski();
  const c = this.Session?.Self, n = Date.now();
  if (!c || (n - S.son < 300000 && c.Level === S.sv)) return;
  S.son = n;
  S.sv = c.Level;
  try {
    yedekAl(U.File.ReadAllText(this.SavePath));
  } catch {}
});
/* Kayıt yoksa ama yedek varsa: kendiliğinden geri gelir */
export const geriGetir = async (o) => {
  if (!o?.Front || o.Front.HasSave || o.Session) return false;
  const y = (await yedekler().catch(() => []))[0];
  if (!y || o.Front.HasSave || o.Session) return false;
  U.File.WriteAllText(o.SavePath, y.json);
  o.Front.HasSave = true;
  if (o.Front.page === "start") o.Front.ShowStart(`${y.ad}, seviye ${y.sv} yedekten geri geldi.`);
  return true;
};
const bekle = () => (document.body.classList.contains("ready") && window.eldoria.root ? geriGetir(window.eldoria.root) : setTimeout(bekle, 400));
if (!location.hash.startsWith("#test")) setTimeout(bekle, 800);
/** Verilen kayda dön: şimdiki kayıt önce yedeğe alınır */
export const don = async (o, json) => {
  try {
    if (o.Session) o.SaveOffline();
    if (U.File.Exists(o.SavePath)) await yedekAl(U.File.ReadAllText(o.SavePath), "x");
  } catch {}
  yaz(GERI, JSON.stringify({ k: "dosya:" + o.SavePath, j: json }));
  location.reload();
};

/* ---------- Dışarı: paylaşım penceresi (iCloud, e-posta, mesaj) ya da indirme ---------- */
const disari = async (o) => {
  o.SaveOffline();
  const c = o.Session.Self, ad = `ELDORIA ${c.Name} Sv${c.Level}.txt`.replace(/[^\p{L}\d._ -]/gu, ""), d = new File([kodla(U.File.ReadAllText(o.SavePath))], ad, { type: "text/plain" });
  let gitti = false;
  if (navigator.canShare?.({ files: [d] })) {
    try {
      await navigator.share({ files: [d], title: "ELDORIA kaydı" });
      gitti = true;
    } catch (e) {
      if (e?.name === "AbortError") return false; // oyuncu vazgeçti
    }
  }
  if (!gitti) {
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(d), download: ad });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 9000);
  }
  yaz(DIS, String(Date.now()));
  return true;
};
/** Dosya seçtirir, kaydı doğrular */
export const dosyadan = (veri, fn) => {
  const g = Object.assign(document.createElement("input"), { type: "file", accept: ".txt,.json,text/plain" });
  g.style.display = "none";
  document.body.append(g);
  g.addEventListener("change", async () => {
    const f = g.files[0];
    g.remove();
    if (!f || f.size > 2e6) return fn(null);
    try {
      const t = await f.text(), json = t.includes("ELDORIA-") ? coz(t) : t, c = E.Character.FromJson(veri, E.Json.Parse(json));
      fn(c ? { json, c } : null);
    } catch {
      fn(null);
    }
  });
  g.click();
};
const ne = (t) => {
  const g = gunNo() - gunNo(t), s = new Date(t).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
  return (g === 0 ? "Bugün " : g === 1 ? "Dün " : new Date(t).toLocaleDateString("tr-TR", { day: "numeric", month: "long" }) + " ") + s;
};
yontem(E.Panels, "Settings", function (eski) {
  eski();
  const o = E.GameRoot.Instance, yer = [...this.body.el.children].find((x) => x.textContent === "Kaydı taşı");
  if (!o.Session || !yer) return;
  const kap = document.createElement("div");
  yer.before(kap);
  const koy = (x) => kap.append(x.el ?? x);
  koy(Text("Yedek", "section first"));
  koy(Text("Oyun her gün kendiliğinden yedek alır, son yedi gün telefonunda durur.", "text muted"));
  const liste = document.createElement("div");
  koy(liste);
  const dis = +(oku(DIS) ?? 0);
  koy(Text(`Telefon değişirse diye arada bir dosya olarak da sakla.${dis ? ` Son dosya: ${ne(dis)}.` : ""}`, "text muted"));
  const b = Box("yedek-sira", [
    Btn("Dosya olarak sakla", "btn primary", () => disari(o).then((k) => k && (o.Hud.Toast("Yedek dosyası hazır", true), this.kind === "settings" && this.Rebuild()), () => o.Hud.Toast("Dosya oluşturulamadı", false))),
    Btn("Dosyadan yükle", "btn", () => dosyadan(o.Data, (k) => {
      if (!k) return o.Hud.Toast("Bu dosya bir ELDORIA kaydı değil", false);
      this.$dosya = k;
      this.Rebuild();
    })),
  ]);
  koy(b);
  const soru = (metin, evet, json) => {
    const x = Box("yedek-soru", [Text(metin, "text"), Btn(evet, "btn danger", () => don(o, json)), Btn("Vazgeç", "btn", () => ((this.$dosya = null), this.Rebuild()))]);
    b.el.after(x.el);
    x.el.scrollIntoView({ block: "nearest" });
  };
  if (this.$dosya) soru(`Şimdiki kaydının yerine ${this.$dosya.c.Name}, seviye ${this.$dosya.c.Level} gelsin mi? Şimdiki kaydın da yedekte kalır.`, "Evet, yükle", this.$dosya.json);
  yedekler().then((l) => {
    for (const y of l.slice(0, GUN + 3)) {
      const s = document.createElement("div");
      s.className = "yedek-satir";
      const a = document.createElement("div");
      a.append(Object.assign(document.createElement("b"), { textContent: ne(y.t) }), Object.assign(document.createElement("span"), { textContent: `${y.ad}, seviye ${y.sv}${y.id[0] === "x" ? " · değiştirilmeden önce" : ""}` }));
      s.append(a, Btn("Dön", "btn small", () => soru(`${ne(y.t)} saatindeki kayda dönülsün mü? Şimdiki kaydın da yedekte kalır.`, "Evet, dön", y.json)).el);
      liste.append(s);
    }
    if (!l.length) liste.append(Text("İlk yedek birkaç dakika içinde alınır.", "text muted").el);
  }).catch(() => liste.append(Text("Bu tarayıcı yedek saklamaya izin vermiyor.", "text muted").el));
});
/* Giriş ekranındaki kod sayfasında da dosya seçilebilir */
yontem(E.FrontScreens, "Build", function (eski) {
  eski();
  if (this.page !== "kod") return;
  const o = E.GameRoot.Instance, b = Btn("Yedek dosyası seç", "btn", () => dosyadan(this.data, (k) => {
    if (!k) return void (this.error.text = "Bu dosya bir ELDORIA kaydı değil.");
    don(o, k.json);
  }));
  const geri = [...this.body.el.querySelectorAll(".btn")].find((x) => x.textContent === "Geri");
  geri ? geri.before(b.el) : this.body.Add(b);
});
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.yedek-satir{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 8px;margin:0 0 5px;border-radius:2px;background:linear-gradient(#2a2023,#171114);box-shadow:inset 0 0 0 1px #000,inset 0 0 0 2px #5b422688}
.yedek-satir b{display:block;font:15px/18px 'AlegreyaSans-ExtraBold',sans-serif;color:#ffe6b8}
.yedek-satir span{display:block;font:13.5px/16px 'AlegreyaSans-Medium',sans-serif;color:#cdbfa4}
.yedek-satir .btn{margin:0!important}
.yedek-sira{display:flex;flex-direction:row;gap:8px;margin:4px 0 10px}
.yedek-sira .btn{flex:1 1 0;margin:0!important;padding-left:6px;padding-right:6px}
.yedek-soru{padding:9px 10px;margin:0 0 10px;border-radius:2px;background:#3a1512;box-shadow:inset 0 0 0 1px #000,inset 0 0 0 2px #a8523a}
.yedek-soru .btn{margin:6px 0 0!important}` }));
