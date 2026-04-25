# NexCRM – Multi-Tenant SaaS CRM

A production-ready, multi-tenant SaaS CRM built with Next.js 14, MongoDB, and Razorpay.

## Features
- 🏢 Multi-tenant architecture (company-based isolation)
- 🔐 Role-Based Access Control (Owner / Admin / Member / Viewer)
- 📊 Dashboard with revenue charts
- 👥 Client management (CRUD + search + filter)
- 🧾 Invoice management with line items & GST
- 👤 Team management with role assignment
- 🛡️ Audit logs (who did what)
- 💳 Billing with Razorpay payment integration
- ⚡ Free / Pro / Enterprise subscription plans

## Tech Stack
- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: MongoDB + Mongoose
- **Auth**: JWT (httpOnly cookies)
- **Payments**: Razorpay
- **Charts**: Recharts

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment variables
```bash
cp .env.local
```
Fill in your values:
- `MONGODB_URI` – MongoDB Atlas connection string
- `JWT_SECRET` – Any random 32+ char string
- `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` – From razorpay.com dashboard
- `NEXT_PUBLIC_RAZORPAY_KEY_ID` – Same as RAZORPAY_KEY_ID

### 3. Run development server
```bash
npm run dev
```
Open http://localhost:3000

### 4. Register your first account
Go to `/register`, create an account — you'll be the **Owner** of your workspace.

