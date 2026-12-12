<?php
/**
 * TABLI HOTEL - Core Security, Validation & Domain Helpers
 * Place this file in: tabli_hotel/includes/functions.php
 */

declare(strict_types=1);

if (session_status() === PHP_SESSION_NONE) {
    $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => '/',
        'httponly' => true,
        'secure'   => $isHttps,
        'samesite' => 'Lax',
    ]);
    session_start();
}

require_once __DIR__ . '/../config/database.php';

/**
 * Escape output for XSS prevention
 */
function e(?string $value): string
{
    return htmlspecialchars((string)$value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/**
 * Format Ethiopian Birr currency
 */
function formatETB(float|int|string $amount): string
{
    return 'ETB ' . number_format((float)$amount, 2);
}

/**
 * CSRF Token Generation & Validation
 */
function csrf_token(): string
{
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function csrf_field(): string
{
    return '<input type="hidden" name="csrf_token" value="' . e(csrf_token()) . '">';
}

function verify_csrf(): bool
{
    $token = $_POST['csrf_token'] ?? '';
    return is_string($token)
        && !empty($_SESSION['csrf_token'])
        && hash_equals($_SESSION['csrf_token'], $token);
}

/**
 * Flash Messages
 */
function set_flash(string $type, string $message): void
{
    $_SESSION['flash'] = ['type' => $type, 'message' => $message];
}

function get_flash(): ?array
{
    if (!empty($_SESSION['flash'])) {
        $flash = $_SESSION['flash'];
        unset($_SESSION['flash']);
        return $flash;
    }
    return null;
}

/**
 * Fetch Global Hotel Settings
 */
function getHotelSettings(): array
{
    $pdo = getDB();
    $stmt = $pdo->query('SELECT * FROM hotel_settings WHERE id = 1 LIMIT 1');
    $settings = $stmt->fetch();
    if (!$settings) {
        return [
            'hotel_name'                => 'TABLI HOTEL',
            'location_address'          => 'Injibara Town, Awi Zone, Amhara Region, Ethiopia',
            'plus_code'                 => 'XW4M+6WG, Injibara',
            'currency_code'             => 'ETB',
            'phone'                     => '',
            'email'                     => '',
            'whatsapp_number'           => '',
            'facebook_url'              => '',
            'instagram_url'             => '',
            'twitter_url'               => '',
            'check_in_time'             => '14:00',
            'check_out_time'            => '11:00',
            'bank_instructions'         => '',
            'mobile_money_instructions' => '',
        ];
    }
    return $settings;
}

/**
 * Check if a room is available between check_in and check_out
 */
function isRoomAvailable(int $roomId, string $checkIn, string $checkOut, ?int $excludeBookingId = null): bool
{
    $pdo = getDB();

    $roomStmt = $pdo->prepare('SELECT status FROM rooms WHERE id = :id LIMIT 1');
    $roomStmt->execute([':id' => $roomId]);
    $room = $roomStmt->fetch();
    if (!$room || $room['status'] === 'Maintenance') {
        return false;
    }

    $sql = "SELECT COUNT(*) FROM bookings
            WHERE room_id = :room_id
              AND booking_status IN ('Pending', 'Confirmed', 'Checked In')
              AND check_in < :check_out
              AND check_out > :check_in";
    $params = [
        ':room_id'   => $roomId,
        ':check_in'  => $checkIn,
        ':check_out' => $checkOut,
    ];

    if ($excludeBookingId !== null) {
        $sql .= ' AND id != :exclude_id';
        $params[':exclude_id'] = $excludeBookingId;
    }

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    return ((int)$stmt->fetchColumn()) === 0;
}

/**
 * Generate Unique Booking Reference: TBL-YYYYMMDD-XXXX
 */
function generateBookingReference(): string
{
    $pdo = getDB();
    $datePart = date('Ymd');
    for ($i = 0; $i < 10; $i++) {
        $randPart = strtoupper(bin2hex(random_bytes(2)));
        $ref = "TBL-{$datePart}-{$randPart}";
        $stmt = $pdo->prepare('SELECT id FROM bookings WHERE booking_reference = :ref LIMIT 1');
        $stmt->execute([':ref' => $ref]);
        if (!$stmt->fetch()) {
            return $ref;
        }
    }
    return 'TBL-' . $datePart . '-' . strtoupper(substr(uniqid(), -4));
}

/**
 * Secure Image Upload Handler
 */
function handleImageUpload(array $file, string $subDir = 'uploads'): array
{
    if (!isset($file['error']) || $file['error'] !== UPLOAD_ERR_OK) {
        return ['ok' => false, 'error' => 'File upload failed or no file was selected.'];
    }

    $maxBytes = 5 * 1024 * 1024; // 5 MB
    if ($file['size'] > $maxBytes) {
        return ['ok' => false, 'error' => 'Image size must not exceed 5 MB.'];
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($file['tmp_name']);
    $allowedMimes = [
        'image/jpeg' => 'jpg',
        'image/png'  => 'png',
        'image/webp' => 'webp',
    ];

    if (!isset($allowedMimes[$mime])) {
        return ['ok' => false, 'error' => 'Only JPG, PNG, and WebP images are permitted.'];
    }

    $ext = $allowedMimes[$mime];
    $targetDir = dirname(__DIR__) . '/' . trim($subDir, '/');
    if (!is_dir($targetDir)) {
        mkdir($targetDir, 0755, true);
    }

    $filename = 'tabli_' . date('Ymd_His') . '_' . bin2hex(random_bytes(4)) . '.' . $ext;
    $destination = $targetDir . '/' . $filename;

    if (!move_uploaded_file($file['tmp_name'], $destination)) {
        return ['ok' => false, 'error' => 'Unable to save uploaded image to disk.'];
    }

    return ['ok' => true, 'path' => trim($subDir, '/') . '/' . $filename];
}

/**
 * Admin Auth Guards
 */
function isAdminLoggedIn(): bool
{
    return !empty($_SESSION['admin_id']) && !empty($_SESSION['admin_username']);
}

function requireAdmin(): void
{
    if (!isAdminLoggedIn()) {
        header('Location: login.php');
        exit;
    }
}

/**
 * Compute payment summary for a specific booking
 */
function getBookingPaymentSummary(int $bookingId): array
{
    $pdo = getDB();
    $stmt = $pdo->prepare('SELECT total_amount FROM bookings WHERE id = :id LIMIT 1');
    $stmt->execute([':id' => $bookingId]);
    $booking = $stmt->fetch();
    $totalAmount = $booking ? (float)$booking['total_amount'] : 0.0;

    $payStmt = $pdo->prepare("
        SELECT
            COALESCE(SUM(CASE WHEN payment_status = 'Paid' THEN amount ELSE 0 END), 0) AS paid_amount,
            COALESCE(SUM(CASE WHEN payment_status = 'Pending' THEN amount ELSE 0 END), 0) AS pending_amount,
            COALESCE(SUM(CASE WHEN payment_status = 'Refunded' THEN amount ELSE 0 END), 0) AS refunded_amount
        FROM payments
        WHERE booking_id = :booking_id
    ");
    $payStmt->execute([':booking_id' => $bookingId]);
    $sums = $payStmt->fetch();

    $paid = (float)$sums['paid_amount'];
    $pending = (float)$sums['pending_amount'];
    $refunded = (float)$sums['refunded_amount'];
    $remaining = max(0.0, $totalAmount - $paid);

    return [
        'total_amount'    => $totalAmount,
        'paid_amount'     => $paid,
        'pending_amount'  => $pending,
        'refunded_amount' => $refunded,
        'remaining'       => $remaining,
    ];
}
