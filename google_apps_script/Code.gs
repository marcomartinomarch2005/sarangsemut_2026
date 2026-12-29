// Server portal Sarang Semut, BBPOM di Jayapura.
// GET  : daftar menu portal (tab "menu" di Sheet permohonan).
// POST : menerima satu permohonan dari form terpadu dan membalas nomor tiket.
// Tidak ada jalan untuk membaca permohonan dari luar. Petugas membukanya langsung di Google Sheet.
// Cara memasang: SETUP.md. Jalankan fungsi siapkan() satu kali.

var ZONA = 'Asia/Jayapura';
var NAMA_DATA = 'Sarang Semut - Data (UJI)';
var STATUS = ['Baru', 'Diproses', 'Selesai'];

var BATAS_PER_MENIT = 20;      // semua pengirim
var BATAS_PER_NOMOR = 5;       // per nomor WhatsApp dalam satu jam
var BATAS_FOTO = 3;
var BATAS_HURUF_FOTO = 3500000; // panjang base64 satu foto, kira-kira 2,6 MB

/* ---------- susunan data ---------- */

// k: kunci dari form, h: judul kolom, w: wajib, m: panjang maksimal, o: pilihan, cek: pola, bila: syarat tampil
var DIRI = [
  { k: 'nama', h: 'Nama', w: 1, m: 120 },
  { k: 'wa', h: 'WhatsApp', w: 1, m: 25, cek: cekWa_ },
  { k: 'alamat', h: 'Alamat', w: 1, m: 500 }
];
var KONSUMEN = [
  { k: 'umur', h: 'Umur', w: 1, m: 3, cek: function (v) { return /^\d+$/.test(v) && +v >= 10 && +v <= 110; } },
  { k: 'kerja', h: 'Pekerjaan', w: 1, m: 120 }
];

var LAYANAN = {
  uji: {
    kode: 'UJI', tab: 'uji_sampel', buku: 'SHEET_ID',
    isian: DIRI.concat([
      { k: 'jenis', h: 'Jenis sampel', w: 1, o: ['Pangan', 'Obat', 'Obat tradisional', 'Suplemen kesehatan', 'Kosmetik', 'Lainnya'] },
      { k: 'jenis_lain', h: 'Jenis lainnya', w: 1, m: 120, bila: function (d) { return d.jenis === 'Lainnya'; } },
      { k: 'sampel', h: 'Nama sampel', w: 1, m: 200 },
      { k: 'jumlah', h: 'Jumlah sampel', w: 1, m: 5, cek: function (v) { return /^\d+$/.test(v) && +v >= 1; } },
      { k: 'parameter', h: 'Parameter uji', w: 1, m: 1500 },
      { k: 'usaha', h: 'Usaha atau instansi', m: 200 }
    ])
  },
  informasi: {
    kode: 'INF', tab: 'informasi', buku: 'SHEET_ID',
    isian: DIRI.concat(KONSUMEN, [
      { k: 'topik', h: 'Topik', w: 1, o: ['Legalitas produk', 'Keamanan produk', 'Izin edar dan sertifikasi', 'Lainnya'] },
      { k: 'tanya', h: 'Pertanyaan', w: 1, m: 3000 }
    ])
  },
  pengaduan: {
    kode: 'ADU', tab: 'pengaduan', buku: 'SHEET_PENGADUAN', foto: true,
    isian: DIRI.concat(KONSUMEN, [
      { k: 'produk', h: 'Nama produk', w: 1, m: 200 },
      { k: 'izin', h: 'Nomor izin edar', m: 60 },
      { k: 'beli', h: 'Tempat membeli', w: 1, m: 300 },
      { k: 'kejadian', h: 'Kejadian', w: 1, m: 3000 }
    ])
  },
  umkm: {
    kode: 'SGU', tab: 'umkm', buku: 'SHEET_ID',
    isian: DIRI.concat([
      { k: 'usaha', h: 'Nama usaha', w: 1, m: 200 },
      { k: 'merek', h: 'Merek', m: 200 },
      { k: 'bidang', h: 'Jenis usaha', w: 1, o: ['Pangan', 'Obat tradisional', 'Kosmetik'] },
      { k: 'pirt', h: 'Punya PIRT', w: 1, o: ['Sudah', 'Belum'], bila: function (d) { return d.bidang === 'Pangan'; } },
      { k: 'pisah', h: 'Tempat produksi terpisah', w: 1, o: ['Ya', 'Tidak'] },
      { k: 'bentuk', h: 'Produk', w: 1, m: 300 },
      { k: 'punya_nib', h: 'Punya NIB', w: 1, o: ['Sudah', 'Belum'] },
      { k: 'nib', h: 'NIB', w: 1, m: 20, cek: function (v) { return /^\d{13}$/.test(v.replace(/\s/g, '')); }, bila: function (d) { return d.punya_nib === 'Sudah'; } },
      { k: 'skala', h: 'Penjualan per tahun', w: 1, m: 100 },
      { k: 'dinas', h: 'Instansi pembina', w: 1, m: 200, bila: function (d) { return d.dibina === true; } },
      { k: 'dinas_nama', h: 'Kontak instansi', m: 120, bila: function (d) { return d.dibina === true; } },
      { k: 'dinas_wa', h: 'WhatsApp instansi', m: 25, cek: cekWa_, bila: function (d) { return d.dibina === true; } }
    ])
  }
};

var KOLOM_AWAL = ['Tiket', 'Waktu (WIT)', 'Status', 'Petugas', 'Catatan petugas'];
var KOLOM_MENU = ['kelompok', 'judul', 'keterangan', 'url', 'kata_kunci', 'ikon'];

function judulKolom_(l) {
  return KOLOM_AWAL.concat(l.isian.map(function (f) { return f.h; }), l.foto ? ['Foto'] : []);
}

function cekWa_(v) {
  return /^(0|62)8\d{8,11}$/.test(v.replace(/[\s().+-]/g, ''));
}

/* ---------- pintu masuk ---------- */

function doGet() {
  try {
    var cache = CacheService.getScriptCache();
    var hit = cache.get('menu');
    if (hit) return json_({ ok: true, menu: JSON.parse(hit) });
    var menu = bacaMenu_();
    cache.put('menu', JSON.stringify(menu), 300);
    return json_({ ok: true, menu: menu });
  } catch (err) {
    return gagal_(err);
  }
}

function doPost(e) {
  try {
    var body;
    try { body = JSON.parse(e.postData.contents); } catch (err) { throw galat_('Kiriman tidak terbaca.'); }
    return json_(terima_(body));
  } catch (err) {
    return gagal_(err);
  }
}

/* ---------- permohonan ---------- */

function terima_(b) {
  var nama = String((b && b.perlu) || '');
  if (!Object.prototype.hasOwnProperty.call(LAYANAN, nama)) throw galat_('Keperluan tidak dikenal.');
  var l = LAYANAN[nama];
  if (b.setuju !== true) throw galat_('Persetujuan belum dicentang.');
  // Kunci dibuat halaman sekali per pengisian, supaya kirim ulang tidak menjadi dua tiket.
  var kunci = String(b.kunci || '');
  if (!/^[a-z0-9-]{16,40}$/i.test(kunci)) throw galat_('Kiriman tidak lengkap. Muat ulang halaman lalu coba lagi.');

  var data = bersihkan_(l, b.data);
  var foto = l.foto ? bacaFoto_(b.foto) : [];

  var hasil = withLock_(function () {
    var cache = CacheService.getScriptCache();
    var lama = cache.get('kirim-' + kunci);
    if (lama) return { tiket: lama, ulang: true };
    batasi_(cache, 'menit', BATAS_PER_MENIT, 60, 'Sedang banyak kiriman. Coba lagi satu menit lagi.');
    batasi_(cache, 'wa-' + data.wa.replace(/\D/g, '').replace(/^62/, '0'), BATAS_PER_NOMOR, 3600,
      'Nomor WhatsApp ini sudah beberapa kali mengirim. Coba lagi satu jam lagi, atau hubungi petugas.');

    var sekarang = new Date();
    var tiket = nomorTiket_(l.kode, sekarang);
    var baris = [tiket, Utilities.formatDate(sekarang, ZONA, 'yyyy-MM-dd HH:mm:ss'), STATUS[0], '', '']
      .concat(l.isian.map(function (f) { return data[f.k]; }), l.foto ? [foto.length ? 'Sedang disimpan' : ''] : [])
      .map(sel_);
    var sh = tab_(l);
    sh.insertRowBefore(2); // yang terbaru di atas, dengan format baris data
    sh.getRange(2, 1, 1, baris.length).setValues([baris]);
    cache.put('kirim-' + kunci, tiket, 21600);
    return { tiket: tiket };
  });

  var balas = { ok: true, tiket: hasil.tiket };
  if (foto.length && !hasil.ulang) balas.foto = simpanFoto_(l, hasil.tiket, foto);
  return balas;
}

/** Hanya kunci yang dikenal yang dipakai; isian yang syaratnya tidak terpenuhi dikosongkan. */
function bersihkan_(l, d) {
  if (!d || typeof d !== 'object') throw galat_('Isian kosong.');
  var hasil = {};
  l.isian.forEach(function (f) {
    var v = d[f.k];
    v = (v === undefined || v === null || (f.bila && !f.bila(d))) ? '' : String(v).trim();
    if (!v) {
      if (f.w && (!f.bila || f.bila(d))) throw galat_(f.h + ' belum diisi.');
      hasil[f.k] = '';
      return;
    }
    if (f.o && f.o.indexOf(v) < 0) throw galat_(f.h + ' tidak sesuai pilihan.');
    if (f.m && v.length > f.m) throw galat_(f.h + ' terlalu panjang, maksimal ' + f.m + ' huruf.');
    if (f.cek && !f.cek(v)) throw galat_(f.h + ' tidak sesuai.');
    hasil[f.k] = v;
  });
  return hasil;
}

function nomorTiket_(kode, waktu) {
  var props = PropertiesService.getScriptProperties();
  var awalan = kode + '-' + Utilities.formatDate(waktu, ZONA, 'yyMM');
  var n = Number(props.getProperty('urut-' + awalan) || 0) + 1;
  props.setProperty('urut-' + awalan, String(n));
  return awalan + '-' + ('00' + n).slice(-Math.max(3, String(n).length));
}

function batasi_(cache, kunci, batas, detik, pesan) {
  var n = Number(cache.get('batas-' + kunci) || 0);
  if (n >= batas) throw galat_(pesan);
  cache.put('batas-' + kunci, String(n + 1), detik);
}

/* ---------- foto pengaduan ---------- */

function bacaFoto_(daftar) {
  if (!daftar) return [];
  if (!Array.isArray(daftar) || daftar.length > BATAS_FOTO) throw galat_('Foto maksimal ' + BATAS_FOTO + '.');
  return daftar.map(function (url) {
    var awal = 'data:image/jpeg;base64,';
    if (typeof url !== 'string' || url.indexOf(awal) !== 0) throw galat_('Foto harus berupa JPG.');
    if (url.length > BATAS_HURUF_FOTO) throw galat_('Ukuran foto terlalu besar.');
    var isi;
    try { isi = Utilities.base64Decode(url.slice(awal.length)); } catch (err) { throw galat_('Foto tidak terbaca.'); }
    // tanda awal berkas JPG: FF D8 FF (byte di Apps Script bertanda)
    if ((isi[0] & 255) !== 255 || (isi[1] & 255) !== 216 || (isi[2] & 255) !== 255) throw galat_('Foto tidak terbaca.');
    return isi;
  });
}

/** Permohonan sudah tersimpan sebelum ini, jadi foto yang gagal tidak membatalkan tiket. */
function simpanFoto_(l, tiket, foto) {
  var isi, status;
  try {
    var folder = DriveApp.getFolderById(cfg_('FOLDER_FOTO'));
    isi = foto.map(function (byte, i) {
      return folder.createFile(Utilities.newBlob(byte, 'image/jpeg', tiket + '-' + (i + 1) + '.jpg')).getUrl();
    }).join('\n');
    status = 'tersimpan';
  } catch (err) {
    console.error(err);
    isi = 'GAGAL disimpan, minta lewat WhatsApp';
    status = 'gagal';
  }
  try {
    withLock_(function () {
      var sh = tab_(l);
      // Dicari menurut tiket, karena baris bisa bergeser.
      var sel = sh.getRange('A:A').createTextFinder(tiket).matchEntireCell(true).findNext();
      if (sel) sh.getRange(sel.getRow(), judulKolom_(l).length).setValue(sel_(isi));
    });
  } catch (err) {
    console.error(err);
    status = 'gagal';
  }
  return status;
}

/* ---------- menu portal ---------- */

function bacaMenu_() {
  var sh = SpreadsheetApp.openById(cfg_('SHEET_ID')).getSheetByName('menu');
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, KOLOM_MENU.length).getDisplayValues()
    .map(function (r) { return r.map(function (v) { return v.trim(); }); })
    .filter(function (r) { return r[0] && r[1] && /^(https:\/\/|form\.html(\?|$))/.test(r[3]); });
}

/* ---------- bantu ---------- */

function cfg_(k) {
  var v = PropertiesService.getScriptProperties().getProperty(k);
  if (!v) throw new Error('Properti ' + k + ' belum ada. Jalankan siapkan().');
  return v;
}

function tab_(l) {
  var sh = SpreadsheetApp.openById(cfg_(l.buku)).getSheetByName(l.tab);
  if (!sh) throw new Error('Tab ' + l.tab + ' tidak ada. Jalankan siapkan().');
  return sh;
}

/** Awalan ' supaya isian pemohon tidak pernah dibaca Sheets sebagai rumus, angka, atau tanggal. */
function sel_(v) {
  return v === '' ? '' : "'" + v;
}

function withLock_(fn) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw galat_('Server sedang sibuk. Coba kirim lagi.');
  try {
    var hasil = fn();
    SpreadsheetApp.flush();
    return hasil;
  } finally {
    lock.releaseLock();
  }
}

/** Galat yang pesannya boleh dibaca pemohon. */
function galat_(pesan) {
  var err = new Error(pesan);
  err.umum = true;
  return err;
}

function gagal_(err) {
  if (!err.umum) console.error(err);
  return json_({ ok: false, error: err.umum ? err.message : 'Server bermasalah. Coba lagi, atau hubungi petugas lewat WhatsApp.' });
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------- pemasangan ---------- */

/** Membuat folder, dua Sheet, dan folder foto. Aman dijalankan lagi: yang sudah ada tidak diubah. */
function siapkan() {
  var props = PropertiesService.getScriptProperties();
  function folder() {
    var id = props.getProperty('FOLDER_DATA');
    if (id) return DriveApp.getFolderById(id);
    var f = DriveApp.createFolder(NAMA_DATA);
    props.setProperty('FOLDER_DATA', f.getId());
    return f;
  }
  function buku(kunci, nama) {
    var id = props.getProperty(kunci);
    if (id) return SpreadsheetApp.openById(id);
    var ss = SpreadsheetApp.create(nama);
    ss.setSpreadsheetTimeZone(ZONA);
    DriveApp.getFileById(ss.getId()).moveTo(folder());
    props.setProperty(kunci, ss.getId());
    return ss;
  }
  var permohonan = buku('SHEET_ID', 'Sarang Semut - Permohonan (UJI)');
  var pengaduan = buku('SHEET_PENGADUAN', 'Sarang Semut - Pengaduan (UJI)');
  if (!props.getProperty('FOLDER_FOTO')) {
    props.setProperty('FOLDER_FOTO', folder().createFolder('Foto pengaduan (UJI)').getId());
  }

  Object.keys(LAYANAN).forEach(function (n) {
    var l = LAYANAN[n];
    var sh = buatTab_(l.buku === 'SHEET_ID' ? permohonan : pengaduan, l.tab, judulKolom_(l));
    if (sh) {
      sh.setFrozenColumns(1);
      sh.getRange('C2:C').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATUS, true).build());
    }
  });
  var menu = buatTab_(permohonan, 'menu', KOLOM_MENU);
  if (menu) menu.getRange(2, 1, MENU_AWAL.length, KOLOM_MENU.length).setValues(MENU_AWAL);

  // tab kosong bawaan dari Sheet yang baru dibuat
  [permohonan, pengaduan].forEach(function (ss) {
    ss.getSheets().forEach(function (sh) {
      if (/^Sheet ?1$/.test(sh.getName()) && sh.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(sh);
    });
  });
  CacheService.getScriptCache().remove('menu');
  console.log('Permohonan: ' + permohonan.getUrl());
  console.log('Pengaduan: ' + pengaduan.getUrl());
}

/** Membalas tab yang baru dibuat, atau null bila sudah ada. */
function buatTab_(ss, nama, judul) {
  if (ss.getSheetByName(nama)) return null;
  var sh = ss.insertSheet(nama);
  sh.getRange(1, 1, 1, judul.length).setValues([judul]).setFontWeight('bold').setBackground('#004282').setFontColor('#ffffff');
  sh.setFrozenRows(1);
  return sh;
}

var MENU_AWAL = [
  ["layanan", "Uji sampel", "Pengujian di laboratorium, sesuai tarif PNBP", "form.html?perlu=uji", "pengajuan pengujian lab", "uji"],
  ["layanan", "Minta informasi", "Obat, kosmetik, pangan, dan perizinan", "form.html?perlu=informasi", "permintaan tanya ulpk", "informasi"],
  ["layanan", "Laporkan produk", "Tanpa izin edar, rusak, atau palsu", "form.html?perlu=pengaduan", "pengaduan lapor keluhan konsumen ulpk", "pengaduan"],
  ["layanan", "Pendampingan UMKM", "SAGU EMAS PAPUA", "form.html?perlu=umkm", "izin edar usaha sertifikasi sertifikat", "umkm"],
  ["masukan", "Survei Kepuasan Masyarakat", "Nilai layanan yang Anda terima", "https://sapaapip.pom.go.id/skm/unit?token=56bb9113d93022a7101791d546dd7a3bc6981956", "skm ikm", "bintang"],
  ["masukan", "Kotak Saran Digital", "Sampaikan saran perbaikan", "https://docs.google.com/forms/d/e/1FAIpQLSeTUJPU-K9D_BaRp3Qp77lqT3vXuuRkDJ8-gBu5A4PLPYOkGg/viewform", "kritik", "saran"],
  ["masukan", "Survei Inovasi NUTRISI", "Beri penilaian dan saran", "https://www.bbpomjayapura.com/nutrisi", "inovasi", "lampu"],
  ["peraturan", "PerBPOM 28/2022", "Standar pelayanan di lingkungan Badan POM", "https://drive.google.com/file/d/1ffZrorHMLdpL55iqx_ZtssVsjWY13Cs3/view", "perbpom", "dokumen"],
  ["peraturan", "PerBPOM 9/2018", "Tarif 50% dan Rp0 PNBP untuk usaha mikro, kecil, dan IRTP", "https://drive.google.com/file/d/1rofrWSC8tNpiLAZ_s0OJTFPbNnAOjzU2/view", "gratis umkm diskon perbpom", "dokumen"],
  ["peraturan", "Kep. Kepala BPOM 489/2024", "Penetapan tarif PNBP volatil jasa pengujian", "https://drive.google.com/file/d/1JWAR3nxkPptFjnuAd9XzfCj3cikH-TfS/view", "keputusan biaya", "dokumen"],
  ["peraturan", "PMK 73/2024", "Jenis dan tarif PNBP volatil pada obat dan makanan", "https://drive.google.com/file/d/195u0oSNRwwIlREYHph1Z7x6beI9KYDmt/view", "menteri keuangan biaya", "dokumen"],
  ["profil", "Struktur Organisasi", "BBPOM di Jayapura", "https://jayapura.pom.go.id/profil#pills-struktur", "profil pejabat", "bagan"],
  ["profil", "Standar Pelayanan", "BBPOM di Jayapura", "https://drive.google.com/file/d/1OYAgChSbji_SuXho6J1mHiSo3FcOMUE4/preview", "sop maklumat", "dokumen"]
];
