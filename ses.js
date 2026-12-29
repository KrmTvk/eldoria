// ELDORIA 1.19.0: beş yeni müzik; denizin, yağmurun, gecenin ve diyarların sesi. Dosyalar gerektikçe iner, kullanılmayan müzik bellekten çıkar.
import { yontem } from "./yenilikler.js";
import { diyar } from "./diyar.js";
import { havaNe, geceMi } from "./hava.js";
import { gokte } from "./ucan.js";
const { U, E, assets } = window.eldoria;
/* Döngü uzunlukları (sn): dosya iki uçtan taşar, ek yeri duyulmaz (game.js: $don) */
const DON = {
  music_diyar: 76.8, music_deniz: 68.16, music_ayaz: 73.44, music_zindan: 72, music_patron: 59.808,
  amb_deniz: 24, amb_yagmur: 16, amb_ruzgar: 20, amb_gece: 20, amb_batak: 20, amb_magara: 20, amb_kor: 18, amb_kir: 22, amb_goksel: 24,
};
const KISA = ["break", "simsek", "gok"], ESKI = ["music_fire", "music_ice", "music_shadow", "music_war"]; // eski dört müzik de artık gerekince iner
const bizim = (ad) => !!DON[ad] || KISA.includes(ad) || ESKI.includes(ad);
const klip = (ad) => {
  let c = assets.sounds[ad];
  if (!c && bizim(ad)) {
    c = assets.sounds[ad] = new U.AudioClip(ad);
    c.$don = DON[ad];
  }
  return c;
};
/** Dosyayı indirir ve çözdürür; hazırsa true */
const getir = (ad) => {
  const c = klip(ad);
  if (!c) return false;
  c.$iste = true;
  c.$son = U.Time.unscaledTime;
  if (c.buffer) return true;
  if (!c.raw && bizim(ad) && !c.$iner && !(c.$bekle > U.Time.unscaledTime)) {
    c.$iner = true;
    fetch(window.eldoria.yol(`ses/${ad}.json`))
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((b) => {
        const d = atob(b), u = new Uint8Array(d.length);
        for (let i = 0; i < d.length; i++) u[i] = d.charCodeAt(i);
        c.raw = u.buffer;
        window.eldoria.sesCoz();
      })
      .catch(() => (c.$bekle = U.Time.unscaledTime + 20)) // internet yoksa yirmi saniye sonra yeniden
      .finally(() => (c.$iner = false));
  } else if (c.raw) window.eldoria.sesCoz();
  return false;
};
for (const ad of [...Object.keys(DON), ...KISA, ...ESKI]) klip(ad);

/* ---------- Hangi müzik? ---------- */
const DIYAR = { bozkir: "diyar", gumus: "diyar", buz: "ayaz", tac: "diyar", harabe: "zindan", col: "diyar", yayla: "diyar", batak: "ayaz", kuf: "ayaz", gunes: "zindan", kanli: "zindan", lanet: "ayaz", kizil: "zindan", taht: "zindan", ayaz: "ayaz", gok: "ayaz", kor: "ayaz", liman: "deniz", deniz: "deniz", magara: "zindan", in: "zindan", mahzen: "zindan", ucurum: "zindan", muhur: "zindan", kale: "war", kopru: "war", ova: "war", stadyum: "war", kirik: "war" };
const S = { patron: -99, bak: 0, muzik: null, yer: ["", 0], hava: ["", 0], gece: 0, gurle: 0 };
const patronVar = (o, L) => {
  if (!L.InCombat || !L.TargetId) return false;
  const v = o.world.Views.a.find((q) => q.Snap.Id === L.TargetId)?.Snap;
  return !!v && v.Kind === 1 && v.Anim !== 7 && !!o.Data.Monsters.a[v.Def]?.Boss;
};
/* ---------- Hangi ortam sesi? [ad, yükseklik] ---------- */
const YER = { bozkir: ["kir", 0.5], gumus: ["kir", 0.4], buz: ["ruzgar", 0.7], tac: ["kir", 0.36], harabe: ["ruzgar", 0.5], batak: ["batak", 0.5], col: ["ruzgar", 0.32], kor: ["ruzgar", 0.56], gok: ["goksel", 0.6], yayla: ["kir", 0.4], kuf: ["batak", 0.4], gunes: ["ruzgar", 0.46], kanli: ["ruzgar", 0.5], lanet: ["batak", 0.46], kizil: ["kor", 0.52], taht: ["kor", 0.4], ayaz: ["ruzgar", 0.62], liman: ["deniz", 0.75], deniz: ["deniz", 0.8], magara: ["magara", 0.65], in: ["kor", 0.5], mahzen: ["magara", 0.6], ucurum: ["ruzgar", 0.4], muhur: ["goksel", 0.6], kale: ["ruzgar", 0.2], kopru: ["ruzgar", 0.4], ova: ["ruzgar", 0.25], stadyum: ["kir", 0.2], kirik: ["ruzgar", 0.4] };
const HAVA = { yagmur: ["yagmur", 0.55], firtina: ["yagmur", 0.6], kar: ["ruzgar", 0.34], kum: ["ruzgar", 0.6], kul: ["ruzgar", 0.18] };
const bak = (o) => {
  const s = o?.Session, n = U.Time.unscaledTime;
  if (!s?.InWorld) return Object.assign(S, { muzik: null, yer: ["", 0], hava: ["", 0], gece: 0 });
  const p = s.SelfPos, d = diyar(p), L = s.Latest;
  if (patronVar(o, L)) S.patron = n;
  S.muzik = S.zorla ? S.zorla : L.Dead ? S.muzik : n - S.patron < 7 ? "patron" : o.Hud.$sinama && !d ? "zindan" : gokte(p) ? "patron" : d ? DIYAR[d.id] ?? null : null;
  S.yer = gokte(p) ? ["ruzgar", 0.6] : YER[d?.id] ?? (d ? ["", 0] : s.Data.Zone.Influence(1, p) > 0.5 ? ["ruzgar", 0.24] : ["", 0]);
  const h = havaNe(s.Data.Zone, p);
  S.hava = HAVA[h] && !(HAVA[h][0] === S.yer[0]) ? HAVA[h] : ["", 0];
  if (HAVA[h]?.[0] === S.yer[0]) S.yer = [S.yer[0], Math.max(S.yer[1], HAVA[h][1])];
  S.gece = geceMi() && (!d || ["bozkir", "gumus", "tac", "harabe", "yayla", "batak", "kor", "kuf", "gunes", "lanet", "liman", "col"].includes(d.id)) && h !== "firtina" ? (h === "yagmur" ? 0.12 : 0.42) : 0;
  /* Uzaktan gök gürültüsü */
  if (h === "yagmur" || h === "firtina") {
    if (!S.gurle) S.gurle = n + 4 + Math.random() * 8;
    else if (n > S.gurle) (S.gurle = n + (h === "firtina" ? 7 : 16) + Math.random() * 22), getir("gok") && o.sound.Play("gok", h === "firtina" ? 0.7 : 0.42, Math.random() * 9, 0.82 + Math.random() * 0.36);
  } else S.gurle = 0;
};
/* ---------- Ses kaynakları ---------- */
yontem(E.Sound, "Awake", function (eski) {
  eski();
  this.$ort = [0, 1, 2].map(() => {
    const a = this.gameObject.AddComponent(U.AudioSource);
    a.playOnAwake = false;
    a.loop = true;
    a.volume = 0;
    a.$ad = "";
    return a;
  });
});
const yaklas = (a, b, k) => (a < b ? Math.min(b, a + k) : Math.max(b, a - k));
yontem(E.Sound, "Music", function (eski, t, dt) {
  const n = U.Time.unscaledTime, o = window.eldoria.root;
  if (n > S.bak || n < S.bak - 5) (S.bak = n + 0.4), bak(o);
  const acik = E.GameSettings.Music === 1;
  let ad = S.muzik ?? t;
  /* İnmemiş müzik inene kadar eskisi çalar; müzik kapalıysa hiç indirme */
  if (!acik) ad = this.track || t;
  else if (!getir("music_" + ad)) ad = this.track && assets.sounds["music_" + this.track]?.buffer ? this.track : t;
  eski(ad, dt);
  if (!acik && this.music.every((m) => m.volume <= 0)) for (const m of this.music) m.isPlaying && (m.Stop(), (m.want = false));
  else if (acik && !this.music[this.deck].isPlaying && !this.music[this.deck].want && this.music[this.deck].clip) this.music[this.deck].Play();
  /* Kısılan müziği durdur; bir süre istenmeyeni bellekten çıkar (dosyası elde kalır) */
  const sus = this.music[1 - this.deck];
  if (sus.volume <= 0 && sus.isPlaying) sus.Stop(), (sus.want = false);
  if (n > (this.$temiz ?? 0)) {
    this.$temiz = n + 15;
    for (const k in assets.sounds) {
      const c = assets.sounds[k];
      if (/^(music|amb)_/.test(k) && c.buffer && c.raw && n - (c.$son ?? 0) > (k[0] === "m" ? 25 : 60) && !this.music.some((m) => m.clip === c && m.isPlaying) && !this.$ort?.some((m) => m.clip === c && m.isPlaying)) (c.buffer = null), (c.$iste = false);
    }
  }
  /* Ortam: yer, hava, gece. Biri değişirken önce kısılır, sonra yenisi açılır */
  if (!this.$ort) return;
  const hedef = [S.yer, S.hava, S.gece ? ["gece", S.gece] : ["", 0]];
  hedef.forEach(([k, v], i) => {
    const a = this.$ort[i];
    if (a.$ad !== k && a.volume > 0) return void (a.volume = yaklas(a.volume, 0, dt * 0.5));
    if (a.$ad !== k) {
      a.isPlaying && a.Stop();
      a.want = false;
      a.$ad = k;
      a.clip = null;
    }
    if (!k) return;
    if (!getir("amb_" + k)) return;
    if (a.clip !== assets.sounds["amb_" + k]) (a.clip = assets.sounds["amb_" + k]), a.Play();
    a.volume = yaklas(a.volume, v, dt * 0.35);
  });
  /* Diyarın kendi sesi varken eski kır sesi geri çekilir */
  const e = S.yer[0] ? 0.1 : 0.35;
  this.ambient.volume = yaklas(this.ambient.volume, e, dt * 0.15);
});
yontem(E.Sound, "Play", function (eski, ad, ...a) {
  if (KISA.includes(ad) && !getir(ad)) return;
  eski(ad, ...a);
});
/* Kısa sesler oyuna girince hazır olsun */
yontem(E.GameRoot, "StartSession", function (eski, ...a) {
  setTimeout(() => KISA.forEach(getir), 2500);
  return eski(...a);
});
window.eldoria.ortam = S;
