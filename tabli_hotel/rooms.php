<?php
require_once __DIR__ . '/includes/functions.php';

$pdo = getDB();
$settings = getHotelSettings();
$pageTitle = 'Rooms & Accommodation | TABLI HOTEL';

$checkIn  = $_GET['check_in'] ?? '';
$checkOut = $_GET['check_out'] ?? '';
$guests   = isset($_GET['guests']) ? max(1, (int)$_GET['guests']) : 1;
$category = trim($_GET['category'] ?? '');

$sql = "SELECT * FROM rooms WHERE max_guests >= :guests";
$params = [':guests' => $guests];

if ($category !== '') {
    $sql .= " AND category = :category";
    $params[':category'] = $category;
}

$sql .= " ORDER BY price_per_night ASC";
$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$rooms = $stmt->fetchAll();

$categories = $pdo->query("SELECT DISTINCT category FROM rooms ORDER BY category ASC")->fetchAll(PDO::FETCH_COLUMN);

$dateFilterActive = ($checkIn !== '' && $checkOut !== '' && strtotime($checkOut) > strtotime($checkIn));

require_once __DIR__ . '/includes/header.php';
?>

<section class="container py-5">
  <div class="mb-4">
    <p class="small fw-semibold text-muted mb-1">Accommodations</p>
    <h1 class="display-5 mb-2">Rooms & Suites</h1>
    <p class="text-muted">Browse our rooms in Injibara with transparent nightly rates in Ethiopian Birr (ETB).</p>
  </div>

  <!-- Filter & Date Availability Check -->
  <form method="GET" class="bg-white border rounded-3 p-4 mb-5">
    <div class="row g-3 align-items-end">
      <div class="col-md-3">
        <label class="form-label small fw-medium">Check-in</label>
        <input type="date" name="check_in" class="form-control" min="<?= date('Y-m-d') ?>" value="<?= e($checkIn) ?>">
      </div>
      <div class="col-md-3">
        <label class="form-label small fw-medium">Check-out</label>
        <input type="date" name="check_out" class="form-control" min="<?= date('Y-m-d', strtotime('+1 day')) ?>" value="<?= e($checkOut) ?>">
      </div>
      <div class="col-md-2">
        <label class="form-label small fw-medium">Category</label>
        <select name="category" class="form-select">
          <option value="">All Categories</option>
          <?php foreach ($categories as $cat): ?>
            <option value="<?= e($cat) ?>" <?= $category === $cat ? 'selected' : '' ?>><?= e($cat) ?></option>
          <?php endforeach; ?>
        </select>
      </div>
      <div class="col-md-2">
        <label class="form-label small fw-medium">Min Guests</label>
        <select name="guests" class="form-select">
          <?php for ($g = 1; $g <= 4; $g++): ?>
            <option value="<?= $g ?>" <?= $guests === $g ? 'selected' : '' ?>><?= $g ?>+</option>
          <?php endfor; ?>
        </select>
      </div>
      <div class="col-md-2 d-grid">
        <button type="submit" class="btn btn-tabli-primary">Filter Rooms</button>
      </div>
    </div>
  </form>

  <?php if (empty($rooms)): ?>
    <div class="bg-white border rounded-3 p-5 text-center">
      <h5>No rooms match your filter criteria</h5>
      <p class="text-muted small mb-3">Try adjusting guest capacity or clearing category filters.</p>
      <a href="rooms.php" class="btn btn-outline-dark btn-sm">Show All Rooms</a>
    </div>
  <?php else: ?>
    <div class="row g-4">
      <?php foreach ($rooms as $room): ?>
        <?php
          $isAvailableForDates = $dateFilterActive
            ? isRoomAvailable((int)$room['id'], $checkIn, $checkOut)
            : ($room['status'] === 'Available');
          $availabilityText = $dateFilterActive
            ? ($isAvailableForDates ? 'Available for selected dates' : 'Booked for selected dates')
            : $room['status'];
        ?>
        <div class="col-md-6">
          <div class="tabli-card h-100 d-flex flex-column">
            <img src="<?= e($room['image_path']) ?>" alt="<?= e($room['name']) ?>" class="tabli-card-img">
            <div class="p-4 d-flex flex-column flex-grow-1">
              <div class="small text-muted mb-2">
                <?= e($room['category']) ?> &middot; Max <?= (int)$room['max_guests'] ?> Guests &middot;
                <span class="<?= $isAvailableForDates ? 'text-success fw-medium' : 'text-danger fw-medium' ?>"><?= e($availabilityText) ?></span>
              </div>
              <h3 class="mb-2"><?= e($room['name']) ?></h3>
              <p class="small text-muted mb-3"><?= e($room['description']) ?></p>
              <p class="small mb-3"><strong>Facilities:</strong> <?= e($room['facilities']) ?></p>
              <div class="mt-auto pt-3 border-top d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div>
                  <strong class="fs-5 tabular-nums" style="color: var(--tabli-forest);"><?= formatETB($room['price_per_night']) ?></strong>
                  <span class="small text-muted">/ night</span>
                </div>
                <div class="d-flex gap-2">
                  <a href="room_details.php?id=<?= (int)$room['id'] ?>" class="btn btn-outline-dark btn-sm">View Details</a>
                  <?php if ($isAvailableForDates): ?>
                    <a href="booking.php?room_id=<?= (int)$room['id'] ?><?= $dateFilterActive ? '&check_in=' . urlencode($checkIn) . '&check_out=' . urlencode($checkOut) : '' ?>" class="btn btn-tabli-primary btn-sm">Book Now</a>
                  <?php else: ?>
                    <button class="btn btn-secondary btn-sm" disabled>Unavailable</button>
                  <?php endif; ?>
                </div>
              </div>
            </div>
          </div>
        </div>
      <?php endforeach; ?>
    </div>
  <?php endif; ?>
</section>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
