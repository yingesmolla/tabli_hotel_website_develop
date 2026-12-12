<?php
/**
 * TABLI HOTEL - Public Site Header (Bootstrap 5 + Font Awesome)
 */
$settings = $settings ?? getHotelSettings();
$currentPage = basename($_SERVER['PHP_SELF']);
$pageTitle = $pageTitle ?? 'TABLI HOTEL | Injibara, Ethiopia';
$metaDescription = $metaDescription ?? 'Welcome to TABLI HOTEL in Injibara Town, Awi Zone, Amhara Region, Ethiopia. Experience comfort, hospitality and relaxation.';
$flash = get_flash();
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?= e($pageTitle) ?></title>
  <meta name="description" content="<?= e($metaDescription) ?>">
  <meta property="og:title" content="<?= e($pageTitle) ?>">
  <meta property="og:description" content="<?= e($metaDescription) ?>">
  <meta property="og:type" content="website">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css" rel="stylesheet">
  <link href="assets/css/style.css" rel="stylesheet">
</head>
<body>
<nav class="navbar navbar-expand-lg sticky-top tabli-navbar no-print">
  <div class="container py-1">
    <a class="navbar-brand tabli-brand text-nowrap" href="index.php">
      <?= e($settings['hotel_name'] ?: 'TABLI HOTEL') ?>
    </a>
    <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#tabliNavbar" aria-controls="tabliNavbar" aria-expanded="false" aria-label="Toggle navigation">
      <span class="navbar-toggler-icon"></span>
    </button>
    <div class="collapse navbar-collapse" id="tabliNavbar">
      <ul class="navbar-nav mx-auto mb-2 mb-lg-0 gap-lg-2">
        <li class="nav-item"><a class="nav-link tabli-nav-link <?= $currentPage === 'index.php' ? 'active' : '' ?>" href="index.php">Home</a></li>
        <li class="nav-item"><a class="nav-link tabli-nav-link <?= $currentPage === 'rooms.php' || $currentPage === 'room_details.php' ? 'active' : '' ?>" href="rooms.php">Rooms</a></li>
        <li class="nav-item"><a class="nav-link tabli-nav-link <?= $currentPage === 'about.php' ? 'active' : '' ?>" href="about.php">About</a></li>
        <li class="nav-item"><a class="nav-link tabli-nav-link <?= $currentPage === 'gallery.php' ? 'active' : '' ?>" href="gallery.php">Gallery</a></li>
        <li class="nav-item"><a class="nav-link tabli-nav-link <?= $currentPage === 'reviews.php' ? 'active' : '' ?>" href="reviews.php">Reviews</a></li>
        <li class="nav-item"><a class="nav-link tabli-nav-link <?= $currentPage === 'contact.php' ? 'active' : '' ?>" href="contact.php">Contact</a></li>
      </ul>
      <div class="d-flex align-items-center gap-2">
        <a href="booking.php" class="btn btn-tabli-primary text-nowrap">Book Your Stay</a>
      </div>
    </div>
  </div>
</nav>

<?php if ($flash): ?>
  <div class="container mt-3 no-print">
    <div class="alert alert-<?= $flash['type'] === 'error' ? 'danger' : 'success' ?> alert-dismissible fade show" role="alert">
      <?= e($flash['message']) ?>
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    </div>
  </div>
<?php endif; ?>
