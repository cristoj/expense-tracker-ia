# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Expense Tracker AI is a modern expense tracking web application built with React, TypeScript, and SQLite (browser-based via sql.js). The application uses Domain-Driven Design (DDD) architecture with a clean separation between domain logic, infrastructure, and presentation layers.

### Iportant!!
By now this project is only front-end application, in the future it will have a back-end, but not now. Then the database is in the browser.

## Key Commands

### Development
```bash
npm run dev        # Start development server at http://localhost:5173
npm run build      # Build for production (TypeScript + Vite)
npm run preview    # Preview production build locally
npm run lint       # Run ESLint
```

### Deployment
The application is configured for Vercel deployment with SPA routing via `vercel.json`.

## Architecture

### Domain-Driven Design (DDD)

The codebase follows a strict DDD layered architecture:

```
src/
├── domain/              # Core business logic (framework-agnostic)
│   ├── entities/        # Domain entities with business rules
│   ├── repositories/    # Repository interfaces (abstractions)
│   └── types/           # Type definitions
│
├── infrastructure/      # External concerns & implementations
│   ├── database/        # DatabaseService (SQL.js singleton)
│   └── repositories/    # Repository implementations (SQLiteExpenseRepository)
│
├── application/         # Application services & use cases
│   └── hooks/           # React hooks encapsulating business logic
│
└── presentation/        # UI layer
    ├── components/
    │   ├── ui/          # Reusable UI components (Button, Input, Card, Modal, etc.)
    │   └── features/    # Feature-specific components (ExpenseForm, ExpenseList, Dashboard)
    ├── layouts/         # Layout components
    └── pages/           # Page components
```

### Core Architectural Patterns

1. **Repository Pattern**: Data access is abstracted through the `IExpenseRepository` interface, implemented by `SQLiteExpenseRepository`. All database operations go through this layer.

2. **Entity Pattern**: The `Expense` entity (`src/domain/entities/Expense.ts`) is immutable with factory methods (`create`, `fromData`) and includes validation logic. Updates return new instances.

3. **Singleton Pattern**: `DatabaseService` uses singleton to maintain a single SQLite database instance throughout the app lifecycle.

4. **Custom Hooks as Use Cases**: Business logic is encapsulated in custom hooks (e.g., `useExpenses`) that orchestrate domain entities and repositories.

### Database Architecture

The application uses **SQL.js** (SQLite compiled to WebAssembly) with localStorage persistence:

- **In-memory SQLite**: Full SQL database runs in browser memory for performance
- **Auto-persistence**: Database is exported to localStorage after every write operation via `DatabaseService.saveToLocalStorage()`
- **Auto-load**: On initialization, database is restored from localStorage key `expenseTrackerDB`
- **Schema**: Single `expenses` table with columns: id, date, amount, category, description, createdAt, updatedAt

Key files:
- `src/infrastructure/database/DatabaseService.ts`: Singleton managing SQL.js initialization and localStorage sync
- `public/sql-wasm.wasm`: SQL.js WebAssembly binary (must be in public folder)

**Important**: Always call `DatabaseService.saveToLocalStorage()` after write operations to persist changes.

### Export System Evolution

This project has three export implementations at different stages:

1. **Version 1 (main branch)**: Simple CSV export in `useExpenses` hook
2. **Version 2 (feature-data-export-v2)**: Advanced export with CSV/JSON/PDF formats, filtering, and preview
3. **Version 3 (feature-data-export-v3)**: Cloud-integrated export with OAuth, scheduling, and sharing (UI mockup)

See `EXPORT_VERSIONS.md` and `code-analysis.md` for detailed comparison. **Version 1 is currently deployed.**

## Internationalization (i18n)

The app supports English and Spanish via `react-i18next`:

- **Translation files**: `src/locales/en.json` and `src/locales/es.json`
- **Default language**: Spanish (`es`)
- **Persistence**: Language preference stored in localStorage
- **Category translation**: Special utility at `src/utils/categoryTranslation.ts` handles category names
- **Hook**: `useLanguage` custom hook manages language switching

When adding new UI text, always add translations to both locale files.

## Key Custom Hooks

### `useExpenses` (Primary Hook)
Located at `src/application/hooks/useExpenses.ts`

Manages all expense operations:
- `addExpense(dto)` - Create new expense with validation
- `updateExpense(dto)` - Update existing expense
- `deleteExpense(id)` - Delete expense
- `filterExpenses(filters)` - Filter by date range, category, search term
- `getSummary(filters?)` - Get analytics (total, count, by category)
- `exportToCSV()` - Export all expenses to CSV
- `loadExpenses()` - Refresh expenses from database

**Important**: This hook initializes the database on mount. All operations throw errors that should be caught by UI components.

### `useTheme`
Manages dark/light theme with localStorage persistence.

### `useLanguage`
Manages language switching between English and Spanish.

### `useAdvancedExport` (Version 2)
Advanced export functionality with multiple formats and filtering. Not in main branch.

## Component Guidelines

### UI Components (`src/presentation/components/ui/`)
Reusable, generic components with consistent prop interfaces:
- Accept `className` for style customization via Tailwind
- Use proper TypeScript types for props
- Should be theme-aware (dark mode support)

### Feature Components (`src/presentation/components/features/`)
Business-specific components that consume custom hooks:
- `ExpenseForm`: Handles add/edit with validation
- `ExpenseList`: Displays expenses with edit/delete actions
- `Dashboard`: Analytics with Recharts visualizations
- `AdvancedExportModal`: Multi-format export modal (Version 2 only)

## Data Flow

Typical data flow for operations:

```
User Action (Component)
    ↓
Custom Hook (useExpenses)
    ↓
Domain Entity (Expense.create/update/validate)
    ↓
Repository Interface (IExpenseRepository)
    ↓
Repository Implementation (SQLiteExpenseRepository)
    ↓
Database Service (SQL.js queries)
    ↓
localStorage persistence
```

## Expense Categories

Fixed set of categories (defined in `src/domain/types/Expense.types.ts`):
- Food
- Transportation
- Entertainment
- Shopping
- Bills
- Other

Categories are translated via `categoryTranslation.ts` utility.

## Important Files

### Type Definitions
- `src/domain/types/Expense.types.ts`: Core types including `ExpenseData`, `ExpenseCategory`, `CreateExpenseDTO`, `UpdateExpenseDTO`, `ExpenseFilters`, `ExpenseSummary`

### Entity
- `src/domain/entities/Expense.ts`: Immutable expense entity with validation
  - Use `Expense.create(dto)` for new instances
  - Use `expense.update(updates)` to modify (returns new instance)
  - Use `expense.validate()` before persistence

### Database
- `src/infrastructure/database/DatabaseService.ts`: Singleton database manager
  - Must call `initialize()` before first use
  - Call `saveToLocalStorage()` after writes
  - Use `getDatabase()` to access SQL.js Database instance

### Repository
- `src/infrastructure/repositories/SQLiteExpenseRepository.ts`: Implements `IExpenseRepository`
  - Automatically calls `saveToLocalStorage()` after mutations
  - Uses parameterized queries to prevent SQL injection
  - Returns domain entities, not raw data

## Styling

- **Framework**: Tailwind CSS (utility-first)
- **Theme**: Supports dark and light modes
- **Primary color**: Blue (primary-600, primary-700, etc.)
- **Responsive**: Mobile-first design with responsive breakpoints

Custom theme colors and dark mode classes are configured in `tailwind.config.js`.

## Testing Considerations

When writing tests:
1. Mock `DatabaseService.getInstance()` for unit tests
2. Use `renderHook` from `@testing-library/react-hooks` for custom hooks
3. Mock localStorage for persistence tests
4. Test validation logic in `Expense` entity separately
5. Test repository with in-memory database instances

## Common Pitfalls

1. **Database not initialized**: Always ensure `DatabaseService.initialize()` completes before queries
2. **SQL.js WASM file missing**: `sql-wasm.wasm` must be in `public/` folder and accessible at root URL
3. **Immutable entities**: Never mutate `Expense` instances directly; use `update()` method
4. **localStorage limits**: Browser typically allows 5-10MB; sufficient for expense data but monitor size
5. **Date formats**: Dates stored as ISO strings; use `date-fns` for formatting in UI
6. **Private mode**: localStorage disabled in incognito mode will cause database persistence to fail
7. **Category translation**: Always use `translateCategory()` utility, don't hardcode category names

## Future Features (Documented)

Refer to `README.md` for potential enhancements including:
- Budget tracking
- Recurring expenses
- Multiple currencies
- Cloud sync
- Import from CSV/Excel
- Custom categories
- Receipt attachments

Version 3 export system (in `feature-data-export-v3` branch) demonstrates cloud integration patterns but is a UI mockup requiring backend implementation.
