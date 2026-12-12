<?php
require_once __DIR__ . '/../includes/functions.php';
$adminTitle = 'Dashboard Overview';
require_once __DIR__ . '/../includes/admin_header.php';

$pdo = getDB();

$roomStats = $pdo->query("
    SELECT
      COUNT(*) AS total_rooms,
      SUM(CASE WHEN status = 'Available' THEN 1 ELSE 0 END) AS available_rooms,
      SUM(CASE WHEN status = 'Occupied' THEN 1 ELSE 0 END) AS occupied_rooms
    FROM rooms
")->fetch();

$bookingStats = $pdo->query("
    SELECT
      COUNT(*) AS total_bookings,
      SUM(CASE WHEN booking_status = 'Pending' THEN 1 ELSE 0 END) AS pending_bookings,
      SUM(CASE WHEN booking_status IN ('Confirmed', 'Checked In') THEN 1 ELSE 0 END) AS confirmed_bookings,
      SUM(CASE WHEN booking_status = 'Cancelled' THEN 1 ELSE 0 END) AS cancelled_bookings
    FROM bookings
")->fetch();

$totalGuests = (int)$pdo->query("SELECT COUNT(*) FROM guests")->fetchColumn();

$paymentStats = $pdo->query("
    SELECT
      COALESCE(SUM(CASE WHEN payment_status = 'Paid' THEN amount ELSE 0 END), 0) AS total_paid,
      COALESCE(SUM(CASE WHEN payment_status = 'Pending' THEN amount ELSE 0 END), 0) AS total_pending,
      COALESCE(SUM(CASE WHEN payment_status = 'Refunded' THEN amount ELSE 0 END), 0) AS total_refunded
    FROM payments
")->fetch();

$recentBookings = $pdo->query("
    SELECT b.*, r.name AS room_name, g.full_name
    FROM bookings b
    JOIN rooms r ON b.room_id = r.id
    JOIN guests g ON b.guest_id = g.id
    ORDER BY b.created_at DESC
    LIMIT 6
")->fetchAll();
?>

<div class="row g-3 mb-4">
  <div class="col-sm-6 col-xl-3">
    <div class="bg-white border rounded-3 p-3">
      <div class="small text-muted">Total Rooms</div>
      <div class="fs-3 fw-bold tabular-nums"><?= (int)$roomStats['total_rooms'] ?></div>
      <div class="small text-muted">
        <span class="text-success"><?= (int)$roomStats['available_rooms'] ?> Available</span> &middot;
        <span><?= (int)$roomStats['occupied_rooms'] ?> Occupied</span>
      </div>
    </div>
  </div>
  <div class="col-sm-6 col-xl-3">
    <div class="bg-white border rounded-3 p-3">
      <div class="small text-muted">Reservations</div>
      <div class="fs-3 fw-bold tabular-nums"><?= (int)$bookingStats['total_bookings'] ?></div>
      <div class="small text-muted">
        <span class="text-warning"><?= (int)$bookingStats['pending_bookings'] ?> Pending</span> &middot;
        <span class="text-success"><?= (int)$bookingStats['confirmed_bookings'] ?> Confirmed</span> &middot;
        <span><?= (int)$bookingStats['cancelled_bookings'] ?> Cancelled</span>
      </div>
    </div>
  </div>
  <div class="col-sm-6 col-xl-3">
    <div class="bg-white border rounded-3 p-3">
      <div class="small text-muted">Registered Guests</div>
      <div class="fs-3 fw-bold tabular-nums"><?= $totalGuests ?></div>
      <div class="small text-muted">Unique guest records</div>
    </div>
  </div>
  <div class="col-sm-6 col-xl-3">
    <div class="bg-white border rounded-3 p-3">
      <div class="small text-muted">Paid Revenue (ETB)</div>
      <div class="fs-4 fw-bold tabular-nums text-success"><?= formatETB($paymentStats['total_paid']) ?></div>
      <div class="small text-muted tabular-nums">
        Pending: <?= formatETB($paymentStats['total_pending']) ?> &middot; Refunded: <?= formatETB($paymentStats['total_refunded']) ?>
      </div>
    </div>
  </div>
</div>

<div class="bg-white border rounded-3 p-4">
  <div class="d-flex justify-content-between align-items-center mb-3">
    <h6 class="mb-0 fw-semibold">Recent Reservations</h6>
    <a href="bookings.php" class="btn btn-sm btn-outline-dark">Manage All Bookings</a>
  </div>
  <?php if (empty($recentBookings)): ?>
    <p class="text-muted small mb-0">No reservations have been submitted yet.</p>
  <?php else: ?>
    <div class="table-responsive">
      <table class="table table-hover align-middle small mb-0">
        <thead class="table-light">
          <tr>
            <th>Reference</th>
            <th>Guest</th>
            <th>Room</th>
            <th>Dates</th>
            <th>Total</th>
            <th>Booking Status</th>
            <th>Payment</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($recentBookings as $b): ?>
            <tr>
              <td class="fw-medium tabular-nums"><?= e($b['booking_reference']) ?></td>
              <td><?= e($b['full_name']) ?></td>
              <td><?= e($b['room_name']) ?></td>
              <td class="tabular-nums"><?= e($b['check_in']) ?> &rarr; <?= e($b['check_out']) ?></td>
              <td class="tabular-nums"><?= formatETB($b['total_amount']) ?></td>
              <td><?= e($b['booking_status']) ?></td>
              <td><?= e($b['payment_status']) ?></td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  <?php endif; ?>
</div>

</main></div></div>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
</body></html>
