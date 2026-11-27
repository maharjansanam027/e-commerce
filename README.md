# Souq.ae – UAE E-Commerce Storefront + Admin Panel
Noon-style marketplace built with React, Vite, Tailwind, React Router, Framer Motion and Recharts. Prices in AED, English/Arabic (RTL), dark mode.

## Features
- Customer: hero banners, categories, featured/best sellers, flash-sale countdown, search + filters + sorting, product gallery zoom with color/size selection, wishlist, cart with coupons (WELCOME10 = 10%, UAE50 = AED 50) and free delivery over AED 200, checkout (Dubai/Abu Dhabi/Sharjah; Card/COD/Apple Pay UI), confetti success page, login/signup, order tracking.
- Admin (`/admin`): revenue/orders/users stats, 7-day sales chart, low-stock alerts, product CRUD (duplicate, delete confirm, image upload, pagination), order status updates (reflect instantly for customers), categories, users (block/make admin), coupons, banners, settings.
- State lives in React Context and persists in localStorage, so admin changes show on the storefront with no refresh.

## Demo logins
Admin: admin@shop.ae / Admin123 · Customer: user@shop.ae / User1234

## Run
```
npm install
npm run dev     # http://localhost:5173
```
## Architecture
React SPA + Express REST API (JWT, bcrypt, role-based access) + MongoDB Atlas. The API runs as a Vercel serverless function (`/api/index.js`), so frontend and backend deploy together. Admin catalog edits are saved to MongoDB and appear for all visitors (customers refresh data every 10s); orders and status changes sync through the API (every 8s). If the API/DB is unavailable the app falls back to localStorage demo mode.

## Run locally
```
npm install
cp .env.example .env        # add your MongoDB URI + JWT secret
npm run dev:api             # API on :5000
npm run dev                 # site on :5173 (proxies /api)
```
## Deploy on Vercel
1. Create a free MongoDB Atlas cluster; Network Access → allow 0.0.0.0/0; copy the connection string.
2. Push to GitHub, import the repo in Vercel (Vite preset).
3. Add env vars `MONGODB_URI` and `JWT_SECRET`, then deploy. Admin and demo accounts are created automatically on first request.
