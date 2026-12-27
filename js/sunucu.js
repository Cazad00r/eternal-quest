// Çevrim içi sunucunun adresi. Boşken oyundaki oda düğmesi görünmez, oyun yalnız tek kişilik çalışır.
const ADRES = 'https://asterra-online.hakancanalsaat.workers.dev';
const yerel = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
export const SUNUCU = yerel ? 'http://localhost:8787' : ADRES;
