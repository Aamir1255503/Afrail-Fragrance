-- ============================================================================
-- AFRAIL FRAGRANCE — MySQL Database Schema & Seed Data
-- ============================================================================
-- Engine: InnoDB | Charset: utf8mb4 | Collation: utf8mb4_unicode_ci
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `afrail_fragrance`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `afrail_fragrance`;

-- ----------------------------------------------------------------------------
-- 1. Categories Table (e.g. Men, Women, Unisex)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `categories` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(80) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_category_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. Subcategories Table (e.g. Oud & Wood, Botanical, Amber & Spice, Citrus Noir)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `subcategories` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(80) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_subcategory_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. Perfumes Table (Strictly only requested fields)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `perfumes` (
  `id` VARCHAR(64) NOT NULL,
  `perfume_name` VARCHAR(120) NOT NULL,
  `description` TEXT NOT NULL,
  `notes` TEXT NOT NULL,
  `price_50ml` DECIMAL(10, 2) NOT NULL,
  `price_100ml` DECIMAL(10, 2) NOT NULL,
  `category_id` INT UNSIGNED NOT NULL,
  `subcategory_id` INT UNSIGNED NOT NULL,
  `stock` INT UNSIGNED NOT NULL DEFAULT 10,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_perfumes_category` (`category_id`),
  INDEX `idx_perfumes_subcategory` (`subcategory_id`),
  CONSTRAINT `fk_perfumes_category`
    FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_perfumes_subcategory`
    FOREIGN KEY (`subcategory_id`) REFERENCES `subcategories` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. Perfume Images Table (Linked to perfumes table)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `perfume_images` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `perfume_id` VARCHAR(64) NOT NULL,
  `image_path` VARCHAR(512) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_perfume_images_perfume` (`perfume_id`),
  CONSTRAINT `fk_perfume_images_perfume`
    FOREIGN KEY (`perfume_id`) REFERENCES `perfumes` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. Scent Worlds (Home Page Category Cards)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `scent_worlds` (
  `gender` ENUM('Men', 'Women', 'Unisex') NOT NULL,
  `title` VARCHAR(80) NOT NULL,
  `subtitle` VARCHAR(120) NOT NULL,
  `description` TEXT NOT NULL,
  `starting_price` DECIMAL(10, 2) NOT NULL,
  `image` VARCHAR(512) NOT NULL,
  `sort_order` INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (`gender`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6. Customer Reviews
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `customer_reviews` (
  `id` VARCHAR(64) NOT NULL,
  `reviewer_name` VARCHAR(120) NOT NULL,
  `reviewer_context` VARCHAR(120) NOT NULL,
  `perfume_id` VARCHAR(64) DEFAULT NULL,
  `perfume_name` VARCHAR(120) NOT NULL,
  `volume` VARCHAR(60) NOT NULL,
  `rating` TINYINT UNSIGNED NOT NULL DEFAULT 5,
  `comment` TEXT NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_reviews_perfume`
    FOREIGN KEY (`perfume_id`) REFERENCES `perfumes` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 7. Promo Codes
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `promo_codes` (
  `code` VARCHAR(40) NOT NULL,
  `discount_percent` TINYINT UNSIGNED NOT NULL,
  `description` VARCHAR(255) NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `expires_at` DATETIME DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 8. Orders & Order Items
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `orders` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_number` VARCHAR(24) NOT NULL,
  `status` VARCHAR(80) NOT NULL DEFAULT 'Pending',
  `payment_status` ENUM('pending_cod', 'paid', 'authorized') NOT NULL DEFAULT 'pending_cod',
  `customer_name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(160) NOT NULL,
  `phone` VARCHAR(40) NOT NULL,
  `street_address` VARCHAR(255) NOT NULL,
  `city` VARCHAR(100) NOT NULL,
  `postal_code` VARCHAR(30) NOT NULL,
  `delivery_tier` ENUM('standard', 'priority') NOT NULL,
  `payment_method` ENUM('cod', 'card') NOT NULL,
  `card_last_four` CHAR(4) DEFAULT NULL,
  `promo_code` VARCHAR(40) DEFAULT NULL,
  `subtotal` DECIMAL(10, 2) NOT NULL,
  `discount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `shipping_fee` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `total_amount` DECIMAL(10, 2) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_order_number` (`order_number`),
  INDEX `idx_orders_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `order_items` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_id` BIGINT UNSIGNED NOT NULL,
  `perfume_id` VARCHAR(64) DEFAULT NULL,
  `perfume_name` VARCHAR(120) NOT NULL,
  `size` VARCHAR(32) NOT NULL,
  `unit_price` DECIMAL(10, 2) NOT NULL,
  `quantity` INT UNSIGNED NOT NULL,
  `line_total` DECIMAL(10, 2) NOT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_order_items_order`
    FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_order_items_perfume`
    FOREIGN KEY (`perfume_id`) REFERENCES `perfumes` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 9. Contact Inquiries
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `contact_inquiries` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `ticket_id` VARCHAR(24) NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(160) NOT NULL,
  `topic` VARCHAR(160) NOT NULL,
  `message` TEXT NOT NULL,
  `status` ENUM('open', 'in_progress', 'resolved') NOT NULL DEFAULT 'open',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_ticket_id` (`ticket_id`),
  INDEX `idx_inquiries_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 10. Admin Users (Default: admin / afrail@2026)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `admin_users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(60) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_admin_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- SEED DATA
-- ============================================================================

INSERT INTO `categories` (`id`, `name`) VALUES
(1, 'Men'),
(2, 'Women'),
(3, 'Unisex')
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

INSERT INTO `subcategories` (`id`, `name`) VALUES
(1, 'Oud & Wood'),
(2, 'Botanical'),
(3, 'Amber & Spice'),
(4, 'Citrus Noir')
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

INSERT INTO `perfumes` (
  `id`, `perfume_name`, `description`, `notes`,
  `price_50ml`, `price_100ml`, `category_id`, `subcategory_id`, `stock`
) VALUES
(
  'sovereign-oud',
  'Sovereign Oud',
  'Sovereign Oud anchors the Afrail Fragrance house with aged agarwood macerated in charred oak casks. Crisp black cardamom opens into resinous myrrh before settling on a mineral, skin-warming base.',
  'Black Cardamom, Pink Pepper, Aged Assam Oud, Smoked Incense, Labdanum Resin, Black Amber',
  195.00, 285.00, 1, 1, 25
),
(
  'forestine',
  'Forestine',
  'Captured in heavy emerald glass, Forestine evokes a rain-washed woodland at dusk. Wild crushed fern and bitter galbanum give way to silver fir balsam and deep, earthy oakmoss.',
  'Wild Fern, Green Galbanum, Juniper Berry, Silver Fir Balsam, Oakmoss, Virginia Cedar',
  165.00, 235.00, 3, 2, 20
),
(
  'echoes',
  'Echoes',
  'Echoes explores the quiet contrast between cool wet basalt and sun-dried vetiver roots. Sharp angelica and crushed coriander open into smoky earth and dry patchouli heart.',
  'Angelica Root, Crushed Coriander, Haitian Vetiver, Orris Concrete, Dark Patchouli, Guaiac Wood',
  155.00, 220.00, 3, 2, 18
),
(
  'ember-nocturne',
  'Ember Nocturne',
  'Housed in smoked glass with warm golden elixir, Ember Nocturne pairs dry Kashmiri saffron and roasted clove with molten benzoin tears and unsweetened dark vanilla bean.',
  'Kashmiri Saffron, Nutmeg, Siam Benzoin, Cinnamon Bark, Madagascar Vanilla, Roasted Tonka',
  175.00, 250.00, 2, 3, 15
),
(
  'eclipse',
  'Eclipse',
  'Architectural and composed, Eclipse contrasts crisp smoked Lapsang tea with dense Atlas cedar shavings and powdery Florentine iris. Refined enough for daily tailoring yet unmistakable after dark.',
  'Black Tea Leaf, Bergamot Zest, Atlas Cedar, Florentine Iris, Suede Accord, White Cedar',
  170.00, 245.00, 1, 1, 22
),
(
  'nocturne',
  'Nocturne',
  'Nocturne reimagines citrus for the evening. Cold-pressed green bergamot rind and bitter petitgrain cut cleanly over dark forest moss and a sheer, magnetic mineral musk finish.',
  'Green Bergamot, Petitgrain, Black Peppercorn, Neroli Blossom, Tree Moss, Black Musk',
  145.00, 210.00, 2, 4, 30
)
ON DUPLICATE KEY UPDATE
  `perfume_name` = VALUES(`perfume_name`),
  `description` = VALUES(`description`),
  `notes` = VALUES(`notes`),
  `price_50ml` = VALUES(`price_50ml`),
  `price_100ml` = VALUES(`price_100ml`),
  `category_id` = VALUES(`category_id`),
  `subcategory_id` = VALUES(`subcategory_id`),
  `stock` = VALUES(`stock`);

INSERT INTO `perfume_images` (`perfume_id`, `image_path`) VALUES
('sovereign-oud', '/src/assets/images/perfume_musc_imperial_1796393729733.jpg'),
('forestine', '/src/assets/images/hero_oud_sovereign_1796393727473.jpg'),
('echoes', '/src/assets/images/perfume_verdant_vetiver_1796393728121.jpg'),
('ember-nocturne', '/src/assets/images/perfume_saffron_noir_1796393728390.jpg'),
('eclipse', '/src/assets/images/perfume_emerald_cedar_1796393729556.jpg'),
('nocturne', '/src/assets/images/perfume_bergamot_eclipse_1796393729565.jpg');

INSERT INTO `scent_worlds` (`gender`, `title`, `subtitle`, `description`, `starting_price`, `image`, `sort_order`) VALUES
(
  'Men',
  'For Men',
  'Oud & Tailored Woods',
  'Smoked Assam agarwood, Atlas cedar shavings, and dry black tea balanced for evening tailoring.',
  170.00,
  '/src/assets/images/perfume_musc_imperial_1796393729733.jpg',
  1
),
(
  'Women',
  'For Women',
  'Spiced Amber & Citrus Noir',
  'Dry Kashmiri saffron, dark plum, and cold-pressed Calabrian bergamot anchored by warm benzoin.',
  145.00,
  '/src/assets/images/perfume_saffron_noir_1796393728390.jpg',
  2
),
(
  'Unisex',
  'Unisex Botanicals',
  'Wild Fern & Haitian Vetiver',
  'Rain-washed forest canopy, crushed silver fern, and earthy vetiver root stripped of artificial sweetness.',
  155.00,
  '/src/assets/images/hero_oud_sovereign_1796393727473.jpg',
  3
)
ON DUPLICATE KEY UPDATE
  `title` = VALUES(`title`),
  `starting_price` = VALUES(`starting_price`);

INSERT INTO `customer_reviews` (`id`, `reviewer_name`, `reviewer_context`, `perfume_id`, `perfume_name`, `volume`, `rating`, `comment`) VALUES
(
  'rev-1',
  'Tariq Mahmood',
  'Architect · Dubai',
  'sovereign-oud',
  'Sovereign Oud',
  '100 ml',
  5,
  'Replaced my everyday evening oud after one wear. Two sprays lasted past midnight on my wool coat, opening dry with cardamom and settling into clean smoked resin without synthetic sweetness.'
),
(
  'rev-2',
  'Nadia Al-Mansoor',
  'Creative Director · London',
  'ember-nocturne',
  'Ember Nocturne',
  '50 ml',
  5,
  'Most amber-vanilla fragrances turn syrupy within an hour. Ember Nocturne keeps its toasted saffron edge from morning meetings straight through dinner.'
),
(
  'rev-3',
  'Daniela Vance',
  'Gallery Curator · New York',
  'forestine',
  'Forestine',
  '100 ml',
  5,
  'Smells genuinely like cold pine needles and damp oakmoss after rain. The heavy dark green glass bottle looks sculpted on a dresser and arrived in two days.'
),
(
  'rev-4',
  'Hamza Qureshi',
  'Product Designer · Lahore',
  'eclipse',
  'Eclipse',
  '50 ml',
  5,
  'Clean smoked black tea over dry cedarwood. Quiet enough for studio work yet leaves an unmistakable trail when you step outdoors.'
)
ON DUPLICATE KEY UPDATE
  `comment` = VALUES(`comment`);

INSERT INTO `promo_codes` (`code`, `discount_percent`, `description`, `is_active`) VALUES
('AFRAIL10', 10, '10% Afrail House privilege applied.', 1)
ON DUPLICATE KEY UPDATE
  `discount_percent` = VALUES(`discount_percent`),
  `is_active` = VALUES(`is_active`);

INSERT INTO `admin_users` (`username`, `password_hash`) VALUES
('admin', '$2y$10$gzjSWegubeO1ChoQCSJaqet9K7JQAII.VtpH5xNgKQfJEwlL6IaAG')
ON DUPLICATE KEY UPDATE
  `username` = VALUES(`username`);
