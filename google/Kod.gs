/**
 * Kudici Teklif — Google Tablolar sunucusu.
 *
 * Bu kod, "Kudici Teklif Veritabanı" e-tablosunun içinde (Uzantılar > Apps Script) çalışır.
 * Program tüm verileri bu e-tabloya yazar ve buradan okur; böylece tüm cihazlar ve
 * kullanıcılar aynı teklifleri görür. Kurulum adımları: google/KURULUM.md
 *
 * Yetkiler sunucuda denetlenir:
 *   Yönetici : her şey (ayarlar, fiyatlar, kullanıcılar, tüm teklifler).
 *   Kullanıcı: tüm teklifleri görür, yeni teklif hazırlar, kendi tekliflerini değiştirir.
 *              Yöneticinin verdiği ek izinler: müşteri kaydı, fiyat değiştirme,
 *              başkalarının tekliflerini değiştirme, teklif silme.
 */

var ILK_YONETICI = { u: 'admin', pass: 'Ad5494', name: 'Yönetici' };
var PARCA = 45000;            // bir hücreye yazılan en çok karakter (Google sınırı 50.000)
var OTURUM_GUN = 90;          // "oturum açık kalsın" süresi
var TABLO = {
  quotes:    { ad: 'Teklifler',  ozet: ['Teklif no', 'Rev', 'Tarih', 'Müşteri', 'Proje', 'Tutar', 'Para birimi', 'Durum'] },
  customers: { ad: 'Müşteriler', ozet: ['Firma', 'Yetkili', 'Telefon', 'E-posta', 'Şehir'] },
  products:  { ad: 'Ürünler',    ozet: ['Kod', 'Ürün'] },
  app:       { ad: 'Ayarlar',    ozet: [] }
};
var KUL_BASLIK = ['Kullanıcı adı', 'Ad soyad', 'Gmail', 'Yetki', 'İzinler', 'Aktif', 'Oluşturma', 'Son giriş', 'Salt', 'Şifre özeti'];
var OTR_BASLIK = ['Oturum', 'Kullanıcı adı', 'Bitiş'];
var IZIN_VARSAYILAN = { cust: true, prices: false, editAll: false, del: false };

// ---------- Giriş noktaları ----------
function doGet() {
  return ContentService.createTextOutput('Kudici Teklif sunucusu çalışıyor.');
}

function doPost(e) {
  var out;
  try {
    var p = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var f = ISLEM[p.a];
    if (!f) throw hata('Bilinmeyen işlem: ' + p.a);
    out = f(p) || {};
    out.ok = true;
  } catch (err) {
    out = { ok: false, err: String((err && err.message) || err), code: (err && err.code) || '' };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/** Apps Script düzenleyicisinde bir kez çalıştırın: sayfaları ve ilk yöneticiyi oluşturur, izinleri ister. */
function kurulum() {
  var s = SpreadsheetApp.getActiveSpreadsheet();
  if (!s) throw new Error('Bu kodu e-tablonun içinden açın: E-tablo > Uzantılar > Apps Script.');
  PropertiesService.getScriptProperties().setProperty('ss', s.getId());
  _ss = s;
  Object.keys(TABLO).forEach(function (k) { sayfa(TABLO[k].ad, baslik(k)); });
  kulSayfa(); otrSayfa(); kullanicilar();
  try { var bos = s.getSheetByName('Sayfa1') || s.getSheetByName('Sheet1'); if (bos && bos.getLastRow() === 0) s.deleteSheet(bos); } catch (e) {}
  try { MailApp.getRemainingDailyQuota(); } catch (e) {}
  Logger.log('Kurulum tamam. İlk giriş: ' + ILK_YONETICI.u + ' / ' + ILK_YONETICI.pass + ' (' + Session.getEffectiveUser().getEmail() + ')');
}

// ---------- Yardımcılar ----------
function hata(m, c) { var e = new Error(m); e.code = c || ''; return e; }
function kilit(fn) { var l = LockService.getScriptLock(); l.waitLock(30000); try { return fn(); } finally { l.releaseLock(); } }
function oku(x) { return String(x === null || x === undefined ? '' : x).replace(/^~/, ''); }
/** Hücreye metin olarak yazılacak değer: formül ya da sayı sanılmasın. */
function metin(x) {
  var s = String(x === null || x === undefined ? '' : x);
  return /^[=+\-@]/.test(s) || /^[\d.,eE+\-\s]+$/.test(s) && s !== '' ? "'" + s : s;
}
function hucre(x) { return typeof x === 'number' || x instanceof Date ? x : metin(x); }
function ozet(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)
    .map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
}
function sifreOzet(u, p, salt) { var h = ozet(salt + ':' + u + ':' + p); for (var i = 0; i < 300; i++) h = ozet(h + salt); return h; }
function props() { return PropertiesService.getScriptProperties(); }
function rev() { return +(props().getProperty('rev') || 1); }
function revArtir() { var n = rev() + 1; props().setProperty('rev', String(n)); return n; }

var _ss;
function ss() {
  if (_ss) return _ss;
  var id = props().getProperty('ss');
  _ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
  if (!_ss) throw hata('E-tablo bulunamadı. Apps Script düzenleyicisinde "kurulum" işlevini bir kez çalıştırın.');
  return _ss;
}
function sayfa(ad, bas) {
  var s = ss().getSheetByName(ad);
  if (!s) {
    s = ss().insertSheet(ad);
    s.getRange(1, 1, 1, bas.length).setValues([bas]);
    try { s.setFrozenRows(1); s.getRange(1, 1, 1, bas.length).setFontWeight('bold'); } catch (e) {}
  }
  return s;
}
function baslik(col) { return ['Kimlik', 'Güncelleme', 'Hazırlayan'].concat(TABLO[col].ozet).concat(['Veri']); }
function satirBul(s, id) {
  var n = s.getLastRow(); if (n < 2) return 0;
  var v = s.getRange(2, 1, n - 1, 1).getValues();
  for (var i = 0; i < v.length; i++) if (oku(v[i][0]) === id) return i + 2;
  return 0;
}
function satirYaz(s, r, satir) {
  var w = Math.max(s.getLastColumn(), satir.length);
  while (satir.length < w) satir.push('');
  if (w > s.getMaxColumns()) s.insertColumnsAfter(s.getMaxColumns(), w - s.getMaxColumns());
  if (r) s.getRange(r, 1, 1, w).setValues([satir]); else s.appendRow(satir);
}

// ---------- Kayıtlar (teklif, müşteri, ürün, ayar) ----------
function tabloOku(col) {
  var t = TABLO[col], s = sayfa(t.ad, baslik(col)), n = s.getLastRow(), out = {}, own = {};
  if (n < 2) return { data: out, own: own };
  var w = s.getLastColumn(), v = s.getRange(2, 1, n - 1, w).getValues(), d0 = 3 + t.ozet.length;
  for (var i = 0; i < v.length; i++) {
    var id = oku(v[i][0]); if (!id) continue;
    var js = '';
    for (var c = d0; c < w; c++) { var x = v[i][c]; if (x === '' || x === null) break; js += oku(x); }
    try { out[id] = JSON.parse(js); own[id] = oku(v[i][2]); } catch (e) {}
  }
  return { data: out, own: own };
}
function ozetSatiri(col, d, oz) {
  d = d || {}; oz = oz || {};
  if (col === 'quotes') {
    var c = d.cust || {};
    return [d.no || '', d.rev || 0, d.date || '', c.name || c.contact || '', d.project || '',
      typeof oz.total === 'number' ? oz.total : '', d.cur || '',
      ({ draft: 'Taslak', sent: 'Gönderildi', rev: 'Revize istendi', won: 'Onaylandı', lost: 'Kaybedildi' })[d.status] || d.status || ''];
  }
  if (col === 'customers') return [d.name || '', d.contact || '', d.phone || '', d.email || '', d.city || ''];
  if (col === 'products') { var n = d.name || {}; return [d.code || '', typeof n === 'string' ? n : (n.tr || n.en || (d.deleted ? '(silindi)' : ''))]; }
  return [];
}
function yetki(me, col, varMi, sahip, islem) {
  if (me.role === 'admin') return;
  var P = izinler(me);
  if (col === 'app') throw hata('Ayarları yalnızca yönetici değiştirebilir.');
  if (col === 'products' && !P.prices) throw hata('Ürün ve fiyat değiştirme yetkiniz yok.');
  if (col === 'customers' && !P.cust) throw hata('Müşteri kaydetme yetkiniz yok.');
  if (col === 'quotes') {
    if (islem === 'sil' && !P.del) throw hata('Teklif silme yetkiniz yok.');
    if (varMi && sahip !== me.u && !P.editAll) throw hata('Bu teklifi yalnızca hazırlayan' + (sahip ? ' (' + sahip + ')' : '') + ' veya yönetici değiştirebilir.');
  }
}
function kolon(col, id) {
  if (col === 'settings') return { col: 'app', id: 'settings' };
  if (!TABLO[col] || col === 'app' || !id) throw hata('Geçersiz kayıt.');
  return { col: col, id: String(id) };
}
function yaz(me, col0, id0, data, oz) {
  var k = kolon(col0, id0), t = TABLO[k.col], s = sayfa(t.ad, baslik(k.col));
  var r = satirBul(s, k.id), sahip = r ? oku(s.getRange(r, 3).getValue()) : me.u;
  yetki(me, k.col, !!r, sahip, 'yaz');
  var js = JSON.stringify(data === undefined ? null : data), parca = [];
  for (var i = 0; i < js.length; i += PARCA) parca.push('~' + js.substr(i, PARCA));
  satirYaz(s, r, [metin(k.id), new Date(), metin(sahip)].concat(ozetSatiri(k.col, data, oz).map(hucre)).concat(parca));
}

// ---------- Kullanıcılar ----------
function kulSayfa() {
  var yeni = !ss().getSheetByName('Kullanıcılar'), s = sayfa('Kullanıcılar', KUL_BASLIK);
  if (yeni) try { s.hideColumns(9, 2); } catch (e) {}
  return s;
}
function otrSayfa() {
  var yeni = !ss().getSheetByName('Oturumlar'), s = sayfa('Oturumlar', OTR_BASLIK);
  if (yeni) try { s.hideSheet(); } catch (e) {}
  return s;
}
function izinOku(x) { try { var o = JSON.parse(oku(x) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
function izinTemizle(o) { var r = {}; Object.keys(IZIN_VARSAYILAN).forEach(function (k) { r[k] = o && k in o ? !!o[k] : IZIN_VARSAYILAN[k]; }); return r; }
function izinler(me) { if (me.role === 'admin') { var a = {}; Object.keys(IZIN_VARSAYILAN).forEach(function (k) { a[k] = true; }); return a; } return izinTemizle(me.perms); }
function kullanicilar() {
  var s = kulSayfa(), n = s.getLastRow();
  if (n < 2) { ilkYonetici(s); n = s.getLastRow(); }
  return s.getRange(2, 1, n - 1, KUL_BASLIK.length).getValues().map(function (r, i) {
    var akt = oku(r[5]).toLowerCase();
    return { row: i + 2, u: oku(r[0]).trim().toLowerCase(), name: oku(r[1]), email: oku(r[2]).trim().toLowerCase(),
      role: /^(admin|yönetici)$/i.test(oku(r[3]).trim()) ? 'admin' : 'user', perms: izinOku(r[4]),
      active: !(akt === 'hayır' || akt === 'false' || akt === 'no' || r[5] === false),
      created: r[6], last: r[7], salt: oku(r[8]), h: oku(r[9]) };
  }).filter(function (x) { return x.u; });
}
function kulSatir(x) {
  return [metin(x.u), metin(x.name), metin(x.email), x.role === 'admin' ? 'Yönetici' : 'Kullanıcı', JSON.stringify(izinTemizle(x.perms)),
    x.active === false ? 'Hayır' : 'Evet', x.created || new Date(), x.last || '', '~' + x.salt, '~' + x.h];
}
function ilkYonetici(s) {
  var salt = Utilities.getUuid(), u = ILK_YONETICI.u, mail = '';
  try { mail = Session.getEffectiveUser().getEmail() || ''; } catch (e) {}
  s.appendRow(kulSatir({ u: u, name: ILK_YONETICI.name, email: mail.toLowerCase(), role: 'admin', perms: {}, active: true,
    created: new Date(), salt: salt, h: sifreOzet(u, ILK_YONETICI.pass, salt) }));
}
function kulBul(u) { return kullanicilar().filter(function (x) { return x.u === u; })[0]; }
function kulKaydet(x) { kulSayfa().getRange(x.row, 1, 1, KUL_BASLIK.length).setValues([kulSatir(x)]); }
function benim(me) { return { u: me.u, name: me.name, email: me.email, role: me.role, perms: izinler(me) }; }
function kulListe(me) {
  return kullanicilar().filter(function (x) { return me.role === 'admin' || x.active; }).map(function (x) {
    var o = { u: x.u, name: x.name, role: x.role };
    if (me.role === 'admin') { o.email = x.email; o.perms = izinler(x); o.active = x.active; o.last = x.last ? new Date(x.last).toISOString() : ''; }
    return o;
  });
}
function adminSayisi(L, haric) { return L.filter(function (x) { return x.role === 'admin' && x.active && x.u !== haric; }).length; }

// ---------- Oturumlar ----------
function oturumAc(u) {
  var tok = Utilities.getUuid() + Utilities.getUuid(), h = ozet(tok), s = otrSayfa();
  s.appendRow(['~' + h, metin(u), new Date(Date.now() + OTURUM_GUN * 864e5)]);
  CacheService.getScriptCache().put('o_' + h, u, 21600);
  if (s.getLastRow() > 400) {   // süresi dolanları temizle
    var v = s.getRange(2, 1, s.getLastRow() - 1, 3).getValues(), now = new Date();
    for (var i = v.length - 1; i >= 0; i--) if (new Date(v[i][2]) < now) s.deleteRow(i + 2);
  }
  return tok;
}
function oturum(tok) {
  if (!tok) throw hata('Giriş yapın.', 'auth');
  var h = ozet(String(tok)), c = CacheService.getScriptCache(), u = c.get('o_' + h);
  if (!u) {
    var s = otrSayfa(), n = s.getLastRow();
    if (n >= 2) {
      var v = s.getRange(2, 1, n - 1, 3).getValues(), now = new Date();
      for (var i = 0; i < v.length; i++) if (oku(v[i][0]) === h && new Date(v[i][2]) > now) { u = oku(v[i][1]); break; }
    }
    if (!u) throw hata('Oturumun süresi doldu. Tekrar giriş yapın.', 'auth');
    c.put('o_' + h, u, 21600);
  }
  var me = kulBul(u);
  if (!me || !me.active) { c.remove('o_' + h); throw hata('Hesabınız etkin değil. Yöneticinize başvurun.', 'auth'); }
  me.tokH = h;
  return me;
}
function oturumlariSil(u, haricH) {
  var s = otrSayfa(), n = s.getLastRow(), c = CacheService.getScriptCache();
  if (n < 2) return;
  var v = s.getRange(2, 1, n - 1, 2).getValues();
  for (var i = v.length - 1; i >= 0; i--) {
    var h = oku(v[i][0]);
    if (oku(v[i][1]) === u && h !== haricH) { c.remove('o_' + h); s.deleteRow(i + 2); }
  }
}
function adminOl(t) { var me = oturum(t); if (me.role !== 'admin') throw hata('Bu işlem için yönetici olmalısınız.'); return me; }
function postala(to, konu, metinGovde) {
  try { MailApp.sendEmail({ to: to, subject: konu, body: metinGovde, name: 'Kudici Teklif' }); return ''; }
  catch (e) { return String(e.message || e); }
}

// ---------- İşlemler ----------
var ISLEM = {};

ISLEM.ping = function () { return { rev: rev() }; };

ISLEM.login = function (p) {
  var g = String(p.u || '').trim().toLowerCase(), c = CacheService.getScriptCache(), fk = 'f_' + g, f = +(c.get(fk) || 0);
  if (!g) throw hata('Kullanıcı adı ve şifre girin.');
  if (f >= 8) throw hata('Çok fazla hatalı deneme. 15 dakika sonra tekrar deneyin.');
  var me = kullanicilar().filter(function (x) { return x.u === g || (x.email && x.email === g); })[0];
  if (!me || sifreOzet(me.u, String(p.p || ''), me.salt) !== me.h) { c.put(fk, String(f + 1), 900); throw hata('Kullanıcı adı veya şifre hatalı.'); }
  if (!me.active) throw hata('Bu hesap etkin değil. Yöneticinize başvurun.');
  c.remove(fk);
  return kilit(function () { me.last = new Date(); kulKaydet(me); return { token: oturumAc(me.u), me: benim(me) }; });
};

ISLEM.logout = function (p) {
  try { var me = oturum(p.t); kilit(function () { var s = otrSayfa(), n = s.getLastRow(); if (n < 2) return;
    var v = s.getRange(2, 1, n - 1, 1).getValues();
    for (var i = v.length - 1; i >= 0; i--) if (oku(v[i][0]) === me.tokH) s.deleteRow(i + 2);
    CacheService.getScriptCache().remove('o_' + me.tokH); }); } catch (e) {}
  return {};
};

ISLEM.load = function (p) {
  var me = oturum(p.t), r = rev(), res = { me: benim(me), rev: r, users: kulListe(me) };
  if (+p.rev === r) { res.same = true; return res; }
  var q = tabloOku('quotes'), c = tabloOku('customers'), pr = tabloOku('products'), a = tabloOku('app');
  res.data = { quotes: q.data, owners: q.own, customers: c.data, products: pr.data, settings: a.data.settings || null };
  return res;
};

ISLEM.put = function (p) {
  var me = oturum(p.t);
  return kilit(function () { yaz(me, p.col, p.id, p.data, p.ozet); return { rev: revArtir() }; });
};

ISLEM.putMany = function (p) {
  var me = oturum(p.t);
  return kilit(function () {
    var n = 0, hatalar = [];
    (p.items || []).forEach(function (x) { try { yaz(me, x.col, x.id, x.data, x.ozet); n++; } catch (e) { hatalar.push(String(e.message || e)); } });
    return { rev: revArtir(), n: n, errors: hatalar };
  });
};

ISLEM.del = function (p) {
  var me = oturum(p.t);
  return kilit(function () {
    var k = kolon(p.col, p.id), s = sayfa(TABLO[k.col].ad, baslik(k.col)), r = satirBul(s, k.id);
    if (r) { yetki(me, k.col, true, oku(s.getRange(r, 3).getValue()), 'sil'); s.deleteRow(r); }
    return { rev: revArtir() };
  });
};

ISLEM.nextNo = function (p) {
  oturum(p.t);
  var key = String(p.key || 'KP').replace(/[^A-Za-z0-9\-]/g, '');
  return kilit(function () {
    var n = +(props().getProperty('no_' + key) || 0);
    // Tabloda daha büyük bir numara varsa (aktarılan eski teklifler) ondan devam et.
    var s = sayfa(TABLO.quotes.ad, baslik('quotes')), son = s.getLastRow();
    if (son >= 2) s.getRange(2, 4, son - 1, 1).getValues().forEach(function (r) {
      var m = oku(r[0]).match(new RegExp('^' + key + '-(\\d+)$')); if (m && +m[1] > n) n = +m[1];
    });
    n++; props().setProperty('no_' + key, String(n));
    return { n: n };
  });
};

ISLEM.userAdd = function (p) {
  adminOl(p.t);
  var u = String(p.u || '').trim().toLowerCase(), email = String(p.email || '').trim().toLowerCase(), pass = String(p.pass || '');
  if (!/^[a-z0-9._\-]{3,30}$/.test(u)) throw hata('Kullanıcı adı 3-30 karakter olmalı; Türkçe karakter olmadan harf, rakam, nokta, tire (örn. ali.yilmaz).');
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw hata('Geçerli bir Gmail / e-posta adresi girin.');
  if (pass.length < 6) throw hata('Şifre en az 6 karakter olmalı.');
  var res = kilit(function () {
    var L = kullanicilar();
    if (L.some(function (x) { return x.u === u; })) throw hata('Bu kullanıcı adı zaten var.');
    if (email && L.some(function (x) { return x.email === email; })) throw hata('Bu e-posta adresi başka bir kullanıcıda kayıtlı.');
    var salt = Utilities.getUuid();
    kulSayfa().appendRow(kulSatir({ u: u, name: String(p.name || '').trim() || u, email: email, role: p.role === 'admin' ? 'admin' : 'user',
      perms: p.perms, active: true, created: new Date(), salt: salt, h: sifreOzet(u, pass, salt) }));
    return { rev: revArtir() };
  });
  if (p.mail && email) {
    var site = String(p.site || '');
    res.mailErr = postala(email, 'Kudici Teklif giriş bilgileriniz',
      'Merhaba ' + (String(p.name || '').trim() || u) + ',\n\nKudici Prekast teklif programı için hesabınız açıldı.\n\n' +
      (site ? 'Program adresi: ' + site + '\n' : '') + 'Kullanıcı adı: ' + u + '  (ya da bu e-posta adresi)\nŞifre: ' + pass +
      '\n\nİlk girişten sonra Ayarlar > Hesabım > Şifremi değiştir ile şifrenizi değiştirin.\n');
    res.mailed = !res.mailErr;
  }
  return res;
};

ISLEM.userEdit = function (p) {
  var me = adminOl(p.t);
  return kilit(function () {
    var L = kullanicilar(), x = L.filter(function (y) { return y.u === String(p.u || ''); })[0];
    if (!x) throw hata('Kullanıcı bulunamadı.');
    if ('email' in p) {
      var email = String(p.email || '').trim().toLowerCase();
      if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw hata('Geçerli bir Gmail / e-posta adresi girin.');
      if (email && L.some(function (y) { return y.u !== x.u && y.email === email; })) throw hata('Bu e-posta adresi başka bir kullanıcıda kayıtlı.');
      x.email = email;
    }
    if ('name' in p) x.name = String(p.name || '').trim() || x.u;
    var role = 'role' in p ? (p.role === 'admin' ? 'admin' : 'user') : x.role, active = 'active' in p ? !!p.active : x.active;
    if ((role !== 'admin' || !active) && x.role === 'admin' && adminSayisi(L, x.u) < 1) throw hata('En az bir etkin yönetici kalmalı.');
    if (!active && x.u === me.u) throw hata('Kendi hesabınızı devre dışı bırakamazsınız.');
    x.role = role; x.active = active;
    if ('perms' in p) x.perms = izinTemizle(p.perms);
    kulKaydet(x);
    if (!active) oturumlariSil(x.u);
    return { rev: revArtir() };
  });
};

ISLEM.userPw = function (p) {
  var me = oturum(p.t), u = String(p.u || ''), pass = String(p.pass || '');
  if (u !== me.u && me.role !== 'admin') throw hata('Bu işlem için yönetici olmalısınız.');
  if (pass.length < 6) throw hata('Şifre en az 6 karakter olmalı.');
  return kilit(function () {
    var x = kulBul(u); if (!x) throw hata('Kullanıcı bulunamadı.');
    if (u === me.u && sifreOzet(x.u, String(p.old || ''), x.salt) !== x.h) throw hata('Mevcut şifre hatalı.');
    x.salt = Utilities.getUuid(); x.h = sifreOzet(x.u, pass, x.salt); kulKaydet(x);
    oturumlariSil(x.u, u === me.u ? me.tokH : '');
    return {};
  });
};

ISLEM.userDel = function (p) {
  var me = adminOl(p.t), u = String(p.u || '');
  if (u === me.u) throw hata('Kendinizi silemezsiniz.');
  return kilit(function () {
    var L = kullanicilar(), x = L.filter(function (y) { return y.u === u; })[0];
    if (!x) throw hata('Kullanıcı bulunamadı.');
    if (x.role === 'admin' && adminSayisi(L, x.u) < 1) throw hata('En az bir etkin yönetici kalmalı.');
    kulSayfa().deleteRow(x.row); oturumlariSil(u);   // teklifleri silinmez
    return { rev: revArtir() };
  });
};
