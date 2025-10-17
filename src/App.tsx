import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { MainLayout } from './presentation/layouts/MainLayout';
import { DashboardPage } from './presentation/pages/DashboardPage';
import { ExpensesPage } from './presentation/pages/ExpensesPage';
import { AddExpensePage } from './presentation/pages/AddExpensePage';
import { useExpenses } from './application/hooks/useExpenses';

function App() {
  const { exportToCSV, error } = useExpenses();

  return (
    <Router>
      <MainLayout onExport={exportToCSV}>
        {error && (
          <div className="mb-6 p-4 bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-700 text-red-800 dark:text-red-200 rounded-lg">
            <p className="font-semibold">Error</p>
            <p className="text-sm">{error}</p>
          </div>
        )}

        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/expenses" element={<ExpensesPage />} />
          <Route path="/add" element={<AddExpensePage />} />
        </Routes>
      </MainLayout>
    </Router>
  );
}

export default App;
