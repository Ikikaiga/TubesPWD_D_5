// Merender formulir pemesanan top up sesuai game yang dipilih dan memvalidasi input sebelum lanjut ke pembayaran.
$(document).ready(function() {
  var PAYMENT_URL = 'payment.php';

  // Memformat angka menjadi string mata uang Rupiah Indonesia.
  var rp = function(n) { return 'Rp ' + n.toLocaleString('id-ID'); };

  // Mengamankan karakter khusus HTML untuk mencegah serangan XSS saat merender teks.
  var esc = function(s) {
    return String(s).replace(/[&<>"']/g, function(c) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  };

  var key = new URLSearchParams(location.search).get('game');
  var g = GAMES[key];
  var $page = $('#page');
  if (!g) {
    $page.html('<div class="card pad"><h2>Game tidak ditemukan</h2><p>Pilih game dari daftar untuk mulai top up.</p><a class="btn gold" href="index.xhtml">Kembali ke daftar game</a></div>');
    return;
  }

  document.title = 'Top up ' + g.name + ' – TOPUPIN';
  $page.html(
    '<a class="back" href="index.xhtml">Kembali ke semua game</a>' +
    '<div class="card banner" style="--c:' + g.color + '"><img src="' + g.img + '" alt="" style="object-position:' + g.pos + '"/>' +
      '<div class="bcap"><h1>Top up ' + esc(g.name) + '</h1></div></div>' +
    '<form id="f" novalidate="novalidate">' +
      '<section class="card pad"><h2>Akun ' + esc(g.name) + '</h2>' +
        '<div class="fields">' + g.fields.map(function(f) {
          return '<label class="f">' + esc(f.label) + '<input type="text" name="' + f.id + '" placeholder="' + esc(f.ph) + '" autocomplete="off" required="required"/></label>';
        }).join('') + '</div>' +
      '</section>' +
      '<section class="card pad"><h2>Pilih nominal ' + esc(g.currency) + '</h2>' +
        '<div class="packs">' + g.packs.map(function(p, i) {
          return '<label class="opt"><input type="radio" name="pack" value="' + i + '"/><span><b>' + esc(p[0]) + '</b>' + (/^Rp/.test(p[0]) ? '' : ' ' + esc(g.currency)) + '<small>' + rp(p[1]) + '</small></span></label>';
        }).join('') + '</div>' +
      '</section>' +
      '<div class="bar"><div class="tot"><small>Total bayar</small><b id="tot">Rp 0</b></div>' +
        '<p class="err" id="err"></p>' +
        '<button class="btn gold" type="submit">Lanjut ke pembayaran</button></div>' +
    '</form>'
  );

  var $f = $('#f');
  $f.change(function() {
    var val = $('input[name="pack"]:checked', $f).val();
    $('#tot').text(rp(val === undefined ? 0 : g.packs[val][1]));
    $('#err').text('');
  });

  $f.submit(function(e) {
    e.preventDefault();
    var formEl = $f[0];
    var fd = new FormData(formEl);
    var $err = $('#err');
    var acc = {};
    g.fields.forEach(function(x) {
      acc[x.id] = (fd.get(x.id) || '').trim();
    });

    var bad = g.fields.find(function(x) {
      return !new RegExp('^' + x.pattern + '$').test(acc[x.id]);
    });
    if (bad) {
      $err.text(bad.label + ' belum benar. Contoh: ' + bad.ph);
      formEl.elements[bad.id].focus();
      return;
    }

    if (fd.get('pack') === null) {
      $err.text('Pilih nominal terlebih dahulu.');
      return;
    }

    var pi = +fd.get('pack');
    var p = g.packs[pi];
    var data = {
      game: key,
      gameName: g.name,
      pack: pi,
      item: p[0] + (/^Rp/.test(p[0]) ? '' : ' ' + g.currency),
      price: p[1],
      account: acc
    };
    try { sessionStorage.setItem('gv_checkout', JSON.stringify(data)); } catch (x) {}
    var q = new URLSearchParams({game: key, pack: String(pi), item: data.item, price: String(p[1])});
    g.fields.forEach(function(x) { q.set('acc_' + x.id, acc[x.id]); });
    location.href = PAYMENT_URL + '?' + q.toString();
  });
});
