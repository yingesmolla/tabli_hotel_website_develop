<?php
require_once __DIR__ . '/../includes/functions.php';
requireAdmin();
$pdo = getDB();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!verify_csrf()) {
        set_flash('error', 'Security verification failed.');
        header('Location: add_room.php');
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

    $imagePath = 'assets/images/room_standard.jpg';
    if (!empty($_FILES['image']['name'])) {
        $upload = handleImageUpload($_FILES['image'], 'uploads');
        if (!$upload['ok']) {
            set_flash('error', $upload['error']);
            header('Location: add_room.php');
            exit;
        }
        $imagePath = $upload['path'];
    }

    if ($roomNumber === '' || $name === '' || $category === '' || $price <= 0) {
        set_flash('error', 'Please fill in room number, name, category, and valid ETB rate.');
        header('Location: add_room.php');
        exit;
    }

    try {
        $stmt = $pdo->prepare("
            INSERT INTO rooms (room_number, name, category, description, price_per_night, max_guests, bed_type, room_size_sqm, facilities, image_path, status, is_featured)
            VALUES (:num, :name, :cat, :desc, :price, :max_g, :bed, :size, :fac, :img, :status, :feat)
        ");
        $stmt->execute([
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
        ]);
        set_flash('success', 'Room added successfully.');
        header('Location: rooms.php');
        exit;
    } catch (PDOException $e) {
        set_flash('error', 'Room number already exists or database error occurred.');
        header('Location: add_room.php');
        exit;
    }
}

$adminTitle = 'Add New Room';
require_once __DIR__ . '/../includes/admin_header.php';
?>

<div class="bg-white border rounded-3 p-4" style="max-width: 820px;">
  <form method="POST" enctype="multipart/form-data">
    <?= csrf_field() ?>
    <div class="row g-3">
      <div class="col-md-4">
        <label class="form-label small fw-medium">Room Number *</label>
        <input type="text" name="room_number" class="form-control" required>
      </div>
      <div class="col-md-8">
        <label class="form-label small fw-medium">Room Name *</label>
        <input type="text" name="name" class="form-control" required>
      </div>
      <div class="col-md-4">
        <label class="form-label small fw-medium">Category *</label>
        <input type="text" name="category" class="form-control" placeholder="Standard, Deluxe, Suite" required>
      </div>
      <div class="col-md-4">
        <label class="form-label small fw-medium">Price per Night (ETB) *</label>
        <input type="number" step="0.01" min="1" name="price_per_night" class="form-control" required>
      </div>
      <div class="col-md-4">
        <label class="form-label small fw-medium">Max Guests *</label>
        <input type="number" min="1" max="10" name="max_guests" class="form-control" value="2" required>
      </div>
      <div class="col-md-4">
        <label class="form-label small fw-medium">Bed Type</label>
        <input type="text" name="bed_type" class="form-control" value="Queen Bed">
      </div>
      <div class="col-md-4">
        <label class="form-label small fw-medium">Size (m&sup2;)</label>
        <input type="number" min="10" name="room_size_sqm" class="form-control">
      </div>
      <div class="col-md-4">
        <label class="form-label small fw-medium">Status</label>
        <select name="status" class="form-select">
          <option value="Available">Available</option>
          <option value="Occupied">Occupied</option>
          <option value="Maintenance">Maintenance</option>
        </select>
      </div>
      <div class="col-12">
        <label class="form-label small fw-medium">Facilities (comma-separated)</label>
        <input type="text" name="facilities" class="form-control" placeholder="High-Speed Wi-Fi, En-Suite Hot Shower, Smart TV">
      </div>
      <div class="col-12">
        <label class="form-label small fw-medium">Description *</label>
        <textarea name="description" rows="4" class="form-control" required></textarea>
      </div>
      <div class="col-md-8">
        <label class="form-label small fw-medium">Room Photograph (JPG/PNG/WebP, max 5MB)</label>
        <input type="file" name="image" class="form-control" accept="image/jpeg,image/png,image/webp">
      </div>
      <div class="col-md-4 d-flex align-items-end">
        <div class="form-check">
          <input type="checkbox" id="is_featured" name="is_featured" class="form-check-input" checked>
          <label for="is_featured" class="form-check-label small">Feature on Homepage</label>
        </div>
      </div>
      <div class="col-12 pt-2 d-flex gap-2">
        <button type="submit" class="btn btn-tabli-primary">Save Room</button>
        <a href="rooms.php" class="btn btn-outline-secondary">Cancel</a>
      </div>
    </div>
  </form>
</div>

</main></div></div>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
</body></html>
