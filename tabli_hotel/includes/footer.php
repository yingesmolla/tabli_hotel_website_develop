<?php
/**
 * TABLI HOTEL - Public Site Footer
 */
$settings = $settings ?? getHotelSettings();
?>
<footer class="tabli-footer pt-5 pb-4 mt-5 no-print">
  <div class="container">
    <div class="row g-4 pb-4 border-bottom border-light border-opacity-10">
      <div class="col-lg-4">
        <h4 class="text-white mb-3"><?= e($settings['hotel_name'] ?: 'TABLI HOTEL') ?></h4>
        <p class="small mb-3" style="color: rgba(250,248,243,0.75);">
          Experience Comfort, Hospitality and Relaxation in Injibara, Amhara Region, Ethiopia.
        </p>
        <p class="small mb-1"><i class="fa-solid fa-location-dot me-2 text-warning"></i><?= e($settings['location_address']) ?></p>
        <p class="small mb-0"><i class="fa-solid fa-map-pin me-2 text-warning"></i>Plus Code: <?= e($settings['plus_code']) ?></p>
      </div>
      <div class="col-6 col-lg-2">
        <h6 class="text-white mb-3">Explore</h6>
        <ul class="list-unstyled small d-flex flex-column gap-2">
          <li><a href="index.php">Home</a></li>
          <li><a href="about.php">About Us</a></li>
          <li><a href="rooms.php">Rooms & Suites</a></li>
          <li><a href="gallery.php">Gallery</a></li>
        </ul>
      </div>
      <div class="col-6 col-lg-3">
        <h6 class="text-white mb-3">Guest Services</h6>
        <ul class="list-unstyled small d-flex flex-column gap-2">
          <li><a href="booking.php">Online Reservation</a></li>
          <li><a href="booking_confirmation.php">Check Booking Reference</a></li>
          <li><a href="reviews.php">Guest Reviews</a></li>
          <li><a href="contact.php">Contact & Directions</a></li>
        </ul>
      </div>
      <div class="col-lg-3">
        <h6 class="text-white mb-3">Connect With Us</h6>
        <?php if (!empty($settings['phone'])): ?>
          <p class="small mb-1"><i class="fa-solid fa-phone me-2 text-warning"></i><?= e($settings['phone']) ?></p>
        <?php endif; ?>
        <?php if (!empty($settings['email'])): ?>
          <p class="small mb-2"><i class="fa-solid fa-envelope me-2 text-warning"></i><?= e($settings['email']) ?></p>
        <?php endif; ?>
        <?php if (empty($settings['phone']) && empty($settings['email'])): ?>
          <p class="small mb-2" style="color: rgba(250,248,243,0.7);">Reach our reception desk directly through the online inquiry form.</p>
        <?php endif; ?>
        <div class="d-flex gap-3 mt-3">
          <?php if (!empty($settings['facebook_url'])): ?>
            <a href="<?= e($settings['facebook_url']) ?>" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><i class="fa-brands fa-facebook-f fa-lg"></i></a>
          <?php endif; ?>
          <?php if (!empty($settings['instagram_url'])): ?>
            <a href="<?= e($settings['instagram_url']) ?>" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><i class="fa-brands fa-instagram fa-lg"></i></a>
          <?php endif; ?>
          <?php if (!empty($settings['twitter_url'])): ?>
            <a href="<?= e($settings['twitter_url']) ?>" target="_blank" rel="noopener noreferrer" aria-label="X / Twitter"><i class="fa-brands fa-x-twitter fa-lg"></i></a>
          <?php endif; ?>
          <?php if (!empty($settings['whatsapp_number'])): ?>
            <?php $waDigits = preg_replace('/\D+/', '', $settings['whatsapp_number']); ?>
            <a href="https://wa.me/<?= e($waDigits) ?>" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"><i class="fa-brands fa-whatsapp fa-lg"></i></a>
          <?php endif; ?>
        </div>
      </div>
    </div>
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-center pt-3 small" style="color: rgba(250,248,243,0.65);">
      <span>&copy; <?= date('Y') ?> <?= e($settings['hotel_name'] ?: 'TABLI HOTEL') ?>. Injibara, Ethiopia. All rights reserved.</span>
      <a href="admin/login.php" class="mt-2 mt-md-0">Staff & Admin Portal</a>
    </div>
  </div>
</footer>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
<script src="assets/js/main.js"></script>
</body>
</html>
