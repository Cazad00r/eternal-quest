// Kullanıcı adı penceresi: ana menü, savaşçı yaratma ve karakter ekranı ortak kullanır
import { ICONS } from './icons.js';
import { play } from './audio.js';

const $ = (i) => document.getElementById(i);
const ADLAR = ['Alaz', 'Aybars', 'Asena', 'Bozkurt', 'Börü', 'Çağrı', 'Demirhan', 'Ela', 'Gökalp', 'Ilgaz', 'İlay', 'Kayra', 'Korkut', 'Köroğlu', 'Mete', 'Nehir', 'Oğuzhan', 'Pusat', 'Rüzgâr', 'Sancak', 'Selcen', 'Tomris', 'Toprak', 'Umay', 'Yağız', 'Yıldız'];
export const cleanName = (t) => t.normalize('NFC').replace(/\s+/g, ' ').trim();
export function nameErr(t) { const n = [...t].length; return n < 3 ? 'Ad en az 3 harf olmalı.' : n > 14 ? 'Ad en çok 14 harf olabilir.' : !/^[\p{L}\p{N}]+(?:[ _-][\p{L}\p{N}]+)?$/u.test(t) ? 'Yalnız harf, rakam ve tek boşluk kullan.' : !/\p{L}/u.test(t) ? 'Adda en az bir harf olmalı.' : ''; }
export function askName({ v = '', go = 'Kaydet', text = 'Adın köylülerin sözlerinde ve başının üstünde görünür.', done, taken = [] }) {
  const i = $('ad'), h = $('adh'), box = $('adlar'), shut = () => { i.blur(); box.hidden = true; scrollTo(0, 0); }, bad = () => { const t = cleanName(i.value), e = nameErr(t); return e || (taken.some((x) => x.toLocaleLowerCase('tr') === t.toLocaleLowerCase('tr')) ? 'Bu adda bir savaşçın zaten var.' : ''); };
  $('adm').textContent = text; $('adgo').textContent = go; i.value = v; h.textContent = ''; box.hidden = false; $('zar').innerHTML = `<svg viewBox="0 0 512 512" aria-hidden="true">${ICONS.dice}</svg>`;
  i.oninput = () => { h.textContent = i.value && [...cleanName(i.value)].length > 2 ? bad() : ''; }; i.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); $('adgo').click(); } };
  $('zar').onclick = () => { const L = ADLAR.filter((a) => a !== i.value && !taken.includes(a)); i.value = L[Math.floor(Math.random() * L.length)]; h.textContent = ''; play('ui'); };
  $('adno').onclick = shut; $('adgo').onclick = () => { const e = bad(); if (e) { h.textContent = e; i.focus(); return; } shut(); done(cleanName(i.value)); };
}
