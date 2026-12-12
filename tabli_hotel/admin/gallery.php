<?php
require_once __DIR__ . '/../includes/functions.php';
requireAdmin();
$pdo = getDB();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!verify_csrf()) {
        set_flash('error', 'Security verification failed.');
    } elseif (isset($_POST['delete_id'])) {
        $pdo->prepare('DELETE FROM gallery WHERE id = :id')->execute([':id' => (int)$_POST['delete_id']]);
        set_flash('success', 'Gallery item removed.');
    } else {
        $title    = trim($_POST['title'] ?? '');
        $category = $_POST['category'] ?? 'Exterior';
        $caption  = trim($_POST['caption'] ?? '');
        $upload   = handleImageUpload($_FILES['image'] ?? [], 'uploads');

        if ($title === '' || !$upload['ok']) {
            set_flash('error', $upload['error'] ?? 'Please provide a title and valid image.');
        } else {
            $pdo->prepare('INSERT INTO gallery (title, category, image_path, caption) VALUES (:t, :c, :p, :cap)')
                ->execute([':t' => $title, ':c' => $category, ':p' => $upload['path'], ':cap' => $caption]);
            set_flash('success', 'Photo added to gallery.');
        }
    }
    header('Location: gallery.php');
    exit;
}

$adminTitle = 'Gallery Management';
require_once __DIR__ . '/../includes/admin_header.php';

$items = $pdo->query('SELECT * FROM gallery ORDER BY sort_order ASC, id DESC')->fetchAll();
?>

<div class="row g-4">
  <div class="col-lg-4">
    <form method="POST" enctype="multipart/form-data" class="bg-white border rounded-3 p-4">
      <?= csrf_field() ?>
      <h6 class="fw-semibold mb-3">Upload New Photograph</h6>
      <div class="mb-3">
        <label class="form-label small">Title *</label>
        <input type="text" name="title" class="form-control form-control-sm" required>
      </div>
      <div class="mb-3">
        <label class="form-label small">Category</label>
        <select name="category" class="form-select form-select-sm">
          <?php foreach (['Exterior', 'Rooms', 'Reception', 'Dining', 'Surroundings', 'Facilities'] as $cat): ?>
            <option value="<?= $cat ?>"><?= $cat ?></option>
          <?php endforeach; ?>
        </select>
      </div>
      <div class="mb-3">
        <label class="form-label small">Caption</label>
        <input type="text" name="caption" class="form-control form-control-sm">
      </div>
      <div class="mb-3">
        <label class="form-label small">Image File (JPG/PNG/WebP, max 5MB) *</label>
        <input type="file" name="image" class="form-control form-control-sm" accept="image/jpeg,image/png,image/webp" required>
      </div>
      <button type="submit" class="btn btn-tabli-primary btn-sm w-100">Upload to Gallery</button>
    </form>
  </div>

  <div class="col-lg-8">
    <div class="row g-3">
      <?php foreach ($items as $img): ?>
        <div class="col-md-6">
          <div class="bg-white border rounded-3 overflow-hidden h-100 d-flex flex-column">
            <img src="../<?= e($img['image_path']) ?>" alt="<?= e($img['title']) ?>" class="w-100" style="aspect-ratio: 4/3; object-fit: cover;">
            <div class="p-3 d-flex justify-content-between align-items-center mt-auto">
              <div>
                <div class="small text-muted"><?= e($img['category']) ?></div>
                <strong class="small"><?= e($img['title']) ?></strong>
              </div>
              <form method="POST" onsubmit="return confirm('Remove this photo?');">
                <?= csrf_field() ?>
                <input type="hidden" name="delete_id" value="<?= (int)$img['id'] ?>">
                <button type="submit" class="btn btn-sm btn-outline-danger">Remove</button>
              </form>
            </div>
          </div>
        </div>
      <?php endforeach; ?>
    </div>
  </div>
</div>

</main></div></div>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
</body></html>
