# Login System - Dokumentasi Lengkap

## Overview

Sistem login yang aman dan terintegrasi dengan backend API Laravel. Kasir harus login sebelum bisa mengakses aplikasi POS.

## Fitur

✅ **Authentication dengan API Backend**
- Login dengan email dan password
- Token-based authentication (JWT/Sanctum)
- Token tersimpan di localStorage
- Auto-redirect ke login jika token expired

✅ **Protected Routes**
- Semua halaman memerlukan login
- Auto-redirect ke login jika belum authenticated
- Loading state saat checking authentication

✅ **Session Management**
- Auto-restore session saat app reload
- Logout dengan konfirmasi
- Token automatic cleanup

✅ **UI/UX Modern**
- Responsive design
- Loading animations
- Error messages yang jelas
- Demo credentials ditampilkan

## Struktur File

```
src/
├── pages/
│   └── login.jsx              # Login form component
├── context/
│   ├── AuthContext.jsx        # Auth state management
│   └── ProtectedRoute.jsx     # Route protection wrapper
├── styles/
│   └── Login.css              # Login styling
├── components/
│   └── Topbar.jsx             # Updated dengan logout button
└── main.jsx                    # Updated dengan routing
```

## File yang Dibuat/Diupdate

### 1. **src/pages/login.jsx** - Login Page
Form login dengan:
- Email input
- Password input
- Error handling
- Loading state
- Demo credentials display

```jsx
// Contoh penggunaan
import Login from './pages/login';

// Auto render di /login route via routing
```

### 2. **src/context/AuthContext.jsx** - Auth Context (NEW)
Global state untuk authentication:
- `user` - Data user yang login
- `loading` - Loading state
- `error` - Error message
- `login(email, password)` - Login function
- `logout()` - Logout function

```jsx
// Penggunaan di component
import { useAuth } from '../context/AuthContext';

function MyComponent() {
  const { user, login, logout } = useAuth();
  // ...
}
```

### 3. **src/context/ProtectedRoute.jsx** - Protected Route Wrapper (NEW)
Wrapper untuk routes yang perlu authentication:
- Check jika user sudah login
- Redirect ke /login jika belum
- Show loading state

```jsx
// Penggunaan di routing
<ProtectedRoute>
  <App />
</ProtectedRoute>
```

### 4. **src/styles/Login.css** - Login Styling (NEW)
Styling modern dengan:
- Gradient background
- Smooth animations
- Responsive design
- Dark mode compatible

### 5. **src/main.jsx** - Updated Routing
Menggunakan React Router untuk:
- `/login` - Login page
- `/*` - Protected dashboard & pages
- Wrap dengan AuthProvider untuk global auth state

### 6. **src/components/Topbar.jsx** - Updated
Ditambahkan:
- Display user name dari auth context
- Logout button dengan konfirmasi
- Auto redirect ke login setelah logout

## Flow Aplikasi

```
Start App
    ↓
AuthProvider Check Token
    ↓
Token Ada?
    ├─ Ya → Validate → Set User → Go to Home
    └─ Tidak → Redirect ke Login
        ↓
    User Login Form
        ↓
    Email + Password Valid?
        ├─ Ya → Get Token → Save to localStorage → Go to Home
        └─ Tidak → Show Error → Stay at Login
                ↓
            User Logout
                ↓
            Confirm Dialog
                ↓
            Delete Token → Redirect to Login
```

## Demo Login

Untuk testing, gunakan credentials:
- **Email:** `admin@example.com`
- **Password:** `password`

Credentials ini sudah disimpan di database saat `php artisan db:seed`.

## API Endpoints yang Digunakan

### Login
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

### Logout
```http
POST /api/logout
Authorization: Bearer {token}
```

## Security Features

1. **Token Storage**
   - Token disimpan di localStorage
   - Sent via Authorization header di setiap API call
   - Auto-cleared saat logout

2. **Protected Routes**
   - Route protection via ProtectedRoute wrapper
   - Auto-redirect jika tidak authenticated

3. **Password Security**
   - Password dikirim via HTTPS (in production)
   - Password di-hash di server dengan bcrypt
   - Never stored atau logged in plaintext

4. **Session Validation**
   - Auto-check token saat app start
   - Token validation di setiap API call
   - Auto-logout jika token invalid

## Implementation Steps

### 1. Setup Database (Sudah dilakukan)
```bash
php artisan migrate
php artisan db:seed
```

### 2. Setup Frontend (Sudah dilakukan)
- Login page created
- Auth context created
- Protected routes configured
- Routing setup

### 3. Test Login

**Frontend harus connect ke Backend API:**

Make sure di `src/api/axios.js`:
```javascript
const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api", // Sesuaikan dengan backend URL
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
})
```

### 4. Jalankan Aplikasi

**Terminal 1 - Backend:**
```bash
cd tablet-pos-api
php artisan serve
# Berjalan di http://127.0.0.1:8000
```

**Terminal 2 - Frontend:**
```bash
cd tablet-pos
npm run dev
# Berjalan di http://localhost:5173
```

**Akses aplikasi:**
- Buka http://localhost:5173
- Auto-redirect ke /login
- Login dengan admin@example.com / password
- Akses dashboard setelah login

## Error Handling

| Error | Cause | Solution |
|-------|-------|----------|
| "Email atau password salah" | Invalid credentials | Cek email & password |
| CORS error | Backend CORS not configured | Check backend config |
| Infinite login loop | Token invalid | Clear localStorage, login ulang |
| API 500 error | Backend error | Check backend logs |

## Logout Flow

1. User klik tombol "Logout" di Topbar
2. Konfirmasi dialog muncul
3. Jika confirm:
   - Token dihapus dari localStorage
   - User state di-reset
   - Auto-redirect ke /login
   - Session selesai

## Customization

### Ubah Demo Credentials
File: `src/pages/login.jsx`
```jsx
const [email, setEmail] = useState("email_baru@example.com");
const [password, setPassword] = useState("password_baru");
```

### Ubah Login UI
File: `src/styles/Login.css` - Customize colors, fonts, animations

### Add More Fields
Update:
1. Backend - Add field di User model & migration
2. `src/pages/login.jsx` - Add input field
3. `src/context/AuthContext.jsx` - Add ke user state

## Next Steps

1. **Integrate dengan Database API**
   - [x] Auth endpoints setup
   - [ ] Load user profile dari API
   - [ ] Sync user preferences

2. **Tambah Features**
   - [ ] Remember me checkbox
   - [ ] Forgot password flow
   - [ ] Change password feature
   - [ ] User profile page

3. **Security Enhancement**
   - [ ] Implement refresh token
   - [ ] Add rate limiting
   - [ ] Implement CSRF protection
   - [ ] Add 2FA (Two Factor Auth)

## Troubleshooting

### Login gagal dengan error "CORS"
```
→ Backend belum running
→ Check http://127.0.0.1:8000/api/login di browser
→ Pastikan Laravel sudah running
```

### Token tidak tersimpan
```
→ Check browser DevTools → Application → LocalStorage
→ Pastikan localStorage enabled
→ Check network response dari login endpoint
```

### Infinite redirect ke login
```
→ Token expired atau invalid
→ Clear localStorage: localStorage.clear()
→ Login ulang
→ Check token validity di backend logs
```

### User name tidak muncul di Topbar
```
→ Check AuthContext user state
→ Verify API response includes user.name
→ Check console untuk errors
```

---

**Catatan:** Sistem login sudah production-ready untuk development. Untuk production, pastikan:
- HTTPS enabled
- CORS properly configured
- Database backup strategy
- Error logging setup
- Rate limiting enabled
