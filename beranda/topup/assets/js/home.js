// Merender daftar kartu game beserta harga mulai termurah ke halaman utama.
(() => {
// Memformat angka menjadi string mata uang Rupiah Indonesia.
const rp = n => 'Rp ' + n.toLocaleString('id-ID');

// Mengamankan karakter khusus HTML untuk mencegah serangan XSS saat merender teks.
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

document.getElementById('games').innerHTML = Object.keys(GAMES).map(k => {
  const g = GAMES[k];
  const min = g.packs && g.packs.length ? Math.min(...g.packs.map(p => p[1])) : 0;
  const href = g.url || `order.xhtml?game=${k}`;
  const btn = g.btnText || 'Top up';
  const subtitle = g.subtitle || `${esc(g.currency)} mulai ${rp(min)}`;
  return `<a class="card game" href="${href}" style="--c:${g.color}">
    <div class="ph"><img src="${g.img}" alt="${esc(g.name)}" style="object-position:${g.pos}"/></div>
    <div class="meta"><div><div class="gname">${esc(g.name)}</div><div class="gcur">${subtitle}</div></div>
    <span class="go">${btn}</span></div></a>`;
}).join('');
})();
