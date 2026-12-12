<?php
require_once __DIR__ . '/../includes/functions.php';
requireAdmin();
$pdo = getDB();

$roomId = isset($_GET['id']) ? (int)$_GET['id'] : 0;
$stmt = $pdo->prepare('SELECT * FROM rooms WHERE id = :id LIMIT 1');
$stmt->execute([':id' => $roomId]);
$room = $stmt->fetch();

if (!$room) {
    set_flash('error', 'Room not found.');
    header('Location: rooms.php');
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!verify_csrf()) {
        set_flash('error', 'Security verification failed.');
        header('Location: edit_room.php?id=' . $roomId);
        exit;
    }

    $roomNumber = trim($_POST['room_number'] ?? '');
    $name       = trim($_POST['name'] ?? '');
    $category   = trim($_POST['category'] ?? '');
    $desc       = trim($_POST['description'] ?? '');
    $price      = (float)($_POST['price_per_night'] ?? 0);
    $maxGuests  = max(1, (int)($_POST['max_guests'] ?? 2));
    $bedType    = trim($_POST['bed_type'] ?? 'Queen Bed');
    $roomSize   = !empty($_POST['room_size_sqm']) ? (int)$_POST['room_size_sqm'] : null;
    $facilities = trim($_POST['facilities'] ?? '');
    $status     = $_POST['status'] ?? 'Available';
    $featured   = isset($_POST['is_featured']) ? 1 : 0;
    $imagePath  = $room['image_path'];

    if (!empty($_FILES['image']['name'])) {
        $upload = handleImageUpload($_FILES['image'], 'uploads');
        if (!$upload['ok']) {
            set_flash('error', $upload['error']);
            header('Location: edit_room.php?id=' . $roomId);
            exit;
        }
        $imagePath = $upload['path'];
    }

    $upd = $pdo->prepare("
        UPDATE rooms
        SET room_number = :num, name = :name, category = :cat, description = :desc,
            price_per_night = :price, max_guests = :max_g, bed_type = :bed, room_size_sqm = :size,
            facilities = :fac, image_path = :img, status = :status, is_featured = :feat
        WHERE id = :id
    ");
    $upd->execute([
        ':num'    => $roomNumber,
        ':name'   => $name,
        ':cat'    => $category,
        ':desc'   => $desc,
        ':price'  => $price,
        ':max_g'  => $maxGuests,
        ':bed'    => $bedType,
        ':size'   => $roomSize,
        ':fac'    => $facilities,
        ':img'    => $imagePath,
        ':status' => $status,
        ':feat'   => $featured,
        ':id'     => $roomId,
    ]);

    set_flash('success', 'Room updated successfully.');
    header('Location: rooms.php');
    exit;
}

$adminTitle = 'Edit Room ' . $room['room_number'];
require_once __DIR__ . '/../includes/admin_header.php';
?>

<div class="bg-white border rounded-3 p-4" style="max-width: 820px;">
  <form method="POST" enctype="multipart/form-data">
    <?= csrf_field() ?>
    <div class="row g-3">
      <div class="col-md-4">
        <label class="form-label small fw-medium">Room Number *</label>
        <input type="text" name="room_number" class="form-control" value="<?= e($room['room_number']) ?>" required>
      </div>
      <div class="col-md-8">
        <label class="form-label small fw-medium">Room Name *</label>
        <input type="text" name="name" class="form-control" value="<?= e($room['name']) ?>" required>
      </div>
      <div class="col-md-4">
        <label class="form-label small fw-medium">Category *</label>
        <input type="text" name="category" class="form-control" value="<?= e($room['category']) ?>" required>
      </div>
      <div class="col-md-4">
        <label class="form-label small fw-medium">Price per Night (ETB) *</label>
        <input type="number" step="0.01" min="1" name="price_per_night" class="form-control" value="<?= e((string)$room['price_per_night']) ?>" required>
      </div>
      <div class="col-md-4">
        <label class="form-label small fw-medium">Max Guests *</label>
        <input type="number" min="1" max="10" name="max_guests" class="form-control" value="<?= (int)$room['max_guests'] ?>" required>
      </div>
      <div class="col-md-4">
        <label class="form-label small fw-medium">Bed Type</label>
        <input type="text" name="bed_type" class="form-control" value="<?= e($room['bed_type']) ?>">
      </div>
      <div class="col-md-4">
        <label class="form-label small fw-medium">Size (m&sup2;)</label>
        <input type="number" min="10" name="room_size_sqm" class="form-control" value="<?= e((string)$room['room_size_sqm']) ?>">
      </div>
      <div class="col-md-4">
        <label class="form-label small fw-medium">Status</label>
        <select name="status" class="form-select">
          <?php foreach (['Available', 'Occupied', 'Maintenance'] as $st): ?>
            <option value="<?= $st ?>" <?= $room['status'] === $st ? 'selected' : '' ?>><?= $st ?></option>
          <?php endforeach; ?>
        </select>
      </div>
      <div class="col-12">
        <label class="form-label small fw-medium">Facilities</label>
        <input type="text" name="facilities" class="form-control" value="<?= e($room['facilities']) ?>">
      </div>
      <div class="col-12">
        <label class="form-label small fw-medium">Description *</label>
        <textarea name="description" rows="4" class="form-control" required><?= e($room['description']) ?></textarea>
      </div>
      <div class="col-md-8">
        <label class="form-label small fw-medium">Replace Photograph (Optional)</label>
        <input type="file" name="image" class="form-control" accept="image/jpeg,image/png,image/webp">
      </div>
      <div class="col-md-4 d-flex align-items-end">
        <div class="form-check">
          <input type="checkbox" id="is_featured" name="is_featured" class="form-check-input" <?= $room['is_featured'] ? 'checked' : '' ?>>
          <label for="is_featured" class="form-check-label small">Feature on Homepage</label>
        </div>
      </div>
      <div class="col-12 pt-2 d-flex gap-2">
        <button type="submit" class="btn btn-tabli-primary">Update Room</button>
        <a href="rooms.php" class="btn btn-outline-secondary">Cancel</a>
      </div>
    </div>
  </form>
</div>

</main></div></div>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
</body></html>
