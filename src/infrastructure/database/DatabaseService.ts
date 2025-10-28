import initSqlJs, { Database } from 'sql.js';

export class DatabaseService {
  private static instance: DatabaseService;
  private db: Database | null = null;
  private initialized = false;

  private constructor() {}

  static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      const SQL = await initSqlJs({
        locateFile: (file: string) => `/${file}`,
      });

      // Try to load existing database from localStorage
      const savedDb = localStorage.getItem('expenseTrackerDB');

      if (savedDb) {
        const uint8Array = new Uint8Array(
          JSON.parse(savedDb).data
        );
        this.db = new SQL.Database(uint8Array);
        console.log('Database loaded from localStorage');
      } else {
        this.db = new SQL.Database();
        this.createTables();
        console.log('New database created');
      }

      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize database:', error);
      throw new Error('Database initialization failed');
    }
  }

  private createTables(): void {
    if (!this.db) throw new Error('Database not initialized');

    // Create expenses table
    this.db.run(`
      CREATE TABLE IF NOT EXISTS expenses (
        id TEXT PRIMARY KEY,
        date TEXT NOT NULL,
        amount REAL NOT NULL,
        category TEXT NOT NULL,
        description TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
      )
    `);

    // Create receipts table
    this.db.run(`
      CREATE TABLE IF NOT EXISTS receipts (
        id TEXT PRIMARY KEY,
        expenseId TEXT NOT NULL,
        fileName TEXT NOT NULL,
        fileSize INTEGER NOT NULL,
        mimeType TEXT NOT NULL,
        storagePath TEXT NOT NULL,
        uploadedAt TEXT NOT NULL,
        FOREIGN KEY (expenseId) REFERENCES expenses(id) ON DELETE CASCADE
      )
    `);

    // Create index for faster queries
    this.db.run(`
      CREATE INDEX IF NOT EXISTS idx_receipts_expenseId
      ON receipts(expenseId)
    `);

    this.saveToLocalStorage();
  }

  getDatabase(): Database {
    if (!this.db) {
      throw new Error('Database not initialized. Call initialize() first.');
    }
    return this.db;
  }

  saveToLocalStorage(): void {
    if (!this.db) return;

    const data = this.db.export();
    const dataArray = Array.from(data);
    localStorage.setItem(
      'expenseTrackerDB',
      JSON.stringify({ data: dataArray })
    );
  }

  async reset(): Promise<void> {
    if (!this.db) return;

    this.db.run('DROP TABLE IF EXISTS receipts');
    this.db.run('DROP TABLE IF EXISTS expenses');
    this.createTables();
  }
}
