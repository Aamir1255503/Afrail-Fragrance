<?php
declare(strict_types=1);

require_once __DIR__ . '/_layout.php';

$pdo = getPDO();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verifyCsrf();
    $action = $_POST['action'] ?? '';

    // Categories CRUD (name only)
    if ($action === 'save_category') {
        $id   = (int) ($_POST['id'] ?? 0);
        $name = trim((string) ($_POST['name'] ?? ''));
        if ($name === '') {
            setFlash('error', 'Category name is required.');
            adminRedirect('categories.php');
        }
        try {
            if ($id > 0) {
                $stmt = $pdo->prepare('UPDATE `categories` SET `name` = ? WHERE `id` = ?');
                $stmt->execute([$name, $id]);
                setFlash('success', "Category '{$name}' updated.");
            } else {
                $stmt = $pdo->prepare('INSERT INTO `categories` (`name`) VALUES (?)');
                $stmt->execute([$name]);
                setFlash('success', "Category '{$name}' created.");
            }
        } catch (PDOException $ex) {
            setFlash('error', 'Category name already exists or invalid.');
        }
        adminRedirect('categories.php');
    }

    if ($action === 'delete_category') {
        $id = (int) ($_POST['id'] ?? 0);
        if ($id > 0) {
            try {
                $stmt = $pdo->prepare('DELETE FROM `categories` WHERE `id` = ?');
                $stmt->execute([$id]);
                setFlash('success', 'Category deleted.');
            } catch (PDOException $ex) {
                setFlash('error', 'Cannot delete category while products are assigned to it.');
            }
        }
        adminRedirect('categories.php');
    }

    // Subcategories CRUD (name only)
    if ($action === 'save_subcategory') {
        $id   = (int) ($_POST['id'] ?? 0);
        $name = trim((string) ($_POST['name'] ?? ''));
        if ($name === '') {
            setFlash('error', 'Subcategory name is required.');
            adminRedirect('categories.php');
        }
        try {
            if ($id > 0) {
                $stmt = $pdo->prepare('UPDATE `subcategories` SET `name` = ? WHERE `id` = ?');
                $stmt->execute([$name, $id]);
                setFlash('success', "Subcategory '{$name}' updated.");
            } else {
                $stmt = $pdo->prepare('INSERT INTO `subcategories` (`name`) VALUES (?)');
                $stmt->execute([$name]);
                setFlash('success', "Subcategory '{$name}' created.");
            }
        } catch (PDOException $ex) {
            setFlash('error', 'Subcategory name already exists or invalid.');
        }
        adminRedirect('categories.php');
    }

    if ($action === 'delete_subcategory') {
        $id = (int) ($_POST['id'] ?? 0);
        if ($id > 0) {
            try {
                $stmt = $pdo->prepare('DELETE FROM `subcategories` WHERE `id` = ?');
                $stmt->execute([$id]);
                setFlash('success', 'Subcategory deleted.');
            } catch (PDOException $ex) {
                setFlash('error', 'Cannot delete subcategory while products are assigned to it.');
            }
        }
        adminRedirect('categories.php');
    }
}

$categories    = $pdo->query('SELECT * FROM `categories` ORDER BY `id` ASC')->fetchAll();
$subcategories = $pdo->query('SELECT * FROM `subcategories` ORDER BY `id` ASC')->fetchAll();

renderAdminHeader('Categories & Subcategories', 'categories');
?>
<div class="page-header">
  <div>
    <h2>Categories &amp; Subcategories</h2>
    <p>Create, rename, or delete categories and subcategories used by products</p>
  </div>
</div>

<div class="form-grid" style="align-items:start;">
  <!-- Categories Card -->
  <div class="card">
    <h3>Categories (<?= count($categories) ?>)</h3>
    <form method="POST" action="categories.php" style="display:flex; gap:8px; margin-bottom:16px;">
      <input type="hidden" name="csrf_token" value="<?= e(csrfToken()) ?>" />
      <input type="hidden" name="action" value="save_category" />
      <input type="text" name="name" required placeholder="New category name (e.g. Men)" />
      <button type="submit" class="btn btn-primary" style="white-space:nowrap;">+ Add</button>
    </form>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Category Name</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($categories as $cat): ?>
            <tr>
              <td><?= (int) $cat['id'] ?></td>
              <td>
                <form method="POST" action="categories.php" style="display:flex; gap:6px;">
                  <input type="hidden" name="csrf_token" value="<?= e(csrfToken()) ?>" />
                  <input type="hidden" name="action" value="save_category" />
                  <input type="hidden" name="id" value="<?= (int) $cat['id'] ?>" />
                  <input type="text" name="name" required value="<?= e($cat['name']) ?>" />
                  <button type="submit" class="btn btn-secondary btn-sm">Save</button>
                </form>
              </td>
              <td>
                <form method="POST" action="categories.php" onsubmit="return confirm('Delete this category?');">
                  <input type="hidden" name="csrf_token" value="<?= e(csrfToken()) ?>" />
                  <input type="hidden" name="action" value="delete_category" />
                  <input type="hidden" name="id" value="<?= (int) $cat['id'] ?>" />
                  <button type="submit" class="btn btn-danger btn-sm">Delete</button>
                </form>
              </td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  </div>

  <!-- Subcategories Card -->
  <div class="card">
    <h3>Subcategories (<?= count($subcategories) ?>)</h3>
    <form method="POST" action="categories.php" style="display:flex; gap:8px; margin-bottom:16px;">
      <input type="hidden" name="csrf_token" value="<?= e(csrfToken()) ?>" />
      <input type="hidden" name="action" value="save_subcategory" />
      <input type="text" name="name" required placeholder="New subcategory (e.g. Oud & Wood)" />
      <button type="submit" class="btn btn-primary" style="white-space:nowrap;">+ Add</button>
    </form>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Subcategory Name</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($subcategories as $sub): ?>
            <tr>
              <td><?= (int) $sub['id'] ?></td>
              <td>
                <form method="POST" action="categories.php" style="display:flex; gap:6px;">
                  <input type="hidden" name="csrf_token" value="<?= e(csrfToken()) ?>" />
                  <input type="hidden" name="action" value="save_subcategory" />
                  <input type="hidden" name="id" value="<?= (int) $sub['id'] ?>" />
                  <input type="text" name="name" required value="<?= e($sub['name']) ?>" />
                  <button type="submit" class="btn btn-secondary btn-sm">Save</button>
                </form>
              </td>
              <td>
                <form method="POST" action="categories.php" onsubmit="return confirm('Delete this subcategory?');">
                  <input type="hidden" name="csrf_token" value="<?= e(csrfToken()) ?>" />
                  <input type="hidden" name="action" value="delete_subcategory" />
                  <input type="hidden" name="id" value="<?= (int) $sub['id'] ?>" />
                  <button type="submit" class="btn btn-danger btn-sm">Delete</button>
                </form>
              </td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  </div>
</div>
<?php
renderAdminFooter();
