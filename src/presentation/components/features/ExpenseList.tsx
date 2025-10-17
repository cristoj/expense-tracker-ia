import { FC, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Expense } from '../../../domain/entities/Expense';
import { ExpenseCategory } from '../../../domain/types/Expense.types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { format } from 'date-fns';
import { getCategoryTranslationKey } from '../../../utils/categoryTranslation';

interface ExpenseListProps {
  expenses: Expense[];
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
  onSearch: (term: string) => void;
  onFilterCategory: (category: ExpenseCategory | '') => void;
  onFilterDateRange: (start: string, end: string) => void;
}

const getCategoryIcon = (category: ExpenseCategory): string => {
  const icons: Record<ExpenseCategory, string> = {
    Food: '🍔',
    Transportation: '🚗',
    Entertainment: '🎬',
    Shopping: '🛍️',
    Bills: '📄',
    Other: '💰',
  };
  return icons[category];
};

const getCategoryColor = (category: ExpenseCategory): string => {
  const colors: Record<ExpenseCategory, string> = {
    Food: 'bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200',
    Transportation: 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200',
    Entertainment: 'bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200',
    Shopping: 'bg-pink-100 dark:bg-pink-900 text-pink-800 dark:text-pink-200',
    Bills: 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200',
    Other: 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200',
  };
  return colors[category];
};

export const ExpenseList: FC<ExpenseListProps> = ({
  expenses,
  onEdit,
  onDelete,
  onSearch,
  onFilterCategory,
  onFilterDateRange,
}) => {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory | ''>('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    onSearch(value);
  };

  const handleCategoryFilter = (value: ExpenseCategory | '') => {
    setSelectedCategory(value);
    onFilterCategory(value);
  };

  const handleDateRangeFilter = () => {
    onFilterDateRange(startDate, endDate);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setStartDate('');
    setEndDate('');
    onSearch('');
    onFilterCategory('');
    onFilterDateRange('', '');
  };

  const handleDelete = async (id: string) => {
    if (deleteConfirm === id) {
      await onDelete(id);
      setDeleteConfirm(null);
    } else {
      setDeleteConfirm(id);
      setTimeout(() => setDeleteConfirm(null), 3000);
    }
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Input
          type="text"
          placeholder={t('expenses.searchPlaceholder')}
          value={searchTerm}
          onChange={(e) => handleSearch(e.target.value)}
        />

        <Select
          value={selectedCategory}
          onChange={(e) => handleCategoryFilter(e.target.value as ExpenseCategory | '')}
        >
          <option value="">{t('expenses.allCategories')}</option>
          <option value="Food">{t(getCategoryTranslationKey('Food'))}</option>
          <option value="Transportation">{t(getCategoryTranslationKey('Transportation'))}</option>
          <option value="Entertainment">{t(getCategoryTranslationKey('Entertainment'))}</option>
          <option value="Shopping">{t(getCategoryTranslationKey('Shopping'))}</option>
          <option value="Bills">{t(getCategoryTranslationKey('Bills'))}</option>
          <option value="Other">{t(getCategoryTranslationKey('Other'))}</option>
        </Select>

        <Input
          type="date"
          placeholder={t('expenses.startDate')}
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
        />

        <Input
          type="date"
          placeholder={t('expenses.endDate')}
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
        />
      </div>

      <div className="flex gap-2">
        <Button variant="secondary" size="sm" onClick={handleDateRangeFilter}>
          {t('expenses.applyDateFilter')}
        </Button>
        <Button variant="ghost" size="sm" onClick={handleClearFilters}>
          {t('expenses.clearFilters')}
        </Button>
      </div>

      {/* Expense List */}
      <div className="space-y-3">
        {expenses.length === 0 ? (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            <p className="text-lg">{t('expenses.noExpenses')}</p>
            <p className="text-sm mt-2">{t('expenses.addFirstExpense')}</p>
          </div>
        ) : (
          expenses.map((expense) => (
            <div
              key={expense.id}
              className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex gap-3 flex-1">
                  <span className="text-2xl">{getCategoryIcon(expense.category)}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                        {expense.description}
                      </h3>
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${getCategoryColor(
                          expense.category
                        )}`}
                      >
                        {t(getCategoryTranslationKey(expense.category))}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {format(new Date(expense.date), 'MMM dd, yyyy')}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="text-right">
                    <p className="text-xl font-bold text-gray-900 dark:text-gray-100">
                      ${expense.amount.toFixed(2)}
                    </p>
                  </div>

                  <div className="flex gap-1">
                    <button
                      onClick={() => onEdit(expense)}
                      className="p-2 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
                      title={t('expenses.editTooltip')}
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                        />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDelete(expense.id)}
                      className={`p-2 rounded-lg transition-colors ${
                        deleteConfirm === expense.id
                          ? 'bg-red-600 text-white'
                          : 'text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20'
                      }`}
                      title={deleteConfirm === expense.id ? t('expenses.confirmDelete') : t('expenses.deleteTooltip')}
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
