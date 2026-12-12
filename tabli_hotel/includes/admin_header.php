<?php
/**
 * TABLI HOTEL - Admin Dashboard Header & Sidebar Layout
 */
requireAdmin();
$currentAdminPage = basename($_SERVER['PHP_SELF']);
$adminFlash = get_flash();
$adminTitle = $adminTitle ?? 'Admin Dashboard';
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?= e($adminTitle) ?> | TABLI HOTEL Admin</title>
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css" rel="stylesheet">
  <link href="../assets/css/style.css" rel="stylesheet">
</head>
<body class="bg-light">
<div class="d-flex min-vh-100">
  <aside class="admin-sidebar p-3 d-none d-lg-flex flex-column justify-content-between no-print">
    <div>
      <div class="px-2 py-3 mb-3 border-bottom border-light border-opacity-10">
        <a href="dashboard.php" class="text-decoration-none text-white">
          <div class="font-display fs-5 fw-bold tracking-wider">TABLI HOTEL</div>
          <small class="text-white-50">Management System</small>
        </a>
      </div>
      <nav class="d-flex flex-column gap-1">
        <a class="admin-nav-link <?= $currentAdminPage === 'dashboard.php' ? 'active' : '' ?>" href="dashboard.php"><i class="fa-solid fa-gauge-high fa-fw"></i>Dashboard</a>
        <a class="admin-nav-link <?= in_array($currentAdminPage, ['rooms.php', 'add_room.php', 'edit_room.php']) ? 'active' : '' ?>" href="rooms.php"><i class="fa-solid fa-bed fa-fw"></i>Rooms</a>
        <a class="admin-nav-link <?= $currentAdminPage === 'bookings.php' ? 'active' : '' ?>" href="bookings.php"><i class="fa-solid fa-calendar-check fa-fw"></i>Bookings</a>
        <a class="admin-nav-link <?= $currentAdminPage === 'guests.php' ? 'active' : '' ?>" href="guests.php"><i class="fa-solid fa-users fa-fw"></i>Guests</a>
        <a class="admin-nav-link <?= $currentAdminPage === 'payments.php' ? 'active' : '' ?>" href="payments.php"><i class="fa-solid fa-money-bill-wave fa-fw"></i>Payments</a>
        <a class="admin-nav-link <?= $currentAdminPage === 'reviews.php' ? 'active' : '' ?>" href="reviews.php"><i class="fa-solid fa-star fa-fw"></i>Reviews</a>
        <a class="admin-nav-link <?= $currentAdminPage === 'gallery.php' ? 'active' : '' ?>" href="gallery.php"><i class="fa-solid fa-images fa-fw"></i>Gallery</a>
        <a class="admin-nav-link <?= $currentAdminPage === 'inquiries.php' ? 'active' : '' ?>" href="inquiries.php"><i class="fa-solid fa-envelope fa-fw"></i>Inquiries</a>
        <a class="admin-nav-link <?= $currentAdminPage === 'reports.php' ? 'active' : '' ?>" href="reports.php"><i class="fa-solid fa-chart-line fa-fw"></i>Reports</a>
        <a class="admin-nav-link <?= $currentAdminPage === 'settings.php' ? 'active' : '' ?>" href="settings.php"><i class="fa-solid fa-gear fa-fw"></i>Settings</a>
      </nav>
    </div>
    <div class="pt-3 border-top border-light border-opacity-10">
      <a class="admin-nav-link" href="../index.php" target="_blank"><i class="fa-solid fa-arrow-up-right-from-square fa-fw"></i>View Public Site</a>
      <a class="admin-nav-link text-warning" href="logout.php"><i class="fa-solid fa-right-from-bracket fa-fw"></i>Sign Out</a>
    </div>
  </aside>

  <div class="flex-grow-1 d-flex flex-column">
    <header class="bg-white border-bottom px-4 py-3 d-flex justify-content-between align-items-center no-print">
      <div class="d-flex align-items-center gap-3">
        <button class="btn btn-outline-secondary btn-sm d-lg-none" type="button" data-bs-toggle="offcanvas" data-bs-target="#mobileAdminMenu">
          <i class="fa-solid fa-bars"></i>
        </button>
        <h5 class="mb-0 font-display"><?= e($adminTitle) ?></h5>
      </div>
      <div class="d-flex align-items-center gap-3">
        <span class="small text-muted">Signed in as <strong><?= e($_SESSION['admin_name'] ?? $_SESSION['admin_username']) ?></strong></span>
        <a href="logout.php" class="btn btn-outline-dark btn-sm d-lg-none">Sign Out</a>
      </div>
    </header>

    <div class="offcanvas offcanvas-start bg-dark text-white" tabindex="-1" id="mobileAdminMenu">
      <div class="offcanvas-header">
        <h5 class="offcanvas-title font-display">TABLI HOTEL</h5>
        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="offcanvas"></button>
      </div>
      <div class="offcanvas-body d-flex flex-column gap-2">
        <a class="admin-nav-link" href="dashboard.php">Dashboard</a>
        <a class="admin-nav-link" href="rooms.php">Rooms</a>
        <a class="admin-nav-link" href="bookings.php">Bookings</a>
        <a class="admin-nav-link" href="guests.php">Guests</a>
        <a class="admin-nav-link" href="payments.php">Payments</a>
        <a class="admin-nav-link" href="reviews.php">Reviews</a>
        <a class="admin-nav-link" href="gallery.php">Gallery</a>
        <a class="admin-nav-link" href="inquiries.php">Inquiries</a>
        <a class="admin-nav-link" href="reports.php">Reports</a>
        <a class="admin-nav-link" href="settings.php">Settings</a>
        <a class="admin-nav-link text-warning" href="logout.php">Sign Out</a>
      </div>
    </div>

    <main class="p-4 flex-grow-1">
      <?php if ($adminFlash): ?>
        <div class="alert alert-<?= $adminFlash['type'] === 'error' ? 'danger' : 'success' ?> alert-dismissible fade show">
          <?= e($adminFlash['message']) ?>
          <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
      <?php endif; ?>
