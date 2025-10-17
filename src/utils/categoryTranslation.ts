import { ExpenseCategory } from '../domain/types/Expense.types';

export const getCategoryTranslationKey = (category: ExpenseCategory): string => {
  return `categories.${category}`;
};
