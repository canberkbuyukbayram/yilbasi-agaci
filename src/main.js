const { app, BrowserWindow, Tray, Menu, nativeImage, ipcMain, screen, clipboard, powerMonitor, dialog } = require('electron');
const { execFile } = require('child_process');
const path = require('path'), fs = require('fs');
const H = require('./hediye');

const MAC = process.platform === 'darwin';
if (process.env.AGAC_VERI) app.setPath('userData', process.env.AGAC_VERI);
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
if (!app.requestSingleInstanceLock()) app.quit();

// ---------- kayit ----------
const dosya = () => path.join(app.getPath('userData'), 'durum.json');
let d;
function yukle() {
  try { d = JSON.parse(fs.readFileSync(dosya(), 'utf8')); } catch { d = {}; }
  d = { isim: '', arkadas: [], dekor: null, gelen: [], giden: [], kaldirilan: [], gorulen: [], son: 0, boyut: 1, konum: null, mod: 0, kar: true, karOnde: false, ses: true, ...d };
  if (!H.kodOku(d.kod)) d.kod = H.yeniKod();
}
function kaydet() {
  const t = dosya() + '.tmp';
  fs.mkdirSync(path.dirname(t), { recursive: true });
  fs.writeFileSync(t, JSON.stringify(d)); fs.renameSync(t, dosya());
}

// Fotograflar durum.json yerine ayri dosyalarda durur.
const fotoYolu = ad => path.join(app.getPath('userData'), 'foto', ad.replace(/[^\w-]/g, '') + '.jpg');
function fotoYaz(ad, veri) { const y = fotoYolu(ad); fs.mkdirSync(path.dirname(y), { recursive: true }); fs.writeFileSync(y, veri); }
function fotoSil(ad) { try { fs.unlinkSync(fotoYolu(ad)); } catch { /* yoksa sorun degil */ } }
function fotoOku(ad) { try { return fs.readFileSync(fotoYolu(ad)); } catch { return null; } }

// ---------- pencereler ----------
let agac, panel, bildirim, tepsi, durdur, bagli = false, kar = [];
const kartlar = new Map();
function pencere(sayfa, o, sorgu) {
  const w = new BrowserWindow({ show: false, ...o, webPreferences: { preload: path.join(__dirname, 'preload.js'), backgroundThrottling: false } });
  w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  w.webContents.on('will-navigate', e => e.preventDefault());
  w.loadFile(path.join(__dirname, sayfa), { query: sorgu || {} });
  return w;
}
const saydam = { frame: false, transparent: true, backgroundColor: '#00000000', hasShadow: false, resizable: false, maximizable: false, minimizable: false, fullscreenable: false, skipTaskbar: true };
// Mac: masaustu penceresi (Expose'de sabit kalir), ama simgelerin ustunde, normal pencerelerin altinda.
const masaustu = MAC ? { type: 'desktop' } : { focusable: false };
function altaAl(w) { if (MAC) w.setAlwaysOnTop(true, 'normal', -1); }

const olcu = () => ({ width: Math.round(320 * d.boyut), height: Math.round(440 * d.boyut) });
function agacAc() {
  const a = screen.getPrimaryDisplay().workArea, o = olcu();
  let k = d.konum && { x: d.konum[0], y: d.konum[1] };
  if (k) { const e = screen.getDisplayMatching({ ...k, ...o }).workArea; if (k.x + o.width < e.x + 40 || k.x > e.x + e.width - 40 || k.y + o.height < e.y + 40 || k.y > e.y + e.height - 40) k = null; }
  k ||= { x: a.x + a.width - o.width - 20, y: a.y + a.height - o.height - 4 };
  agac = pencere('agac.html', { ...saydam, ...masaustu, ...k, ...o });
  altaAl(agac);
  agac.once('ready-to-show', () => agac.showInactive());
}
function karKur() {
  kar.forEach(w => w.destroy()); kar = [];
  if (!d.kar) return;
  for (const e of screen.getAllDisplays()) {
    const w = pencere('kar.html', { ...saydam, ...masaustu, ...e.bounds, focusable: false, enableLargerThanScreen: true });
    w.setIgnoreMouseEvents(true);
    if (d.karOnde) { w.setAlwaysOnTop(true, 'screen-saver'); } else altaAl(w);
    w.once('ready-to-show', () => { w.setBounds(e.bounds); w.showInactive(); });
    kar.push(w);
  }
}
function panelAc(sekme) {
  if (panel) { yolla(panel, 'sekme', sekme); } else {
    const a = screen.getPrimaryDisplay().workArea;
    panel = pencere('panel.html', { width: Math.min(900, a.width), height: Math.min(800, a.height), minWidth: 720, minHeight: 520, title: 'Yılbaşı Ağacı', backgroundColor: '#14223a', autoHideMenuBar: true }, { sekme });
    panel.once('ready-to-show', () => { panel.show(); if (MAC) app.focus({ steal: true }); });
    panel.on('closed', () => { panel = null; });
    return;
  }
  panel.show(); if (MAC) app.focus({ steal: true });
}
function kartAc(id) {
  const g = d.gelen.find(g => g.id === id);
  if (!g) return;
  if (kartlar.has(id)) return kartlar.get(id).focus();
  const w = pencere('kart.html', { ...saydam, width: 400, height: g.foto ? 620 : 500, alwaysOnTop: true }, { id });
  kartlar.set(id, w);
  w.once('ready-to-show', () => { w.show(); if (MAC) app.focus({ steal: true }); });
  w.on('closed', () => kartlar.delete(id));
}
const yolla = (w, ad, v) => { if (w && !w.isDestroyed()) w.webContents.send('olay', ad, v); };
function herkese() { const v = gorunum(); [agac, panel, ...kartlar.values()].forEach(w => yolla(w, 'durum', v)); menuKur(); }
const gorunum = () => ({ isim: d.isim, kod: d.kod, telefon: `${H.SUNUCU}/${H.kanal(d.kod)}`, arkadas: d.arkadas, dekor: d.dekor, gelen: d.gelen.map(({ fotoUrl, kanit, ...g }) => g), giden: d.giden.map(({ anahtar, tohum, fotoUrl, ...g }) => g), surum: app.getVersion(), mod: d.mod, kar: d.kar, karOnde: d.karOnde, ses: d.ses, bagli, acilista: app.isPackaged && app.getLoginItemSettings().openAtLogin, simdi: Date.now() });

// ---------- yandan bildirim ----------
let sira = [], toplu = null, gosteriliyor = false;
function haberVer(g) { sira.push(g); clearTimeout(toplu); toplu = setTimeout(bildir, 700); }
function bildir() {
  if (gosteriliyor || !sira.length) return;
  gosteriliyor = true;
  // "Acilmaya hazir" haberi tek basina gosterilir; gonderen ismi olmadigi icin toplu habere karismaz.
  const h = sira.findIndex(g => g.hazir || g.guncel);
  const l = h >= 0 ? sira.splice(h, 1) : sira.splice(0, sira.length > 3 ? sira.length : 1), g = l[l.length - 1];
  const v = l.length > 1
    ? { baslik: `${g.kim} ve başkaları sana hediye bıraktı!`, alt: `Ağacında ${l.length} yeni hediye var`, tur: 'kutu', c: g.c, sekme: 'gelen' }
    : g.hazir ? { baslik: 'Mutlu yıllar!', alt: `${g.hazir} yılbaşı hediyen açılmaya hazır`, tur: 'kutu', c: 0, sekme: 'gelen' }
    : g.guncel ? { baslik: `${g.kim} hediyesine fotoğraf ekledi!`, alt: 'Görmek için tıkla', tur: 'kutu', c: g.c, id: g.id }
    : g.tur === 'sus' ? { baslik: `${g.kim} ağacına süs astı!`, alt: g.not || 'Görmek için tıkla', tur: 'sus', k: g.k, c: g.c, id: g.id }
    : { baslik: `${g.kim} sana hediye bıraktı!`, alt: g.kilit ? 'Yılbaşında açılacak' : 'Açmak için tıkla', tur: 'kutu', c: g.c, id: g.id };
  v.ses = d.ses;
  const a = screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).workArea;
  bildirim = pencere('bildirim.html', { ...saydam, width: 380, height: 120, x: a.x + a.width - 380, y: a.y + 10, alwaysOnTop: true, focusable: false }, { v: JSON.stringify(v) });
  bildirim.setAlwaysOnTop(true, 'screen-saver');
  const w = bildirim;
  w.once('ready-to-show', () => w.showInactive());
  const zaman = setTimeout(() => { if (!w.isDestroyed()) w.close(); }, 9500);
  w.on('closed', () => { clearTimeout(zaman); gosteriliyor = false; setTimeout(bildir, 250); });
}

// ---------- hediye alma ----------
function dinlemeyeBasla() {
  durdur?.();
  durdur = H.dinle(d.kod, () => d.son ? d.son - 5 : 'all', olay => {
    if (olay.event !== 'message' || d.gorulen.includes(olay.id)) return;
    d.gorulen = [...d.gorulen.slice(-400), olay.id];
    d.son = Math.max(d.son, Number(olay.time) || 0);
    const g = H.yorumla(d.kod, olay);
    if (g) hediyeAl(g);
    kaydet(); herkese();
  }, b => { if (b !== bagli) { bagli = b; herkese(); if (b) d.gelen.forEach(g => fotoAl(g)); } });
}
function hediyeAl({ islem, anahtar, ...g }) {
  const eski = g.hid && d.gelen.find(x => x.hid === g.hid);
  if (islem === 'sil') {
    if (eski) { if (!H.anahtarUyar(anahtar, eski.kanit)) return; gelenSil(eski); sira = sira.filter(x => x.id !== eski.id); }
    d.kaldirilan = [...d.kaldirilan.slice(-300), g.hid];
    return;
  }
  if (g.hid && d.kaldirilan.includes(g.hid)) return;
  if (!eski) {
    d.gelen.push(g);
    while (d.gelen.length > 300) gelenSil(d.gelen[0]);
    haberVer(g); fotoAl(g);
    return;
  }
  if (islem !== 'duzenle' || g.tur !== eski.tur || !H.anahtarUyar(anahtar, eski.kanit)) return;
  const { id, zaman, acildi } = eski, ayni = g.foto && eski.fk === g.fk && eski.foto === 'hazir';
  const kilit = g.kilit && !acildi ? H.yilbasi(zaman) : null;
  for (const k of ['foto', 'fotoUrl', 'fk']) delete eski[k];
  Object.assign(eski, g, { id, zaman, acildi, kilit: kilit > Date.now() ? kilit : null });
  if (ayni) eski.foto = 'hazir'; else { fotoSil(id); fotoAl(eski, acildi); }
}
function gelenSil(g) { d.gelen = d.gelen.filter(x => x !== g); fotoSil(g.id); }

// Fotograf sunucuda kisa sure durdugu icin hediye acilmasa da hemen indirilir.
const inen = new Set();
async function fotoAl(g, haber) {
  const url = g.fotoUrl;
  if (g.foto !== 'bekliyor' || inen.has(url)) return;
  inen.add(url);
  try { await fotoDene(g, url, haber); } finally { inen.delete(url); }
}
async function fotoDene(g, url, haber) {
  for (let i = 0; i < 6; i++) {
    let b;
    try { b = await H.fotoIndir(d.kod, url, g.fk); } catch { await new Promise(r => setTimeout(r, 4000 * 2 ** i)); }
    if (!d.gelen.includes(g) || g.fotoUrl !== url) return;
    if (b === undefined) continue;
    if (b) fotoYaz(g.id, b);
    g.foto = b ? 'hazir' : 'yok';
    kaydet(); herkese();
    if (b && haber) haberVer({ guncel: true, kim: g.kim, c: g.c, id: g.id });
    return;
  }
}
function kilitBak() {
  const h = d.gelen.filter(g => g.kilit && g.kilit <= Date.now());
  if (!h.length) return;
  h.forEach(g => { g.kilit = null; });
  kaydet(); herkese(); haberVer({ hazir: h.length });
}

// ---------- sayfalardan gelen istekler ----------
let tut = null;
function gidenSil(g) { d.giden = d.giden.filter(x => x !== g); fotoSil('giden-' + g.hid); }
// Siradaki degisikligin anahtari. Adim gondermeden once kaydedilir: hata gorunen istek aslinda ulasmis olabilir,
// yeniden denemede ayni anahtar kullanilirsa alici onu eski sayar.
function degisiklikAnahtari(g) {
  if (!g.tohum) { g.tohum = H.rastgele(); g.adim = 0; }
  let anahtar = g.anahtar; // zincirden onceki surumle birakilan hediyenin ilk degisikligi
  if (!anahtar) {
    if (g.adim >= H.ADIM) throw new Error('Bu hediye çok fazla değiştirildi, artık değiştirilemez.');
    anahtar = H.zincir(g.tohum, ++g.adim);
  }
  kaydet();
  return { anahtar, kanit: H.zincir(g.tohum, g.adim) };
}
function hediyeKur(h) {
  const o = { tur: h.tur === 'sus' ? 'sus' : 'kutu', c: h.c, not: H.temiz(h.not, 280) };
  return o.tur === 'sus' ? { ...o, k: h.k, x: h.x, y: h.y, r: h.r } : { ...o, yilbasi: !!h.yilbasi };
}
function fotoOkunur(v) {
  const b = Buffer.from(v);
  if (!H.jpegMi(b)) throw new Error('Bu fotoğraf açılamadı. JPG ya da PNG bir fotoğraf seç.');
  return b;
}
const istek = {
  durum: () => gorunum(),
  isim: v => { d.isim = H.isim(v); },
  dekor: v => { if (v && Array.isArray(v.items)) d.dekor = v; },
  mod: v => { d.mod = v & 3; },
  tut: () => { const c = screen.getCursorScreenPoint(), b = agac.getBounds(); tut = { dx: b.x - c.x, dy: b.y - c.y }; return false; },
  tasi: () => { if (tut) { const c = screen.getCursorScreenPoint(); agac.setBounds({ x: c.x + tut.dx, y: c.y + tut.dy, ...olcu() }); } return false; },
  birak: () => { tut = null; const b = agac.getBounds(); d.konum = [b.x, b.y]; },
  boyut: v => { boyutla(d.boyut + (Number(v) || 0)); return false; },
  kart: id => { kartAc(id); return false; },
  acildi: id => { const g = d.gelen.find(g => g.id === id); if (g && !g.kilit) g.acildi = true; },
  kaldir: id => { const g = d.gelen.find(g => g.id === id); if (!g) return; gelenSil(g); if (g.hid) d.kaldirilan = [...d.kaldirilan.slice(-300), g.hid]; },
  // Kilitli hediyenin fotografi yilbasina kadar verilmez.
  foto: ({ id, hid }) => {
    const g = id ? d.gelen.find(g => g.id === id && g.foto === 'hazir' && !g.kilit) : d.giden.find(g => g.hid === hid && g.foto);
    const b = g && fotoOku(id ? g.id : 'giden-' + g.hid);
    return { url: b ? 'data:image/jpeg;base64,' + b.toString('base64') : null };
  },
  fotoKaydet: async id => {
    const g = d.gelen.find(g => g.id === id && g.foto === 'hazir' && !g.kilit), b = g && fotoOku(g.id);
    if (!b) throw new Error('Fotoğraf bulunamadı.');
    const s = await dialog.showSaveDialog(kartlar.get(id), { defaultPath: path.join(app.getPath('pictures'), 'yilbasi-hediyesi.jpg'), filters: [{ name: 'JPEG', extensions: ['jpg'] }] });
    if (!s.canceled && s.filePath) fs.writeFileSync(s.filePath, b);
    return false;
  },
  panel: s => { panelAc(s); return false; },
  kopyala: v => { clipboard.writeText(String(v)); return false; },
  ayar: ([ad, v]) => {
    if (ad === 'acilista') { if (app.isPackaged) app.setLoginItemSettings({ openAtLogin: !!v }); return; }
    if (['kar', 'karOnde', 'ses'].includes(ad)) { d[ad] = !!v; if (ad !== 'ses') karKur(); }
  },
  arkadasEkle: ({ isim, kod }) => {
    const k = H.kodOku(kod), i = H.isim(isim);
    if (!i) throw new Error('Arkadaşının ismini yaz.');
    if (!k) throw new Error('Bu kod geçerli değil. AGAC- ile başlayan kodun tamamını yapıştır.');
    if (k === d.kod) throw new Error('Bu senin kendi kodun. Arkadaşının kodunu yapıştır.');
    d.arkadas = [...d.arkadas.filter(a => a.kod !== k), { isim: i, kod: k }];
  },
  arkadasSil: kod => { d.arkadas = d.arkadas.filter(a => a.kod !== kod); },
  gonder: async ({ kod, hediye, foto }) => {
    if (!d.isim) throw new Error('Önce ismini yaz, arkadaşın hediyenin kimden geldiğini görsün.');
    const h = hediyeKur(hediye), hid = H.rastgele(), tohum = H.rastgele(), f = foto && fotoOkunur(foto);
    const ek = f ? await H.fotoYukle(kod, f) : {};
    await H.gonder(kod, { ...h, ...ek, kim: d.isim, hid, kanit: H.zincir(tohum, 0) });
    if (f) fotoYaz('giden-' + hid, f);
    d.giden.push({ hid, tohum, adim: 0, kod: H.kodOku(kod), kime: d.arkadas.find(a => a.kod === kod)?.isim || 'Arkadaşın', zaman: Date.now(), hediye: h, foto: !!f, ...(f ? { fotoUrl: ek.foto, fk: ek.fk, fotoZaman: Date.now() } : {}) });
    while (d.giden.length > 200) gidenSil(d.giden[0]);
  },
  // foto: undefined = ayni kalsin, null = kaldir, bayt = yenisi. tazele: ayni fotografi yeniden yukle.
  duzenle: async ({ hid, hediye, foto, tazele }) => {
    const g = d.giden.find(g => g.hid === hid);
    if (!g) throw new Error('Bu hediye artık listende yok.');
    if (!d.isim) throw new Error('Önce ismini yaz, arkadaşın hediyenin kimden geldiğini görsün.');
    const h = { ...hediyeKur(hediye || g.hediye), tur: g.hediye.tur };
    let f = null, ek = {}, z = g.fotoZaman;
    if (foto) f = fotoOkunur(foto);
    else if (foto === undefined && g.foto) {
      if (!tazele && Date.now() - z < 9e6) ek = { foto: g.fotoUrl, fk: g.fk };
      else { f = fotoOku('giden-' + hid); if (!f) throw new Error('Fotoğraf bu bilgisayarda bulunamadı. Fotoğrafı yeniden seç.'); }
    }
    if (f) { ek = await H.fotoYukle(g.kod, f); z = Date.now(); }
    await H.gonder(g.kod, { ...h, ...ek, kim: d.isim, hid, ...degisiklikAnahtari(g) });
    delete g.anahtar;
    if (f) fotoYaz('giden-' + hid, f); else if (!ek.foto) fotoSil('giden-' + hid);
    Object.assign(g, { hediye: h, foto: !!ek.foto, fotoUrl: ek.foto, fk: ek.fk, fotoZaman: z, duzenlendi: Date.now() });
  },
  geriAl: async hid => {
    const g = d.giden.find(g => g.hid === hid);
    if (!g) return;
    await H.gonder(g.kod, { tur: 'sil', hid, anahtar: degisiklikAnahtari(g).anahtar });
    gidenSil(g);
  },
  deneme: () => H.gonder(d.kod, { tur: 'kutu', kim: 'Deneme', not: 'Hediyeler çalışıyor! Kodunu arkadaşlarına gönderebilirsin.', c: 0 }),
};
ipcMain.handle('iste', async (_e, ad, v) => {
  if (!Object.hasOwn(istek, ad)) return { hata: 'Bilinmeyen istek' };
  try { const s = await istek[ad](v); const oku = ad === 'durum' || ad === 'foto'; if (!oku && s !== false) { kaydet(); herkese(); } return { sonuc: oku ? s : true }; }
  catch (e) { return { hata: e.message }; }
});

let bz;
function boyutla(v) {
  const e = agac.getBounds();
  d.boyut = Math.min(2.5, Math.max(0.4, v));
  const o = olcu();
  const b = { x: Math.round(e.x + e.width / 2 - o.width / 2), y: e.y + e.height - o.height, ...o };
  agac.setBounds(b); d.konum = [b.x, b.y];
  clearTimeout(bz); bz = setTimeout(kaydet, 400);
}

// ---------- menu ----------
function menuKur() {
  if (!tepsi) return;
  const yeni = d.gelen.filter(g => g.tur === 'kutu' && !g.acildi).length;
  const ac = (ad, label) => ({ label, type: 'checkbox', checked: d[ad], click: () => istek.ayar([ad, !d[ad]]) || (kaydet(), herkese()) });
  tepsi.setContextMenu(Menu.buildFromTemplate([
    { label: 'Arkadaşına hediye bırak…', click: () => panelAc('gonder') },
    { label: yeni ? `Gelen hediyeler (${yeni} açılmamış)` : 'Gelen hediyeler', click: () => panelAc('gelen') },
    { label: 'Gönderdiğim hediyeler', click: () => panelAc('giden') },
    { label: 'Ağacı süsle…', click: () => panelAc('susle') },
    { label: 'Ağaç kodum ve ayarlar…', click: () => panelAc('agacim') },
    { type: 'separator' },
    { label: 'Işık modunu değiştir', click: () => { d.mod = (d.mod + 1) % 4; kaydet(); herkese(); } },
    { label: 'Ağaç boyutu', submenu: [['Küçük', 0.6], ['Normal', 1], ['Büyük', 1.5], ['Kocaman', 2.2]].map(([l, v]) => ({ label: l, click: () => boyutla(v) })) },
    ac('kar', 'Kar yağsın'), ac('karOnde', 'Kar pencerelerin önünde yağsın'),
    { type: 'separator' },
    { label: 'Çıkış', click: () => app.quit() },
  ]));
}
function tepsiKur() {
  if (MAC) { tepsi = new Tray(nativeImage.createEmpty()); tepsi.setTitle('🎄'); }
  else { tepsi = new Tray(path.join(__dirname, 'tepsi.png')); tepsi.on('click', () => panelAc('gonder')); }
  tepsi.setToolTip('Yılbaşı Ağacı'); menuKur();
}

// Onceki Mac surumundeki suslemeyi devral ve onu kapat.
function eskiSurum() {
  if (!MAC) return Promise.resolve();
  return new Promise(r => execFile('/usr/bin/pkill', ['-x', 'YilbasiAgaci'], () => {
    if (d.dekor) return r();
    execFile('/usr/bin/defaults', ['read', 'YilbasiAgaci', 'susleme'], { timeout: 3000 }, (_e, c) => { try { const v = JSON.parse(c); if (Array.isArray(v.items)) d.dekor = v; } catch {} r(); });
  }));
}

app.on('second-instance', () => panelAc('gonder'));
app.on('activate', () => panelAc('gonder'));
app.on('window-all-closed', () => {});
app.whenReady().then(async () => {
  app.dock?.hide();
  if (process.platform === 'win32') app.setAppUserModelId('com.canberk.yilbasiagaci');
  yukle(); await eskiSurum(); kaydet();
  agacAc(); karKur(); tepsiKur(); dinlemeyeBasla(); kilitBak(); d.gelen.forEach(g => fotoAl(g));
  setInterval(kilitBak, 15000);
  powerMonitor.on('resume', dinlemeyeBasla);
  let ez; for (const o of ['display-added', 'display-removed', 'display-metrics-changed']) screen.on(o, () => { clearTimeout(ez); ez = setTimeout(karKur, 800); });
  if (!d.isim) panelAc('agacim');
});
