<?php
require_once __DIR__ . '/includes/functions.php';

$settings = getHotelSettings();
$pageTitle = 'About Us | TABLI HOTEL Injibara';
$metaDescription = 'Learn about TABLI HOTEL in Injibara, Amhara Region, Ethiopia—our mission, vision, and commitment to genuine Ethiopian hospitality.';

require_once __DIR__ . '/includes/header.php';
?>

<section class="container py-5">
  <div class="row align-items-center g-5 mb-5">
    <div class="col-lg-6">
      <p class="small fw-semibold text-muted mb-2">About TABLI HOTEL</p>
      <h1 class="display-5 mb-3">Warm Ethiopian Hospitality in Injibara</h1>
      <p class="text-muted mb-3">
        Located in Injibara Town within the Awi Zone of Ethiopia's Amhara Region, TABLI HOTEL is dedicated to offering travelers, local guests, and international visitors a calm, comfortable, and well-cared-for stay.
      </p>
      <p class="text-muted mb-0">
        Surrounded by the crisp highland climate of northwestern Ethiopia, our property blends clean contemporary interiors with attentive personal service from arrival to departure.
      </p>
    </div>
    <div class="col-lg-6">
      <img src="assets/images/hero_tabli_exterior.jpg" alt="TABLI HOTEL Building Exterior in Injibara" class="img-fluid rounded-3 border">
    </div>
  </div>

  <div class="row g-4 mb-5">
    <div class="col-md-6">
      <div class="bg-white border rounded-3 p-4 h-100">
        <h3 class="mb-3">Our Mission</h3>
        <p class="text-muted mb-0">
          To deliver dependable comfort, spotless accommodations, and genuine Ethiopian hospitality that makes every guest feel welcomed, rested, and valued during their time in Injibara.
        </p>
      </div>
    </div>
    <div class="col-md-6">
      <div class="bg-white border rounded-3 p-4 h-100">
        <h3 class="mb-3">Our Vision</h3>
        <p class="text-muted mb-0">
          To be a trusted hospitality landmark in the Awi Zone and Amhara Region—recognized for thoughtful service standards, serene accommodations, and seamless online and in-person guest care.
        </p>
      </div>
    </div>
  </div>

  <div class="bg-white border rounded-3 p-4 p-lg-5 mb-5">
    <div class="row align-items-center g-4">
      <div class="col-lg-5">
        <img src="assets/images/hotel_lobby_reception.jpg" alt="TABLI HOTEL Reception" class="img-fluid rounded-3 border">
      </div>
      <div class="col-lg-7">
        <h2 class="mb-3">Hospitality Philosophy</h2>
        <p class="text-muted">
          At TABLI HOTEL, hospitality begins with attentive listening and quiet reliability. From preparing restful rooms with fresh linens to welcoming arriving guests with warm Ethiopian coffee, our team focuses on the details that shape a memorable stay.
        </p>
        <h5 class="mt-4 mb-3">Why Choose TABLI HOTEL?</h5>
        <ul class="list-unstyled d-flex flex-column gap-2 text-muted mb-0">
          <li><i class="fa-solid fa-check text-success me-2"></i>Convenient Injibara Town location (Map Reference: <?= e($settings['plus_code']) ?>)</li>
          <li><i class="fa-solid fa-check text-success me-2"></i>Transparent room pricing in Ethiopian Birr (ETB) with real-time availability</li>
          <li><i class="fa-solid fa-check text-success me-2"></i>Clean, spacious rooms suited for solo travelers, couples, executives, and families</li>
          <li><i class="fa-solid fa-check text-success me-2"></i>24-hour front desk support, dining lounge, and high-speed Wi-Fi</li>
        </ul>
      </div>
    </div>
  </div>
</section>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
