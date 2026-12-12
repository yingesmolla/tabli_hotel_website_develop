<?php
require_once __DIR__ . '/includes/functions.php';
http_response_code(404);
$settings = getHotelSettings();
$pageTitle = 'Page Not Found | TABLI HOTEL';
require_once __DIR__ . '/includes/header.php';
?>
<section class="container py-5 text-center my-5">
  <p class="small text-muted mb-2">Error 404</p>
  <h1 class="display-4 mb-3">Page Not Found</h1>
  <p class="text-muted mx-auto mb-4" style="max-width: 480px;">
    The page you requested could not be found. Return to TABLI HOTEL's homepage or explore our available rooms in Injibara.
  </p>
  <div class="d-flex justify-content-center gap-3">
    <a href="index.php" class="btn btn-tabli-primary">Return Home</a>
    <a href="rooms.php" class="btn btn-outline-dark">Explore Rooms</a>
  </div>
</section>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
