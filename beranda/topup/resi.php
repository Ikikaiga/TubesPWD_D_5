<?php
session_start();
require __DIR__ . '/../../koneksi.php';

// Mengambil nomor invoice dari parameter URL dan memeriksa ketersediaannya.
$invoice = trim($_GET['invoice'] ?? '');
if ($invoice === '') {
    http_response_code(400);
    exit('Nomor invoice tidak diberikan.');
}

// Mencari data transaksi di database berdasarkan nomor invoice yang diberikan.
$stmt = mysqli_prepare($conn, "SELECT * FROM transactions WHERE invoice_no = ? LIMIT 1");
mysqli_stmt_bind_param($stmt, "s", $invoice);
mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);
$data = mysqli_fetch_assoc($result);
mysqli_stmt_close($stmt);

if (!$data) {
    http_response_code(404);
    exit('Resi pembayaran tidak ditemukan.');
}

if (!isset($_SESSION['user_id']) || (int)$data['user_id'] !== (int)$_SESSION['user_id']) {
    http_response_code(403);
    exit('Anda tidak memiliki akses ke resi ini.');
}

// Mengurai data akun game pelanggan dari format JSON menjadi array untuk ditampilkan di resi.
$account = json_decode($data['user_game'], true);
if (!is_array($account)) {
    $account = ['Akun Game' => $data['user_game']];
}

// Mengamankan karakter khusus HTML saat menampilkan detail transaksi pada halaman resi.
function h($value) {
    return htmlspecialchars((string)$value, ENT_QUOTES, 'UTF-8');
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Resi Pembayaran – TOPUPIN</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Work+Sans:wght@400;600;800;900&display=swap">
<style>
*{box-sizing:border-box}
body{margin:0;font-family:"Work Sans",system-ui,sans-serif;background:#fff radial-gradient(rgba(17,17,17,.12) 1px,transparent 1px);background-size:22px 22px;padding:32px 16px;color:#111}
.resi{max-width:560px;margin:auto;background:#fff;padding:28px;border:2px solid #111;border-radius:0;box-shadow:6px 6px 0 #111}
h2{margin:0 0 4px;text-align:center;font-weight:900;font-size:26px;letter-spacing:.02em}
h3{margin:0 0 14px;text-align:center;font-weight:800;font-size:14px;letter-spacing:.08em;color:#5b5b5b}
.row{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:9px 0}
.row span:last-child,.row strong:last-child{text-align:right;overflow-wrap:anywhere}
hr{border:0;border-top:2px dashed #111;margin:16px 0}
.total{font-size:22px;font-weight:900}
.status{display:inline-block;background:#FFF6C2;border:2px solid #111;padding:2px 10px;font-size:13px;font-weight:800;color:#111}
button,.back{display:block;width:100%;padding:13px;margin-top:12px;border:2px solid #111;border-radius:0;box-shadow:3px 3px 0 #111;text-align:center;text-decoration:none;cursor:pointer;background:#F5C800;color:#111;font:800 15px/1.2 "Work Sans",system-ui,sans-serif;transition:transform .12s,box-shadow .12s}
.back{background:#fff}
button:hover,.back:hover{transform:translate(2px,2px);box-shadow:1px 1px 0 #111}
@media print{body{background:#fff;padding:0}.resi{box-shadow:none;border:2px solid #111}button,.back{display:none}}
</style>
</head>
<body>
<div class="resi">
<h2>TOPUPIN</h2><h3>RESI PEMBAYARAN</h3><hr>
<div class="row"><span>Invoice</span><strong><?=h($data['invoice_no'])?></strong></div>
<div class="row"><span>Tanggal</span><span><?=h($data['created_at'])?></span></div>
<hr>
<div class="row"><span>Nama pelanggan</span><strong><?=h($data['nama_pelanggan'])?></strong></div>
<div class="row"><span>Game</span><span><?=h($data['game'])?></span></div>
<div class="row"><span>Paket</span><span><?=h($data['item_name'])?></span></div>
<?php foreach ($account as $key => $value): ?>
<div class="row"><span><?=h(is_string($key) ? strtoupper($key) : 'Akun Game')?></span><span><?=h($value)?></span></div>
<?php endforeach; ?>
<hr>
<div class="row"><span>Metode pembayaran</span><span><?=h($data['payment_method'])?></span></div>
<?php if (!empty($data['bank'])): ?><div class="row"><span>Bank</span><span><?=h($data['bank'])?></span></div><?php endif; ?>
<?php if (!empty($data['va_number'])): ?><div class="row"><span>Virtual Account</span><span><?=h($data['va_number'])?></span></div><?php endif; ?>
<div class="row"><span>Status</span><span class="status"><?=h($data['status'])?></span></div>
<hr>
<div class="row total"><span>Total</span><span>Rp <?=number_format((float)$data['amount'], 0, ',', '.')?></span></div>
<p style="text-align:center;color:#5b5b5b;font-size:14px">Sip, pesanan tercatat. Simpan resi ini kalau sewaktu-waktu dibutuhkan.</p>
<button onclick="window.print()">CETAK RESI</button>
<a class="back" href="index.xhtml">Kembali ke TOPUPIN</a>
</div>
</body>
</html>
