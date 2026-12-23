#!/usr/bin/env python3
"""Arayüz simgelerini js/icons.js dosyasına toplar.
Kaynak: game-icons.net (CC BY 3.0), npm paketi @iconify-json/game-icons.
Kullanım: python3 araclar/simge.py <paket klasörü>/icons.json"""
import json, re, sys, pathlib

AD = dict(
    sword='broadsword', heavy='sword-wound', dodge='sprint', shield='bordered-shield', bash='shield-bash', spin='spinning-blades', ult='crystal-growth', potion='health-potion', haste='bottled-bolt',
    head='visored-helm', chest='breastplate', boots='metal-boot', ring='power-ring', neck='gem-pendant', gloves='gauntlet',
    gold='crown-coin', iron='metal-bar', dust='minerals', power='crossed-swords', heart='hearts', lock='padlock', key='skeleton-key', scroll='tied-scroll', rune='rune-stone',
    bag='knapsack', char='battle-gear', quest='scroll-unfurled', map='treasure-map', gear='cog', full='expand', horse='horse-head', shoe='horseshoe', smith='anvil-impact', rift='magic-portal', shop='shop', enchant='magic-swirl',
    paw='paw-print', skull='skull-crossed-bones', medal='star-medal', trophy='trophy', book='spell-book', pen='quill-ink', trade='trade', trash='trash-can', hammer='flat-hammer', chestbox='locked-chest', compass='compass',
    bow='bow-string', staff='wizard-staff', axe='battle-axe', mace='spiked-mace', spear='stone-spear', daggers='daggers', quiver='quiver', infaz='saber-slash', damla='drop', kirik='broken-shield', fire='flame', ice='frozen-orb', snow='snowflake-2', rain='raining', bloom='sprout', summer='sunflower', autumn='maple-leaf', storm='lightning-storm',
    ok_bash='barbed-arrow', ok_spin='arrow-cluster', ok_ult='striking-arrows', bu_bash='ice-spell-cast', bu_spin='fire-wave', bu_ult='lightning-branches',
    speaker='speaker', stick='joystick', save='save', run='run', step='boot-prints', up='upgrade', speak='conversation', sun='sun', eye='eye-shield', crown='laurels', all='swap-bag', hunt='wolf-head', gem='cut-diamond', back='return-arrow', village='village', bolt='lightning-trio', shrine='floating-crystal', campfire='campfire', fish='fishing-pole', wheat='wheat', cook='cooking-pot', flower='flowers', dice='rolling-dices',
)
d = json.load(open(sys.argv[1])); I = d['icons']; al = d.get('aliases', {})
out = ['// Üretilmiş dosya: araclar/simge.py. Simgeler game-icons.net, CC BY 3.0 (Lorc, Delapouite ve katkı verenler).', 'export const ICONS = {']
for k, n in AD.items():
    b = I[n]['body'] if n in I else I[al[n]['parent']]['body']
    b = re.sub(r'(\d+\.\d)\d+', r'\1', b)
    out.append(f"  {k}: {json.dumps(b.replace(chr(34), chr(39)))},")
out.append('};')
p = pathlib.Path(__file__).parent.parent / 'js/icons.js'; p.write_text('\n'.join(out) + '\n'); print(p, p.stat().st_size)
