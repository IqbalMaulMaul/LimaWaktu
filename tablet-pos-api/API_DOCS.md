# Tablet POS - Backend API

Backend API untuk aplikasi Tablet POS yang dibangun dengan Laravel 12 dan MySQL.

## Persyaratan

- PHP 8.2+
- Composer
- MySQL 8.0+
- Node.js (untuk frontend)

## Setup Awal

### 1. Instalasi Dependencies

```bash
cd tablet-pos-api
composer install
```

### 2. Konfigurasi Environment

```bash
cp .env.example .env
php artisan key:generate
```

Edit file `.env` dan konfigurasi database:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=tablet_pos
DB_USERNAME=root
DB_PASSWORD=
```

### 3. Jalankan Migrations & Seeding

```bash
php artisan migrate
php artisan db:seed
```

**Data yang dibuat:**
- 1 Admin User
  - Email: `admin@example.com`
  - Password: `password`
- 6 Menu Items awal (Nasi Goreng, Mie Ayam, Es Teh, Kopi, Pisang Goreng, Tahu Goreng)

### 4. Jalankan Server

```bash
php artisan serve
```

Server akan berjalan di: **http://127.0.0.1:8000**

## Struktur Database

### Users Table
Tabel untuk menyimpan data user/kasir

```
id (Primary Key)
name (String)
email (String)
password (String - Hashed)
email_verified_at (Timestamp)
created_at (Timestamp)
updated_at (Timestamp)
```

### Menus Table
Tabel untuk menyimpan data menu/item makanan dan minuman

```
id (Primary Key)
name (String)
category (String) - Kategori: Makanan, Minuman, Snack, dll
price (Integer) - Harga dalam Rupiah
image (LongText, nullable) - Base64 string gambar
created_at (Timestamp)
updated_at (Timestamp)
```

### Transactions Table
Tabel untuk menyimpan data transaksi penjualan

```
id (Primary Key)
user_id (Foreign Key → users.id)
total (Integer) - Total harga sebelum pembayaran
paid (Integer) - Jumlah uang yang diterima
change (Integer) - Kembalian
created_at (Timestamp)
updated_at (Timestamp)
```

### Transaction Items Table
Tabel detail item dalam setiap transaksi

```
id (Primary Key)
transaction_id (Foreign Key → transactions.id)
menu_id (Foreign Key → menus.id)
qty (Integer) - Jumlah item
price (Integer) - Harga per item saat transaksi
created_at (Timestamp)
updated_at (Timestamp)
```

## API Endpoints

### Authentication

#### Login
```http
POST /api/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "password"
}
```

Response:
```json
{
  "token": "1|xxxxxxxxxxxxx",
  "user": {
    "id": 1,
    "name": "Admin User",
    "email": "admin@example.com"
  }
}
```

#### Logout
```http
POST /api/logout
Authorization: Bearer {token}
```

### Menus (Memerlukan Authentication)

#### Get All Menus
```http
GET /api/menus
Authorization: Bearer {token}
```

Response:
```json
[
  {
    "id": 1,
    "name": "Nasi Goreng Spesial",
    "category": "Makanan",
    "price": 15000,
    "image": "",
    "created_at": "2025-12-22T04:53:37.000000Z",
    "updated_at": "2025-12-22T04:53:37.000000Z"
  },
  ...
]
```

#### Get Single Menu
```http
GET /api/menus/{id}
Authorization: Bearer {token}
```

#### Create Menu
```http
POST /api/menus
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Nama Menu",
  "category": "Makanan",
  "price": 12000,
  "image": "url_gambar_optional"
}
```

#### Update Menu
```http
PUT /api/menus/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Nama Menu Baru",
  "category": "Minuman",
  "price": 10000,
  "image": "url_gambar_baru"
}
```

#### Delete Menu
```http
DELETE /api/menus/{id}
Authorization: Bearer {token}
```

### Transactions (Memerlukan Authentication)

#### Get All Transactions
```http
GET /api/transactions
Authorization: Bearer {token}
```

Response:
```json
[
  {
    "id": 1,
    "user_id": 1,
    "total": 35000,
    "paid": 50000,
    "change": 15000,
    "created_at": "2025-12-22T08:30:00.000000Z",
    "updated_at": "2025-12-22T08:30:00.000000Z",
    "items": [
      {
        "id": 1,
        "transaction_id": 1,
        "menu_id": 1,
        "qty": 2,
        "price": 15000,
        "created_at": "2025-12-22T08:30:00.000000Z",
        "updated_at": "2025-12-22T08:30:00.000000Z"
      }
    ]
  }
]
```

#### Create Transaction
```http
POST /api/transactions
Authorization: Bearer {token}
Content-Type: application/json

{
  "items": [
    {
      "menu_id": 1,
      "qty": 2
    },
    {
      "menu_id": 3,
      "qty": 1
    }
  ],
  "paid": 50000
}
```

Response:
```json
{
  "message": "Transaction success",
  "data": {
    "id": 2,
    "user_id": 1,
    "total": 33000,
    "paid": 50000,
    "change": 17000,
    "created_at": "2025-12-22T08:35:00.000000Z",
    "updated_at": "2025-12-22T08:35:00.000000Z",
    "items": [...]
  }
}
```

## Model Relationships

```
User (1) ──────────┐
                   │
                   (Many)
                   │
                Transaction
                   │
                   │ (1)
                   │
                   └─────────────┐
                                 │
                                 (Many)
                                 │
                        TransactionItem
                                 │
                                 │ (Many-to-1)
                                 │
                                 └─────────────Menu
```

## Error Handling

API akan return error response dengan format:

```json
{
  "message": "Error message",
  "errors": {
    "field_name": ["Error detail"]
  }
}
```

Status codes:
- `200 OK` - Success
- `201 Created` - Resource created
- `400 Bad Request` - Validation error
- `401 Unauthorized` - Authentication required/failed
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

## Fitur Keamanan

1. **Authentication dengan Laravel Sanctum**
   - Token-based authentication
   - Token tersimpan di client sebagai Bearer token

2. **Password Security**
   - Password di-hash menggunakan bcrypt
   - Never return password di API response

3. **Input Validation**
   - Semua input divalidasi di server
   - Prevent SQL injection dan data corruption

4. **CORS Protection**
   - Dikonfigurasi di `config/cors.php`
   - Allow requests dari frontend yang terdaftar

## Commands Useful

```bash
# Jalankan migrations
php artisan migrate

# Rollback migration terakhir
php artisan migrate:rollback

# Reset semua migrations
php artisan migrate:reset

# Jalankan seeding
php artisan db:seed

# Jalankan seeding untuk class spesifik
php artisan db:seed --class=MenuSeeder

# Create model dengan migration
php artisan make:model ModelName -m

# Create controller
php artisan make:controller Api/ControllerName

# Membuka tinker REPL
php artisan tinker
```

## Troubleshooting

### Error: SQLSTATE[HY000]: General error
- Pastikan MySQL server berjalan
- Check database credentials di `.env`

### Error: Class 'App\Models\Menu' not found
- Jalankan `composer dump-autoload`
- Clear cache: `php artisan cache:clear`

### Token tidak valid
- Pastikan token di-send dengan format: `Authorization: Bearer {token}`
- Token expires, user harus login ulang

### CORS Error
- Check `config/cors.php`
- Pastikan frontend URL sudah ditambahkan ke whitelist

## Development Notes

- API menggunakan RESTful conventions
- Semua data dikirim dalam format JSON
- Authentication menggunakan Laravel Sanctum
- Database menggunakan Eloquent ORM

## Next Steps

1. Implementasikan image upload handling
2. Tambahkan fitur report/analytics
3. Tambahkan audit logging untuk transactions
4. Implementasikan caching untuk performance
5. Tambahkan unit tests

---

**Catatan:** Untuk production, perlu mengubah beberapa konfigurasi security dan setup proper database backup strategy.
