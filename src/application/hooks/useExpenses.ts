import { useState, useEffect, useCallback } from 'react';
import { Expense } from '../../domain/entities/Expense';
import { CreateExpenseDTO, ExpenseFilters, ExpenseSummary, UpdateExpenseDTO } from '../../domain/types/Expense.types';
import { SQLiteExpenseRepository } from '../../infrastructure/repositories/SQLiteExpenseRepository';
import { DatabaseService } from '../../infrastructure/database/DatabaseService';

export const useExpenses = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [repository] = useState(() => new SQLiteExpenseRepository());

  const initializeDatabase = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      await DatabaseService.getInstance().initialize();
      await loadExpenses();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initialize database');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadExpenses = useCallback(async () => {
    try {
      const allExpenses = await repository.findAll();
      setExpenses(allExpenses);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load expenses');
      throw err;
    }
  }, [repository]);

  const addExpense = useCallback(
    async (dto: CreateExpenseDTO): Promise<Expense> => {
      try {
        setError(null);
        const expense = Expense.create(dto);
        const validation = expense.validate();

        if (!validation.isValid) {
          throw new Error(validation.errors.join(', '));
        }

        await repository.save(expense);
        await loadExpenses();
        return expense;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to add expense';
        setError(errorMessage);
        throw err;
      }
    },
    [repository, loadExpenses]
  );

  const updateExpense = useCallback(
    async (dto: UpdateExpenseDTO) => {
      try {
        setError(null);
        const existing = await repository.findById(dto.id);

        if (!existing) {
          throw new Error('Expense not found');
        }

        const updated = existing.update(dto);
        const validation = updated.validate();

        if (!validation.isValid) {
          throw new Error(validation.errors.join(', '));
        }

        await repository.update(updated);
        await loadExpenses();
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to update expense';
        setError(errorMessage);
        throw err;
      }
    },
    [repository, loadExpenses]
  );

  const deleteExpense = useCallback(
    async (id: string) => {
      try {
        setError(null);
        await repository.delete(id);
        await loadExpenses();
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to delete expense';
        setError(errorMessage);
        throw err;
      }
    },
    [repository, loadExpenses]
  );

  const filterExpenses = useCallback(
    async (filters: ExpenseFilters) => {
      try {
        setError(null);
        const filtered = await repository.findByFilters(filters);
        setExpenses(filtered);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to filter expenses');
        throw err;
      }
    },
    [repository]
  );

  const getSummary = useCallback(
    async (filters?: ExpenseFilters): Promise<ExpenseSummary> => {
      try {
        setError(null);
        return await repository.getSummary(filters);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to get summary');
        throw err;
      }
    },
    [repository]
  );

  const exportToCSV = useCallback(async () => {
    // Always fetch fresh data from repository for export
    const allExpenses = await repository.findAll();

    const headers = ['Date', 'Category', 'Amount', 'Description'];
    const rows = allExpenses.map((expense) => [
      expense.date,
      expense.category,
      expense.amount.toFixed(2),
      `"${expense.description.replace(/"/g, '""')}"`,
    ]);

    const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', `expenses_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [repository]);

  useEffect(() => {
    initializeDatabase();
  }, [initializeDatabase]);

  return {
    expenses,
    loading,
    error,
    addExpense,
    updateExpense,
    deleteExpense,
    filterExpenses,
    getSummary,
    loadExpenses,
    exportToCSV,
  };
};
