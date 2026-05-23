# ThreadKeep

A full-stack tailor shop management web application built with the MERN stack. ThreadKeep helps tailor shop owners manage customers, orders, measurements, workers, and delivery tracking — all in one place.

---

## The Problem

Small tailor shops manage everything manually — paper bill books, verbal worker assignments, and no delivery tracking. This leads to:

- Forgetting to assign cloth to a worker
- Missing delivery dates
- Not knowing which worker has which order
- Losing customer measurement records
- No visibility into pending or overdue orders

ThreadKeep solves all of this with a clean, fast web interface built for daily shop use.

---

## Features

- **Customer Management** — Create customers with contact details and save shirt and trouser measurements
- **Order Management** — Create orders with items, fabric details, pricing, advance payment, and delivery date
- **Order Progress Tracking** — Track every order through: Received → Cutting → Assigned → Stitching → Complete → Delivered
- **Worker Management** — Add workers, assign orders to specific workers, and see each worker's active workload
- **Dashboard** — Live overview of all orders, pending, overdue, unassigned, and today's deliveries
- **Overdue Alerts** — Instant visibility into orders past their delivery date
- **Payment Tracking** — Track total amount, advance paid, and balance due per order
- **Bill Numbers** — Auto-generated bill numbers (BILL-001, BILL-002...) for every order
- **Search & Filters** — Filter orders by status, find customers by name, phone, or email

---

## Tech Stack

### Frontend
- React 18 + Vite
- Tailwind CSS v3
- React Router v6
- Axios

### Backend
- Node.js + Express 4
- MongoDB + Mongoose 8
- JWT Authentication
- bcryptjs

---

## Project Structure

```
threadkeep/
├── client/                   # React frontend
│   ├── src/
│   │   ├── api/              # Axios instance
│   │   ├── context/          # Auth and Toast context
│   │   ├── hooks/            # Custom hooks (useDebounce, useApi)
│   │   ├── utils/            # Helper functions (formatters)
│   │   ├── components/       # Reusable UI components
│   │   └── pages/            # Page components
│   └── .env
│
└── server/                   # Express backend
    ├── config/               # Database connection
    ├── middleware/            # JWT protect middleware
    ├── models/               # Mongoose schemas
    ├── routes/               # API route handlers
    ├── scripts/              # Admin seed script
    └── utils/                # Async handler utility
```

---

## Getting Started

### Prerequisites

- Node.js v20+
- MongoDB Atlas account (free tier works)

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/threadkeep.git
cd threadkeep
```

### 2. Setup the backend

```bash
cd server
npm install
```

Create a `.env` file in the `server/` folder:

```
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secret_key_here
PORT=5000
NODE_ENV=development
```

Seed the admin account (run once only):

```bash
node scripts/createAdmin.js
```

Start the backend server:

```bash
npm run dev
```

### 3. Setup the frontend

```bash
cd client
npm install
```

Create a `.env` file in the `client/` folder:

```
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

### 4. Open the app

Go to `http://localhost:5173` in your browser.

Login with:
- Username: `admin`
- Password: `darzi123`

---

## API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Admin login |
| GET | `/api/dashboard` | Dashboard stats |
| GET | `/api/customers` | All customers |
| POST | `/api/customers` | Create customer |
| GET | `/api/customers/:id` | Customer details + measurements |
| GET | `/api/customers/:id/orders` | Customer order history |
| PUT | `/api/customers/:id` | Update customer / measurements |
| GET | `/api/orders` | All orders (supports filters) |
| POST | `/api/orders` | Create order |
| PUT | `/api/orders/:id/status` | Update order status |
| PUT | `/api/orders/:id/assign` | Assign worker to order |
| GET | `/api/workers` | All active workers |
| POST | `/api/workers` | Add worker |
| PUT | `/api/workers/:id/toggle` | Activate / deactivate worker |

---

## Order Status Flow

Every order moves through this flow in sequence. Steps cannot be skipped.

```
Received → Cutting → Assigned → Stitching → Complete → Delivered
```

---

## Measurement Fields

**Shirt:** Chest, Waist, Stomach, Hips, Shoulder, Sleeve Length, Neck, Shirt Length, Armhole

**Trouser:** Waist, Hips, Thigh, Knee, Mori, Inseam, Leg, Length

All measurements stored in inches.

---

## License

MIT