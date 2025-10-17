import { FC, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { ExpenseList } from '../components/features/ExpenseList';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Button } from '../components/ui/Button';
import { useExpenses } from '../../application/hooks/useExpenses';
import { Expense } from '../../domain/entities/Expense';
import { ExpenseCategory, ExpenseFilters } from '../../domain/types/Expense.types';
import { getCategoryTranslationKey } from '../../utils/categoryTranslation';

export const ExpensesPage: FC = () => {
  const { t } = useTranslation();
  const { expenses, loading, updateExpense, deleteExpense, filterExpenses, loadExpenses } = useExpenses();
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [filters, setFilters] = useState<ExpenseFilters>({});

  const [editForm, setEditForm] = useState({
    date: '',
    amount: 0,
    category: 'Other' as ExpenseCategory,
    description: '',
  });

  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense);
    setEditForm({
      date: expense.date,
      amount: expense.amount,
      category: expense.category,
      description: expense.description,
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExpense) return;

    try {
      await updateExpense({
        id: editingExpense.id,
        ...editForm,
      });
      setIsEditModalOpen(false);
      setEditingExpense(null);
    } catch (error) {
      console.error('Failed to update expense:', error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteExpense(id);
    } catch (error) {
      console.error('Failed to delete expense:', error);
    }
  };

  const handleSearch = useCallback(
    (searchTerm: string) => {
      const newFilters = { ...filters, searchTerm: searchTerm || undefined };
      setFilters(newFilters);

      // Check if there are any active filters
      const hasActiveFilters = newFilters.searchTerm || newFilters.category || newFilters.startDate || newFilters.endDate;

      if (hasActiveFilters) {
        filterExpenses(newFilters);
      } else {
        loadExpenses();
      }
    },
    [filters, filterExpenses, loadExpenses]
  );

  const handleFilterCategory = useCallback(
    (category: ExpenseCategory | '') => {
      const newFilters = { ...filters, category: category || undefined };
      setFilters(newFilters);

      // Check if there are any active filters
      const hasActiveFilters = newFilters.searchTerm || newFilters.category || newFilters.startDate || newFilters.endDate;

      if (hasActiveFilters) {
        filterExpenses(newFilters);
      } else {
        loadExpenses();
      }
    },
    [filters, filterExpenses, loadExpenses]
  );

  const handleFilterDateRange = useCallback(
    (startDate: string, endDate: string) => {
      const newFilters = {
        ...filters,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      };
      setFilters(newFilters);

      // Check if there are any active filters
      const hasActiveFilters = newFilters.searchTerm || newFilters.category || newFilters.startDate || newFilters.endDate;

      if (hasActiveFilters) {
        filterExpenses(newFilters);
      } else {
        loadExpenses();
      }
    },
    [filters, filterExpenses, loadExpenses]
  );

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
        <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">{t('expenses.title')}</h2>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          {t('expenses.subtitle')}
        </p>
      </div>

      <ExpenseList
        expenses={expenses}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onSearch={handleSearch}
        onFilterCategory={handleFilterCategory}
        onFilterDateRange={handleFilterDateRange}
      />

      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title={t('editExpense.title')}
      >
        <form onSubmit={handleUpdateSubmit} className="space-y-4">
          <Input
            type="date"
            label={t('addExpense.date')}
            value={editForm.date}
            onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
            max={new Date().toISOString().split('T')[0]}
          />

          <Input
            type="number"
            label={t('addExpense.amount')}
            value={editForm.amount}
            onChange={(e) => setEditForm({ ...editForm, amount: parseFloat(e.target.value) || 0 })}
            min="0"
            step="0.01"
          />

          <Select
            label={t('addExpense.category')}
            value={editForm.category}
            onChange={(e) => setEditForm({ ...editForm, category: e.target.value as ExpenseCategory })}
          >
            <option value="Food">{t(getCategoryTranslationKey('Food'))}</option>
            <option value="Transportation">{t(getCategoryTranslationKey('Transportation'))}</option>
            <option value="Entertainment">{t(getCategoryTranslationKey('Entertainment'))}</option>
            <option value="Shopping">{t(getCategoryTranslationKey('Shopping'))}</option>
            <option value="Bills">{t(getCategoryTranslationKey('Bills'))}</option>
            <option value="Other">{t(getCategoryTranslationKey('Other'))}</option>
          </Select>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {t('addExpense.description')}
            </label>
            <textarea
              value={editForm.description}
              onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              className="px-3 py-2 rounded-lg border min-h-[100px] bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1">
              {t('editExpense.updateButton')}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsEditModalOpen(false)}
            >
              {t('common.cancel')}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
