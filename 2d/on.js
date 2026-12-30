// ELDORIA 2D, ilk adım: oyunun her malzemesi derlenmeden önce 2D çizimden geçsin
import "./game.js?v=e3e4595a";
const { R } = window.eldoria, T = R.THREE;
/* simgeler birkaç dosyada durur: tek dosyada yüzlerce gömülü resim olunca link başkalarında açılmıyor */
const asilFetch = globalThis.fetch;
globalThis.fetch = async function (u, ...o) {
  if (u !== "assets/manifest.json") return asilFetch.call(globalThis, u, ...o);
  const cek = async (p) => {
    for (let k = 0; ; k++) {
      try {
        const r = await asilFetch("assets/" + p);
        if (!r.ok) throw new Error(p + " " + r.status);
        return await r.json();
      } catch (e) {
        if (k > 3) throw e;
        await new Promise((ok) => setTimeout(ok, 500 * 2 ** k));
      }
    }
  };
  const m = await cek("manifest.json?v=ba3f112b");
  m.icons = Object.assign({}, m.icons, ...await Promise.all((m.simgeler ?? []).map(cek)));
  globalThis.$ikiMan = { oniz: m.oniz, renk: m.renk };
  return new Response(JSON.stringify(m), { headers: { "content-type": "application/json" } });
};
let ic = 0;
const son = (s, m) => ic === 0 && globalThis.$ikiYama?.(s, m);
const bos = function (s) { son(s, this); };
Object.defineProperty(T.Material.prototype, "onBeforeCompile", {
  configurable: true,
  get() { return this.$obcS ?? bos; },
  set(f) {
    if (f?.$iki) f = f.$iki;
    const g = function (s, r) { ic++; try { f.call(this, s, r); } finally { ic--; } son(s, this); };
    g.$iki = f;
    g.toString = () => f.toString();
    this.$obcS = g;
  }
});
