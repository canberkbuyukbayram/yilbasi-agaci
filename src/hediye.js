// Hediyelerin gidip gelmesi. Her agacin gizli bir kodu var; ntfy.sh kanali ve sifre bu koddan turetilir.
// Uygulamadan gonderilenler AES-256-GCM ile sifreli gider. Telefondan (ntfy sayfasindan) yazilanlar duz metindir.
const crypto = require('crypto');
const SUNUCU = process.env.AGAC_SUNUCU || 'https://ntfy.sh';
const ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const TUR = ['top', 'can', 'fiyonk', 'baston', 'kurabiye', 'kalp', 'yildiz', 'kar'];

const sha = s => crypto.createHash('sha256').update(s).digest();

function yeniKod() {
  let ham = '';
  for (const b of crypto.randomBytes(25)) ham += ABC[b & 31];
  return 'AGAC-' + ham.match(/.{5}/g).join('-');
}
// Bosluk, tire, kucuk harf farkini ve O/0, I/1 karisikligini tolere eder. Gecersizse null.
function kodOku(metin) {
  let s = String(metin || '').replace(/[ıİ]/g, 'I').toUpperCase().replace(/[^0-9A-Z]/g, '');
  if (s.length === 29 && s.startsWith('AGAC')) s = s.slice(4);
  s = s.replace(/O/g, '0').replace(/[IL]/g, '1');
  return /^[0-9A-HJKMNP-TV-Z]{25}$/.test(s) ? 'AGAC-' + s.match(/.{5}/g).join('-') : null;
}
const kanal = kod => 'agac-' + sha('kanal:' + kodOku(kod)).toString('hex').slice(0, 32);
const anahtar = kod => sha('anahtar:' + kodOku(kod));

function kilitle(kod, nesne) {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', anahtar(kod), iv);
  const govde = Buffer.concat([c.update(JSON.stringify(nesne), 'utf8'), c.final()]);
  return 'A1.' + Buffer.concat([iv, c.getAuthTag(), govde]).toString('base64url');
}
function coz(kod, metin) {
  const b = Buffer.from(metin.slice(3), 'base64url');
  const d = crypto.createDecipheriv('aes-256-gcm', anahtar(kod), b.subarray(0, 12), { authTagLength: 16 });
  d.setAuthTag(b.subarray(12, 28));
  return JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8'));
}

const temiz = (s, n) => [...String(s ?? '').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim()].slice(0, n).join('');
const isim = s => temiz(s, 30).replace(/\s+/g, ' ');
const sayi = (v, a, b, d) => (Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d);

// Hediyenin acilacagi yilbasi. 1 Ocak'ta birakilan beklemez (null).
function yilbasi(ms) {
  const t = new Date(ms);
  return t.getMonth() === 0 && t.getDate() === 1 ? null : new Date(t.getFullYear() + 1, 0, 1).getTime();
}

// ntfy olayini guvenilir bir hediye nesnesine cevirir; taninmayani atar (null).
function yorumla(kod, olay) {
  if (olay.event !== 'message' || typeof olay.message !== 'string' || olay.attachment) return null;
  const zaman = (Number(olay.time) || Date.now() / 1000) * 1000, taban = { id: String(olay.id), zaman, acildi: false, kilit: null };
  if (olay.message.startsWith('A1.')) {
    let h;
    try { h = coz(kod, olay.message); } catch { return null; }
    if (!h || typeof h !== 'object') return null;
    const kim = isim(h.kim) || 'Gizli Noel Baba', not = temiz(h.not, 280), c = Math.round(sayi(h.c, 0, 7, 0));
    if (h.tur === 'sus') {
      if (!TUR.includes(h.k)) return null;
      return { ...taban, tur: 'sus', kim, not, c, k: h.k, r: sayi(h.r, 5, 13, 8.5), x: sayi(h.x, 20, 300, 160), y: sayi(h.y, 50, 372, 230) };
    }
    if (h.tur !== 'kutu') return null;
    return { ...taban, tur: 'kutu', kim, not, c: Math.min(5, c), kilit: h.yilbasi === true ? yilbasi(zaman) : null };
  }
  // Telefondan: "Isim: not"
  const m = olay.message.match(/^\s*([^:\n]{1,30}):\s*([\s\S]+)$/);
  const kim = isim(olay.title) || (m && !/^https?$/i.test(m[1].trim()) && isim(m[1])) || 'Bir arkadaşın';
  const not = temiz(m && kim === isim(m[1]) ? m[2] : olay.message, 280);
  return not ? { ...taban, tur: 'kutu', kim, not, c: parseInt(sha(olay.id).toString('hex').slice(0, 2), 16) % 6 } : null;
}

async function gonder(kod, h) {
  if (!kodOku(kod)) throw new Error('Bu ağaç kodu geçerli değil.');
  let y;
  try {
    y = await fetch(`${SUNUCU}/${kanal(kod)}`, { method: 'POST', body: kilitle(kod, h), signal: AbortSignal.timeout(15000) });
  } catch { throw new Error('Bağlantı kurulamadı. İnternetini kontrol edip yeniden dene.'); }
  if (y.status === 429) throw new Error('Çok hızlı ya da bugün çok fazla hediye bıraktın. Biraz bekleyip yeniden dene.');
  if (!y.ok) throw new Error('Hediye bırakılamadı (hata ' + y.status + '). Biraz sonra yeniden dene.');
}

// Kanali surekli dinler; kopunca bekleyip yeniden baglanir. Donen fonksiyonla durdurulur.
function dinle(kod, nereden, geldi, durum) {
  let bitti = false, kes = null, bekle = 3000;
  (async () => {
    while (!bitti) {
      kes = new AbortController();
      let nobet;
      const kur = () => { clearTimeout(nobet); nobet = setTimeout(() => kes.abort(), 150000); };
      try {
        kur();
        const y = await fetch(`${SUNUCU}/${kanal(kod)}/json?since=${nereden()}`, { signal: kes.signal });
        if (!y.ok) throw new Error('HTTP ' + y.status);
        durum(true); bekle = 3000;
        let tampon = '';
        const cozucu = new TextDecoder();
        for await (const p of y.body) {
          kur();
          tampon += cozucu.decode(p, { stream: true });
          const satir = tampon.split('\n');
          tampon = satir.pop();
          if (tampon.length > 1e6) throw new Error('uzun satir');
          for (const s of satir) { if (!s.trim()) continue; let o; try { o = JSON.parse(s); } catch { continue; } if (!bitti) geldi(o); }
        }
      } catch { /* asagida yeniden denenir */ }
      clearTimeout(nobet);
      if (bitti) break;
      durum(false);
      await new Promise(r => setTimeout(r, bekle));
      bekle = Math.min(bekle * 2, 60000);
    }
  })();
  return () => { bitti = true; kes?.abort(); };
}

module.exports = { SUNUCU, yeniKod, kodOku, kanal, kilitle, coz, yorumla, gonder, dinle, isim, temiz };
