import { FC, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ExpenseSummary } from '../../../domain/types/Expense.types';
import { Card } from '../ui/Card';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { getCategoryTranslationKey } from '../../../utils/categoryTranslation';

interface DashboardProps {
  summary: ExpenseSummary;
}

const COLORS = {
  Food: '#f97316',
  Transportation: '#3b82f6',
  Entertainment: '#a855f7',
  Shopping: '#ec4899',
  Bills: '#ef4444',
  Other: '#6b7280',
};

export const Dashboard: FC<DashboardProps> = ({ summary }) => {
  const { t } = useTranslation();
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    const data = Object.entries(summary.byCategory)
      .filter(([_, value]) => value > 0)
      .map(([category, value]) => ({
        name: t(getCategoryTranslationKey(category as any)),
        value: value,
        color: COLORS[category as keyof typeof COLORS],
      }));
    setChartData(data);
  }, [summary, t]);

  const topCategories = Object.entries(summary.byCategory)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{t('dashboard.totalSpent')}</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                ${summary.total.toFixed(2)}
              </p>
            </div>
            <div className="p-3 bg-primary-100 dark:bg-primary-900/30 rounded-full">
              <svg
                className="w-8 h-8 text-primary-600 dark:text-primary-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{t('dashboard.thisMonth')}</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                ${summary.monthly.toFixed(2)}
              </p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-full">
              <svg
                className="w-8 h-8 text-green-600 dark:text-green-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{t('dashboard.totalExpenses')}</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                {summary.count}
              </p>
            </div>
            <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-full">
              <svg
                className="w-8 h-8 text-purple-600 dark:text-purple-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
            </div>
          </div>
        </Card>
      </div>

      {/* Charts */}
      {chartData.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title={t('dashboard.spendingByCategory')}>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }: any) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} />
              </PieChart>
            </ResponsiveContainer>
          </Card>

          <Card title={t('dashboard.categoryBreakdown')}>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
                <XAxis dataKey="name" className="text-gray-600 dark:text-gray-400" />
                <YAxis className="text-gray-600 dark:text-gray-400" />
                <Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} />
                <Bar dataKey="value" fill="#0ea5e9" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>
      )}

      {/* Top Categories */}
      <Card title={t('dashboard.topCategories')}>
        <div className="space-y-4">
          {topCategories.map(([category, amount], index) => (
            <div key={category} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl font-bold text-gray-400 dark:text-gray-600">
                  #{index + 1}
                </span>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-gray-100">{t(getCategoryTranslationKey(category as any))}</p>
                  <div className="w-48 h-2 bg-gray-200 dark:bg-gray-700 rounded-full mt-1">
                    <div
                      className="h-2 rounded-full"
                      style={{
                        width: `${summary.total > 0 ? (amount / summary.total) * 100 : 0}%`,
                        backgroundColor: COLORS[category as keyof typeof COLORS],
                      }}
                    />
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xl font-bold text-gray-900 dark:text-gray-100">
                  ${amount.toFixed(2)}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {summary.total > 0 ? ((amount / summary.total) * 100).toFixed(1) : '0.0'}%
                </p>
              </div>
            </div>
          ))}
          {topCategories.length === 0 && (
            <p className="text-center text-gray-500 dark:text-gray-400 py-8">
              {t('dashboard.noExpenses')}
            </p>
          )}
        </div>
      </Card>
    </div>
  );
};
