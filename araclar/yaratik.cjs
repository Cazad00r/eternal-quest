// Yaratık resimleri: iki haritanın yaratıklarını kendi modelleriyle çizer, doku/yaratik.webp içine dizer ve sırasını js/yaratik.js dosyasına yazar.
// Öteki haritanın modeli bellekte olmadığı için defter ve kartlar bu resimleri kullanır. Oyun 8124 kapısında açık olmalı: node araclar/yaratik.cjs
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const KOK = path.join(__dirname, '..'), W = 200, H = 200;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const al = async (yer) => {
    const p = await b.newPage({ viewport: { width: 320, height: 240 } }); await p.addInitScript((y) => localStorage.setItem('eq-yer', y), yer); p.on('pageerror', (e) => console.log('HATA', e.message));
    await p.goto('http://localhost:' + (process.env.PORT || 8124) + '/'); await p.waitForSelector('#new:not([hidden])', { timeout: 90000 });
    const c = await p.evaluate(async ([W, H]) => {
      const { G, Game } = EQ, { MAKE } = await import('/js/mobs.js'), { KINDS } = await import('/js/defter.js'); G.manual = true; Game.start(Game.newSave()); const O = {};
      for (const k of KINDS) if (MAKE[k]) { const c = document.createElement('canvas'); c.width = W; c.height = H; Game.mobPic(c, k, 0.55); O[k] = c.toDataURL('image/png').split(',')[1]; }
      return [KINDS, O];
    }, [W, H]); await p.close(); return c;
  };
  const [K, A] = await al('0'), [, B] = await al('1'), O = { ...B, ...A }, yok = K.filter((k) => !O[k]), L = K.filter((k) => O[k]), d = fs.mkdtempSync('/tmp/yar-'); await b.close(); if (yok.length) console.log('modeli yok:', yok.join(' '));
  L.forEach((k, i) => fs.writeFileSync(`${d}/${String(i).padStart(3, '0')}.png`, Buffer.from(O[k], 'base64')));
  execFileSync('python3', ['-c', `import sys,glob\nfrom PIL import Image\nL=sorted(glob.glob(sys.argv[1]+'/*.png'));n=10;w,h=${W},${H};S=Image.new('RGBA',(w*n,h*((len(L)+n-1)//n)))\nfor i,p in enumerate(L):S.paste(Image.open(p).convert('RGBA'),(i%n*w,i//n*h))\nS.save(sys.argv[2],quality=80,alpha_quality=80,method=6)`, d, KOK + '/doku/yaratik.webp']);
  fs.writeFileSync(KOK + '/js/yaratik.js', `// araclar/yaratik.cjs yazar: doku/yaratik.webp içindeki resimlerin sırası, on sütun\nexport const EN = ${W}, SIRA = '${L.join(' ')}'.split(' ');\n`); console.log(L.length, 'resim', fs.statSync(KOK + '/doku/yaratik.webp').size >> 10, 'KB');
})();
