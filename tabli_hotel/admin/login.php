<?php
require_once __DIR__ . '/../includes/functions.php';

if (isAdminLoggedIn()) {
    header('Location: dashboard.php');
    exit;
}

$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!verify_csrf()) {
        $error = 'Security token mismatch. Please try signing in again.';
    } else {
        $username = trim($_POST['username'] ?? '');
        $password = $_POST['password'] ?? '';

        if ($username === '' || $password === '') {
            $error = 'Please enter both username and password.';
        } else {
            $pdo = getDB();
            $stmt = $pdo->prepare('SELECT * FROM admins WHERE username = :username LIMIT 1');
            $stmt->execute([':username' => $username]);
            $admin = $stmt->fetch();

            if ($admin && password_verify($password, $admin['password_hash'])) {
                session_regenerate_id(true);
                $_SESSION['admin_id'] = (int)$admin['id'];
                $_SESSION['admin_username'] = $admin['username'];
                $_SESSION['admin_name'] = $admin['full_name'];
                $_SESSION['admin_role'] = $admin['role'];

                $upd = $pdo->prepare('UPDATE admins SET last_login_at = NOW() WHERE id = :id');
                $upd->execute([':id' => $admin['id']]);

                header('Location: dashboard.php');
                exit;
            } else {
                $error = 'Invalid username or password.';
            }
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Administrator Sign In | TABLI HOTEL</title>
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Poppins:wght@400;500;600&display=swap" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="../assets/css/style.css" rel="stylesheet">
</head>
<body class="d-flex align-items-center min-vh-100" style="background-color: var(--tabli-forest);">
  <div class="container">
    <div class="row justify-content-center">
      <div class="col-md-5 col-lg-4">
        <div class="bg-white rounded-3 p-4 p-md-5 shadow-sm">
          <div class="text-center mb-4">
            <h2 class="font-display mb-1">TABLI HOTEL</h2>
            <p class="small text-muted mb-0">Administrator Management Portal</p>
          </div>

          <?php if ($error !== ''): ?>
            <div class="alert alert-danger small"><?= e($error) ?></div>
          <?php endif; ?>

          <form method="POST">
            <?= csrf_field() ?>
            <div class="mb-3">
              <label for="username" class="form-label small fw-medium">Username</label>
              <input type="text" id="username" name="username" class="form-control" required autofocus>
            </div>
            <div class="mb-4">
              <label for="password" class="form-label small fw-medium">Password</label>
              <input type="password" id="password" name="password" class="form-control" required>
            </div>
            <button type="submit" class="btn btn-tabli-primary w-100 py-2">Sign In</button>
          </form>

          <div class="text-center mt-4 pt-3 border-top">
            <a href="../index.php" class="small text-decoration-none text-muted">&larr; Return to Hotel Website</a>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>
