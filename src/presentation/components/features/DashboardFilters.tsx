import { FC, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ExpenseCategory, ExpenseFilters } from '../../../domain/types/Expense.types';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { getCategoryTranslationKey } from '../../../utils/categoryTranslation';

interface DashboardFiltersProps {
  onApplyFilters: (filters: ExpenseFilters) => void;
  onClearFilters: () => void;
  isFiltered: boolean;
}

const CATEGORIES: ExpenseCategory[] = [
  'Food',
  'Transportation',
  'Entertainment',
  'Shopping',
  'Bills',
  'Other',
];

export const DashboardFilters: FC<DashboardFiltersProps> = ({
  onApplyFilters,
  onClearFilters,
  isFiltered,
}) => {
  const { t } = useTranslation();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory | ''>('');

  const handleApplyFilters = () => {
    const filters: ExpenseFilters = {};

    if (startDate) {
      filters.startDate = startDate;
    }
    if (endDate) {
      filters.endDate = endDate;
    }
    if (selectedCategory) {
      filters.category = selectedCategory;
    }

    onApplyFilters(filters);
  };

  const handleClearFilters = () => {
    setStartDate('');
    setEndDate('');
    setSelectedCategory('');
    onClearFilters();
  };

  return (
    <Card>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {t('dashboard.filters')}
          </h3>
          {isFiltered && (
            <span className="text-sm text-primary-600 dark:text-primary-400">
              {t('dashboard.filterResults')}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Date Range Filters */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              {t('dashboard.from')}
            </label>
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              {t('dashboard.to')}
            </label>
            <Input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full"
            />
          </div>

          {/* Category Filter */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              {t('dashboard.category')}
            </label>
            <Select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as ExpenseCategory | '')}
              className="w-full"
            >
              <option value="">{t('dashboard.allCategories')}</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {t(getCategoryTranslationKey(category))}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-2">
          <Button onClick={handleApplyFilters} variant="primary" className="flex-1">
            {t('dashboard.applyFilters')}
          </Button>
          <Button onClick={handleClearFilters} variant="secondary" className="flex-1">
            {t('dashboard.clearFilters')}
          </Button>
        </div>
      </div>
    </Card>
  );
};
