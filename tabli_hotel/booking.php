<?php
require_once __DIR__ . '/includes/functions.php';

$pdo = getDB();
$settings = getHotelSettings();
$pageTitle = 'Online Booking | TABLI HOTEL';

$rooms = $pdo->query("SELECT * FROM rooms WHERE status != 'Maintenance' ORDER BY price_per_night ASC")->fetchAll();

$selectedRoomId = isset($_GET['room_id']) ? (int)$_GET['room_id'] : 0;
$prefillCheckIn = $_GET['check_in'] ?? date('Y-m-d');
$prefillCheckOut = $_GET['check_out'] ?? date('Y-m-d', strtotime('+1 day'));

require_once __DIR__ . '/includes/header.php';
?>

<section class="container py-5">
  <div class="row g-5">
    <div class="col-lg-8">
      <p class="small fw-semibold text-muted mb-1">Online Reservation</p>
      <h1 class="display-6 mb-2">Reserve Your Stay at TABLI HOTEL</h1>
      <p class="text-muted mb-4">Complete the form below to reserve your room in Injibara. Availability is verified automatically before confirmation.</p>

      <form action="process_booking.php" method="POST" class="bg-white border rounded-3 p-4">
        <?= csrf_field() ?>
        <div class="row g-3">
          <div class="col-md-6">
            <label for="full_name" class="form-label small fw-medium">Guest Full Name *</label>
            <input type="text" id="full_name" name="full_name" class="form-control" required maxlength="150">
          </div>
          <div class="col-md-6">
            <label for="email" class="form-label small fw-medium">Email Address *</label>
            <input type="email" id="email" name="email" class="form-control" required maxlength="150">
          </div>
          <div class="col-md-6">
            <label for="phone" class="form-label small fw-medium">Phone Number *</label>
            <input type="tel" id="phone" name="phone" class="form-control" required maxlength="40">
          </div>
          <div class="col-md-6">
            <label for="room_id" class="form-label small fw-medium">Select Room *</label>
            <select id="room_id" name="room_id" class="form-select" required>
              <option value="">-- Choose a room --</option>
              <?php foreach ($rooms as $room): ?>
                <option
                  value="<?= (int)$room['id'] ?>"
                  data-price="<?= e((string)$room['price_per_night']) ?>"
                  <?= $selectedRoomId === (int)$room['id'] ? 'selected' : '' ?>>
                  <?= e($room['name']) ?> (<?= formatETB($room['price_per_night']) ?>/night &middot; Max <?= (int)$room['max_guests'] ?>)
                </option>
              <?php endforeach; ?>
            </select>
          </div>
          <div class="col-md-6">
            <label for="check_in" class="form-label small fw-medium">Check-in Date *</label>
            <input type="date" id="check_in" name="check_in" class="form-control" min="<?= date('Y-m-d') ?>" value="<?= e($prefillCheckIn) ?>" required>
          </div>
          <div class="col-md-6">
            <label for="check_out" class="form-label small fw-medium">Check-out Date *</label>
            <input type="date" id="check_out" name="check_out" class="form-control" min="<?= date('Y-m-d', strtotime('+1 day')) ?>" value="<?= e($prefillCheckOut) ?>" required>
          </div>
          <div class="col-md-6">
            <label for="adults" class="form-label small fw-medium">Adults *</label>
            <input type="number" id="adults" name="adults" class="form-control" min="1" max="6" value="1" required>
          </div>
          <div class="col-md-6">
            <label for="children" class="form-label small fw-medium">Children</label>
            <input type="number" id="children" name="children" class="form-control" min="0" max="6" value="0">
          </div>
          <div class="col-12">
            <label for="payment_method" class="form-label small fw-medium">Preferred Payment Method *</label>
            <select id="payment_method" name="payment_method" class="form-select" required>
              <option value="Cash">Cash at Hotel Reception</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Mobile Money">Mobile Money</option>
            </select>
            <div class="form-text">Online card checkout is not enabled until a live payment gateway is connected. Reservations are confirmed with payment settled via cash, bank transfer, or mobile money.</div>
          </div>
          <div class="col-12">
            <label for="special_requests" class="form-label small fw-medium">Special Requests</label>
            <textarea id="special_requests" name="special_requests" rows="3" class="form-control" placeholder="Arrival time, extra bedding, dietary notes..."></textarea>
          </div>
          <div class="col-12 pt-2">
            <button type="submit" class="btn btn-tabli-primary px-5 py-2">Confirm Reservation</button>
          </div>
        </div>
      </form>
    </div>

    <div class="col-lg-4">
      <div class="bg-white border rounded-3 p-4 sticky-top" style="top: 5.5rem;">
        <h4 class="mb-3">Stay Summary</h4>
        <div id="booking-price-summary"></div>
        <hr class="my-3">
        <div class="small text-muted">
          <p class="mb-1"><strong>Check-in:</strong> <?= e($settings['check_in_time']) ?></p>
          <p class="mb-1"><strong>Check-out:</strong> <?= e($settings['check_out_time']) ?></p>
          <p class="mb-0"><strong>Currency:</strong> Ethiopian Birr (ETB)</p>
        </div>
      </div>
    </div>
  </div>
</section>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
