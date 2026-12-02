// Merender daftar kartu game beserta harga mulai termurah ke halaman utama.
$(document).ready(function() {
  // Memformat angka menjadi string mata uang Rupiah Indonesia.
  var rp = function(n) { return 'Rp ' + n.toLocaleString('id-ID'); };

  // Mengamankan karakter khusus HTML untuk mencegah serangan XSS saat merender teks.
  var esc = function(s) {
    return String(s).replace(/[&<>"']/g, function(c) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  };

  var html = Object.keys(GAMES).map(function(k) {
    var g = GAMES[k];
    var min = g.packs && g.packs.length ? Math.min.apply(null, g.packs.map(function(p) { return p[1]; })) : 0;
    var href = g.url || 'order.xhtml?game=' + k;
    var btn = g.btnText || 'Top up';
    var subtitle = g.subtitle || esc(g.currency) + ' mulai ' + rp(min);
    return '<a class="card game" href="' + href + '" style="--c:' + g.color + '">' +
      '<div class="ph"><img src="' + g.img + '" alt="' + esc(g.name) + '" style="object-position:' + g.pos + '"/></div>' +
      '<div class="meta"><div><div class="gname">' + esc(g.name) + '</div><div class="gcur">' + subtitle + '</div></div>' +
      '<span class="go">' + btn + '</span></div></a>';
  }).join('');

  $('#games').html(html);
});
