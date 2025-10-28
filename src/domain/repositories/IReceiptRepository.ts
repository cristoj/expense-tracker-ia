import { Receipt } from '../entities/Receipt';

/**
 * Repository interface for Receipt metadata persistence (SQLite)
 */
export interface IReceiptRepository {
  /**
   * Save receipt metadata to SQLite
   */
  save(receipt: Receipt): Promise<void>;

  /**
   * Find receipt by ID
   */
  findById(id: string): Promise<Receipt | null>;

  /**
   * Find receipt by expense ID
   */
  findByExpenseId(expenseId: string): Promise<Receipt | null>;

  /**
   * Delete receipt metadata
   */
  delete(id: string): Promise<void>;

  /**
   * Delete receipts by expense ID
   */
  deleteByExpenseId(expenseId: string): Promise<void>;

  /**
   * Get all receipts
   */
  findAll(): Promise<Receipt[]>;

  /**
   * Count total receipts
   */
  count(): Promise<number>;
}
