<?php
require_once __DIR__ . '/../../session_init.php';
require __DIR__ . '/../../koneksi.php';

// Memastikan skrip hanya dapat diakses melalui pengiriman formulir POST oleh user yang sudah login.
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    exit("Akses tidak valid");
}

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    exit("Silakan login terlebih dahulu.");
}

if (empty($_SESSION['payment_order']) || !hash_equals($_SESSION['payment_csrf'] ?? '', $_POST['csrf'] ?? '')) {
    http_response_code(403);
    exit("Sesi pembayaran tidak valid atau sudah berakhir.");
}

// Mengambil data pesanan terverifikasi dari sesi server (bukan harga dari POST client).
$order = $_SESSION['payment_order'];
$invoice = $order['invoice'] ?? ("INV" . date("YmdHis") . rand(100, 999));

$nama = $_SESSION['username'] ?? trim($_POST['nama'] ?? '');
$game = $order['game'] ?? '';
$item = $order['item'] ?? '';
$user_game = isset($order['account']) ? json_encode($order['account'], JSON_UNESCAPED_UNICODE) : trim($_POST['user_game'] ?? '');
$amount = (float) ($order['amount'] ?? 0);

$method = $_POST['payment_method'] ?? '';
$bank = $_POST['bank'] ?? null;
$va = $_POST['va_number'] ?? null;

if (
    $nama === '' ||
    $game === '' ||
    $item === '' ||
    $user_game === '' ||
    $amount === false ||
    $amount <= 0 ||
    !in_array($method, ['QRIS', 'TRANSFER_BANK'], true)
) {
    exit("Data transaksi tidak valid");
}

// Memvalidasi pilihan bank jika metode transfer dipilih atau mengosongkan data bank jika menggunakan QRIS.
if ($method === 'TRANSFER_BANK') {
    if (!in_array($bank, ['BCA', 'BRI', 'MANDIRI'], true)) {
        exit("Bank tidak valid");
    }
} else {
    $bank = null;
    $va = null;
}

$user_id = $_SESSION['user_id'] ?? null;

// Menyimpan data transaksi yang sudah tervalidasi ke tabel transactions lalu mengarahkan ke halaman resi.
$stmt = mysqli_prepare($conn, "
    INSERT INTO transactions
    (
        invoice_no,
        user_id,
        nama_pelanggan,
        game,
        item_name,
        user_game,
        amount,
        payment_method,
        bank,
        va_number,
        status
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING')
");

mysqli_stmt_bind_param(
    $stmt,
    "sissssdsss",
    $invoice,
    $user_id,
    $nama,
    $game,
    $item,
    $user_game,
    $amount,
    $method,
    $bank,
    $va
);

if (mysqli_stmt_execute($stmt)) {
    header(
        "Location: resi.php?invoice=" .
        urlencode($invoice)
    );
    exit;
}

error_log("Gagal menyimpan transaksi: " . mysqli_error($conn));
http_response_code(500);
echo "Gagal menyimpan transaksi. Silakan coba lagi.";
?>
