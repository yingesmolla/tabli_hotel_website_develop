<?php
require_once __DIR__ . '/../includes/functions.php';
requireAdmin();
$pdo = getDB();
$adminId = (int)$_SESSION['admin_id'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!verify_csrf()) {
        set_flash('error', 'Security verification failed.');
        header('Location: settings.php');
        exit;
    }

    if (($_POST['form_type'] ?? '') === 'hotel_info') {
        $upd = $pdo->prepare("
            UPDATE hotel_settings
            SET hotel_name = :name, location_address = :addr, plus_code = :plus,
                phone = :phone, email = :email, whatsapp_number = :wa,
                facebook_url = :fb, instagram_url = :ig, twitter_url = :tw,
                check_in_time = :cin, check_out_time = :cout,
                bank_instructions = :bank, mobile_money_instructions = :mm
            WHERE id = 1
        ");
        $upd->execute([
            ':name'  => trim($_POST['hotel_name'] ?? 'TABLI HOTEL'),
            ':addr'  => trim($_POST['location_address'] ?? ''),
            ':plus'  => trim($_POST['plus_code'] ?? ''),
            ':phone' => trim($_POST['phone'] ?? ''),
            ':email' => trim($_POST['email'] ?? ''),
            ':wa'    => trim($_POST['whatsapp_number'] ?? ''),
            ':fb'    => trim($_POST['facebook_url'] ?? ''),
            ':ig'    => trim($_POST['instagram_url'] ?? ''),
            ':tw'    => trim($_POST['twitter_url'] ?? ''),
            ':cin'   => trim($_POST['check_in_time'] ?? '14:00'),
            ':cout'  => trim($_POST['check_out_time'] ?? '11:00'),
            ':bank'  => trim($_POST['bank_instructions'] ?? ''),
            ':mm'    => trim($_POST['mobile_money_instructions'] ?? ''),
        ]);
        set_flash('success', 'Hotel information updated successfully.');
    } elseif (($_POST['form_type'] ?? '') === 'change_password') {
        $current = $_POST['current_password'] ?? '';
        $newPass = $_POST['new_password'] ?? '';
        $confirm = $_POST['confirm_password'] ?? '';

        $stmt = $pdo->prepare('SELECT password_hash FROM admins WHERE id = :id LIMIT 1');
        $stmt->execute([':id' => $adminId]);
        $admin = $stmt->fetch();

        if (!$admin || !password_verify($current, $admin['password_hash'])) {
            set_flash('error', 'Current password is incorrect.');
        } elseif (strlen($newPass) < 8 || $newPass !== $confirm) {
            set_flash('error', 'New password must be at least 8 characters and match confirmation.');
        } else {
            $hash = password_hash($newPass, PASSWORD_DEFAULT);
            $pdo->prepare('UPDATE admins SET password_hash = :hash WHERE id = :id')->execute([':hash' => $hash, ':id' => $adminId]);
            set_flash('success', 'Administrator password updated.');
        }
    }
    header('Location: settings.php');
    exit;
}

$adminTitle = 'Hotel Settings & Security';
require_once __DIR__ . '/../includes/admin_header.php';
$settings = getHotelSettings();
?>

<div class="row g-4">
  <div class="col-lg-7">
    <form method="POST" class="bg-white border rounded-3 p-4">
      <?= csrf_field() ?>
      <input type="hidden" name="form_type" value="hotel_info">
      <h6 class="fw-semibold mb-3">Hotel Contact & Operational Settings</h6>
      <div class="row g-3">
        <div class="col-md-6">
          <label class="form-label small">Hotel Name</label>
          <input type="text" name="hotel_name" class="form-control form-control-sm" value="<?= e($settings['hotel_name']) ?>" required>
        </div>
        <div class="col-md-6">
          <label class="form-label small">Google Maps Plus Code</label>
          <input type="text" name="plus_code" class="form-control form-control-sm" value="<?= e($settings['plus_code']) ?>">
        </div>
        <div class="col-12">
          <label class="form-label small">Location Address</label>
          <input type="text" name="location_address" class="form-control form-control-sm" value="<?= e($settings['location_address']) ?>">
        </div>
        <div class="col-md-6">
          <label class="form-label small">Official Phone Number</label>
          <input type="text" name="phone" class="form-control form-control-sm" value="<?= e($settings['phone']) ?>">
        </div>
        <div class="col-md-6">
          <label class="form-label small">Official Email</label>
          <input type="email" name="email" class="form-control form-control-sm" value="<?= e($settings['email']) ?>">
        </div>
        <div class="col-md-6">
          <label class="form-label small">Official WhatsApp Number</label>
          <input type="text" name="whatsapp_number" class="form-control form-control-sm" value="<?= e($settings['whatsapp_number']) ?>" placeholder="e.g. +251...">
        </div>
        <div class="col-md-3">
          <label class="form-label small">Check-in Time</label>
          <input type="text" name="check_in_time" class="form-control form-control-sm" value="<?= e($settings['check_in_time']) ?>">
        </div>
        <div class="col-md-3">
          <label class="form-label small">Check-out Time</label>
          <input type="text" name="check_out_time" class="form-control form-control-sm" value="<?= e($settings['check_out_time']) ?>">
        </div>
        <div class="col-md-4">
          <label class="form-label small">Facebook URL</label>
          <input type="url" name="facebook_url" class="form-control form-control-sm" value="<?= e($settings['facebook_url']) ?>">
        </div>
        <div class="col-md-4">
          <label class="form-label small">Instagram URL</label>
          <input type="url" name="instagram_url" class="form-control form-control-sm" value="<?= e($settings['instagram_url']) ?>">
        </div>
        <div class="col-md-4">
          <label class="form-label small">X / Twitter URL</label>
          <input type="url" name="twitter_url" class="form-control form-control-sm" value="<?= e($settings['twitter_url']) ?>">
        </div>
        <div class="col-12">
          <label class="form-label small">Bank Transfer Instructions</label>
          <textarea name="bank_instructions" rows="2" class="form-control form-control-sm"><?= e($settings['bank_instructions']) ?></textarea>
        </div>
        <div class="col-12">
          <label class="form-label small">Mobile Money Instructions</label>
          <textarea name="mobile_money_instructions" rows="2" class="form-control form-control-sm"><?= e($settings['mobile_money_instructions']) ?></textarea>
        </div>
        <div class="col-12">
          <button type="submit" class="btn btn-tabli-primary btn-sm">Save Hotel Settings</button>
        </div>
      </div>
    </form>
  </div>

  <div class="col-lg-5">
    <form method="POST" class="bg-white border rounded-3 p-4">
      <?= csrf_field() ?>
      <input type="hidden" name="form_type" value="change_password">
      <h6 class="fw-semibold mb-3">Change Administrator Password</h6>
      <div class="mb-3">
        <label class="form-label small">Current Password *</label>
        <input type="password" name="current_password" class="form-control form-control-sm" required>
      </div>
      <div class="mb-3">
        <label class="form-label small">New Password (min 8 chars) *</label>
        <input type="password" name="new_password" class="form-control form-control-sm" minlength="8" required>
      </div>
      <div class="mb-3">
        <label class="form-label small">Confirm New Password *</label>
        <input type="password" name="confirm_password" class="form-control form-control-sm" minlength="8" required>
      </div>
      <button type="submit" class="btn btn-outline-dark btn-sm">Update Password</button>
    </form>
  </div>
</div>

</main></div></div>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
</body></html>
