# BudgetTracker — Frontend

A construction project management and expense tracking web app. Track budgets, expenses, workers, and payroll across multiple construction projects — built as a full-stack portfolio project.

**Live demo:** [budget-tracker-frontend.vercel.app](https://budget-tracker-frontend.vercel.app) *(requires backend to be running)*

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 + Vite |
| Routing | React Router v6 |
| HTTP client | Axios |
| Charts | Recharts |
| PDF export | jsPDF + jspdf-autotable |
| Styling | Inline styles + CSS custom properties |
| Auth | JWT (stored in localStorage) |
| Deployment | Vercel (`main` branch) |

---

## Features

- **Project management** — Create and track construction projects with status, dates, location, and optional budget
- **Budget vs Actual** — Visual progress bar showing spend against budget with over-budget warnings
- **Expense tracking** — Log materials, equipment, and miscellaneous costs by category
- **Payroll** — Record worker pay periods with daily rate snapshots
- **Workers** — Register workers with roles and daily rates
- **Analytics** — Monthly spending trends, per-project breakdown, category distribution, top earners
- **Export** — Download per-project PDF reports and CSV files
- **Auth** — Register/login with JWT; all data scoped to the authenticated user

---

## Getting Started

### Prerequisites

- Node.js 18+
- The [BudgetTracker API](https://github.com/sdalipio/budget-tracker-api) running locally

### Installation

```bash
git clone https://github.com/sdalipio/budget-tracker-frontend.git
cd budget-tracker-frontend
npm install
```

### Environment Setup

Create a `.env.local` file in the project root:

```env
VITE_API_URL=https://localhost:7061/api
```

> Check `launchSettings.json` in the API project if your backend runs on a different port.

### Run

```bash
npm run dev
```

App runs at `http://localhost:5173`.

### Other Commands

```bash
npm run build    # Production build → /dist
npm run preview  # Preview production build
npm run lint     # ESLint
```

---

## Project Structure

```
src/
├── api/
│   └── axiosInstance.js       # Axios instance with JWT interceptor
├── context/
│   └── AuthContext.jsx        # Auth state (login, logout, currentUser)
├── components/
│   └── layout/
│       └── AppLayout.jsx      # Sidebar + top bar shell
├── pages/                     # One file per route
│   ├── LoginPage.jsx
│   ├── RegisterPage.jsx
│   ├── DashboardPage.jsx
│   ├── ProjectDetailPage.jsx
│   ├── WorkersPage.jsx
│   ├── ExpensesPage.jsx
│   ├── AnalyticsPage.jsx
│   └── SettingsPage.jsx
├── services/
│   └── apiService.js          # All API call functions (single source of truth)
└── utils/
    ├── formatters.js          # Currency, date, and color helpers
    └── exportReport.js        # PDF and CSV export logic
```

---

## Branch Strategy

| Branch | Purpose |
|---|---|
| `main` | Production — auto-deploys to Vercel. Do not push directly. |
| `feature/api-integration` | Active development branch |

---

## Related

- **Backend API:** [budget-tracker-api](https://github.com/sdalipio/budget-tracker-api) — ASP.NET Core 8, PostgreSQL
