export type ExpenseCategory =
  | 'Food'
  | 'Transportation'
  | 'Entertainment'
  | 'Shopping'
  | 'Bills'
  | 'Other';

export interface ExpenseData {
  id: string;
  date: string;
  amount: number;
  category: ExpenseCategory;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateExpenseDTO {
  date: string;
  amount: number;
  category: ExpenseCategory;
  description: string;
}

export interface UpdateExpenseDTO {
  id: string;
  date?: string;
  amount?: number;
  category?: ExpenseCategory;
  description?: string;
}

export interface ExpenseFilters {
  category?: ExpenseCategory;
  startDate?: string;
  endDate?: string;
  searchTerm?: string;
}

export interface ExpenseSummary {
  total: number;
  monthly: number;
  byCategory: Record<ExpenseCategory, number>;
  count: number;
}
