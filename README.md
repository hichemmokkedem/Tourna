# 🟢 Tourna

> A modern urban mobility platform for self-service bike and scooter rentals.

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=flat&logo=node.js&logoColor=white)
![MySQL](https://img.shields.io/badge/Database-MySQL-4479A1?style=flat&logo=mysql&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Style-TailwindCSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![Stripe](https://img.shields.io/badge/Payments-Stripe-635BFF?style=flat&logo=stripe&logoColor=white)

---

## ✨ Features

### 👤 User Side
- Sign up / Login with email or **Google OAuth**
- Password reset via email (Nodemailer)
- Interactive map of stations and available vehicles
- Real-time ride tracking and vehicle unlocking
- **2-minute grace period** — rides returned immediately are free of charge
- Subscription plans: Pay-per-minute, 1h Ticket, 24h Pass, Monthly, Annual
- Secure payments via **Stripe**
- Full ride history and billing in user account

### 🛠️ Admin Panel
- Dashboard with live KPIs (revenue, users, rides, vehicles)
- Vehicle management (classic bikes, e-bikes, scooters)
- Station management (add, edit, enable/disable)
- Reservations and payments overview
- User management with role control
- Vehicle maintenance tracking
- Full **dark mode** support 🌙

---

## 🗂️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS |
| Backend | Node.js + Express |
| Database | MySQL |
| Auth | Sessions + bcrypt + Google OAuth |
| Payments | Stripe |
| Emails | Nodemailer |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MySQL 8+

### 1. Clone the repository
```bash
git clone https://github.com/your-username/Tourna.git
cd Tourna
```

### 2. Set up the database
```bash
cd backend
mysql -u root -p < tourna.sql
node seed.js
```

### 3. Configure environment variables

Create a `.env` file in the `backend/` directory:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=tourna
SESSION_SECRET=your_secret
STRIPE_SECRET_KEY=sk_test_...
GOOGLE_CLIENT_ID=...
EMAIL_USER=...
EMAIL_PASS=...
```

### 4. Start the backend
```bash
cd backend
npm install
npm run dev
```

### 5. Start the frontend
```bash
cd frontend
npm install
npm run dev
```

The app will be available at `http://localhost:5173`

---

## 📁 Project Structure

```
Tourna/
├── backend/
│   ├── controllers/       # Route logic (rides, payments, admin...)
│   ├── routes/            # API routes
│   ├── middleware/        # Auth, session guards
│   ├── config/            # Database connection
│   ├── utils/             # Email helpers
│   ├── seed.js            # Database seeder
│   └── server.js          # Express entry point
│
└── frontend/
    └── src/
        ├── pages/         # All app pages (user + admin)
        ├── components/    # Reusable UI components
        ├── context/       # React context (auth, theme...)
        ├── hooks/         # Custom React hooks
        └── api/           # API call helpers
```

---

## 📸 Main Routes

| Route | Description |
|-------|-------------|
| `/` | Landing page |
| `/stations` | Station map |
| `/vehicules` | Vehicle catalog |
| `/abonnements` | Pricing plans |
| `/mon-compte` | User account & history |
| `/admin` | Admin dashboard |

---

## 📄 License

This project is built for educational purposes.

