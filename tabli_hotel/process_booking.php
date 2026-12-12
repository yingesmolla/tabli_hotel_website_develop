<?php
require_once __DIR__ . '/includes/functions.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: booking.php');
    exit;
}

if (!verify_csrf()) {
    set_flash('error', 'Security verification failed. Please submit the booking form again.');
    header('Location: booking.php');
    exit;
}

$fullName       = trim($_POST['full_name'] ?? '');
$email          = trim($_POST['email'] ?? '');
$phone          = trim($_POST['phone'] ?? '');
$roomId         = (int)($_POST['room_id'] ?? 0);
$checkIn        = trim($_POST['check_in'] ?? '');
$checkOut       = trim($_POST['check_out'] ?? '');
$adults         = (int)($_POST['adults'] ?? 1);
$children       = (int)($_POST['children'] ?? 0);
$paymentMethod  = trim($_POST['payment_method'] ?? 'Cash');
$specialRequest = trim($_POST['special_requests'] ?? '');

$allowedMethods = ['Cash', 'Bank Transfer', 'Mobile Money'];
if (!in_array($paymentMethod, $allowedMethods, true)) {
    $paymentMethod = 'Cash';
}

// Validation
if ($fullName === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || $phone === '' || $roomId <= 0) {
    set_flash('error', 'Please fill in all required guest details and select a room.');
    header('Location: booking.php');
    exit;
}

$checkInDt  = DateTime::createFromFormat('Y-m-d', $checkIn);
$checkOutDt = DateTime::createFromFormat('Y-m-d', $checkOut);
$todayDt    = new DateTime('today');

if (!$checkInDt || !$checkOutDt || $checkInDt < $todayDt || $checkOutDt <= $checkInDt) {
    set_flash('error', 'Please select valid check-in and check-out dates.');
    header('Location: booking.php?room_id=' . $roomId);
    exit;
}

$nights = (int)$checkInDt->diff($checkOutDt)->days;
if ($nights < 1 || $nights > 90) {
    set_flash('error', 'Stay duration must be between 1 and 90 nights.');
    header('Location: booking.php?room_id=' . $roomId);
    exit;
}

$pdo = getDB();

try {
    $pdo->beginTransaction();

    $roomStmt = $pdo->prepare('SELECT * FROM rooms WHERE id = :id FOR UPDATE');
    $roomStmt->execute([':id' => $roomId]);
    $room = $roomStmt->fetch();

    if (!$room || $room['status'] === 'Maintenance') {
        $pdo->rollBack();
        set_flash('error', 'The selected room is unavailable.');
        header('Location: booking.php');
        exit;
    }

    if (($adults + $children) > (int)$room['max_guests']) {
        $pdo->rollBack();
        set_flash('error', 'Selected guests exceed the maximum occupancy (' . (int)$room['max_guests'] . ') for this room.');
        header('Location: booking.php?room_id=' . $roomId);
        exit;
    }

    if (!isRoomAvailable($roomId, $checkIn, $checkOut)) {
        $pdo->rollBack();
        set_flash('error', 'Sorry, this room is already reserved for the selected dates. Please choose different dates or another room.');
        header('Location: booking.php?room_id=' . $roomId);
        exit;
    }

    // Upsert guest by email
    $guestStmt = $pdo->prepare('SELECT id FROM guests WHERE email = :email LIMIT 1');
    $guestStmt->execute([':email' => $email]);
    $guest = $guestStmt->fetch();

    if ($guest) {
        $guestId = (int)$guest['id'];
        $updGuest = $pdo->prepare('UPDATE guests SET full_name = :name, phone = :phone WHERE id = :id');
        $updGuest->execute([':name' => $fullName, ':phone' => $phone, ':id' => $guestId]);
    } else {
        $insGuest = $pdo->prepare('INSERT INTO guests (full_name, email, phone) VALUES (:name, :email, :phone)');
        $insGuest->execute([':name' => $fullName, ':email' => $email, ':phone' => $phone]);
        $guestId = (int)$pdo->lastInsertId();
    }

    $totalAmount = (float)$room['price_per_night'] * $nights;
    $bookingRef = generateBookingReference();

    $insBooking = $pdo->prepare("
        INSERT INTO bookings (booking_reference, room_id, guest_id, check_in, check_out, nights, adults, children, total_amount, special_requests, booking_status, payment_status)
        VALUES (:ref, :room_id, :guest_id, :check_in, :check_out, :nights, :adults, :children, :total, :requests, 'Pending', 'Pending')
    ");
    $insBooking->execute([
        ':ref'      => $bookingRef,
        ':room_id'  => $roomId,
        ':guest_id' => $guestId,
        ':check_in' => $checkIn,
        ':check_out'=> $checkOut,
        ':nights'   => $nights,
        ':adults'   => $adults,
        ':children' => $children,
        ':total'    => $totalAmount,
        ':requests' => $specialRequest,
    ]);
    $bookingId = (int)$pdo->lastInsertId();

    // Create initial Pending payment record
    $insPayment = $pdo->prepare("
        INSERT INTO payments (booking_id, amount, payment_method, payment_status, notes)
        VALUES (:booking_id, :amount, :method, 'Pending', 'Initial reservation balance')
    ");
    $insPayment->execute([
        ':booking_id' => $bookingId,
        ':amount'     => $totalAmount,
        ':method'     => $paymentMethod,
    ]);
    $paymentId = (int)$pdo->lastInsertId();

    $insHistory = $pdo->prepare("
        INSERT INTO payment_history (payment_id, booking_id, action, previous_status, new_status, amount, note)
        VALUES (:pid, :bid, 'Created', NULL, 'Pending', :amt, :note)
    ");
    $insHistory->execute([
        ':pid'  => $paymentId,
        ':bid'  => $bookingId,
        ':amt'  => $totalAmount,
        ':note' => 'Guest selected ' . $paymentMethod . ' at booking',
    ]);

    $pdo->commit();

    header('Location: booking_confirmation.php?ref=' . urlencode($bookingRef));
    exit;
} catch (Throwable $ex) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('Booking error: ' . $ex->getMessage());
    set_flash('error', 'Unable to complete booking at this moment. Please try again.');
    header('Location: booking.php');
    exit;
}
