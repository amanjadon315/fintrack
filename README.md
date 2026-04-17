# 💰 FinTrack — Personal Finance Tracker

> A full-stack MERN application for tracking income, expenses, budgets, and financial goals. Built as a production-grade final-year CSE project.

![FinTrack Banner](https://via.placeholder.com/1200x400/6366f1/ffffff?text=FinTrack+%E2%80%94+Personal+Finance+Tracker)

---

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Database Schema](#database-schema)
- [Deployment](#deployment)
- [Screenshots](#screenshots)

---

## ✨ Features

### Core
- 🔐 **JWT Authentication** — Secure register/login with bcrypt password hashing
- 💳 **Transaction Management** — Add, edit, delete income & expense transactions
- 📊 **Interactive Dashboard** — Real-time charts (bar, area, pie) with Recharts
- 📅 **Budget Planner** — Set monthly limits per category with visual warnings
- 🎯 **Savings Goals** — Create goals with progress bars and deposit tracking
- 📈 **Analytics** — Monthly trends, category breakdown, spending insights

### Advanced
- 💡 **Smart Insights** — AI-style analysis comparing this month vs last month
- 🔁 **Recurring Transactions** — Mark salary, subscriptions as recurring
- 🌙 **Dark Mode** — Fully themed dark/light toggle persisted to user profile
- ⬇ **CSV Export** — Export transaction history to CSV
- 📱 **Responsive Design** — Works on mobile, tablet, and desktop
- 🏷 **Tags & Notes** — Attach tags and notes to every transaction
- 🔍 **Filters & Pagination** — Filter by type, category, date range

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Recharts, react-hot-toast |
| Styling | Pure CSS with CSS Variables, dark mode support |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas with Mongoose ODM |
| Auth | JWT (jsonwebtoken), bcryptjs |
| Deployment | Frontend → Vercel/Netlify, Backend → Render/Railway |

---

## 📁 Project Structure

```
fintrack/
├── backend/
│   ├── controllers/
│   │   ├── authController.js        # Register, login, get-me
│   │   ├── transactionController.js # CRUD + summary aggregation
│   │   ├── budgetController.js      # Budget upsert with live spending
│   │   ├── goalController.js        # Financial goals CRUD
│   │   ├── analyticsController.js   # Charts data + smart insights
│   │   └── profileController.js    # Profile + password update
│   ├── models/
│   │   ├── User.js                  # User schema + bcrypt hooks
│   │   ├── Transaction.js           # Transaction schema + indexes
│   │   ├── Budget.js                # Budget schema (unique per month)
│   │   └── Goal.js                  # Goal schema + virtual progress
│   ├── routes/
│   │   ├── auth.js
│   │   ├── transactions.js
│   │   ├── budgets.js
│   │   ├── goals.js
│   │   ├── analytics.js
│   │   └── profile.js
│   ├── middleware/
│   │   └── auth.js                  # JWT protect middleware
│   ├── .env.example
│   ├── package.json
│   └── server.js                    # Express app entry point
│
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── components/
        │   └── layout/
        │       ├── AppLayout.js     # Main layout wrapper
        │       ├── Sidebar.js       # Navigation sidebar
        │       └── Header.js        # Top header with dark mode
        ├── context/
        │   └── AuthContext.js       # Global auth + user state
        ├── pages/
        │   ├── Login.js
        │   ├── Register.js
        │   ├── Dashboard.js         # Overview + charts
        │   ├── Transactions.js      # List with filters + export
        │   ├── AddTransaction.js    # Add/edit form
        │   ├── Budgets.js           # Budget cards with progress
        │   ├── Goals.js             # Goal cards with deposits
        │   ├── Analytics.js         # Full analytics page
        │   └── Profile.js           # Settings + password change
        ├── services/
        │   └── api.js               # Axios instance + service functions
        ├── App.js
        ├── index.js
        └── index.css                # Global styles + design tokens
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js v18+
- npm or yarn
- MongoDB Atlas account (free tier works)

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/fintrack.git
cd fintrack
```

### 2. Set Up the Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` and fill in your values (see [Environment Variables](#environment-variables)).

```bash
npm run dev   # starts on http://localhost:5000
```

### 3. Set Up the Frontend

```bash
cd frontend
npm install
npm start     # starts on http://localhost:3000
```

The app will open automatically at `http://localhost:3000`.

---

## 🔐 Environment Variables

Create `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/fintrack?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

Create `frontend/.env` (optional):

```env
REACT_APP_API_URL=http://localhost:5000/api
```

---

## 📡 API Reference

### Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new user | ❌ |
| POST | `/api/auth/login` | Login & get JWT | ❌ |
| GET | `/api/auth/me` | Get current user | ✅ |

### Transactions

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/transactions` | Get paginated transactions | ✅ |
| POST | `/api/transactions` | Create transaction | ✅ |
| PUT | `/api/transactions/:id` | Update transaction | ✅ |
| DELETE | `/api/transactions/:id` | Delete transaction | ✅ |
| GET | `/api/transactions/summary` | Monthly summary stats | ✅ |

#### Query Parameters for GET `/api/transactions`
```
page=1&limit=20&type=expense&category=Food&startDate=2024-01-01&endDate=2024-01-31
```

### Budgets

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/budgets?month=2024-01` | Get budgets with spending | ✅ |
| POST | `/api/budgets` | Create/update budget | ✅ |
| DELETE | `/api/budgets/:id` | Delete budget | ✅ |

### Goals

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/goals` | Get all goals | ✅ |
| POST | `/api/goals` | Create goal | ✅ |
| PUT | `/api/goals/:id` | Update goal | ✅ |
| DELETE | `/api/goals/:id` | Delete goal | ✅ |

### Analytics

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/analytics/monthly` | 6-month income/expense trend | ✅ |
| GET | `/api/analytics/category?month=2024-01` | Category breakdown | ✅ |
| GET | `/api/analytics/daily?month=2024-01` | Daily spending | ✅ |
| GET | `/api/analytics/insights` | Smart insights | ✅ |

### Profile

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| PUT | `/api/profile` | Update profile | ✅ |
| PUT | `/api/profile/password` | Change password | ✅ |

---

## 🗄 Database Schema

### User
```js
{
  name: String,         // required
  email: String,        // unique, required
  password: String,     // hashed, select: false
  currency: String,     // default: 'INR'
  darkMode: Boolean,    // default: false
  createdAt: Date
}
```

### Transaction
```js
{
  userId: ObjectId,     // ref: User
  type: 'income' | 'expense',
  amount: Number,       // > 0
  category: String,     // enum of 18 categories
  date: Date,
  note: String,
  paymentMethod: String,
  isRecurring: Boolean,
  recurringFrequency: 'daily' | 'weekly' | 'monthly' | 'yearly',
  recurringEndDate: Date,
  tags: [String]
}
```

### Budget
```js
{
  userId: ObjectId,
  category: String,     // expense category
  limit: Number,
  month: String,        // 'YYYY-MM' format
  alertSent: Boolean    // for notifications
  // unique index: userId + category + month
}
```

### Goal
```js
{
  userId: ObjectId,
  title: String,
  description: String,
  targetAmount: Number,
  savedAmount: Number,
  targetDate: Date,
  category: String,
  status: 'active' | 'completed' | 'paused',
  color: String,
  icon: String,
  // virtual: progressPercentage
}
```

---

## 🌍 Deployment

### Backend → Render

1. Push your code to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your repo, set root directory to `backend`
4. Build command: `npm install`
5. Start command: `node server.js`
6. Add environment variables in the Render dashboard

### Frontend → Vercel

1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your repo, set root directory to `frontend`
3. Add env variable: `REACT_APP_API_URL=https://your-backend.onrender.com/api`
4. Deploy!

---

## 🎨 Design System

The app uses a custom CSS variable-based design system:

```css
/* Key design tokens */
--accent-primary: #6366f1    /* Indigo */
--accent-success: #10b981    /* Green */
--accent-danger:  #ef4444    /* Red */
--accent-warning: #f59e0b    /* Amber */
--font-display:   'Space Grotesk'
--font-body:      'DM Sans'
```

Dark mode is applied via `[data-theme="dark"]` on the `<html>` element.

---

## 👥 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit changes: `git commit -m 'Add my feature'`
4. Push: `git push origin feature/my-feature`
5. Open a Pull Request

---

## 📄 License

MIT License — free to use for academic and personal projects.

---

## 🙏 Acknowledgements

- [Recharts](https://recharts.org) — React charting library
- [React Hot Toast](https://react-hot-toast.com) — Toast notifications
- [date-fns](https://date-fns.org) — Date utilities
- [Mongoose](https://mongoosejs.com) — MongoDB ODM

---

*Built with ❤️ as a Final Year CSE Project*
