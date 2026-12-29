// ELDORIA 2.3.0: boss dövüşlerinin ortak kuralları. Zindanlar ve kale savaşı kullanır.
//   Nokta    içine girilip beklenen parlak halka (ışık, mancınık, mühür); grubun yapay zekâsı boş olanlara kendisi koşar
//   Büyü     bossun uzun süren büyüsü: becerilerle vurdukça kırılır, bozulursa boss sersemler
//   İkiz     biri düşünce öteki on iki saniye içinde düşmezse ilki yeniden kalkar
//   Asılı    boss havalanır ya da tavana çekilir; o sırada vurulmaz
import { yontem, sar, V, olay } from "./yenilikler.js";
import { uz } from "./er.js";
import { uyelik } from "./grup.js";
const { U, E, R } = window.eldoria;
const T = R.THREE, W = E.World.prototype;

/* ================================================================ Vurulamayanlar */
const kapali = (w, m) => !!m.$kilit || !!m.$asili || !!m.$kalkan?.some((id) => { const k = w.FindMonster(id); return k && !k.Dead; });
export const kalkanli = kapali;
yontem(E.World, "CanHit", function (eski, p, h) { return eski(p, h) && !((h.$kalkan || h.$kilit || h.$asili) && kapali(this, h)); });
yontem(E.World, "ErDusman", function (eski, m, h) { return eski(m, h) && !((h.$kalkan || h.$kilit || h.$asili) && kapali(this, h)); });
yontem(E.World, "SeparateMonsters", function (eski) {
  const sabit = this.monsters.a.slice(0, this.monsters.Count).filter((m) => (m.$sabit || m.$asili) && !m.Dead).map((m) => [m, m.Pos.$c()]);
  eski();
  for (const [m, y] of sabit) m.Pos = y; // yumurta, lahit ve fener itilmez
});
/* Yerinden kıpırdamayan hedefler ve havadaki boss kendi aklını yürütmez */
yontem(E.World, "StepMonster", function (eski, m) {
  if (!m.$sabit && !m.$asili && !(m.$sersem > this.Time) && !m.$buyude) return eski(m);
  if (m.State === 6) return;
  this.StepStatuses(m);
  if (m.Dead) return;
  if (m.$sabit) {
    m.Anim = 0;
    if (m.$catla && this.Time >= m.$catla) this.YumurtaCatla(m);
    else if (m.$dogur && this.Time >= m.$dogur.at) m.$dogur.at = this.Time + m.$dogur.ara, m.$dogur.is(m);
    return;
  }
  if (m.$sersem > this.Time) return void (m.Anim = 6);
  if (m.$buyude) {
    if (this.Time >= m.AnimUntil) m.Play(3, this.Time + 0.9);
    return;
  }
  if (this.Time >= m.AnimUntil) m.Anim = 0;
});

/* ================================================================ Nokta */
/** o: { x, z, R, sure, tur 0 ışık 1 mancınık 2 mühür 3 arınma, bit (kaç saniye durur), kalici, bitince(nokta), tek (yalnız oyuncu) } */
W.NoktaKoy = function (s, o) {
  const n = { no: (s.nn = (s.nn ?? 0) + 1), R: 2.3, sure: 2, tur: 0, dolu: 0, ...o, bit: o.bit ? this.Time + o.bit : 0 };
  (s.nokta ??= []).push(n);
  this.NoktaPay(s);
  return n;
};
W.NoktaSil = function (s, hangi = () => true) {
  s.nokta = (s.nokta ?? []).filter((n) => !hangi(n));
  this.NoktaPay(s);
};
const grubu = (w, p) => (p.Grup ?? []).map((g) => w.FindMonster(g.m)).filter((m) => m && !m.Dead && !m.$yatar && !m.$sarili);
/** Boş noktalara gruptan en yakın kişiyi yollar; kişi yetmezse kalanı oyuncuya kalır */
W.NoktaPay = function (s) {
  const acik = (s.nokta ?? []).filter((n) => !n.bitti && !n.tek && n.oto !== false);
  const er = [...s.kimler].map((id) => this.FindPlayer(id)).filter(Boolean).flatMap((p) => grubu(this, p));
  for (const m of er) if (m.$er.git && (m.$er.git.no < 0 ? this.Time >= m.$er.git.bit : !acik.some((n) => n.no === m.$er.git.no))) m.$er.git = null;
  for (const n of acik) {
    if (er.some((m) => m.$er.git?.no === n.no)) continue;
    const bos = er.filter((m) => !m.$er.git).sort((a, b) => uz(a.Pos, V(n.x, n.z)) - uz(b.Pos, V(n.x, n.z)))[0];
    if (bos) bos.$er.git = { no: n.no, X: n.x, Z: n.z, R: n.R };
  }
};
W.NoktaAdim = function (s, burada) {
  if (!s.nokta?.length || this.Tick % 5) return;
  if (this.Tick % 10 === 0) this.NoktaPay(s);
  const yanan = [];
  for (const n of [...s.nokta]) {
    if (n.bitti) continue;
    if (n.bit && this.Time >= n.bit) { s.nokta = s.nokta.filter((x) => x !== n); continue; }
    const y = V(n.x, n.z), kac = burada.filter((p) => uz(p.Pos, y) < n.R + 0.35).length + (n.tek ? 0 : this.monsters.a.filter((m) => m.$er?.lider && !m.Dead && !m.$yatar && uz(m.Pos, y) < n.R + 0.45).length);
    if (kac) n.dolu = Math.min(1, n.dolu + (0.25 / n.sure) * (1 + 0.3 * (kac - 1)));
    else if (n.dolu > 0) n.dolu = Math.max(0, n.dolu - 0.25 / (n.sure * 1.8));
    if (n.dolu >= 1) {
      n.bitti = true;
      if (!n.kalici) s.nokta = s.nokta.filter((x) => x !== n);
      this.Emit(olay({ T: "nkb", N: n.tur, X: n.x, Z: n.z }));
      n.bitince?.(n);
      this.NoktaPay(s);
      continue;
    }
    yanan.push(n);
  }
  const l = s.nokta ?? [];
  const S = l.map((n) => [n.no, n.x.toFixed(1), n.z.toFixed(1), n.R, Math.round(n.dolu * 100), n.tur, n.bit ? (n.bit - this.Time).toFixed(1) : 0].join()).join(";");
  for (const p of burada) this.Emit(olay({ T: "nkt", S, OnlyFor: p.Id }));
};
/** OTO ile oynayan da halkaya koşar: grubun almadığı en yakın boş nokta */
W.NoktaGit = function (s, p) {
  const alinan = new Set(this.monsters.a.filter((m) => m.$er?.git && !m.Dead && !m.$yatar).map((m) => m.$er.git.no));
  let en = null, u = 1e9;
  for (const n of s.nokta ?? []) {
    if (n.bitti || n.oto === false || (alinan.has(n.no) && !n.tek && !n.herkes)) continue;
    const k = uz(p.Pos, V(n.x, n.z));
    if (k < u) (u = k), (en = n);
  }
  return en ? { yer: V(en.x, en.z), icinde: u < en.R * 0.7 } : null;
};

/* ================================================================ Uyarı ve büyü */
/** Ekranın üstünde kısa söz ve süre çubuğu. tur: 0 uyarı, 1 iyi haber */
W.Uyar = function (s, yazi, sure = 3, tur = 0, kim = null) {
  for (const id of kim ? [kim.Id] : s.kimler) if (this.FindPlayer(id)) this.Emit(olay({ T: "zuy", S: yazi, Dur: sure, N: tur, OnlyFor: id }));
};
W.BuyuBasla = function (s, m, { ad, sure = 3.8, bitince, bozulunca, gerek }) {
  const kac = [...s.kimler].reduce((t, id) => t + (this.FindPlayer(id) ? 1 + grubu(this, this.FindPlayer(id)).length : 0), 0);
  s.buyu = { m: m.Id, ad, bit: this.Time + sure, sure, kir: 0, gerek: gerek ?? (kac === 1 ? 36 : 46 + 15 * (kac - 1)), bitince, bozulunca };
  m.$buyude = true;
  m.State = 4;
  m.StateUntil = this.Time + sure;
  m.Play(3, this.Time + 0.9);
  this.TeleCircle(m, m.Pos.$c(), 5.2, sure);
};
yontem(E.World, "Hit", function (eski, p, h, guc, bec, krt) {
  const b = this.sinama?.buyu;
  if (b && h.Id === b.m) b.kir += bec ? 24 : 7;
  return eski(p, h, guc, bec, krt);
});
/** Sersemlemiş bossa vurulan her darbe daha ağır iner */
yontem(E.World, "DamageMonster", function (eski, p, m, n, i) {
  return eski(p, m, m.$sersem > this.Time ? Math.round(n * (m.$serKat ?? 1.45)) : n, i);
});
W.Sersemlet = function (s, m, sure, kat = 1.45) {
  if (!m || m.Dead) return;
  m.$sersem = this.Time + sure;
  m.$serKat = kat;
  m.State = 1;
  m.NextAttack = this.Time + sure + 0.5;
  m.Play(6, this.Time + sure);
  this.Emit(olay({ T: "zsr", Src: m.Id, Dur: sure, X: m.Pos.X, Z: m.Pos.Z }));
};
W.BuyuAdim = function (s, burada) {
  const b = s.buyu;
  if (!b) return;
  const m = this.FindMonster(b.m);
  const kapat = () => { s.buyu = null; if (m) m.$buyude = false; };
  if (!m || m.Dead) return kapat();
  if (b.kir >= b.gerek) {
    kapat();
    this.Uyar(s, `${b.ad} bozuldu, şimdi vur!`, 3.5, 1);
    this.Sersemlet(s, m, 4.5);
    b.bozulunca?.();
  } else if (this.Time >= b.bit) {
    kapat();
    m.State = 1;
    m.NextAttack = this.Time + 1.2;
    b.bitince?.(m);
  }
  if (this.Tick % 3 === 0 || !s.buyu) for (const p of burada) this.Emit(olay({ T: "zby", S: s.buyu ? b.ad : "", Dur: Math.max(0, b.bit - this.Time), N: Math.min(100, Math.round((b.kir / b.gerek) * 100)), Dst: Math.round(b.sure * 10), OnlyFor: p.Id }));
};
/** Herkese canının belli bir oranı kadar hasar; hariç(p) doğruysa kurtulur. Grubun yapay zekâsı da pay alır */
W.Kiyim = function (s, m, oran, { haric = () => false, erHaric = () => false, yer = null, R = 24 } = {}) {
  const o = yer ?? m.Pos;
  this.Emit(olay({ T: "imp", Src: m.Id, S: "burst", X: o.X, Z: o.Z, R: Math.min(9, R) }));
  for (const id of s.kimler) {
    const p = this.FindPlayer(id);
    if (!p || p.Dead || uz(p.Pos, o) > R) continue;
    if (!haric(p) && this.Time >= p.SafeUntil) this.HurtPlayer(p, Math.round(p.MaxHp * oran), m, 0);
    for (const g of grubu(this, p)) if (!erHaric(g) && uz(g.Pos, o) < R) {
      const n = Math.round(g.MaxHp * oran * 0.8);
      if (g.Hp > n) (g.Hp -= n), (g.$yara = this.Time);
      else this.ErYara(g, m, 99);
    }
  }
};

/* ================================================================ İkiz */
W.IkizAdim = function (s) {
  for (const k of s.ikiz ?? []) {
    if (k.bitti) continue;
    const [a, b] = k.id.map((i) => this.FindMonster(i)), oa = !a || a.Dead, ob = !b || b.Dead;
    if (oa && ob) { k.bitti = true; continue; }
    if (!oa && !ob) { k.at = 0; continue; }
    if (!k.at) {
      k.at = this.Time + (k.sure ?? 12);
      k.olen = oa ? 0 : 1;
      this.Uyar(s, "Ötekini de düşür, yoksa yeniden kalkar!", k.sure ?? 12);
    } else if (this.Time >= k.at) {
      k.at = 0;
      s.kalkan_ = (s.kalkan_ ?? 0) + 1;
      const sag = oa ? b : a, yeni = k.kur(k.olen);
      yeni.Hp = Math.round(yeni.MaxHp * 0.35);
      k.id[k.olen] = yeni.Id;
      k.kalkti?.(yeni, sag);
      this.HerkeseYaz(s, "Düşen şövalye yeniden kalktı!");
    }
  }
};

/* ================================================================ Asılı */
/** Bossu havaya kaldırır: h metre. is(): süre dolunca */
W.AsiliBasla = function (m, h, sure, is) {
  m.$asili = { h, bit: this.Time + sure, is };
  m.Target = 0;
  m.State = 4;
  m.StateUntil = this.Time + sure;
  this.Emit(olay({ T: "hvl", Src: m.Id, N: Math.round(h * 10) }));
};
W.AsiliBitir = function (m) {
  if (!m?.$asili) return;
  m.$asili = null;
  m.State = 1;
  m.NextAttack = this.Time + 0.8;
  this.Emit(olay({ T: "hvl", Src: m.Id, N: 0 }));
};
W.AsiliAdim = function (m) {
  const a = m?.$asili;
  if (a && !m.Dead && this.Time >= a.bit) {
    this.AsiliBitir(m);
    a.is?.();
  }
};
/** Boss dövüşü sürerken her adımda çağrılır */
W.AkilAdim = function (s, burada) {
  this.NoktaAdim(s, burada);
  this.BuyuAdim(s, burada);
  if (s.ikiz) this.IkizAdim(s);
  if (s.dev) this.AsiliAdim(s.dev);
  /* Kalkanı olan düşmanlar parıltısıyla görünür */
  if (this.Tick % 10 === 4) {
    const l = [...s.kalan].map((i) => this.FindMonster(i)).filter((m) => m && !m.Dead && (m.$kalkan || m.$kilit) && kapali(this, m)).map((m) => m.Id).join();
    if (l || s.$klk) for (const p of burada) this.Emit(olay({ T: "klk", S: l, OnlyFor: p.Id }));
    s.$klk = !!l;
  }
};
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "nkb" || t === "zuy" || t === "zsr" || t === "hvl");
/* Mücadele bitince grubun aklında yarım iş kalmasın */
yontem(E.World, "SinamaBitir", function (eski, kazanildi) {
  for (const m of this.monsters.a) if (m.$er) (m.$er.git = null), (m.$sarili = 0);
  eski(kazanildi);
});

/* ================================================================ Görünüm: halkalar */
const RENK = [[1.0, 0.86, 0.50], [1.0, 0.46, 0.14], [0.74, 0.45, 1.0], [0.40, 1.0, 0.66], [0.32, 0.74, 1.0], [1.0, 0.24, 0.16], [0.80, 0.78, 0.70]];
const halkaMal = () => new T.ShaderMaterial({
  transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false, uniforms: { uT: { value: 0 }, uD: { value: 0 }, uC: { value: new T.Vector3(1, 1, 1) }, uA: { value: 0 } },
  vertexShader: "varying vec2 vU; void main(){ vU = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }",
  fragmentShader: `uniform float uT, uD, uA; uniform vec3 uC; varying vec2 vU;
float cz( float d, float w ){ return smoothstep( w, w * .25, abs( d ) ); }
void main(){ float r = length( vU ), a = atan( vU.x, vU.y ), t = a / 6.2831853 + .5; if( r > 1. ) discard;
float o = cz( r - .90, .035 ) + cz( r - .60, .018 ) * .7, dl = step( t, uD ) * smoothstep( .66, .70, r ) * smoothstep( .87, .83, r ); o += dl * 1.1;
float a2 = a + uT * .55, d8 = abs( fract( a2 * 8. / 6.2831853 ) - .5 ); o += cz( d8 - .5, .05 ) * smoothstep( .70, .74, r ) * smoothstep( .86, .82, r ) * .45;
float a3 = a - uT * .35, k = 6.2831853 / 6., q = cos( mod( a3, k ) - k * .5 ) * r; o += cz( q - .44, .014 ) * step( r, .60 ) * .7; o += cz( cos( mod( a3 + k * .5, k ) - k * .5 ) * r - .44, .014 ) * step( r, .60 ) * .5;
o += smoothstep( .62, .0, r ) * ( .10 + .30 * uD ) + smoothstep( 1., .5, r ) * .05; gl_FragColor = vec4( uC * o * uA * ( .82 + .18 * sin( uT * 5. ) ), 1. ); }`,
});
const sutunMal = () => new T.ShaderMaterial({
  transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false, uniforms: { uT: { value: 0 }, uC: { value: new T.Vector3(1, 1, 1) }, uA: { value: 0 } },
  vertexShader: "varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }",
  fragmentShader: "uniform float uT, uA; uniform vec3 uC; varying vec2 vU; void main(){ float a = pow( max( 1. - vU.y, 0. ), 2.2 ) * ( .55 + .45 * sin( vU.x * 50.26 + sin( vU.y * 7. - uT * 2. ) * 1.6 ) ); gl_FragColor = vec4( uC * a * uA * .42, 1. ); }",
});
const G = { duz: null, boru: null, l: new Map(), klk: new Map() };
const klkMal = () => new T.ShaderMaterial({
  transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, uniforms: { uT: { value: 0 }, uC: { value: new T.Vector3(0.55, 0.65, 1) } },
  vertexShader: "varying float vF; varying vec3 vP; void main(){ vec4 m = modelViewMatrix * vec4( position, 1. ); vF = 1. - abs( normalize( normalMatrix * normal ).z ); vP = position; gl_Position = projectionMatrix * m; }",
  fragmentShader: "uniform float uT; uniform vec3 uC; varying float vF; varying vec3 vP; void main(){ float d = .5 + .5 * sin( vP.y * 14. - uT * 3. + sin( vP.x * 9. ) * 1.4 ); gl_FragColor = vec4( uC * ( pow( max( vF, 0. ), 2.6 ) * .95 + .05 * d ), 1. ); }",
});
const nktSil = (k) => { R.scene.remove(k.g); for (const m of k.g.children) m.material.dispose(); };
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T === "nkt") return void (this.$nkt = { t: U.Time.time, l: o.S ? o.S.split(";").map((x) => x.split(",").map(Number)) : [] });
  if (o.T === "nkb") {
    const y = this.fx.Ground(V(o.X, o.Z)), c = new U.Color(...RENK[o.N]);
    this.fx.Column(y, c);
    this.fx.Sparks(new U.Vector3(y.x, y.y + 0.6, y.z), c, 22, 4);
    this.sound.Play("quest", 0.7, E.Vec2.Distance(V(o.X, o.Z), this.session.SelfPos), 1.3);
    return;
  }
  if (o.T === "zuy") {
    this.hud.$zUyar?.(o.S, o.Dur, o.N);
    this.sound.Play(o.N ? "quest" : "horn", o.N ? 0.8 : 0.55, 0, o.N ? 1.15 : 1.35);
    return;
  }
  if (o.T === "zby") return void this.hud.$zBuyu?.(o.S, o.Dur, o.N, o.Dst / 10);
  if (o.T === "zsr") {
    const v = this.Find(o.Src);
    if (v) v.$sersem = U.Time.time + o.Dur;
    this.rig.Shake(0.4);
    this.sound.Play("slam", 0.9, 0, 0.8);
    return;
  }
  if (o.T === "hvl") {
    const v = this.Find(o.Src);
    if (v) (v.$hvH = o.N / 10), (v.$hv ??= 0);
    (this.$hvl ??= new Map()).set(o.Src, o.N / 10);
    if (!o.N) this.rig.Shake(0.5), this.sound.Play("slam", 1, 0, 0.65);
    else this.sound.Play("swing", 1, 0, 0.45);
    return;
  }
  if (o.T === "klk") return void (this.$klk = { t: U.Time.time, l: new Set(o.S ? o.S.split(",").map(Number) : []) });
  eski(o);
});
yontem(E.WorldRenderer, "Sync", function (eski, dt) {
  eski(dt);
  const n = U.Time.time, t = n % 600;
  /* Havalanan boss */
  if (this.$hvl?.size)
    for (const [id, h] of this.$hvl) {
      const v = this.Find(id);
      if (!v) { this.$hvl.delete(id); continue; }
      v.$hv = (v.$hv ?? 0) + (h - (v.$hv ?? 0)) * (1 - Math.exp(-(h ? 2.4 : 7) * dt));
      if (!h && v.$hv < 0.02) { v.$hv = 0; this.$hvl.delete(id); continue; }
      const p = v.transform.position;
      v.transform.position = new U.Vector3(p.x, p.y + v.$hv + (h ? Math.sin(n * 2.1) * 0.16 : 0), p.z);
    }
  /* Noktalar */
  const l = this.$nkt && n - this.$nkt.t < 0.9 ? this.$nkt.l : [], var_ = new Set(l.map((x) => x[0]));
  for (const [no, k] of G.l) {
    if (var_.has(no)) continue;
    k.a -= dt * 3;
    if (k.a <= 0) { nktSil(k); G.l.delete(no); }
    else for (const m of k.g.children) m.material.uniforms.uA.value = k.a;
  }
  for (const [no, x, z, r, dolu, tur, kalan] of l) {
    let k = G.l.get(no);
    if (!k) {
      G.duz ??= new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
      G.boru ??= new T.CylinderGeometry(1, 1, 1, 24, 1, true).translate(0, 0.5, 0);
      const g = new T.Group(), a = new T.Mesh(G.duz, halkaMal()), b = new T.Mesh(G.boru, sutunMal()), y = this.session.Data.Zone.Height(x, z);
      a.scale.setScalar(r * 1.12);
      a.position.y = 0.1;
      b.scale.set(r * 0.94, 3.6, r * 0.94);
      a.renderOrder = 4;
      b.renderOrder = 5;
      g.position.set(-x, y, z);
      g.add(a, b);
      R.scene.add(g);
      G.l.set(no, (k = { g, a: 0, d: 0 }));
    }
    if (k.tur !== tur) { k.tur = tur; for (const m of k.g.children) m.material.uniforms.uC.value.set(...RENK[tur]); }
    k.a = Math.min(1, k.a + dt * 3);
    k.d += (dolu / 100 - k.d) * (1 - Math.exp(-9 * dt));
    const yan = kalan > 0 && kalan < 2.5 ? 0.6 + 0.4 * Math.sin(n * 16) : 1;
    for (const m of k.g.children) (m.material.uniforms.uA.value = k.a * yan), (m.material.uniforms.uT.value = t);
    k.g.children[0].material.uniforms.uD.value = k.d;
  }
  /* Kalkan küresi */
  const kl = this.$klk && n - this.$klk.t < 1.2 ? this.$klk.l : new Set();
  for (const [id, m] of G.klk) if (!kl.has(id) || !this.Find(id)) R.scene.remove(m), m.material.dispose(), G.klk.delete(id);
  for (const id of kl) {
    const v = this.Find(id);
    if (!v) continue;
    let m = G.klk.get(id);
    if (!m) {
      G.kure ??= new T.SphereGeometry(1, 24, 16);
      m = new T.Mesh(G.kure, klkMal());
      m.renderOrder = 6;
      R.scene.add(m);
      G.klk.set(id, m);
    }
    const p = v.transform.position, b = (v.$klkB ??= Math.max(0.9, (v.height ?? 1.8) * (v.scale ?? 1) * 0.62));
    m.position.set(-p.x, p.y + b * 0.86, p.z);
    m.scale.set(b, b * 1.12, b);
    m.material.uniforms.uT.value = t;
  }
});
const temizle = (w) => {
  for (const k of G.l.values()) nktSil(k);
  for (const m of G.klk.values()) R.scene.remove(m), m.material.dispose();
  G.l.clear();
  G.klk.clear();
  w.$hvl?.clear();
  w.$nkt = w.$klk = null;
};
yontem(E.WorldRenderer, "End", function (eski) { temizle(this); eski(); });

/* ================================================================ Görünüm: uyarı ve büyü çubuğu */
yontem(E.Hud, "$ctor", function (eski, kok) {
  eski(kok);
  const h = document.querySelector(".hud") ?? kok.el, u = document.createElement("div"), b = document.createElement("div");
  u.className = "z-uyari";
  u.innerHTML = "<b></b><i><u></u></i>";
  b.className = "z-buyu";
  b.innerHTML = "<b></b><i><u></u></i><span>Becerilerinle boz</span>";
  h.append(u, b);
  let uz_ = 0;
  this.$zUyar = (yazi, sure, tur) => {
    u.firstChild.textContent = yazi;
    u.classList.toggle("iyi", !!tur);
    u.classList.remove("var");
    void u.offsetWidth;
    u.style.setProperty("--sure", sure + "s");
    u.classList.add("var");
    clearTimeout(uz_);
    uz_ = setTimeout(() => u.classList.remove("var"), Math.max(1.6, sure) * 1000);
  };
  this.$zBuyu = (ad, kalan, kir, sure) => {
    b.classList.toggle("var", !!ad);
    if (!ad) return;
    b.firstChild.textContent = `${ad} · ${kalan.toLocaleString("tr-TR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} sn`;
    b.querySelector("u").style.width = Math.max(0, 100 - kir) + "%";
  };
  this.$zKapat = () => (u.classList.remove("var"), b.classList.remove("var"));
  return this;
});
yontem(E.Hud, "Begin", function (eski, s) { eski(s); this.$zKapat?.(); });
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.z-uyari, .z-buyu { position: absolute; left: 50%; transform: translateX(-50%); z-index: 4; pointer-events: none; opacity: 0; transition: opacity .18s; text-align: center; }
.z-uyari { top: 31%; max-width: 84%; padding: 7px 18px 9px; background: linear-gradient(90deg, #0000, #1a0608e6 18%, #1a0608e6 82%, #0000); border-top: 1px solid #c8543a88; border-bottom: 1px solid #c8543a88; }
.z-uyari.iyi { background: linear-gradient(90deg, #0000, #0b140de6 18%, #0b140de6 82%, #0000); border-color: #c9a45a99; }
.z-uyari.var, .z-buyu.var { opacity: 1; }
.z-uyari b { display: block; font: 17px/1.25 'Cinzel-Bold', serif; color: #ffd9c4; text-shadow: 0 1px 3px #000, 0 0 12px #ff5a2a88; white-space: normal; }
.z-uyari.iyi b { color: #ffe9b0; text-shadow: 0 1px 3px #000, 0 0 12px #ffc04a77; }
.z-uyari i, .z-buyu i { display: block; height: 4px; margin: 5px auto 0; width: 170px; background: #000a; box-shadow: 0 0 0 1px #6d4a2c; }
.z-uyari u { display: block; height: 100%; background: linear-gradient(90deg, #ff7a3a, #ffd27a); transform-origin: 0 0; }
.z-uyari.var u { animation: z-say var(--sure) linear forwards; }
.z-uyari.iyi i { display: none; }
@keyframes z-say { from { transform: scaleX(1); } to { transform: scaleX(0); } }
.z-buyu { top: 24.5%; width: 220px; }
.z-buyu b { display: block; font: 14px/1.2 'AlegreyaSans-ExtraBold', sans-serif; color: #f0d9ff; text-shadow: 0 1px 3px #000; }
.z-buyu i { height: 8px; width: 100%; }
.z-buyu u { display: block; height: 100%; background: linear-gradient(180deg, #d79bff, #8a3fd0); }
.z-buyu span { font: 12px/1.5 'AlegreyaSans-Medium', sans-serif; color: #ffd778; text-shadow: 0 1px 2px #000; }
@media (orientation: landscape) { .z-uyari { top: 26%; } .z-buyu { top: 13%; } }` }));
