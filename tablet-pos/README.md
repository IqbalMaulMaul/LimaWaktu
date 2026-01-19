# Tablet POS - Frontend Setup Guide

Frontend aplikasi Tablet POS yang dibangun dengan React 19 dan Vite.

## Persyaratan

- Node.js 18+ dan npm
- Backend API Laravel sudah running
- Database sudah ter-setup

## Setup Awal

### 1. Instalasi Dependencies

```bash
cd tablet-pos
npm install
```

### 2. Konfigurasi API Endpoint

File: `src/api/axios.js` - Pastikan baseURL sudah sesuai:

```javascript
const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
})
```

Jika backend di server lain, ubah `baseURL` sesuai dengan lokasi backend Anda.

### 3. Jalankan Development Server

```bash
npm run dev
```

Frontend akan berjalan di: **http://localhost:5173** (atau port lain yang di-assign)

## Struktur Project

```
src/
├── api/
│   ├── axios.js          # Axios instance dengan baseURL
│   ├── services.js       # API service functions (BARU)
│   └── EXAMPLES.jsx      # Contoh penggunaan API (BARU)
├── components/
│   ├── MenuDashboard.jsx
│   ├── MenuPesanan.jsx
│   ├── ReceiptModal.jsx
│   ├── SalesChart.jsx
│   ├── Sidebar.jsx
│   └── Topbar.jsx
├── pages/
│   ├── History.jsx       # Halaman history transaksi
│   ├── Home.jsx          # Halaman utama
│   ├── KelolaMenu.jsx    # Halaman kelola menu
│   └── login.jsx         # Halaman login
├── data/
│   └── menus.json        # (Deprecated - gunakan API)
├── App.jsx
├── main.jsx
├── App.css
└── index.css
```

## API Services

File `src/api/services.js` menyediakan fungsi-fungsi untuk berkomunikasi dengan backend:

### Authentication

```javascript
import { authAPI } from './api/services';

// Login
const result = await authAPI.login(email, password);
// Token otomatis disimpan di localStorage

// Logout
await authAPI.logout();

// Get token
const token = authAPI.getToken();
```

### Menus

```javascript
import { menuAPI } from './api/services';

// Get all menus
const menus = await menuAPI.getAll();

// Get single menu
const menu = await menuAPI.getById(1);

// Create menu
const newMenu = await menuAPI.create({
  name: 'Nama Menu',
  category: 'Kategori',
  price: 15000,
  image: 'url_optional'
});

// Update menu
const updated = await menuAPI.update(1, {
  name: 'Nama Baru',
  category: 'Kategori Baru',
  price: 20000
});

// Delete menu
await menuAPI.delete(1);
```

### Transactions

```javascript
import { transactionAPI } from './api/services';

// Get all transactions
const transactions = await transactionAPI.getAll();

// Create transaction
const result = await transactionAPI.create(
  [
    { menu_id: 1, qty: 2 },
    { menu_id: 3, qty: 1 }
  ],
  50000  // paid amount
);
// result.data.change akan berisi kembalian

// Get single transaction
const transaction = await transactionAPI.getById(1);
```

## Quick Start Checklist

- [ ] Install dependencies: `npm install`
- [ ] Setup backend API (lihat DATABASE_SETUP.md)
- [ ] Run migrations & seeding di backend
- [ ] Update baseURL di axios.js jika diperlukan
- [ ] Run `npm run dev`
- [ ] Test login dengan: email: admin@example.com, password: password
- [ ] Check API calls di browser DevTools Network tab

## Build untuk Production

```bash
npm run build
```

Output akan di-generate ke folder `dist/`

## Available Scripts

```bash
# Development server
npm run dev

# Build untuk production
npm run build

# Preview production build
npm run preview

# Lint dengan ESLint
npm run lint
```

## Troubleshooting

### Error: CORS Policy blocked
- Pastikan backend sudah running
- Check CORS configuration di backend
- Pastikan baseURL di axios.js sesuai dengan backend URL

### Token error / Login loop
- Clear localStorage: `localStorage.clear()`
- Login ulang
- Check token di browser DevTools > Application > LocalStorage

### Menus tidak muncul
- Pastikan backend API running
- Check network tab di DevTools
- Pastikan database sudah ter-seed dengan data

## Next Steps untuk Development

1. **Migrate dari localStorage ke Database** ✓
   - [x] Setup database schema
   - [x] Setup API endpoints
   - [ ] Update semua components untuk gunakan API
   - [ ] Remove localStorage code

2. **Implementasikan Menu Management**
   - Buat form untuk add/edit/delete menu
   - Trigger refetch setelah operasi

3. **Implementasikan History Page**
   - Fetch transactions dari API
   - Display dengan formatting yang baik
   - Add filter/search

4. **Fitur Tambahan**
   - Image upload untuk menu
   - Export laporan
   - Print receipt
   - Search dan filter

## File Penting

- [API_DOCS.md](../tablet-pos-api/API_DOCS.md) - Dokumentasi API lengkap
- [DATABASE_SETUP.md](../DATABASE_SETUP.md) - Setup database MySQL
- [src/api/services.js](src/api/services.js) - API service functions
- [src/api/EXAMPLES.jsx](src/api/EXAMPLES.jsx) - Contoh penggunaan API

---

Untuk informasi lebih detail tentang setup database dan API, lihat dokumentasi di direktori utama.
