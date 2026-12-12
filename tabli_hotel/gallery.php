<?php
require_once __DIR__ . '/includes/functions.php';

$pdo = getDB();
$settings = getHotelSettings();
$pageTitle = 'Photo Gallery | TABLI HOTEL Injibara';

$activeCategory = trim($_GET['category'] ?? '');
$categories = ['Exterior', 'Rooms', 'Reception', 'Dining', 'Surroundings', 'Facilities'];

if ($activeCategory !== '' && in_array($activeCategory, $categories, true)) {
    $stmt = $pdo->prepare("SELECT * FROM gallery WHERE category = :cat ORDER BY sort_order ASC, id DESC");
    $stmt->execute([':cat' => $activeCategory]);
    $images = $stmt->fetchAll();
} else {
    $activeCategory = '';
    $images = $pdo->query("SELECT * FROM gallery ORDER BY sort_order ASC, id DESC")->fetchAll();
}

require_once __DIR__ . '/includes/header.php';
?>

<section class="container py-5">
  <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-3">
    <div>
      <p class="small fw-semibold text-muted mb-1">Gallery</p>
      <h1 class="display-5 mb-0">Explore TABLI HOTEL</h1>
    </div>
    <div class="d-flex flex-wrap gap-2">
      <a href="gallery.php" class="btn btn-sm <?= $activeCategory === '' ? 'btn-tabli-primary' : 'btn-outline-dark' ?>">All</a>
      <?php foreach ($categories as $cat): ?>
        <a href="gallery.php?category=<?= urlencode($cat) ?>" class="btn btn-sm <?= $activeCategory === $cat ? 'btn-tabli-primary' : 'btn-outline-dark' ?>"><?= e($cat) ?></a>
      <?php endforeach; ?>
    </div>
  </div>

  <?php if (empty($images)): ?>
    <div class="bg-white border rounded-3 p-5 text-center">
      <p class="text-muted mb-0">No photographs have been published in this category yet.</p>
    </div>
  <?php else: ?>
    <div class="row g-4">
      <?php foreach ($images as $img): ?>
        <div class="col-md-6 col-lg-4">
          <div class="tabli-card h-100">
            <img src="<?= e($img['image_path']) ?>" alt="<?= e($img['title']) ?>" class="tabli-card-img">
            <div class="p-3">
              <div class="small text-muted mb-1"><?= e($img['category']) ?></div>
              <h6 class="mb-1"><?= e($img['title']) ?></h6>
              <?php if (!empty($img['caption'])): ?>
                <p class="small text-muted mb-0"><?= e($img['caption']) ?></p>
              <?php endif; ?>
            </div>
          </div>
        </div>
      <?php endforeach; ?>
    </div>
  <?php endif; ?>
</section>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
