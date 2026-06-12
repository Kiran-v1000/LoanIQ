# LoanIQ — AI-Powered Loan & EMI Calculator Platform

Fullstack fintech demo: React (Vite + Tailwind) + Express + PostgreSQL + Claude AI advisor.

## Setup

### 1. Database
Create the database, then initialize the schema (also seeds 4 loan plans):
```powershell
psql -U postgres -c "CREATE DATABASE loaniq;"
cd server
copy .env.example .env   # edit DATABASE_URL, JWT_SECRET, ANTHROPIC_API_KEY
npm install
npm run db:init
```

### 2. Backend (port 5000)
```powershell
cd server
npm run dev
```

### 3. Frontend (port 5173, proxies /api to 5000)
```powershell
cd client
npm install
npm run dev
```

## Features
- **EMI Calculator** — sliders for principal/rate/tenure, real-time EMI, pie + line charts, amortization table
- **Loan Comparison** — up to 3 plans side by side with bar chart
- **History** — saved calculations per user (JWT auth)
- **AI Advisor** — Claude Fable 5 answers loan questions with your calculation as context

## API
| Method | Route | Auth |
|--------|-------|------|
| POST | /api/auth/register | – |
| POST | /api/auth/login | – |
| POST | /api/loan/calculate | – |
| GET  | /api/loan/plans | – |
| POST | /api/loan/save | JWT |
| GET  | /api/loan/history | JWT |
| POST | /api/ai/advice | JWT |
