<?php
require_once __DIR__ . '/includes/functions.php';

$pdo = getDB();
$settings = getHotelSettings();
$pageTitle = 'Booking Confirmation | TABLI HOTEL';

$ref = strtoupper(trim($_GET['ref'] ?? ''));
$booking = null;

if ($ref !== '') {
    $stmt = $pdo->prepare("
        SELECT b.*, r.name AS room_name, r.room_number, r.category, r.price_per_night,
               g.full_name, g.email, g.phone
        FROM bookings b
        JOIN rooms r ON b.room_id = r.id
        JOIN guests g ON b.guest_id = g.id
        WHERE b.booking_reference = :ref
        LIMIT 1
    ");
    $stmt->execute([':ref' => $ref]);
    $booking = $stmt->fetch();
}

require_once __DIR__ . '/includes/header.php';
?>

<section class="container py-5">
  <div class="row justify-content-center mb-4 no-print">
    <div class="col-lg-8">
      <form method="GET" class="bg-white border rounded-3 p-3 d-flex gap-2">
        <input type="text" name="ref" class="form-control" placeholder="Enter Booking Reference (e.g. TBL-20261211-A1B2)" value="<?= e($ref) ?>" required>
        <button type="submit" class="btn btn-tabli-primary text-nowrap">Find Reservation</button>
      </form>
    </div>
  </div>

  <?php if ($ref !== '' && !$booking): ?>
    <div class="row justify-content-center">
      <div class="col-lg-8">
        <div class="alert alert-warning">
          No reservation was found matching reference <strong><?= e($ref) ?></strong>. Please check the reference code and try again.
        </div>
      </div>
    </div>
  <?php elseif ($booking): ?>
    <div class="row justify-content-center">
      <div class="col-lg-8">
        <div class="bg-white border rounded-3 p-4 p-md-5">
          <div class="d-flex flex-wrap justify-content-between align-items-start gap-3 pb-4 border-bottom">
            <div>
              <p class="small text-muted mb-1">TABLI HOTEL &middot; Injibara, Ethiopia</p>
              <h1 class="h2 mb-1">Booking Confirmation</h1>
              <p class="small text-muted mb-0">Reference: <strong class="text-dark tabular-nums"><?= e($booking['booking_reference']) ?></strong></p>
            </div>
            <div class="no-print d-flex gap-2">
              <button type="button" onclick="window.print()" class="btn btn-outline-dark btn-sm"><i class="fa-solid fa-print me-1"></i>Print Confirmation</button>
              <a href="rooms.php" class="btn btn-tabli-primary btn-sm">Browse Rooms</a>
            </div>
          </div>

          <div class="row g-4 py-4 border-bottom">
            <div class="col-md-6">
              <h6 class="text-muted small text-uppercase mb-2">Guest Information</h6>
              <p class="mb-1"><strong><?= e($booking['full_name']) ?></strong></p>
              <p class="small text-muted mb-1"><?= e($booking['email']) ?></p>
              <p class="small text-muted mb-0"><?= e($booking['phone']) ?></p>
            </div>
            <div class="col-md-6">
              <h6 class="text-muted small text-uppercase mb-2">Reservation Status</h6>
              <p class="small mb-1"><strong>Booking Status:</strong> <?= e($booking['booking_status']) ?></p>
              <p class="small mb-1"><strong>Payment Status:</strong> <?= e($booking['payment_status']) ?></p>
              <p class="small mb-0"><strong>Guests:</strong> <?= (int)$booking['adults'] ?> Adults, <?= (int)$booking['children'] ?> Children</p>
            </div>
          </div>

          <div class="row g-4 py-4 border-bottom">
            <div class="col-md-6">
              <h6 class="text-muted small text-uppercase mb-2">Accommodation</h6>
              <p class="mb-1"><strong><?= e($booking['room_name']) ?></strong> (Room <?= e($booking['room_number']) ?>)</p>
              <p class="small text-muted mb-0"><?= e($booking['category']) ?> &middot; <?= formatETB($booking['price_per_night']) ?> / night</p>
            </div>
            <div class="col-md-6">
              <h6 class="text-muted small text-uppercase mb-2">Stay Dates</h6>
              <p class="small mb-1"><strong>Check-in:</strong> <?= e($booking['check_in']) ?> (from <?= e($settings['check_in_time']) ?>)</p>
              <p class="small mb-1"><strong>Check-out:</strong> <?= e($booking['check_out']) ?> (until <?= e($settings['check_out_time']) ?>)</p>
              <p class="small mb-0"><strong>Duration:</strong> <span class="tabular-nums"><?= (int)$booking['nights'] ?></span> Night(s)</p>
            </div>
          </div>

          <?php if (!empty($booking['special_requests'])): ?>
            <div class="py-3 border-bottom">
              <h6 class="text-muted small text-uppercase mb-1">Special Requests</h6>
              <p class="small mb-0"><?= e($booking['special_requests']) ?></p>
            </div>
          <?php endif; ?>

          <div class="d-flex justify-content-between align-items-center pt-4">
            <span class="fs-5 fw-medium">Total Amount</span>
            <span class="fs-3 fw-bold tabular-nums" style="color: var(--tabli-forest);"><?= formatETB($booking['total_amount']) ?></span>
          </div>
        </div>
      </div>
    </div>
  <?php else: ?>
    <div class="row justify-content-center">
      <div class="col-lg-8 text-center py-4">
        <p class="text-muted">Enter your booking reference code above to view or print your reservation confirmation.</p>
      </div>
    </div>
  <?php endif; ?>
</section>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
