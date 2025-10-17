# Expense Tracker AI

A modern, professional expense tracking web application built with React, TypeScript, and SQLite (browser-based). Track your personal finances with an intuitive interface, detailed analytics, and powerful filtering capabilities.

## Features

### Core Functionality
- **Add Expenses**: Record expenses with date, amount, category, and description
- **View & Manage**: See all expenses in a clean, organized list
- **Edit & Delete**: Modify or remove existing expenses with confirmation
- **Search & Filter**: Find expenses by description, category, or date range
- **Data Persistence**: All data stored in browser using SQLite (sql.js)

### Analytics Dashboard
- **Summary Cards**: View total spending, monthly spending, and expense count
- **Visual Charts**:
  - Pie chart showing spending distribution by category
  - Bar chart for category breakdown
- **Top Categories**: See your highest spending categories with progress bars

### Categories
- Food
- Transportation
- Entertainment
- Shopping
- Bills
- Other

### Additional Features
- **Dark/Light Mode**: Toggle between themes with persistent preferences
- **CSV Export**: Export all expenses to CSV format
- **Form Validation**: Ensures data integrity with real-time validation
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Loading States**: Clear feedback during data operations
- **Error Handling**: User-friendly error messages

## Technology Stack

### Frontend
- **React 18**: Modern UI library with hooks
- **TypeScript**: Type-safe development
- **Vite**: Fast build tool and dev server
- **React Router**: SPA navigation
- **Tailwind CSS**: Utility-first styling

### Data & State
- **SQL.js**: SQLite compiled to WebAssembly for browser use
- **localStorage**: Automatic database persistence
- **Custom Hooks**: Reusable state logic

### Architecture
- **Domain-Driven Design (DDD)**: Clean separation of concerns
- **Repository Pattern**: Abstract data access layer
- **Entity Models**: Type-safe domain entities

### Visualization
- **Recharts**: Beautiful, responsive charts
- **date-fns**: Date manipulation and formatting

## Project Structure

```
src/
├── domain/                    # Business logic & entities
│   ├── entities/
│   │   └── Expense.ts        # Expense entity with validation
│   ├── repositories/
│   │   └── IExpenseRepository.ts  # Repository interface
│   └── types/
│       └── Expense.types.ts  # Type definitions
│
├── infrastructure/           # External concerns
│   ├── database/
│   │   └── DatabaseService.ts    # SQLite connection
│   └── repositories/
│       └── SQLiteExpenseRepository.ts  # Repository implementation
│
├── application/             # Use cases & hooks
│   └── hooks/
│       ├── useExpenses.ts   # Expense management hook
│       └── useTheme.ts      # Theme management hook
│
└── presentation/            # UI components
    ├── components/
    │   ├── ui/              # Reusable UI components
    │   │   ├── Button.tsx
    │   │   ├── Input.tsx
    │   │   ├── Select.tsx
    │   │   ├── Card.tsx
    │   │   └── Modal.tsx
    │   └── features/        # Feature-specific components
    │       ├── ExpenseForm.tsx
    │       ├── ExpenseList.tsx
    │       └── Dashboard.tsx
    ├── layouts/
    │   └── MainLayout.tsx   # Main app layout
    └── pages/               # Page components
        ├── DashboardPage.tsx
        ├── ExpensesPage.tsx
        └── AddExpensePage.tsx
```

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Clone the repository (if applicable) or navigate to the project directory:
```bash
cd expense-tracker-ai
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and visit:
```
http://localhost:5173
```

### Building for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

## Usage Guide

### Adding an Expense

1. Click "Add Expense" in the navigation
2. Fill in the form:
   - **Date**: Select the expense date (cannot be in the future)
   - **Amount**: Enter the amount (must be greater than 0)
   - **Category**: Choose from the dropdown
   - **Description**: Provide a description
3. Click "Add Expense" button
4. You'll see a success message

### Viewing Expenses

1. Click "All Expenses" in the navigation
2. Use filters to narrow down expenses:
   - Search by description
   - Filter by category
   - Filter by date range
3. Click "Apply Date Filter" after selecting dates
4. Click "Clear Filters" to reset

### Editing an Expense

1. In the expenses list, click the edit icon (pencil)
2. Modify the fields in the modal
3. Click "Update Expense"

### Deleting an Expense

1. In the expenses list, click the delete icon (trash)
2. Click again to confirm deletion (button turns red)

### Exporting Data

1. Click "Export CSV" in the header
2. A CSV file will be downloaded with all your expenses

### Changing Theme

1. Click the sun/moon icon in the header
2. Theme preference is saved automatically

## Data Persistence

This application uses **SQL.js with localStorage** for database persistence in the browser:

### How It Works
- **SQL.js**: Full SQLite database engine compiled to WebAssembly
- **In-Memory Database**: SQLite runs in browser memory for fast operations
- **localStorage Sync**: Database is automatically exported to localStorage after every change
- **Auto-Load**: On app load, the database is restored from localStorage

### Technical Details
1. The app initializes SQL.js when it first loads
2. Checks localStorage for existing database data
3. If found, loads the saved database into memory
4. All SQL queries (SELECT, INSERT, UPDATE, DELETE) work natively
5. After each write operation, the database is exported and saved to localStorage
6. Data persists across browser sessions

### Why This Approach?
- ✅ **Full SQL Support**: Real SQLite with all features (joins, indexes, transactions)
- ✅ **Universal Compatibility**: Works in all browsers without special configuration
- ✅ **Simple Architecture**: No need for Web Workers or CORS headers
- ✅ **Reliable**: localStorage is supported everywhere
- ⚠️ **Storage Limit**: localStorage typically has 5-10MB limit (sufficient for expense tracking)

### To Reset Data
Data is stored in localStorage:
1. Open Chrome DevTools → Application → Storage → Local Storage
2. Find the key `expenseTrackerDB`
3. Delete it, or
4. Clear all site data for the application

## Browser Compatibility

- **Chrome/Edge**: ✅ Full support
- **Firefox**: ✅ Full support
- **Safari**: ✅ Full support
- **Mobile browsers**: ✅ Supported on all modern mobile browsers
- **Requirements**: localStorage + WebAssembly (available in all modern browsers)

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Lint code (if configured)

### Key Custom Hooks

#### useExpenses
Manages all expense-related operations:
```typescript
const {
  expenses,        // Current expenses list
  loading,         // Loading state
  error,          // Error state
  addExpense,     // Add new expense
  updateExpense,  // Update existing expense
  deleteExpense,  // Delete expense
  filterExpenses, // Filter expenses
  getSummary,     // Get analytics summary
  exportToCSV     // Export to CSV
} = useExpenses();
```

#### useTheme
Manages theme state:
```typescript
const { theme, toggleTheme } = useTheme();
```

## Troubleshooting

### Database initialization fails
- Check browser console for SQL.js WASM errors
- Ensure localStorage is enabled in your browser
- Try clearing site data and refreshing
- Check that `sql-wasm.wasm` file is loading correctly (look for 404 errors in console)
- Verify you're using a modern browser with WebAssembly support

### Expenses not saving
- Check browser console for errors
- Verify localStorage is enabled (not in private/incognito mode - some browsers restrict localStorage)
- Check if you've exceeded the ~5-10MB localStorage limit (unlikely for expense data)
- Look for "Database loaded from localStorage" or "New database created" message in console
- Try clearing localStorage and starting fresh

### Charts not displaying
- Ensure you have expenses in different categories
- Check that amounts are valid numbers

## Future Enhancements

Potential features for future versions:
- Budget tracking and alerts
- Recurring expenses
- Multiple currencies
- Data sync across devices
- Import from CSV/Excel
- Custom categories
- Receipt attachments
- Multi-user support
- Advanced analytics (trends, predictions)

## License

This project is open source and available under the MIT License.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

For issues, questions, or suggestions, please open an issue in the repository.

---

Built with ❤️ using React, TypeScript, and modern web technologies.
