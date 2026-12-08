<?php
declare(strict_types=1);

require_once __DIR__ . '/_layout.php';

$pdo = getPDO();

/**
 * Validates and saves uploaded image files into backend/uploads/perfumes/ and returns their relative paths.
 *
 * @return string[]
 */
function handlePerfumeImageUploads(string $perfumeId): array
{
    if (empty($_FILES['images']) || !is_array($_FILES['images']['name'])) {
        return [];
    }

    $mimeToExt = [
        'image/jpeg' => 'jpg',
        'image/png'  => 'png',
        'image/webp' => 'webp',
        'image/gif'  => 'gif',
    ];

    $uploadDir = __DIR__ . '/../uploads/perfumes';
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0755, true);
    }

    $savedPaths = [];
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $count = count($_FILES['images']['name']);

    for ($i = 0; $i < $count; $i++) {
        $err = $_FILES['images']['error'][$i] ?? UPLOAD_ERR_NO_FILE;
        if ($err === UPLOAD_ERR_NO_FILE) {
            continue;
        }
        if ($err !== UPLOAD_ERR_OK) {
            if ($finfo) {
                finfo_close($finfo);
            }
            setFlash('error', 'One of the uploaded images failed to upload.');
            adminRedirect('products.php');
        }

        $size = (int) ($_FILES['images']['size'][$i] ?? 0);
        if ($size > 5 * 1024 * 1024) {
            if ($finfo) {
                finfo_close($finfo);
            }
            setFlash('error', 'Each image must be 5 MB or smaller.');
            adminRedirect('products.php');
        }

        $tmpName = (string) ($_FILES['images']['tmp_name'][$i] ?? '');
        $mime = $finfo ? (string) finfo_file($finfo, $tmpName) : '';
        if (!isset($mimeToExt[$mime])) {
            if ($finfo) {
                finfo_close($finfo);
            }
            setFlash('error', 'Only JPG, PNG, WEBP, or GIF images are allowed.');
            adminRedirect('products.php');
        }

        $safeSlug = preg_replace('/[^a-zA-Z0-9_-]/', '', $perfumeId) ?: 'perfume';
        $filename = $safeSlug . '_' . bin2hex(random_bytes(4)) . '.' . $mimeToExt[$mime];
        if (!move_uploaded_file($tmpName, $uploadDir . '/' . $filename)) {
            if ($finfo) {
                finfo_close($finfo);
            }
            setFlash('error', 'Failed to save uploaded image.');
            adminRedirect('products.php');
        }

        $savedPaths[] = '/uploads/perfumes/' . $filename;
    }

    if ($finfo) {
        finfo_close($finfo);
    }

    return $savedPaths;
}

// Handle POST Actions (Create, Update, Delete, Delete Image)
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verifyCsrf();
    $action = $_POST['action'] ?? '';

    if ($action === 'delete') {
        $id = trim((string) ($_POST['id'] ?? ''));
        if ($id === '') {
            setFlash('error', 'Invalid product ID.');
            adminRedirect('products.php');
        }
        try {
            $stmt = $pdo->prepare('DELETE FROM `perfumes` WHERE `id` = ?');
            $stmt->execute([$id]);
            setFlash('success', "Product '{$id}' deleted.");
        } catch (PDOException $ex) {
            setFlash('error', 'Could not delete product: ' . $ex->getMessage());
        }
        adminRedirect('products.php');
    }

    if ($action === 'delete_image') {
        $imageId   = (int) ($_POST['image_id'] ?? 0);
        $perfumeId = trim((string) ($_POST['perfume_id'] ?? ''));
        if ($imageId > 0) {
            $stmt = $pdo->prepare('DELETE FROM `perfume_images` WHERE `id` = ?');
            $stmt->execute([$imageId]);
            setFlash('success', 'Image removed.');
        }
        adminRedirect('products.php?edit=' . urlencode($perfumeId));
    }

    if ($action === 'save') {
        $isEdit        = ($_POST['is_edit'] ?? '0') === '1';
        $id            = trim((string) ($_POST['id'] ?? ''));
        $perfumeName   = trim((string) ($_POST['perfume_name'] ?? ''));
        $description   = trim((string) ($_POST['description'] ?? ''));
        $notes         = trim((string) ($_POST['notes'] ?? ''));
        $price50       = (float) ($_POST['price_50ml'] ?? 0);
        $price100      = (float) ($_POST['price_100ml'] ?? 0);
        $categoryId    = (int) ($_POST['category_id'] ?? 0);
        $subcategoryId = (int) ($_POST['subcategory_id'] ?? 0);
        $stock         = max(0, (int) ($_POST['stock'] ?? 0));

        if ($perfumeName === '' || $description === '' || $notes === '' || $price50 <= 0 || $price100 <= 0 || $categoryId <= 0 || $subcategoryId <= 0) {
            setFlash('error', 'All fields (perfume_name, description, notes, prices, category, subcategory) are required.');
            adminRedirect('products.php');
        }

        if (!$isEdit || $id === '') {
            $slugBase = strtolower($perfumeName);
            $id = trim((string) preg_replace('/[^a-z0-9]+/', '-', $slugBase), '-');
            if ($id === '') {
                $id = 'perfume-' . bin2hex(random_bytes(3));
            }
            $dupStmt = $pdo->prepare('SELECT 1 FROM `perfumes` WHERE `id` = ? LIMIT 1');
            $dupStmt->execute([$id]);
            if ($dupStmt->fetchColumn()) {
                $id .= '-' . bin2hex(random_bytes(2));
            }
        }

        $uploadedImages = handlePerfumeImageUploads($id);

        $pdo->beginTransaction();
        try {
            if ($isEdit) {
                $stmt = $pdo->prepare(
                    'UPDATE `perfumes`
                     SET `perfume_name` = ?, `description` = ?, `notes` = ?,
                         `price_50ml` = ?, `price_100ml` = ?,
                         `category_id` = ?, `subcategory_id` = ?, `stock` = ?
                     WHERE `id` = ?'
                );
                $stmt->execute([
                    $perfumeName, $description, $notes,
                    $price50, $price100,
                    $categoryId, $subcategoryId, $stock,
                    $id,
                ]);
            } else {
                $stmt = $pdo->prepare(
                    'INSERT INTO `perfumes` (
                        `id`, `perfume_name`, `description`, `notes`,
                        `price_50ml`, `price_100ml`, `category_id`, `subcategory_id`, `stock`
                     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
                );
                $stmt->execute([
                    $id, $perfumeName, $description, $notes,
                    $price50, $price100, $categoryId, $subcategoryId, $stock,
                ]);
            }

            if ($uploadedImages !== []) {
                $imgStmt = $pdo->prepare('INSERT INTO `perfume_images` (`perfume_id`, `image_path`) VALUES (?, ?)');
                foreach ($uploadedImages as $imgPath) {
                    $imgStmt->execute([$id, $imgPath]);
                }
            }

            $pdo->commit();
            setFlash('success', $isEdit ? "Product '{$perfumeName}' updated." : "Product '{$perfumeName}' created.");
        } catch (Throwable $ex) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            setFlash('error', 'Database error: ' . $ex->getMessage());
        }
        adminRedirect('products.php');
    }
}

$categories    = $pdo->query('SELECT `id`, `name` FROM `categories` ORDER BY `id` ASC')->fetchAll();
$subcategories = $pdo->query('SELECT `id`, `name` FROM `subcategories` ORDER BY `id` ASC')->fetchAll();

$editPerfume = null;
$editImages  = [];
if (isset($_GET['edit']) && is_string($_GET['edit'])) {
    $editId = trim($_GET['edit']);
    $stmt = $pdo->prepare('SELECT * FROM `perfumes` WHERE `id` = ? LIMIT 1');
    $stmt->execute([$editId]);
    $editPerfume = $stmt->fetch() ?: null;

    if ($editPerfume) {
        $iStmt = $pdo->prepare('SELECT `id`, `image_path` FROM `perfume_images` WHERE `perfume_id` = ? ORDER BY `id` ASC');
        $iStmt->execute([$editId]);
        $editImages = $iStmt->fetchAll();
    }
}

$showForm = $editPerfume !== null || isset($_GET['new']);

$perfumes = $pdo->query(
    'SELECT p.*, c.`name` AS `category_name`, s.`name` AS `subcategory_name`
     FROM `perfumes` p
     INNER JOIN `categories` c ON c.`id` = p.`category_id`
     INNER JOIN `subcategories` s ON s.`id` = p.`subcategory_id`
     ORDER BY p.`created_at` DESC, p.`perfume_name` ASC'
)->fetchAll();

$allImages = $pdo->query('SELECT `perfume_id`, `image_path` FROM `perfume_images` ORDER BY `id` ASC')->fetchAll();
$imagesByPerfume = [];
foreach ($allImages as $img) {
    $imagesByPerfume[(string) $img['perfume_id']][] = (string) $img['image_path'];
}

renderAdminHeader('Products CRUD', 'products');
?>
<div class="page-header">
  <div>
    <h2>Products (Perfumes CRUD)</h2>
    <p>Manage perfumes with only the essential fields and linked images</p>
  </div>
  <div class="actions">
    <?php if ($showForm): ?>
      <a href="products.php" class="btn btn-secondary">Close Form</a>
    <?php else: ?>
      <a href="products.php?new=1" class="btn btn-primary">+ Add New Product</a>
    <?php endif; ?>
  </div>
</div>

<?php if ($showForm): ?>
  <div class="card">
    <h3><?= $editPerfume ? 'Edit Product: ' . e($editPerfume['perfume_name']) : 'Add New Product' ?></h3>
    <form method="POST" action="products.php" enctype="multipart/form-data">
      <input type="hidden" name="csrf_token" value="<?= e(csrfToken()) ?>" />
      <input type="hidden" name="action" value="save" />
      <input type="hidden" name="is_edit" value="<?= $editPerfume ? '1' : '0' ?>" />
      <input type="hidden" name="id" value="<?= e($editPerfume['id'] ?? '') ?>" />

      <div class="form-grid">
        <div class="form-group">
          <label>Perfume Name *</label>
          <input type="text" name="perfume_name" required value="<?= e($editPerfume['perfume_name'] ?? '') ?>" placeholder="e.g. Velvet Oud" />
        </div>
        <div class="form-group">
          <label>Category *</label>
          <select name="category_id" required>
            <?php foreach ($categories as $cat): ?>
              <option value="<?= (int) $cat['id'] ?>" <?= (int) ($editPerfume['category_id'] ?? 0) === (int) $cat['id'] ? 'selected' : '' ?>>
                <?= e($cat['name']) ?>
              </option>
            <?php endforeach; ?>
          </select>
        </div>
        <div class="form-group">
          <label>Subcategory *</label>
          <select name="subcategory_id" required>
            <?php foreach ($subcategories as $sub): ?>
              <option value="<?= (int) $sub['id'] ?>" <?= (int) ($editPerfume['subcategory_id'] ?? 0) === (int) $sub['id'] ? 'selected' : '' ?>>
                <?= e($sub['name']) ?>
              </option>
            <?php endforeach; ?>
          </select>
        </div>
        <div class="form-group">
          <label>50 ml Price ($) *</label>
          <input type="number" step="0.01" min="1" name="price_50ml" required value="<?= e($editPerfume['price_50ml'] ?? 170) ?>" />
        </div>
        <div class="form-group">
          <label>100 ml Price ($) *</label>
          <input type="number" step="0.01" min="1" name="price_100ml" required value="<?= e($editPerfume['price_100ml'] ?? 240) ?>" />
        </div>
        <div class="form-group">
          <label>Stock Quantity *</label>
          <input type="number" min="0" name="stock" required value="<?= e($editPerfume['stock'] ?? 20) ?>" />
        </div>
        <div class="form-group full">
          <label>Notes * (comma-separated)</label>
          <input type="text" name="notes" required value="<?= e($editPerfume['notes'] ?? '') ?>" placeholder="Black Cardamom, Aged Assam Oud, Labdanum Resin" />
        </div>
        <div class="form-group full">
          <label>Description *</label>
          <textarea name="description" required><?= e($editPerfume['description'] ?? '') ?></textarea>
        </div>
        <div class="form-group full">
          <label>Product Images <?= $editPerfume ? '(upload to add more)' : '*' ?></label>
          <input type="file" name="images[]" multiple accept="image/jpeg,image/png,image/webp,image/gif" style="padding:7px; background:var(--surface-2); border:1px solid var(--border); border-radius:8px; color:var(--text);" />
        </div>
      </div>

      <div class="actions" style="margin-top:12px;">
        <button type="submit" class="btn btn-primary"><?= $editPerfume ? 'Update Product' : 'Create Product' ?></button>
        <a href="products.php" class="btn btn-secondary">Cancel</a>
      </div>
    </form>

    <?php if ($editImages !== []): ?>
      <div style="margin-top:18px; padding-top:14px; border-top:1px solid var(--border);">
        <label style="display:block; margin-bottom:10px;">Uploaded Images (perfume_images)</label>
        <div style="display:flex; flex-wrap:wrap; gap:12px;">
          <?php foreach ($editImages as $img): ?>
            <div style="background:var(--surface-2); border:1px solid var(--border); border-radius:8px; padding:8px; text-align:center;">
              <img src="<?= e($img['image_path']) ?>" alt="" style="width:72px; height:72px; object-fit:cover; border-radius:6px; display:block; margin-bottom:6px;" />
              <form method="POST" action="products.php">
                <input type="hidden" name="csrf_token" value="<?= e(csrfToken()) ?>" />
                <input type="hidden" name="action" value="delete_image" />
                <input type="hidden" name="image_id" value="<?= (int) $img['id'] ?>" />
                <input type="hidden" name="perfume_id" value="<?= e($editPerfume['id']) ?>" />
                <button type="submit" class="btn btn-danger btn-sm">Remove</button>
              </form>
            </div>
          <?php endforeach; ?>
        </div>
      </div>
    <?php endif; ?>
  </div>
<?php endif; ?>

<div class="card">
  <h3>All Products (<?= count($perfumes) ?>)</h3>
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th>Image</th>
          <th>Perfume Name</th>
          <th>Category / Subcategory</th>
          <th>Prices (50 ml / 100 ml)</th>
          <th>Stock</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <?php foreach ($perfumes as $p): ?>
          <?php $imgs = $imagesByPerfume[(string) $p['id']] ?? []; ?>
          <tr>
            <td>
              <?php if (!empty($imgs[0])): ?>
                <img src="<?= e($imgs[0]) ?>" alt="" style="width:44px; height:44px; object-fit:cover; border-radius:6px; border:1px solid var(--border);" />
              <?php else: ?>
                <span style="color:var(--muted);">No image</span>
              <?php endif; ?>
            </td>
            <td>
              <strong><?= e($p['perfume_name']) ?></strong><br />
              <span style="color:var(--muted); font-size:12px;"><?= e($p['notes']) ?></span>
            </td>
            <td>
              <span class="badge"><?= e($p['category_name']) ?></span>
              <span class="badge blue"><?= e($p['subcategory_name']) ?></span>
            </td>
            <td>
              <div>50 ml: <strong>$<?= number_format((float) $p['price_50ml'], 2) ?></strong></div>
              <div>100 ml: <strong>$<?= number_format((float) $p['price_100ml'], 2) ?></strong></div>
            </td>
            <td>
              <span class="badge <?= (int) $p['stock'] > 0 ? 'green' : 'red' ?>">
                <?= (int) $p['stock'] ?> in stock
              </span>
            </td>
            <td>
              <div class="actions">
                <a href="products.php?edit=<?= e(urlencode((string) $p['id'])) ?>" class="btn btn-secondary btn-sm">Edit</a>
                <form method="POST" action="products.php" onsubmit="return confirm('Delete this product?');" style="display:inline;">
                  <input type="hidden" name="csrf_token" value="<?= e(csrfToken()) ?>" />
                  <input type="hidden" name="action" value="delete" />
                  <input type="hidden" name="id" value="<?= e($p['id']) ?>" />
                  <button type="submit" class="btn btn-danger btn-sm">Delete</button>
                </form>
              </div>
            </td>
          </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</div>
<?php
renderAdminFooter();
