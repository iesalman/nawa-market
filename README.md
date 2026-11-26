# Nawa Market — Full-Stack Bilingual E-Commerce & Admin Dashboard

[![Angular](https://img.shields.io/badge/Angular-21-DD0031?style=for-the-badge&logo=angular&logoColor=white)](https://angular.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)

A modern, bilingual (**Arabic / English** with automatic **RTL / LTR** layout switching) full-stack e-commerce storefront and manager dashboard built with **Angular 21**, **Node.js / Express 5**, and **MongoDB**.

---

## ✨ Features

### Public Storefront (`/`)
- Browse products with category filtering and search.
- Item details view, favorites list, and shopping cart persisted in `localStorage`.
- Phone-based checkout with delivery details and order notes.
- Bilingual **Arabic / English** UI with automatic **RTL / LTR** direction switching saved in browser preferences.

### Manager Dashboard (`/admin/login`)
- JWT-protected manager authentication (`bcryptjs` password hashing).
- Full CRUD management for **Categories**, **Items**, and **Stock Quantities** (stock counts are restricted to manager endpoints).
- Order management workflow (`opened` / `closed`).
- Image uploads powered by `Multer`.

---

## 📁 Project Structure

```text
shop-management/
├── backend/              # Node.js + Express 5 + Mongoose REST API
│   ├── src/
│   │   ├── models/       # User, Category, Item, Order schemas
│   │   └── seed.js       # Database seeder for manager & sample catalog
│   ├── .env.example      # Environment variable template
│   └── server.js         # API entrypoint
└── shop-frontend/        # Angular 21 standalone SPA
    └── src/
```

---

## 🚀 Getting Started

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env    # Configure MongoDB URI, JWT & Stripe test keys
npm run seed            # Creates default manager + sample categories/items
npm run dev             # Starts API at http://localhost:3000
```
- **Default manager login** (configured in `.env`): `manager@shop.com` / `Manager@123`

### 2. Frontend Setup
```bash
cd shop-frontend
npm install
npm start               # Starts Angular app at http://localhost:4200
```

---

## 📡 API Summary

| Access | Endpoints |
|---|---|
| **Public** | `GET /api/categories`, `GET /api/items`, `GET /api/items/:id`, `POST /api/items/by-ids`, `POST /api/orders` |
| **Manager (JWT)** | `POST /api/auth/login`, `/api/admin/categories`, `/api/admin/items`, `/api/admin/orders` |

---

**Author:** Eyad Seleman
