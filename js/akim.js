// Öteki oyuncuların hareketini akıcı oynatır. Gelen her konum hızıyla birlikte saklanır; bekleme payı bağlantının o anki dalgalanmasına göre
// kısalır ya da uzar. İleti geç kalırsa savaşçı donmaz, son hızıyla kısa bir süre yürümeyi sürdürür ve doğru yerine yumuşakça oturur.
const { min, max, abs, exp, hypot, sin, cos, atan2 } = Math, aci = (a, b) => atan2(sin(a - b), cos(a - b));
export const EN_AZ = 70, EN_COK = 280, SUR = 260; // ms: en kısa ve en uzun bekleme, ileti gelmezse sürdürülen yürüyüş
export class Akim {
  constructor() { this.L = []; this.off = null; this.dal = 25; this.gec = 110; this.x = this.z = this.d = this.v = 0; this.var = false; this.son = null; }
  // p: [zaman, x, z, yön, durum, sıra, tür, can, at, hız x, hız z]
  al(p, n) {
    const f = n - p[0]; if (this.off == null || abs(f - this.off) > 4000) { this.off = f; this.L.length = 0; this.dal = 25; } else if (f < this.off) this.off = f; else this.off += (f - this.off) * 0.004;
    const g = f - this.off; this.dal += (g - this.dal) * (g > this.dal ? 0.4 : 0.02); const s = this.L.at(-1); if (s && p[0] <= s[0]) return false;
    // Eski sürüm hız göndermez; iki konumun arasından bulunur
    if (p.length < 11) { const dt = s ? p[0] - s[0] : 0; p = [...p.slice(0, 9), dt > 20 && dt < 260 ? (p[1] - s[1]) / dt * 1000 : 0, dt > 20 && dt < 260 ? (p[2] - s[2]) / dt * 1000 : 0]; }
    this.L.push(p); if (this.L.length > 30) this.L.shift(); this.son = p; return true;
  }
  oyna(n, dt) {
    const L = this.L; if (!L.length) return null; const hedef = min(EN_COK, max(EN_AZ, 45 + this.dal * 1.15)); this.gec += max(-60 * dt, min(180 * dt, hedef - this.gec)); // pay yavaşça değişir, hareket hızlanıp yavaşlamış görünmez
    const t = n - this.off - this.gec; while (L.length > 1 && L[1][0] <= t) L.shift(); const a = L[0], b = L[1]; let x, z, d = a[3];
    if (b && t > a[0]) {
      const ta = max(a[0], b[0] - 150), D = (b[0] - ta) / 1000, q = max(0, min(1, (t - ta) / 1000 / D)); d += aci(b[3], d) * q;
      if (hypot(b[1] - a[1], b[2] - a[2]) > 9) { x = a[1]; z = a[2]; } else { // iki konum arası, uçlardaki hızlara uyan bir eğridir; dönüşler köşeli görünmez
        const q2 = q * q, q3 = q2 * q, h1 = 2 * q3 - 3 * q2 + 1, h2 = q3 - 2 * q2 + q, h3 = -2 * q3 + 3 * q2, h4 = q3 - q2, uz = a[0] < ta ? 0 : 1; x = h1 * a[1] + h2 * D * a[9] * uz + h3 * b[1] + h4 * D * b[9]; z = h1 * a[2] + h2 * D * a[10] * uz + h3 * b[2] + h4 * D * b[10]; }
    } else { const e = max(0, min(SUR, t - a[0])) / 1000, y = e - e * e / (2 * SUR / 1000) * 0.6; x = a[1] + a[9] * y; z = a[2] + a[10] * y; }
    const uz = hypot(x - this.x, z - this.z);
    if (!this.var || uz > 9) { this.x = x; this.z = z; this.d = d; this.v = 0; this.var = true; }
    else { const k = 1 - exp(-24 * dt), ox = this.x, oz = this.z; this.x += (x - ox) * k; this.z += (z - oz) * k; const v = dt > 0 ? min(16, hypot(this.x - ox, this.z - oz) / dt) : 0; this.v += (v - this.v) * (1 - exp(-14 * dt)); this.d += aci(d, this.d) * (1 - exp(-20 * dt)); }
    return a;
  }
}
