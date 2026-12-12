<?php
require_once __DIR__ . '/../includes/functions.php';
requireAdmin();
$pdo = getDB();

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['inquiry_id'], $_POST['status'])) {
    if (verify_csrf() && in_array($_POST['status'], ['Unread', 'Read', 'Responded'], true)) {
        $pdo->prepare('UPDATE inquiries SET status = :st WHERE id = :id')
            ->execute([':st' => $_POST['status'], ':id' => (int)$_POST['inquiry_id']]);
        set_flash('success', 'Inquiry status updated.');
    }
    header('Location: inquiries.php');
    exit;
}

$adminTitle = 'Customer Inquiries';
require_once __DIR__ . '/../includes/admin_header.php';

$inquiries = $pdo->query('SELECT * FROM inquiries ORDER BY created_at DESC')->fetchAll();
?>

<div class="bg-white border rounded-3 overflow-hidden">
  <div class="table-responsive">
    <table class="table table-hover align-middle small mb-0">
      <thead class="table-light">
        <tr>
          <th>Date</th>
          <th>Sender</th>
          <th>Subject & Message</th>
          <th>Status</th>
          <th>Update</th>
        </tr>
      </thead>
      <tbody>
        <?php if (empty($inquiries)): ?>
          <tr><td colspan="5" class="text-center text-muted py-4">No inquiries received yet.</td></tr>
        <?php else: ?>
          <?php foreach ($inquiries as $inq): ?>
            <tr>
              <td class="tabular-nums"><?= e(substr($inq['created_at'], 0, 10)) ?></td>
              <td>
                <strong><?= e($inq['full_name']) ?></strong>
                <div class="text-muted"><?= e($inq['email']) ?></div>
                <?php if (!empty($inq['phone'])): ?><div class="text-muted"><?= e($inq['phone']) ?></div><?php endif; ?>
              </td>
              <td style="max-width: 380px;">
                <div class="fw-medium"><?= e($inq['subject']) ?></div>
                <div class="text-muted"><?= e($inq['message']) ?></div>
              </td>
              <td><?= e($inq['status']) ?></td>
              <td>
                <form method="POST" class="d-flex gap-1">
                  <?= csrf_field() ?>
                  <input type="hidden" name="inquiry_id" value="<?= (int)$inq['id'] ?>">
                  <select name="status" class="form-select form-select-sm" style="width: 120px;">
                    <?php foreach (['Unread', 'Read', 'Responded'] as $st): ?>
                      <option value="<?= $st ?>" <?= $inq['status'] === $st ? 'selected' : '' ?>><?= $st ?></option>
                    <?php endforeach; ?>
                  </select>
                  <button type="submit" class="btn btn-sm btn-outline-dark">Save</button>
                </form>
              </td>
            </tr>
          <?php endforeach; ?>
        <?php endif; ?>
      </tbody>
    </table>
  </div>
</div>

</main></div></div>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
</body></html>
