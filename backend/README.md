# Jagan Store — Backend API

Node.js + Express + MongoDB Atlas REST API for the Jagan Store luxury electronics storefront.

> **Payment Processing:** Strictly excluded (`paymentStatus` is always `NOT_REQUIRED`). Checkout creates automatic demo order confirmations (`CONFIRMED`) with server-side INR pricing and atomic inventory deduction.

---

## 1. Installation

```bash
cd backend
npm install
cp .env.example .env
```

Update `backend/.env` with your MongoDB Atlas URI, a strong `JWT_SECRET`, and initial admin credentials.

---

## 2. Database Setup (MongoDB Atlas) & Seeding

1. Create a free M0 cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and allow network access (`0.0.0.0/0` for Render deployment).
3. Paste the connection string into `MONGODB_URI` in `backend/.env`.
4. Seed the initial admin user, 8 categories, and 24 products (from `frontend/src/data/products.js`):

```bash
npm run seed
```

---

## 3. Running Locally & Testing

```bash
# Development server (auto-reload)
npm run dev

# Production server
npm start

# Automated API tests (uses in-memory MongoDB)
npm test
```

---

## 4. API Documentation

Base URL: `http://localhost:5000/api` (or `https://<your-render-service>.onrender.com/api`)

### Health
- `GET /health` — Service status check

### Authentication (`/auth`)
- `POST /auth/register` — Register customer (`name`, `email`, `phone`, `password`)
- `POST /auth/login` — Login (rate-limited, returns JWT + user)
- `POST /auth/logout` — Logout
- `GET /auth/me` — Get current user *(Bearer token)*
- `PUT /auth/profile` — Update name, phone, or password *(Bearer token)*

### Products & Categories (`/products`, `/categories`)
- `GET /products` — Query params: `q`, `category`, `minPrice`, `maxPrice`, `featured`, `bestSeller`, `newArrival`, `discounted`, `sort` (`popular`, `newest`, `price-asc`, `price-desc`), `page`, `limit`
- `GET /products/:id` — Lookup by Mongo `_id`, `sku` (e.g. `JS-PHN-001`), or `slug`
- `GET /categories` — List active categories
- `GET /categories/:slug` — Get category and its active products

### Shopping Cart (`/cart`) *(Bearer token)*
- `GET /cart` — Get hydrated cart with server totals (INR)
- `POST /cart/items` — Add `{ productId, quantity }`
- `POST /cart/merge` — Merge guest Local Storage cart `{ items: [{ productId, quantity }] }`
- `PUT /cart/items/:productId` — Update quantity (`0` removes item)
- `DELETE /cart/items/:productId` — Remove item
- `DELETE /cart` — Clear cart

### Wishlist (`/wishlist`) *(Bearer token)*
- `GET /wishlist` — List saved products
- `POST /wishlist/toggle` — Toggle `{ productId }`
- `DELETE /wishlist/:productId` — Remove product

### Orders (`/orders`)
- `POST /orders` — Guest or authenticated checkout (`fullName`, `email`, `phone`, `address`, `city`, `state`, `pinCode`, optional `items` & `idempotencyKey`)
- `GET /orders/my-orders` — Customer order history *(Bearer token)*
- `GET /orders/:orderNumber` — Order confirmation receipt

### Contact (`/contacts`)
- `POST /contacts` — Submit concierge inquiry (`name`, `email`, `subject`, `message`)

### Admin Dashboard (`/admin`) *(Bearer token + `role: 'admin'`)*
- `GET /admin/dashboard` — Counts, order status breakdown, low-stock products, recent orders
- `GET /admin/products`, `POST /admin/products`, `PUT /admin/products/:id`, `PATCH /admin/products/:id/stock`, `DELETE /admin/products/:id`, `POST /admin/products/:id/images`
- `GET /admin/categories`, `POST /admin/categories`, `PUT /admin/categories/:id`, `DELETE /admin/categories/:id`
- `GET /admin/customers`, `GET /admin/customers/:id`, `PATCH /admin/customers/:id/status`
- `GET /admin/orders`, `GET /admin/orders/:id`, `PATCH /admin/orders/:id/status`

---

## 5. Deployment (Render + GitHub Pages)

1. Push the repository to GitHub (make sure `backend/.env` is **not** committed).
2. On **Render**, create a new **Web Service** pointing to your repo with:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
3. Add environment variables in Render:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your MongoDB Atlas URI>`
   - `JWT_SECRET=<strong random string>`
   - `CORS_ORIGINS=https://praveen9841.github.io`
   - Optional: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
4. Set `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api` when building the `frontend` for GitHub Pages (e.g., as a GitHub Actions repository variable in `.github/workflows/deploy.yml`).
