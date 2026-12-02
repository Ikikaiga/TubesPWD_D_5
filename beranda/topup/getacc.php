<?php
require_once __DIR__ . '/../../session_init.php';
require '../../koneksi.php';

header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode([
        'success' => false,
        'message' => 'Belum login'
    ]);
    exit;
}

$id = $_SESSION['user_id'];

$stmt = mysqli_prepare(
    $conn,
    "SELECT username, email, bio, game_favorit, foto
     FROM akun
     WHERE id = ?"
);

if (!$stmt) {
    error_log('getacc.php prepare error: ' . mysqli_error($conn));
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Terjadi kesalahan pada server'
    ]);
    exit;
}

mysqli_stmt_bind_param($stmt, "i", $id);
mysqli_stmt_execute($stmt);

$result = mysqli_stmt_get_result($stmt);
$user = mysqli_fetch_assoc($result);

if ($user) {

    echo json_encode([
        'success' => true,
        'data' => $user,
        'csrf' => account_csrf_token()
    ]);

} else {

    echo json_encode([
        'success' => false,
        'message' => 'User tidak ditemukan'
    ]);

}

mysqli_stmt_close($stmt);
mysqli_close($conn);
?>
