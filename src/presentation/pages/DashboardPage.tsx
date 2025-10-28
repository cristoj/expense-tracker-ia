import { FC, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Dashboard } from '../components/features/Dashboard';
import { DashboardFilters } from '../components/features/DashboardFilters';
import { ExpenseFilters, ExpenseSummary } from '../../domain/types/Expense.types';
import { useExpenses } from '../../application/hooks/useExpenses';

export const DashboardPage: FC = () => {
  const { t } = useTranslation();
  const { getSummary, loading } = useExpenses();
  const [summary, setSummary] = useState<ExpenseSummary>({
    total: 0,
    monthly: 0,
    byCategory: {
      Food: 0,
      Transportation: 0,
      Entertainment: 0,
      Shopping: 0,
      Bills: 0,
      Other: 0,
    },
    count: 0,
  });
  const [currentFilters, setCurrentFilters] = useState<ExpenseFilters | undefined>(undefined);
  const [isFiltered, setIsFiltered] = useState(false);

  const loadSummary = async (filters?: ExpenseFilters) => {
    try {
      const data = await getSummary(filters);
      setSummary(data);
    } catch (error) {
      console.error('Failed to load summary:', error);
    }
  };

  useEffect(() => {
    if (!loading) {
      loadSummary(currentFilters);
    }
  }, [getSummary, loading, currentFilters]);

  const handleApplyFilters = (filters: ExpenseFilters) => {
    const hasFilters = !!(filters.startDate || filters.endDate || filters.category);
    setIsFiltered(hasFilters);
    setCurrentFilters(hasFilters ? filters : undefined);
  };

  const handleClearFilters = () => {
    setIsFiltered(false);
    setCurrentFilters(undefined);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">{t('dashboard.title')}</h2>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          {t('dashboard.subtitle')}
        </p>
      </div>

      <div className="mb-6">
        <DashboardFilters
          onApplyFilters={handleApplyFilters}
          onClearFilters={handleClearFilters}
          isFiltered={isFiltered}
        />
      </div>

      <Dashboard summary={summary} />
    </div>
  );
};
