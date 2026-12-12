<?php
require_once __DIR__ . '/includes/functions.php';

$pdo = getDB();
$settings = getHotelSettings();
$pageTitle = 'Welcome to TABLI HOTEL | Injibara, Ethiopia';

$featuredRooms = $pdo->query("SELECT * FROM rooms WHERE is_featured = 1 ORDER BY price_per_night ASC LIMIT 3")->fetchAll();
$galleryPreview = $pdo->query("SELECT * FROM gallery ORDER BY sort_order ASC, id DESC LIMIT 4")->fetchAll();
$approvedReviews = $pdo->query("SELECT * FROM reviews WHERE status = 'Approved' ORDER BY created_at DESC LIMIT 3")->fetchAll();

require_once __DIR__ . '/includes/header.php';
?>

<section class="tabli-hero" style="background-image: url('assets/images/hero_tabli_exterior.jpg');">
  <div class="tabli-hero-scrim"></div>
  <div class="container tabli-hero-content py-5">
    <div class="row">
      <div class="col-lg-8">
        <p class="text-warning fw-semibold mb-2">Injibara Town, Awi Zone, Amhara Region, Ethiopia</p>
        <h1 class="display-3 fw-bold mb-3">Welcome to TABLI HOTEL</h1>
        <p class="lead mb-4" style="max-width: 620px; color: rgba(255,255,255,0.9);">
          Experience Comfort, Hospitality and Relaxation in Injibara, Ethiopia.
        </p>
        <div class="d-flex flex-wrap gap-3">
          <a href="rooms.php" class="btn btn-tabli-gold">Explore Our Rooms</a>
          <a href="booking.php" class="btn btn-outline-light px-4 py-2">Book Your Stay</a>
          <a href="contact.php" class="btn btn-link text-white text-decoration-none px-3 py-2">Contact Us <i class="fa-solid fa-arrow-right ms-1"></i></a>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- Availability Quick-Search Strip -->
<section class="container position-relative" style="margin-top: -3rem; z-index: 5;">
  <div class="bg-white border rounded-3 p-4 shadow-sm">
    <form action="rooms.php" method="GET" class="row g-3 align-items-end">
      <div class="col-md-3">
        <label for="home_check_in" class="form-label small fw-medium text-muted">Check-in Date</label>
        <input type="date" id="home_check_in" name="check_in" class="form-control" min="<?= date('Y-m-d') ?>" value="<?= date('Y-m-d') ?>" required>
      </div>
      <div class="col-md-3">
        <label for="home_check_out" class="form-label small fw-medium text-muted">Check-out Date</label>
        <input type="date" id="home_check_out" name="check_out" class="form-control" min="<?= date('Y-m-d', strtotime('+1 day')) ?>" value="<?= date('Y-m-d', strtotime('+1 day')) ?>" required>
      </div>
      <div class="col-md-3">
        <label for="home_guests" class="form-label small fw-medium text-muted">Guests</label>
        <select id="home_guests" name="guests" class="form-select">
          <option value="1">1 Guest</option>
          <option value="2" selected>2 Guests</option>
          <option value="3">3 Guests</option>
          <option value="4">4 Guests</option>
        </select>
      </div>
      <div class="col-md-3 d-grid">
        <button type="submit" class="btn btn-tabli-primary">Check Availability</button>
      </div>
    </form>
  </div>
</section>

<!-- Introduction -->
<section class="container py-5 my-4">
  <div class="row align-items-center g-5">
    <div class="col-lg-6">
      <p class="small fw-semibold text-uppercase text-muted mb-2">Ethiopian Highland Hospitality</p>
      <h2 class="display-6 mb-3">A Calm Sanctuary in the Heart of Injibara</h2>
      <p class="text-muted mb-3">
        Set in the scenic highlands of Awi Zone in Ethiopia's Amhara Region, TABLI HOTEL welcomes business travelers, families, and international visitors with attentive service, peaceful accommodation, and authentic local warmth.
      </p>
      <p class="text-muted mb-4">
        Whether you are stopping over along the Addis Ababa–Bahir Dar corridor or spending time in Injibara Town, every space is thoughtfully maintained for restorative comfort.
      </p>
      <a href="about.php" class="btn btn-outline-dark px-4">Discover Our Story</a>
    </div>
    <div class="col-lg-6">
      <img src="assets/images/hotel_lobby_reception.jpg" alt="TABLI HOTEL Reception Lounge" class="img-fluid rounded-3 border">
    </div>
  </div>
</section>

<!-- Featured Rooms -->
<section class="tabli-section-surface py-5">
  <div class="container py-3">
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-3">
      <div>
        <p class="small fw-semibold text-muted mb-1">Accommodations</p>
        <h2 class="mb-0">Featured Rooms & Suites</h2>
      </div>
      <a href="rooms.php" class="text-decoration-none fw-medium" style="color: var(--tabli-forest);">View All Rooms <i class="fa-solid fa-arrow-right ms-1"></i></a>
    </div>
    <div class="row g-4">
      <?php foreach ($featuredRooms as $room): ?>
        <div class="col-md-6 col-lg-4">
          <div class="tabli-card h-100 d-flex flex-column">
            <img src="<?= e($room['image_path']) ?>" alt="<?= e($room['name']) ?>" class="tabli-card-img">
            <div class="p-4 d-flex flex-column flex-grow-1">
              <div class="small text-muted mb-2">
                <?= e($room['category']) ?> &middot; Up to <?= (int)$room['max_guests'] ?> Guests &middot; <?= e($room['status']) ?>
              </div>
              <h4 class="mb-2"><?= e($room['name']) ?></h4>
              <p class="small text-muted flex-grow-1"><?= e(mb_strimwidth($room['description'], 0, 125, '...')) ?></p>
              <div class="d-flex justify-content-between align-items-center pt-3 border-top mt-2">
                <div>
                  <strong class="fs-5 tabular-nums" style="color: var(--tabli-forest);"><?= formatETB($room['price_per_night']) ?></strong>
                  <span class="small text-muted">/ night</span>
                </div>
                <div class="d-flex gap-2">
                  <a href="room_details.php?id=<?= (int)$room['id'] ?>" class="btn btn-sm btn-outline-dark">Details</a>
                  <a href="booking.php?room_id=<?= (int)$room['id'] ?>" class="btn btn-sm btn-tabli-primary">Book</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      <?php endforeach; ?>
    </div>
  </div>
</section>

<!-- Facilities & Dining -->
<section class="container py-5 my-3">
  <div class="row align-items-center g-5">
    <div class="col-lg-6">
      <img src="assets/images/hotel_dining_lounge.jpg" alt="TABLI HOTEL Dining & Ethiopian Coffee Lounge" class="img-fluid rounded-3 border">
    </div>
    <div class="col-lg-6">
      <p class="small fw-semibold text-muted mb-1">Facilities & Services</p>
      <h2 class="mb-3">Dining, Coffee Service & Guest Comforts</h2>
      <p class="text-muted mb-4">
        Enjoy freshly prepared Ethiopian and continental dishes alongside traditional coffee service, quiet work-ready Wi-Fi across rooms, secure on-site parking, and 24-hour front desk support.
      </p>
      <div class="row g-3">
        <div class="col-sm-6">
          <div class="p-3 bg-white border rounded-2 h-100">
            <h6 class="mb-1"><i class="fa-solid fa-utensils me-2 text-warning"></i>Restaurant & Coffee</h6>
            <p class="small text-muted mb-0">Warm meals and freshly roasted Ethiopian highland coffee.</p>
          </div>
        </div>
        <div class="col-sm-6">
          <div class="p-3 bg-white border rounded-2 h-100">
            <h6 class="mb-1"><i class="fa-solid fa-wifi me-2 text-warning"></i>High-Speed Wi-Fi</h6>
            <p class="small text-muted mb-0">Complimentary connectivity throughout guest rooms and lobby.</p>
          </div>
        </div>
        <div class="col-sm-6">
          <div class="p-3 bg-white border rounded-2 h-100">
            <h6 class="mb-1"><i class="fa-solid fa-concierge-bell me-2 text-warning"></i>24/7 Reception</h6>
            <p class="small text-muted mb-0">Attentive check-in, local guidance, and concierge support.</p>
          </div>
        </div>
        <div class="col-sm-6">
          <div class="p-3 bg-white border rounded-2 h-100">
            <h6 class="mb-1"><i class="fa-solid fa-square-parking me-2 text-warning"></i>Secure Parking</h6>
            <p class="small text-muted mb-0">Protected compound parking for hotel guests.</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- Gallery Preview -->
<section class="tabli-section-surface py-5">
  <div class="container">
    <div class="d-flex justify-content-between align-items-end mb-4">
      <div>
        <p class="small fw-semibold text-muted mb-1">Visual Tour</p>
        <h2 class="mb-0">Inside TABLI HOTEL</h2>
      </div>
      <a href="gallery.php" class="text-decoration-none fw-medium" style="color: var(--tabli-forest);">Open Gallery <i class="fa-solid fa-arrow-right ms-1"></i></a>
    </div>
    <div class="row g-3">
      <?php foreach ($galleryPreview as $item): ?>
        <div class="col-6 col-lg-3">
          <a href="gallery.php" class="text-decoration-none text-dark d-block">
            <img src="<?= e($item['image_path']) ?>" alt="<?= e($item['title']) ?>" class="w-100 rounded-2 border" style="aspect-ratio: 4/3; object-fit: cover;">
            <div class="small fw-medium mt-2"><?= e($item['title']) ?></div>
          </a>
        </div>
      <?php endforeach; ?>
    </div>
  </div>
</section>

<!-- Testimonials -->
<?php if (!empty($approvedReviews)): ?>
<section class="container py-5">
  <div class="d-flex justify-content-between align-items-end mb-4">
    <div>
      <p class="small fw-semibold text-muted mb-1">Guest Impressions</p>
      <h2 class="mb-0">What Our Guests Say</h2>
    </div>
    <a href="reviews.php" class="text-decoration-none fw-medium" style="color: var(--tabli-forest);">Read & Share Reviews <i class="fa-solid fa-arrow-right ms-1"></i></a>
  </div>
  <div class="row g-4">
    <?php foreach ($approvedReviews as $review): ?>
      <div class="col-md-4">
        <div class="bg-white border rounded-3 p-4 h-100 d-flex flex-column">
          <div class="text-warning mb-2">
            <?php for ($i = 1; $i <= 5; $i++): ?>
              <i class="fa-<?= $i <= (int)$review['rating'] ? 'solid' : 'regular' ?> fa-star"></i>
            <?php endfor; ?>
          </div>
          <p class="small text-muted flex-grow-1">"<?= e($review['message']) ?>"</p>
          <div class="pt-3 border-top">
            <strong class="d-block small"><?= e($review['guest_name']) ?></strong>
            <?php if (!empty($review['guest_origin'])): ?>
              <span class="small text-muted"><?= e($review['guest_origin']) ?></span>
            <?php endif; ?>
          </div>
        </div>
      </div>
    <?php endforeach; ?>
  </div>
</section>
<?php endif; ?>

<!-- Location & Map -->
<section class="container pb-5">
  <div class="bg-white border rounded-3 overflow-hidden">
    <div class="row g-0">
      <div class="col-lg-5 p-4 p-lg-5 d-flex flex-column justify-content-center">
        <p class="small fw-semibold text-muted mb-1">Location</p>
        <h2 class="mb-3">Visit Us in Injibara</h2>
        <p class="text-muted mb-3">
          <?= e($settings['location_address']) ?><br>
          <strong>Map Plus Code:</strong> <?= e($settings['plus_code']) ?>
        </p>
        <?php if (!empty($settings['phone'])): ?>
          <p class="small mb-1"><strong>Phone:</strong> <?= e($settings['phone']) ?></p>
        <?php endif; ?>
        <?php if (!empty($settings['email'])): ?>
          <p class="small mb-3"><strong>Email:</strong> <?= e($settings['email']) ?></p>
        <?php endif; ?>
        <div class="d-flex gap-2 mt-2">
          <a href="contact.php" class="btn btn-tabli-primary">Contact Reception</a>
          <a href="booking.php" class="btn btn-outline-dark">Book Online</a>
        </div>
      </div>
      <div class="col-lg-7">
        <iframe
          title="TABLI HOTEL Location in Injibara"
          src="https://maps.google.com/maps?q=XW4M%2B6WG,+Injibara,+Ethiopia&t=&z=15&ie=UTF8&iwloc=&output=embed"
          width="100%"
          height="360"
          style="border:0; display:block;"
          loading="lazy"
          referrerpolicy="no-referrer-when-downgrade">
        </iframe>
      </div>
    </div>
  </div>
</section>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
