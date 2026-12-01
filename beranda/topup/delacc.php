<?php
session_start();
require '../../koneksi.php';

if (!isset($_SESSION['user_id'])) {
    die('Belum login');
}

$id = $_SESSION['user_id'];
$passwordInput = trim($_POST['password'] ?? '');

if ($passwordInput === '') {
    die('Password wajib diisi');
}

$stmt = mysqli_prepare(
    $conn,
    "SELECT password, foto
     FROM akun
     WHERE id=?"
);

if (!$stmt) {
    die('Query error: ' . mysqli_error($conn));
}

mysqli_stmt_bind_param($stmt, "i", $id);
mysqli_stmt_execute($stmt);

$result = mysqli_stmt_get_result($stmt);
$user = mysqli_fetch_assoc($result);

if (!$user) {
    die('User tidak ditemukan');
}

$isMatch = password_verify(
    $passwordInput,
    $user['password']
);

if (!$isMatch) {
    die('Password salah');
}

$delete = mysqli_prepare(
    $conn,
    "DELETE FROM akun
     WHERE id=?"
);

if (!$delete) {
    die('Query error: ' . mysqli_error($conn));
}

mysqli_stmt_bind_param($delete, "i", $id);

if (!mysqli_stmt_execute($delete)) {
    die('Gagal menghapus akun');
}

// Hapus juga file foto profil milik akun ini
if (!empty($user['foto']) && preg_match('/^[A-Za-z0-9_.-]+$/', $user['foto'])) {
    $fileFoto = __DIR__ . '/uploads/avatar/' . $user['foto'];
    if (is_file($fileFoto)) {
        @unlink($fileFoto);
    }
}

session_unset();
session_destroy();

if (isset($_COOKIE['user_name'])) {
    setcookie(
        'user_name',
        '',
        time() - 3600,
        '/'
    );
}

if (isset($_COOKIE['user_id'])) {
    setcookie(
        'user_id',
        '',
        time() - 3600,
        '/'
    );
}

header(
    'Location: ../../Login/Login.xhtml?msg=account_deleted'
);

exit;
?>
