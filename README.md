# Ink Materials & Stock Management System

A full-stack inventory management system for a printing company to track ink materials, stock levels, and stock changes caused by daily operations.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (React 18)                    │
│  React + TypeScript + Tailwind CSS + React Query          │
│  Port: 5173                                              │
├─────────────────────────────────────────────────────────┤
│                     API Gateway                          │
│  ASP.NET Core 8 Web API + JWT Authentication             │
│  Port: 5000                                              │
├─────────────────────────────────────────────────────────┤
│                   Business Layer                         │
│  Services + Validators + Business Rules                  │
├─────────────────────────────────────────────────────────┤
│                   Data Access Layer                       │
│  Entity Framework Core 8 + Repository Pattern            │
│  SQLite (dev) / SQL Server (prod)                        │
└─────────────────────────────────────────────────────────┘
```

## Tech Stack

### Backend
- **.NET 8** — LTS, latest stable runtime
- **ASP.NET Core Web API** — RESTful API with proper HTTP semantics
- **Entity Framework Core 8** — ORM with code-first migrations
- **SQLite** — Zero-config database for easy evaluation (swappable to SQL Server)
- **FluentValidation** — Declarative request validation
- **Serilog** — Structured logging with console + file sinks
- **JWT Bearer Authentication** — Stateless auth with role-based authorization
- **xUnit + Moq** — Unit and integration testing

### Frontend
- **React 18** with **TypeScript**
- **Vite** — Fast dev server and build tool
- **Tailwind CSS** — Utility-first styling
- **React Query (TanStack Query)** — Server state management with caching
- **React Router v6** — Client-side routing with protected routes
- **React Hook Form** — Performant form handling
- **Lucide Icons** — Clean icon set
- **Recharts** — Stock level visualization

## Getting Started

### Prerequisites
- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js 18+](https://nodejs.org/)

### Backend Setup

```bash
cd backend
dotnet restore
dotnet ef database update --project src
dotnet run --project src
```

The API will start on `http://localhost:5000`.

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The UI will start on `http://localhost:5173`.

### Default Users (Seeded)

| Username | Password | Role |
|----------|----------|------|
| admin | Admin@123 | Admin |
| operator | Operator@123 | Operator |

## API Documentation

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login and receive JWT token |
| GET | `/api/auth/me` | Get current user profile |

### Materials
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/materials` | List all materials (supports search, pagination) | Operator+ |
| GET | `/api/materials/{id}` | Get material by ID | Operator+ |
| POST | `/api/materials` | Create new material | Admin |
| PUT | `/api/materials/{id}` | Update material | Admin |
| DELETE | `/api/materials/{id}` | Soft-delete material | Admin |
| GET | `/api/materials/low-stock` | Get materials below minimum threshold | Operator+ |

### Stock Transactions
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/transactions` | List transactions (filterable) | Operator+ |
| POST | `/api/transactions` | Record stock change | Operator+ |
| GET | `/api/transactions/material/{id}` | Transaction history for material | Operator+ |

## Business Rules

1. **Stock cannot go negative** — Consume transactions are rejected if quantity exceeds current stock.
2. **Minimum stock alerts** — Materials falling below `MinimumRequiredStock` are flagged in the UI and available via `/api/materials/low-stock`.
3. **Transactional integrity** — Stock updates and transaction records are wrapped in a database transaction.
4. **Soft deletes** — Materials with transaction history are soft-deleted (marked inactive) rather than hard-deleted.
5. **Audit trail** — All stock changes are recorded with timestamp and transaction type.
6. **Role-based access** — Admins can manage materials; Operators can view materials and record transactions.

## Architectural Decisions

### Why Repository Pattern?
Abstracts EF Core behind interfaces, enabling unit testing with mocks and future data source changes without touching business logic.

### Why SQLite for Development?
Zero configuration needed for reviewers — no database server installation required. The `DbContext` is configured to swap to SQL Server via a connection string change.

### Why JWT over Session Auth?
Stateless authentication scales better and is the industry standard for SPA + API architectures. Tokens carry role claims for authorization.

### Why React Query?
Eliminates manual loading/error state management, provides automatic cache invalidation, and reduces boilerplate compared to raw `useEffect` + `fetch`.

### Why FluentValidation?
Separates validation logic from controllers, making rules testable and composable. Cleaner than data annotations for complex business rules.

## Assumptions & Notes

1. The system is single-tenant (one printing company).
2. Stock quantities are integers (discrete units like cartridges/bottles, not fractional weights).
3. "Color" on Material is a free-text field (e.g., "Cyan", "PANTONE 185 C") — not restricted to CMYK.
4. Transaction history is append-only — transactions cannot be edited or deleted.
5. The frontend assumes a modern browser (Chrome/Firefox/Edge, last 2 versions).
6. CORS is configured for `localhost:5173` in development.

## Project Structure

```
ink-materials-management/
├── backend/
│   ├── src/
│   │   ├── Controllers/        # API endpoints
│   │   ├── Data/               # DbContext, migrations, seed data
│   │   ├── DTOs/               # Request/response models
│   │   ├── Extensions/         # Service registration extensions
│   │   ├── Middleware/         # Global error handling, request logging
│   │   ├── Models/            # Domain entities
│   │   ├── Repositories/      # Data access abstraction
│   │   ├── Services/          # Business logic
│   │   ├── Validators/        # FluentValidation rules
│   │   └── Program.cs         # App entry point & DI configuration
│   └── tests/
│       └── InkMaterials.Tests/ # xUnit test project
├── frontend/
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   ├── context/           # React context (Auth)
│   │   ├── hooks/             # Custom hooks
│   │   ├── pages/             # Route-level page components
│   │   ├── services/          # API client
│   │   └── types/             # TypeScript interfaces
│   └── ...
└── README.md
```

## Testing

```bash
# Run backend tests
cd backend/tests/InkMaterials.Tests
dotnet test

# Run frontend (if tests added)
cd frontend
npm test
```

## Screenshots

> The UI features a clean, industrial-inspired design reflecting the printing/manufacturing domain — dark sidebar navigation, data tables with inline stock indicators, and modal forms for stock operations.

---

*Built by Ahmed Mustafa — Senior Software Architect*
