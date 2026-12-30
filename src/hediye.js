// Hediyelerin gidip gelmesi. Her agacin gizli bir kodu var; ntfy.sh kanali ve sifre bu koddan turetilir.
// Uygulamadan gonderilenler AES-256-GCM ile sifreli gider. Telefondan (ntfy sayfasindan) yazilanlar duz metindir.
const crypto = require('crypto');
const SUNUCU = process.env.AGAC_SUNUCU || 'https://ntfy.sh';
const ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
// Sonradan eklenen susler eski surumlerde taninmaz; onlar icin yaninda benzer bir eski sus de gonderilir.
const YENI_SUS = { cizgili: 'top', damla: 'top', sarkit: 'kar', ev: 'kurabiye', geyik: 'kurabiye' };
const TUR = ['top', 'can', 'fiyonk', 'baston', 'kurabiye', 'kalp', 'yildiz', 'kar', ...Object.keys(YENI_SUS)];
const DOKU = ['parlak', 'sim', 'cam', 'mat'];
const eskiyeUygun = h => h.tur === 'sus' && YENI_SUS[h.k] ? { ...h, k: YENI_SUS[h.k], k2: h.k } : h;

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

function sifrele(kod, veri) {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', anahtar(kod), iv);
  const govde = Buffer.concat([c.update(veri), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), govde]);
}
const kilitle = (kod, nesne) => 'A1.' + sifrele(kod, Buffer.from(JSON.stringify(nesne), 'utf8')).toString('base64url');
function sifreCoz(kod, b) {
  const d = crypto.createDecipheriv('aes-256-gcm', anahtar(kod), b.subarray(0, 12), { authTagLength: 16 });
  d.setAuthTag(b.subarray(12, 28));
  return Buffer.concat([d.update(b.subarray(28)), d.final()]);
}
const coz = (kod, metin) => JSON.parse(sifreCoz(kod, Buffer.from(metin.slice(3), 'base64url')).toString('utf8'));

const temiz = (s, n) => [...String(s ?? '').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim()].slice(0, n).join('');
const isim = s => temiz(s, 30).replace(/\s+/g, ' ');
const sayi = (v, a, b, d) => (Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d);

// Hediyenin acilacagi yilbasi. 1 Ocak'ta birakilan beklemez (null).
function yilbasi(ms) {
  const t = new Date(ms);
  return t.getMonth() === 0 && t.getDate() === 1 ? null : new Date(t.getFullYear() + 1, 0, 1).getTime();
}

// Duzenleme ve silme hakki: hediye, gonderenin gizli anahtarinin ozetini (kanit) tasir. Degisiklik istegi anahtarin
// kendisini gosterir ve yeni bir kanit birakir; eski istek tekrarlanamaz.
// Anahtarlar tek yonlu bir zincirdir: her anahtarin kaniti bir onceki anahtardir. Alici arada degisiklik kacirsa da
// yeni anahtardan geriye dogru yuruyup elindeki kaniti bulur.
const HEX = /^[0-9a-f]{32}$/;
const kanit = a => sha('kanit:' + a).toString('hex').slice(0, 32);
const ADIM = 500;
function zincir(tohum, adim) { let a = tohum; for (let i = adim; i < ADIM; i++) a = kanit(a); return a; }
function anahtarUyar(anahtar, eskiKanit) {
  for (let i = 0, a = anahtar; i < ADIM; i++) { a = kanit(a); if (a === eskiKanit) return true; }
  return false;
}
const rastgele = () => crypto.randomBytes(16).toString('hex');
const fotoAdresi = u => typeof u === 'string' && u.length < 300 && u.startsWith(SUNUCU + '/file/') ? u : null;

// ntfy olayini guvenilir bir hediye nesnesine cevirir; taninmayani atar (null).
// Silme icin { islem: 'sil' }, duzenleme icin islem: 'duzenle' tasiyan hediye doner.
function yorumla(kod, olay) {
  if (olay.event !== 'message' || typeof olay.message !== 'string' || olay.attachment) return null;
  const zaman = (Number(olay.time) || Date.now() / 1000) * 1000, taban = { id: String(olay.id), zaman, acildi: false, kilit: null };
  if (olay.message.startsWith('A1.')) {
    let h;
    try { h = coz(kod, olay.message); } catch { return null; }
    if (!h || typeof h !== 'object') return null;
    if (h.tur === 'sil') return HEX.test(h.hid) && HEX.test(h.anahtar) ? { islem: 'sil', hid: h.hid, anahtar: h.anahtar } : null;
    if (HEX.test(h.hid) && HEX.test(h.kanit)) {
      Object.assign(taban, { hid: h.hid, kanit: h.kanit });
      if (HEX.test(h.anahtar)) Object.assign(taban, { islem: 'duzenle', anahtar: h.anahtar });
    }
    const kim = isim(h.kim) || 'Gizli Noel Baba', not = temiz(h.not, 280), c = Math.round(sayi(h.c, 0, 7, 0));
    if (h.tur === 'sus') {
      const k = TUR.includes(h.k2) ? h.k2 : h.k;
      if (!TUR.includes(k)) return null;
      return { ...taban, tur: 'sus', kim, not, c, k, d: DOKU.includes(h.d) ? h.d : 'parlak', r: sayi(h.r, 5, 13, 8.5), x: sayi(h.x, 20, 300, 160), y: sayi(h.y, 50, 372, 230) };
    }
    if (h.tur !== 'kutu') return null;
    return { ...taban, tur: 'kutu', kim, not, c: Math.min(5, c), kilit: h.yilbasi === true ? yilbasi(zaman) : null,
      ...(fotoAdresi(h.foto) && HEX.test(h.fk) ? { foto: 'bekliyor', fotoUrl: h.foto, fk: h.fk } : {}) };
  }
  // Telefondan: "Isim: not"
  const m = olay.message.match(/^\s*([^:\n]{1,30}):\s*([\s\S]+)$/);
  const kim = isim(olay.title) || (m && !/^https?$/i.test(m[1].trim()) && isim(m[1])) || 'Bir arkadaşın';
  const not = temiz(m && kim === isim(m[1]) ? m[2] : olay.message, 280);
  return not ? { ...taban, tur: 'kutu', kim, not, c: parseInt(sha(olay.id).toString('hex').slice(0, 2), 16) % 6 } : null;
}

async function yolla(kod, govde, baslik, nereye = kanal(kod)) {
  if (!kodOku(kod)) throw new Error('Bu ağaç kodu geçerli değil.');
  let y;
  try {
    y = await fetch(`${SUNUCU}/${nereye}`, { method: baslik ? 'PUT' : 'POST', body: govde, headers: baslik, signal: AbortSignal.timeout(baslik ? 90000 : 15000) });
  } catch { throw new Error('Bağlantı kurulamadı. İnternetini kontrol edip yeniden dene.'); }
  if (y.status === 429) throw new Error('Çok hızlı ya da bugün çok fazla hediye bıraktın. Biraz bekleyip yeniden dene.');
  if (y.status === 413) throw new Error('Fotoğraf çok büyük ya da bugünkü fotoğraf hakkın doldu. Daha sonra yeniden dene.');
  if (!y.ok) throw new Error('Gönderilemedi (hata ' + y.status + '). Biraz sonra yeniden dene.');
  return y;
}
const gonder = (kod, h) => yolla(kod, kilitle(kod, eskiyeUygun(h)));

// Fotograf once sifreli dosya olarak yuklenir, adresi hediyenin icine yazilir. Sunucu dosyayi yaklasik 3 saat saklar.
const FOTO_SINIR = 1.9e6;
async function fotoYukle(kod, veri) {
  if (veri.length > FOTO_SINIR) throw new Error('Fotoğraf çok büyük. Daha küçük bir fotoğraf seç.');
  const y = await yolla(kod, sifrele(kod, veri), { Filename: 'foto.bin', Message: kilitle(kod, { tur: 'foto' }) });
  let u;
  try { u = fotoAdresi((await y.json()).attachment?.url); } catch { /* asagida */ }
  if (!u) throw new Error('Fotoğraf yüklenemedi. Biraz sonra yeniden dene.');
  return { foto: u, fk: sha(veri).toString('hex').slice(0, 32) };
}
const jpegMi = b => b.length > 4 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
// Cozulmus JPEG doner. Dosya artik yoksa null, gecici sorunda hata firlatir.
async function fotoIndir(kod, url, fk) {
  if (!fotoAdresi(url)) return null;
  const y = await fetch(url, { signal: AbortSignal.timeout(90000), redirect: 'error' });
  if (y.status === 404 || y.status === 410) return null;
  if (!y.ok || Number(y.headers.get('content-length')) > 2.2e6) throw new Error('HTTP ' + y.status);
  const parca = []; let n = 0;
  for await (const p of y.body) { n += p.length; if (n > 2.2e6) return null; parca.push(p); }
  let b;
  try { b = sifreCoz(kod, Buffer.concat(parca)); } catch { return null; }
  return jpegMi(b) && sha(b).toString('hex').slice(0, 32) === fk ? b : null;
}

// ---------- vitrin: arkadaslarin gorebildigi agac tarifi ----------
// Yalnizca gorunus gider (renkler, suslerin yeri, kutu sayisi); isim, not ve fotograf gitmez. Ayri bir kanalda durur.
// Her sus 4 bayt: 4 bit cesit, 3 renk, 2 doku, 9 x, 9 y, 5 boyut. TUR ve DOKU sirasi degismemeli, yenileri sona eklenmeli.
const vitrinKanal = kod => 'agac-' + sha('vitrin:' + kodOku(kod)).toString('hex').slice(0, 32);
const kisa = s => /^[a-z]{1,14}$/.test(s) ? s : '';
function vitrinPaket(v) {
  const l = v.items.filter(o => TUR.includes(o.k)).slice(-400), b = Buffer.alloc(l.length * 4);
  l.forEach((o, i) => b.writeUInt32BE(((TUR.indexOf(o.k) << 28) | (sayi(o.c, 0, 7, 0) << 25) | (Math.max(0, DOKU.indexOf(o.d)) << 23)
    | (Math.round(sayi(o.x, 0, 320, 160)) << 14) | (Math.round(sayi(o.y, 0, 440, 230)) << 5) | Math.round((sayi(o.r, 5, 13, 8.5) - 5) * 2)) >>> 0, i * 4));
  return { tur: 'vitrin', a: [v.tree, v.gar, v.lights, v.top, v.glow].map(kisa), m: v.mod, s: b.toString('base64'), k: v.kutu.slice(0, 8), n: v.kutuSayi };
}
function vitrinAc(h) {
  if (!h || h.tur !== 'vitrin') return null;
  if (h.kapali === true) return { kapali: true };
  if (!Array.isArray(h.a) || typeof h.s !== 'string') return null;
  const b = Buffer.from(h.s, 'base64'), items = [];
  for (let i = 0; i + 4 <= b.length && i < 1600; i += 4) {
    const n = b.readUInt32BE(i), k = TUR[n >>> 28];
    if (k) items.push({ k, c: (n >>> 25) & 7, d: DOKU[(n >>> 23) & 3], x: (n >>> 14) & 511, y: (n >>> 5) & 511, r: Math.min(13, 5 + (n & 31) / 2) });
  }
  const [tree, gar, lights, top, glow] = h.a.map(kisa);
  return { dekor: { items, tree, gar, lights, top, glow }, mod: Math.round(sayi(h.m, 0, 3, 0)), kutu: (Array.isArray(h.k) ? h.k : []).slice(0, 8).map(c => Math.round(sayi(c, 0, 5, 0))) };
}
const vitrinYolla = (kod, nesne) => yolla(kod, kilitle(kod, nesne), undefined, vitrinKanal(kod));
// Son 12 saatte birakilan en yeni tarifi okur; yoksa null.
async function vitrinOku(kod) {
  const y = await fetch(`${SUNUCU}/${vitrinKanal(kod)}/json?poll=1&since=all`, { signal: AbortSignal.timeout(15000) });
  if (!y.ok) throw new Error('HTTP ' + y.status);
  let son = null;
  for (const s of (await y.text()).slice(-2e6).split('\n')) {
    try {
      const o = JSON.parse(s);
      if (o.event !== 'message' || !o.message.startsWith('A1.')) continue;
      const v = vitrinAc(coz(kod, o.message));
      if (v && (!son || o.time * 1000 >= son.zaman)) son = { ...v, zaman: o.time * 1000 };
    } catch { /* bozuk satir atlanir */ }
  }
  return son;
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

module.exports = { SUNUCU, yeniKod, kodOku, kanal, kilitle, coz, yorumla, yilbasi, gonder, fotoYukle, fotoIndir, jpegMi, kanit, ADIM, zincir, anahtarUyar, rastgele, vitrinPaket, vitrinAc, vitrinYolla, vitrinOku, dinle, isim, temiz };
