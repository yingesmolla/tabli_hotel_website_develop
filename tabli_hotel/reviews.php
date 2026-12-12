<?php
require_once __DIR__ . '/includes/functions.php';

$pdo = getDB();
$settings = getHotelSettings();
$pageTitle = 'Guest Reviews | TABLI HOTEL Injibara';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!verify_csrf()) {
        set_flash('error', 'Security verification failed. Please submit your review again.');
        header('Location: reviews.php');
        exit;
    }

    $guestName   = trim($_POST['guest_name'] ?? '');
    $guestOrigin = trim($_POST['guest_origin'] ?? '');
    $rating      = (int)($_POST['rating'] ?? 5);
    $message     = trim($_POST['message'] ?? '');

    if ($guestName === '' || $rating < 1 || $rating > 5 || $message === '') {
        set_flash('error', 'Please enter your name, rating (1–5), and review message.');
        header('Location: reviews.php');
        exit;
    }

    $stmt = $pdo->prepare("
        INSERT INTO reviews (guest_name, guest_origin, rating, message, status)
        VALUES (:name, :origin, :rating, :message, 'Pending')
    ");
    $stmt->execute([
        ':name'    => $guestName,
        ':origin'  => $guestOrigin,
        ':rating'  => $rating,
        ':message' => $message,
    ]);

    set_flash('success', 'Thank you! Your review has been submitted and will appear once approved by hotel administration.');
    header('Location: reviews.php');
    exit;
}

$reviews = $pdo->query("SELECT * FROM reviews WHERE status = 'Approved' ORDER BY created_at DESC")->fetchAll();

require_once __DIR__ . '/includes/header.php';
?>

<section class="container py-5">
  <div class="row g-5">
    <div class="col-lg-7">
      <p class="small fw-semibold text-muted mb-1">Guest Testimonials</p>
      <h1 class="display-6 mb-4">Verified Guest Reviews</h1>

      <?php if (empty($reviews)): ?>
        <div class="bg-white border rounded-3 p-4">
          <p class="text-muted mb-0">No approved guest reviews yet. Be the first to share your experience at TABLI HOTEL.</p>
        </div>
      <?php else: ?>
        <div class="d-flex flex-column gap-3">
          <?php foreach ($reviews as $review): ?>
            <div class="bg-white border rounded-3 p-4">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <div>
                  <strong><?= e($review['guest_name']) ?></strong>
                  <?php if (!empty($review['guest_origin'])): ?>
                    <span class="small text-muted ms-2">&middot; <?= e($review['guest_origin']) ?></span>
                  <?php endif; ?>
                </div>
                <div class="text-warning small">
                  <?php for ($i = 1; $i <= 5; $i++): ?>
                    <i class="fa-<?= $i <= (int)$review['rating'] ? 'solid' : 'regular' ?> fa-star"></i>
                  <?php endfor; ?>
                </div>
              </div>
              <p class="text-muted small mb-0">"<?= e($review['message']) ?>"</p>
            </div>
          <?php endforeach; ?>
        </div>
      <?php endif; ?>
    </div>

    <div class="col-lg-5">
      <form method="POST" class="bg-white border rounded-3 p-4">
        <?= csrf_field() ?>
        <h4 class="mb-2">Share Your Stay</h4>
        <p class="small text-muted mb-3">Reviews are moderated by hotel management prior to publication.</p>
        <div class="mb-3">
          <label class="form-label small fw-medium">Your Name *</label>
          <input type="text" name="guest_name" class="form-control" required maxlength="120">
        </div>
        <div class="mb-3">
          <label class="form-label small fw-medium">City / Country (Optional)</label>
          <input type="text" name="guest_origin" class="form-control" maxlength="120" placeholder="e.g. Addis Ababa, Ethiopia">
        </div>
        <div class="mb-3">
          <label class="form-label small fw-medium">Star Rating *</label>
          <select name="rating" class="form-select" required>
            <option value="5">5 Stars — Exceptional</option>
            <option value="4">4 Stars — Very Good</option>
            <option value="3">3 Stars — Good</option>
            <option value="2">2 Stars — Fair</option>
            <option value="1">1 Star — Needs Improvement</option>
          </select>
        </div>
        <div class="mb-3">
          <label class="form-label small fw-medium">Your Review *</label>
          <textarea name="message" rows="4" class="form-control" required></textarea>
        </div>
        <button type="submit" class="btn btn-tabli-primary w-100">Submit Review</button>
      </form>
    </div>
  </div>
</section>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
