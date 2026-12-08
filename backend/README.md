# Afrail Fragrance — PHP PDO MySQL Backend

Secure REST API built with **PHP 8+**, **MySQL**, and **PDO** (`ATTR_EMULATE_PREPARES => false` for native prepared statements and SQL injection protection).

## 1. Database Setup (MySQL)

1. Open phpMyAdmin, MySQL Workbench, or the MySQL CLI.
2. Import [`database/schema.sql`](database/schema.sql):
   ```bash
   mysql -u root -p < backend/database/schema.sql
   ```
   This creates the `afrail_fragrance` database, all 7 tables (`perfumes`, `perfume_volumes`, `scent_worlds`, `customer_reviews`, `promo_codes`, `orders`, `order_items`, `contact_inquiries`), and seeds all perfumes, reviews, categories, and the `AFRAIL10` promo code.

## 2. Environment Configuration

Copy `backend/.env.example` to `backend/.env` and set your MySQL credentials:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=afrail_fragrance
DB_USER=root
DB_PASS=your_mysql_password
DB_CHARSET=utf8mb4

CORS_ALLOWED_ORIGIN=http://localhost:5173
APP_DEBUG=false
```

## 3. Running the Backend

### Option A: PHP Built-in Server (Fastest for Local Dev)
From the project root:
```bash
php -S localhost:8000 -t backend backend/index.php
```
Then set in your frontend `.env` (in the project root):
```env
VITE_API_BASE_URL=http://localhost:8000
```

### Option B: Apache (XAMPP / Laragon / WAMP)
Place the project in `htdocs` (or point a VirtualHost to `backend/`) with `mod_rewrite` enabled. Then set `VITE_API_BASE_URL` to your backend URL (e.g. `http://localhost/afrail-fragrance/backend`).

## 4. API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Health check |
| `GET` | `/perfumes` | List all perfumes (optional `?gender=` & `?family=`) |
| `GET` | `/perfumes/{id}` | Get single perfume details by ID |
| `GET` | `/categories/scent-worlds` | Home page scent world category cards |
| `GET` | `/reviews` | Home page customer reviews |
| `POST` | `/promo/validate` | Validate promo code (`{ "code", "subtotal" }`) |
| `POST` | `/orders` | Create order with server-side price/shipping verification |
| `POST` | `/contact` | Submit contact inquiry and generate ticket ID |
