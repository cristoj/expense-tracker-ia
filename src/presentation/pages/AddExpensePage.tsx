import { FC, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ExpenseForm } from '../components/features/ExpenseForm';
import { Card } from '../components/ui/Card';
import { useExpenses } from '../../application/hooks/useExpenses';
import { CreateExpenseDTO } from '../../domain/types/Expense.types';

export const AddExpensePage: FC = () => {
  const { t } = useTranslation();
  const { addExpense } = useExpenses();
  const navigate = useNavigate();
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = async (expense: CreateExpenseDTO) => {
    try {
      const createdExpense = await addExpense(expense);
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
      }, 3000);
      return { id: createdExpense.id };
    } catch (error) {
      console.error('Failed to add expense:', error);
      throw error;
    }
  };

  const handleCancel = () => {
    navigate('/expenses');
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">{t('addExpense.title')}</h2>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          {t('addExpense.subtitle')}
        </p>
      </div>

      {showSuccess && (
        <div className="mb-6 p-4 bg-green-100 dark:bg-green-900/30 border border-green-400 dark:border-green-700 text-green-800 dark:text-green-200 rounded-lg flex items-center gap-2">
          <svg
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span>{t('addExpense.successMessage')}</span>
        </div>
      )}

      <div className="max-w-2xl">
        <Card>
          <ExpenseForm onSubmit={handleSubmit} onCancel={handleCancel} />
        </Card>
      </div>
    </div>
  );
};
