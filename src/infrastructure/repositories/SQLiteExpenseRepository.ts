import { IExpenseRepository } from '../../domain/repositories/IExpenseRepository';
import { Expense } from '../../domain/entities/Expense';
import { ExpenseData, ExpenseFilters, ExpenseSummary, ExpenseCategory } from '../../domain/types/Expense.types';
import { DatabaseService } from '../database/DatabaseService';
import { startOfMonth, endOfMonth } from 'date-fns';

export class SQLiteExpenseRepository implements IExpenseRepository {
  private dbService: DatabaseService;

  constructor() {
    this.dbService = DatabaseService.getInstance();
  }

  async findAll(): Promise<Expense[]> {
    const db = this.dbService.getDatabase();
    const results = db.exec('SELECT * FROM expenses ORDER BY date DESC');

    if (results.length === 0) return [];

    const expenses: Expense[] = [];
    const columns = results[0].columns;
    const values = results[0].values;

    for (const row of values) {
      const expenseData: ExpenseData = {
        id: row[columns.indexOf('id')] as string,
        date: row[columns.indexOf('date')] as string,
        amount: row[columns.indexOf('amount')] as number,
        category: row[columns.indexOf('category')] as ExpenseCategory,
        description: row[columns.indexOf('description')] as string,
        createdAt: row[columns.indexOf('createdAt')] as string,
        updatedAt: row[columns.indexOf('updatedAt')] as string,
      };
      expenses.push(Expense.fromData(expenseData));
    }

    return expenses;
  }

  async findById(id: string): Promise<Expense | null> {
    const db = this.dbService.getDatabase();
    const stmt = db.prepare('SELECT * FROM expenses WHERE id = ?');
    stmt.bind([id]);

    if (stmt.step()) {
      const row = stmt.getAsObject();
      stmt.free();
      return Expense.fromData(row as ExpenseData);
    }

    stmt.free();
    return null;
  }

  async findByFilters(filters: ExpenseFilters): Promise<Expense[]> {
    const db = this.dbService.getDatabase();
    let query = 'SELECT * FROM expenses WHERE 1=1';
    const params: any[] = [];

    if (filters.category) {
      query += ' AND category = ?';
      params.push(filters.category);
    }

    if (filters.startDate) {
      query += ' AND date >= ?';
      params.push(filters.startDate);
    }

    if (filters.endDate) {
      query += ' AND date <= ?';
      params.push(filters.endDate);
    }

    if (filters.searchTerm) {
      query += ' AND description LIKE ?';
      params.push(`%${filters.searchTerm}%`);
    }

    query += ' ORDER BY date DESC';

    const results = db.exec(query, params);

    if (results.length === 0) return [];

    const expenses: Expense[] = [];
    const columns = results[0].columns;
    const values = results[0].values;

    for (const row of values) {
      const expenseData: ExpenseData = {
        id: row[columns.indexOf('id')] as string,
        date: row[columns.indexOf('date')] as string,
        amount: row[columns.indexOf('amount')] as number,
        category: row[columns.indexOf('category')] as ExpenseCategory,
        description: row[columns.indexOf('description')] as string,
        createdAt: row[columns.indexOf('createdAt')] as string,
        updatedAt: row[columns.indexOf('updatedAt')] as string,
      };
      expenses.push(Expense.fromData(expenseData));
    }

    return expenses;
  }

  async save(expense: Expense): Promise<void> {
    const db = this.dbService.getDatabase();
    const data = expense.toData();

    db.run(
      `INSERT INTO expenses (id, date, amount, category, description, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [data.id, data.date, data.amount, data.category, data.description, data.createdAt, data.updatedAt]
    );

    this.dbService.saveToLocalStorage();
  }

  async update(expense: Expense): Promise<void> {
    const db = this.dbService.getDatabase();
    const data = expense.toData();

    db.run(
      `UPDATE expenses
       SET date = ?, amount = ?, category = ?, description = ?, updatedAt = ?
       WHERE id = ?`,
      [data.date, data.amount, data.category, data.description, data.updatedAt, data.id]
    );

    this.dbService.saveToLocalStorage();
  }

  async delete(id: string): Promise<void> {
    const db = this.dbService.getDatabase();
    db.run('DELETE FROM expenses WHERE id = ?', [id]);
    this.dbService.saveToLocalStorage();
  }

  async getSummary(filters?: ExpenseFilters): Promise<ExpenseSummary> {
    const expenses = filters ? await this.findByFilters(filters) : await this.findAll();

    const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);

    // Calculate monthly total (current month)
    const now = new Date();
    const monthStart = startOfMonth(now).toISOString().split('T')[0];
    const monthEnd = endOfMonth(now).toISOString().split('T')[0];

    const monthlyExpenses = await this.findByFilters({
      startDate: monthStart,
      endDate: monthEnd,
    });

    const monthly = monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0);

    // Calculate by category
    const byCategory: Record<ExpenseCategory, number> = {
      Food: 0,
      Transportation: 0,
      Entertainment: 0,
      Shopping: 0,
      Bills: 0,
      Other: 0,
    };

    for (const expense of expenses) {
      byCategory[expense.category] += expense.amount;
    }

    return {
      total,
      monthly,
      byCategory,
      count: expenses.length,
    };
  }
}
