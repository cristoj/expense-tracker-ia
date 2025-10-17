import { Expense } from '../entities/Expense';
import { ExpenseFilters, ExpenseSummary } from '../types/Expense.types';

export interface IExpenseRepository {
  findAll(): Promise<Expense[]>;
  findById(id: string): Promise<Expense | null>;
  findByFilters(filters: ExpenseFilters): Promise<Expense[]>;
  save(expense: Expense): Promise<void>;
  update(expense: Expense): Promise<void>;
  delete(id: string): Promise<void>;
  getSummary(filters?: ExpenseFilters): Promise<ExpenseSummary>;
}
