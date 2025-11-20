# AW-Vue - E-Commerce Frontend

Frontend untuk website e-commerce menggunakan Vue 3 + Vite. Terintegrasi dengan backend API dan Midtrans Snap untuk payment.

## 🛠 Tech Stack

- **Vue 3** - Progressive JavaScript framework
- **Vite** - Fast build tool & dev server
- **Vue Router** - Client-side routing
- **Axios** - HTTP client
- **Vue Toastification** - Toast notifications

## 📦 Prerequisites

- Node.js `^20.19.0` atau `>=22.12.0`
- Backend API running (http://localhost:5121)

## 🚀 Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Konfigurasi Environment

Buat file `.env.local` di root folder:
```
MIDTRANS_CLIENT_KEY=your-midtrans-client-key
```

Dapatkan `MIDTRANS_CLIENT_KEY` dari https://dashboard.sandbox.midtrans.com

### 3. Run Development Server
```bash
npm run dev
```

Aplikasi berjalan di `http://localhost:5173`

## 🏗 Struktur Folder

```
src/
├── components/     - Reusable Vue components
├── pages/          - Page components
├── views/          - View components
├── router/         - Vue Router configuration
├── App.vue         - Root component
└── main.js         - Entry point
```

## 📝 Environment Variables

| Variable | Deskripsi |
|----------|-----------|
| `MIDTRANS_CLIENT_KEY` | Client key Midtrans (Sandbox) |

## 🔌 API Integration

Axios dikonfigurasi untuk pointing ke backend:
```javascript
const API_URL = import.meta.env.VITE_API_BASE_URL
```

Request otomatis include cookie authentication dari backend.

## 💳 Midtrans Payment

Client key dari `.env.local` digunakan untuk:
- Generate Snap Token (request ke backend `/api/payment/token`)
- Buka Midtrans Snap payment page

## 📦 Build

### Development
```bash
npm run dev
```

### Production Build
```bash
npm run build
```

Output di folder `dist/`

### Preview Build
```bash
npm run preview
```

## 📚 Referensi

- [Vue 3 Documentation](https://vuejs.org/)
- [Vite Documentation](https://vitejs.dev/)
- [Vue Router](https://router.vuejs.org/)
- [Axios](https://axios-http.com/)
- [Midtrans Snap Documentation](https://docs.midtrans.com/en/snap/overview)