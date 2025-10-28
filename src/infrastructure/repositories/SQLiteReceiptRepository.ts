import { IReceiptRepository } from '../../domain/repositories/IReceiptRepository';
import { Receipt } from '../../domain/entities/Receipt';
import { ReceiptData } from '../../domain/types/Receipt.types';
import { DatabaseService } from '../database/DatabaseService';

export class SQLiteReceiptRepository implements IReceiptRepository {
  private dbService: DatabaseService;

  constructor() {
    this.dbService = DatabaseService.getInstance();
  }

  async save(receipt: Receipt): Promise<void> {
    const db = this.dbService.getDatabase();
    const data = receipt.toData();

    db.run(
      `INSERT INTO receipts (id, expenseId, fileName, fileSize, mimeType, storagePath, uploadedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        data.id,
        data.expenseId,
        data.fileName,
        data.fileSize,
        data.mimeType,
        data.storagePath,
        data.uploadedAt,
      ]
    );

    this.dbService.saveToLocalStorage();
  }

  async findById(id: string): Promise<Receipt | null> {
    const db = this.dbService.getDatabase();
    const stmt = db.prepare('SELECT * FROM receipts WHERE id = ?');
    stmt.bind([id]);

    if (stmt.step()) {
      const row = stmt.getAsObject();
      stmt.free();
      return Receipt.fromData(row as ReceiptData);
    }

    stmt.free();
    return null;
  }

  async findByExpenseId(expenseId: string): Promise<Receipt | null> {
    const db = this.dbService.getDatabase();
    const stmt = db.prepare('SELECT * FROM receipts WHERE expenseId = ?');
    stmt.bind([expenseId]);

    if (stmt.step()) {
      const row = stmt.getAsObject();
      stmt.free();
      return Receipt.fromData(row as ReceiptData);
    }

    stmt.free();
    return null;
  }

  async delete(id: string): Promise<void> {
    const db = this.dbService.getDatabase();
    db.run('DELETE FROM receipts WHERE id = ?', [id]);
    this.dbService.saveToLocalStorage();
  }

  async deleteByExpenseId(expenseId: string): Promise<void> {
    const db = this.dbService.getDatabase();
    db.run('DELETE FROM receipts WHERE expenseId = ?', [expenseId]);
    this.dbService.saveToLocalStorage();
  }

  async findAll(): Promise<Receipt[]> {
    const db = this.dbService.getDatabase();
    const results = db.exec('SELECT * FROM receipts ORDER BY uploadedAt DESC');

    if (results.length === 0) return [];

    const receipts: Receipt[] = [];
    const columns = results[0].columns;
    const values = results[0].values;

    for (const row of values) {
      const receiptData: ReceiptData = {
        id: row[columns.indexOf('id')] as string,
        expenseId: row[columns.indexOf('expenseId')] as string,
        fileName: row[columns.indexOf('fileName')] as string,
        fileSize: row[columns.indexOf('fileSize')] as number,
        mimeType: row[columns.indexOf('mimeType')] as string,
        storagePath: row[columns.indexOf('storagePath')] as string,
        uploadedAt: row[columns.indexOf('uploadedAt')] as string,
      };
      receipts.push(Receipt.fromData(receiptData));
    }

    return receipts;
  }

  async count(): Promise<number> {
    const db = this.dbService.getDatabase();
    const results = db.exec('SELECT COUNT(*) as total FROM receipts');

    if (results.length === 0) return 0;

    const total = results[0].values[0][0] as number;
    return total;
  }
}
