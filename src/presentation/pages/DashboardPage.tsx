import { FC, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Dashboard } from '../components/features/Dashboard';
import { ExpenseSummary } from '../../domain/types/Expense.types';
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

  useEffect(() => {
    const loadSummary = async () => {
      try {
        const data = await getSummary();
        setSummary(data);
      } catch (error) {
        console.error('Failed to load summary:', error);
      }
    };

    if (!loading) {
      loadSummary();
    }
  }, [getSummary, loading]);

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
      <Dashboard summary={summary} />
    </div>
  );
};
