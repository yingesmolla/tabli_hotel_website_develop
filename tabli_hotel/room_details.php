<?php
require_once __DIR__ . '/includes/functions.php';

$pdo = getDB();
$settings = getHotelSettings();
$roomId = isset($_GET['id']) ? (int)$_GET['id'] : 0;

$stmt = $pdo->prepare("SELECT * FROM rooms WHERE id = :id LIMIT 1");
$stmt->execute([':id' => $roomId]);
$room = $stmt->fetch();

if (!$room) {
    http_response_code(404);
    require __DIR__ . '/404.php';
    exit;
}

$pageTitle = $room['name'] . ' | TABLI HOTEL';
$facilities = array_filter(array_map('trim', explode(',', $room['facilities'])));

require_once __DIR__ . '/includes/header.php';
?>

<section class="container py-5">
  <nav aria-label="breadcrumb" class="mb-4">
    <ol class="breadcrumb small">
      <li class="breadcrumb-item"><a href="index.php" class="text-decoration-none">Home</a></li>
      <li class="breadcrumb-item"><a href="rooms.php" class="text-decoration-none">Rooms</a></li>
      <li class="breadcrumb-item active" aria-current="page"><?= e($room['name']) ?></li>
    </ol>
  </nav>

  <div class="row g-5">
    <div class="col-lg-7">
      <img src="<?= e($room['image_path']) ?>" alt="<?= e($room['name']) ?>" class="img-fluid rounded-3 border w-100" style="max-height: 480px; object-fit: cover;">
    </div>
    <div class="col-lg-5">
      <p class="small text-muted mb-1"><?= e($room['category']) ?> &middot; Room <?= e($room['room_number']) ?></p>
      <h1 class="mb-3"><?= e($room['name']) ?></h1>
      <div class="fs-4 fw-bold tabular-nums mb-3" style="color: var(--tabli-forest);">
        <?= formatETB($room['price_per_night']) ?> <span class="fs-6 fw-normal text-muted">/ night</span>
      </div>
      <p class="text-muted mb-4"><?= e($room['description']) ?></p>

      <div class="bg-white border rounded-3 p-3 mb-4">
        <div class="row g-2 small">
          <div class="col-6"><strong>Max Occupancy:</strong> <?= (int)$room['max_guests'] ?> Guests</div>
          <div class="col-6"><strong>Bed Type:</strong> <?= e($room['bed_type']) ?></div>
          <div class="col-6"><strong>Status:</strong> <span class="<?= $room['status'] === 'Available' ? 'text-success' : 'text-danger' ?>"><?= e($room['status']) ?></span></div>
          <?php if (!empty($room['room_size_sqm'])): ?>
            <div class="col-6"><strong>Room Size:</strong> <?= (int)$room['room_size_sqm'] ?> m&sup2;</div>
          <?php endif; ?>
        </div>
      </div>

      <h6 class="mb-2">Included Facilities</h6>
      <ul class="list-unstyled row g-2 small text-muted mb-4">
        <?php foreach ($facilities as $facility): ?>
          <li class="col-6"><i class="fa-solid fa-check text-success me-2"></i><?= e($facility) ?></li>
        <?php endforeach; ?>
      </ul>

      <?php if ($room['status'] !== 'Maintenance'): ?>
        <a href="booking.php?room_id=<?= (int)$room['id'] ?>" class="btn btn-tabli-primary w-100 py-2">Reserve This Room</a>
      <?php else: ?>
        <button class="btn btn-secondary w-100 py-2" disabled>Currently Under Maintenance</button>
      <?php endif; ?>
    </div>
  </div>
</section>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
