import { ExpenseData, ExpenseCategory, CreateExpenseDTO } from '../types/Expense.types';

export class Expense {
  private constructor(
    public readonly id: string,
    public readonly date: string,
    public readonly amount: number,
    public readonly category: ExpenseCategory,
    public readonly description: string,
    public readonly createdAt: string,
    public readonly updatedAt: string
  ) {}

  static create(dto: CreateExpenseDTO): Expense {
    const now = new Date().toISOString();
    return new Expense(
      crypto.randomUUID(),
      dto.date,
      dto.amount,
      dto.category,
      dto.description,
      now,
      now
    );
  }

  static fromData(data: ExpenseData): Expense {
    return new Expense(
      data.id,
      data.date,
      data.amount,
      data.category,
      data.description,
      data.createdAt,
      data.updatedAt
    );
  }

  toData(): ExpenseData {
    return {
      id: this.id,
      date: this.date,
      amount: this.amount,
      category: this.category,
      description: this.description,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  update(updates: Partial<Omit<ExpenseData, 'id' | 'createdAt' | 'updatedAt'>>): Expense {
    return new Expense(
      this.id,
      updates.date ?? this.date,
      updates.amount ?? this.amount,
      updates.category ?? this.category,
      updates.description ?? this.description,
      this.createdAt,
      new Date().toISOString()
    );
  }

  validate(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (this.amount <= 0) {
      errors.push('Amount must be greater than 0');
    }

    if (!this.description || this.description.trim().length === 0) {
      errors.push('Description is required');
    }

    if (!this.date) {
      errors.push('Date is required');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}
