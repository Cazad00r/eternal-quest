// Dünya haritasını oyunun kendi sahnesinden kuşbakışı çizer: node araclar/harita.cjs (oyun 8124 kapısında açık olmalı)
// Vaelmoor için YER=1 ile çalıştırılır, harita.py de aynı değişkeni okur.
// Çıktı: doku/harita.webp (büyük harita) ve doku/harita-k.webp (küçük harita). Dünya değişirse yeniden çalıştırılır.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const T0 = 30, PX = +process.env.PX || 160, SS = 2, N = 480 / T0, W = 4, dir = process.env.OUT || path.join(__dirname, '..', 'doku'), one = process.argv[2];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const part = async (w) => {
    const p = await b.newPage({ viewport: { width: 320, height: 240 } }); p.on('pageerror', (e) => console.log('ERR', e.stack.slice(0, 400)));
    await p.route('**/js/look.js*', async (r) => { const q = await r.fetch(), t = await q.text(); r.fulfill({ response: q, body: t.replace('return smoothstep(-.55,.35,', 'return 1.; return smoothstep(-.55,.35,') }); }); // bulut gölgesi haritada olmaz
    if (process.env.YER) await p.addInitScript(() => localStorage.setItem('eq-yer', '1')); // YER=1: Vaelmoor
    await p.goto('http://127.0.0.1:' + (process.env.PORT || 8124) + '/'); await p.waitForSelector('#new:not([hidden])', { timeout: 90000 });
    return p.evaluate(async ([w, W, N, T0, PX, SS, one]) => {
      const { G, Game } = EQ, T = await import('/vendor/three.module.min.js'), WD = await import('/js/world.js'), { uni } = await import('/js/uni.js').catch(() => WD); G.manual = true; { const { V } = await import('/js/yer.js'), GN = await import('/js/gun.js'); Game.start(Object.assign(Game.newSave(), { yer: V, look: 'savasci', ad: 'a', tut: 1, tod: 0.3 })); document.body.classList.replace('title', 'play'); Game.settings.gece = false; for (let i = 0; i < 40; i++) Game.step(1 / 20); GN.now.t = 0.3; } Game.render(0.1);
      const [ren, sc] = G.gl(), Wd = G.W(), S = PX * SS, half = T0 / 2, cam = new T.OrthographicCamera(-half, half, half, -half, 1, 160), sun = sc.children.find((o) => o.isDirectionalLight);
      for (const o of [...sc.children]) if (o === G.P.rig.root || G.npcs.some((n) => n.r.root === o) || G.mobs.some((m) => m.rig?.root === o) || o.isSprite || o.isPoints) o.visible = false; for (const g of Wd.glows) g.visible = false; for (const [f] of Wd.flick) f.visible = false;
      cam.layers.enableAll(); ren.setPixelRatio(1); ren.setSize(S, S, false); sc.fog.near = 1e6; sc.fog.far = 2e6; Wd.water.material.uniforms.ff?.value.set(1e6, 2e6); uni.pl?.value.set(0, 0, 1e6); uni.hero?.value.set(1e6, 0, 1e6); uni.cut && (uni.cut.value = 0); uni.up.value.set(0, 0, 1); uni.t.value = 40;
      sun.shadow.mapSize.set(2048, 2048); sun.shadow.map?.dispose(); sun.shadow.map = null; Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 120 }); sun.shadow.camera.updateProjectionMatrix(); sun.castShadow = true;
      Wd.gk = 1; const L = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (one ? `${i},${j}` === one : (j * N + i) % W === w) L.push([i, j]);
      for (const [i, j] of L) {
        const x = -240 + (i + 0.5) * T0, z = -240 + (j + 0.5) * T0; cam.position.set(x, 90, z); cam.up.set(0, 0, -1); cam.lookAt(x, 0, z); cam.updateMatrixWorld(); { const m = cam.matrixWorldInverse.elements; uni.up.value.set(m[4], m[5], m[6]); }
        const V = { d: 34, w: 0.6, far: 24, near: 24, g: [x, z, 42] }; WD.stream(Wd, x, z, V, true); for (const g of Wd.glows) g.visible = false; for (const g of Wd.grass) g.visible = true; Wd.water.position.set(x, -0.5, z);
        sun.position.set(x - 24, 42, z - 16); sun.target.position.set(x, 0, z); sun.target.updateMatrixWorld(); ren.shadowMap.needsUpdate = true; ren.render(sc, cam); const c = document.createElement('canvas'); c.width = c.height = PX; const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(ren.domElement, 0, 0, PX, PX); L[L.findIndex((a) => a[0] === i && a[1] === j)].push(c.toDataURL('image/png'));
      }
      if (!w) { const M = []; for (let j = 0; j < 480; j++) for (let i = 0; i < 480; i++) M.push(Math.round(Math.max(-60, Math.min(60, WD.sdf(i - 239.5, j - 239.5))) * 10), Math.round(WD.H(i - 239.5, j - 239.5) * 100)); L.push(['maske', 0, M]); }
      return L;
    }, [w, W, N, T0, PX, SS, one]);
  };
  const L = (await Promise.all(Array.from({ length: one ? 1 : W }, (_, w) => part(w)))).flat(); if (one) { fs.writeFileSync('/tmp/kare.png', Buffer.from(L[0][2].split(',')[1], 'base64')); return b.close(); }
  fs.mkdirSync('/tmp/harita', { recursive: true }); { const m = L.findIndex((q) => q[0] === 'maske'); if (m >= 0) fs.writeFileSync('/tmp/harita/maske.json', JSON.stringify(L.splice(m, 1)[0][2])); } for (const [i, j, u] of L) fs.writeFileSync(`/tmp/harita/${i}_${j}.png`, Buffer.from(u.split(',')[1], 'base64')); console.log(L.length, 'kare'); await b.close();
})();
