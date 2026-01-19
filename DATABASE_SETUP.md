# Database Setup Guide untuk Tablet POS

Dokumentasi lengkap untuk setup database MySQL dan menghubungkan dengan aplikasi Frontend dan Backend.

## Struktur Database

### Tables

#### 1. **users** (Default Laravel)
- `id` - Primary Key
- `name` - Nama user
- `email` - Email user
- `password` - Password ter-hash
- `timestamps` - Created/Updated at

#### 2. **menus**
- `id` - Primary Key
- `name` - Nama menu/item
- `category` - Kategori (Makanan, Minuman, Snack, dll)
- `price` - Harga dalam rupiah
- `image` - LONGTEXT (untuk menyimpan Base64 gambar) atau String URL (nullable)
- `timestamps` - Created/Updated at

#### 3. **transactions**
- `id` - Primary Key
- `user_id` - Foreign Key ke users
- `total` - Total harga transaksi
- `paid` - Jumlah yang dibayar
- `change` - Kembalian
- `timestamps` - Created/Updated at

#### 4. **transaction_items**
- `id` - Primary Key
- `transaction_id` - Foreign Key ke transactions
- `menu_id` - Foreign Key ke menus
- `qty` - Jumlah item
- `price` - Harga per item saat transaksi
- `timestamps` - Created/Updated at

## Setup Awal

### Backend Setup

1. **Install Dependencies**
```bash
cd tablet-pos-api
composer install
```

2. **Setup Environment**
```bash
cp .env.example .env
php artisan key:generate
```

3. **Konfigurasi Database** di `.env`
```
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=tablet_pos
DB_USERNAME=root
DB_PASSWORD=
```

4. **Jalankan Migrations dan Seeding**
```bash
php artisan migrate
php artisan db:seed
```

Ini akan membuat semua tables dan mengisi data awal:
- 1 Admin User (email: admin@example.com, password: password)
- 6 Menu Items (Nasi Goreng, Mie Ayam, Es Teh, Kopi, Pisang Goreng, Tahu Goreng)

5. **Jalankan Server API**
```bash
php artisan serve
```
Server akan berjalan di `http://127.0.0.1:8000`

### Frontend Setup

1. **Install Dependencies**
```bash
cd tablet-pos
npm install
```

2. **Jalankan Development Server**
```bash
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/login` - Login user
- `POST /api/logout` - Logout user

### Menus (Memerlukan Authentication)
- `GET /api/menus` - Dapatkan semua menu
- `GET /api/menus/{id}` - Dapatkan menu spesifik
- `POST /api/menus` - Buat menu baru
- `PUT /api/menus/{id}` - Update menu
- `DELETE /api/menus/{id}` - Hapus menu

**Request Body untuk POST/PUT:**
```json
{
  "name": "Nama Menu",
  "category": "Kategori",
  "price": 15000,
  "image": "url_gambar_optional"
}
```

### Transactions (Memerlukan Authentication)
- `GET /api/transactions` - Dapatkan semua transaksi
- `POST /api/transactions` - Buat transaksi baru

**Request Body untuk POST:**
```json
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

## Menggunakan API di Frontend

### Contoh Login
```javascript
import { authAPI } from './api/services';

const handleLogin = async (email, password) => {
  try {
    const result = await authAPI.login(email, password);
    console.log('Login berhasil:', result);
  } catch (error) {
    console.error('Login gagal:', error);
  }
};
```

### Contoh Ambil Data Menu
```javascript
import { menuAPI } from './api/services';

const fetchMenus = async () => {
  try {
    const menus = await menuAPI.getAll();
    setMenus(menus);
  } catch (error) {
    console.error('Error fetching menus:', error);
  }
};
```

### Contoh Buat Transaksi
```javascript
import { transactionAPI } from './api/services';

const createTransaction = async () => {
  try {
    const items = [
      { menu_id: 1, qty: 2 },
      { menu_id: 3, qty: 1 }
    ];
    const result = await transactionAPI.create(items, 50000);
    console.log('Transaksi berhasil:', result);
  } catch (error) {
    console.error('Error creating transaction:', error);
  }
};
```

## Features Keamanan

1. **Authentication dengan Sanctum** - Token-based authentication
2. **Password Hashing** - Semua password di-hash menggunakan bcrypt
3. **Database Validation** - Validasi data di sisi server
4. **CORS Support** - Konfigurasi CORS untuk keamanan

## Troubleshooting

### Error: CORS Policy
Pastikan backend sudah dikonfigurasi untuk CORS. Check file `config/cors.php` di Laravel.

### Error: Connection Refused
Pastikan:
1. MySQL server berjalan
2. Database `tablet_pos` sudah dibuat
3. Credentials di `.env` sudah benar

### Token Expired
Token akan tersimpan di localStorage. Jika expired, user harus login ulang.

## Struktur Database Relationships

```
users (1) ──────────┐
                    │
                    (Many)
                    │
                 transactions
                    │
                    │ (1)
                    │
                    └─────────────┐
                                  │
                                  (Many)
                                  │
                        transaction_items
                                  │
                                  │ (Many-to-1)
                                  │
                                  └─────────────menus
```

## Next Steps

1. Implementasikan UI untuk menu management (KelolaMenu.jsx)
2. Implementasikan history transaksi dari database
3. Tambahkan fitur filter dan search
4. Implementasikan image upload untuk menu
5. Tambahkan fitur export laporan

---

**Catatan:** Untuk development, semua data tersimpan di database lokal MySQL. Pastikan MySQL server selalu berjalan saat menggunakan aplikasi.
