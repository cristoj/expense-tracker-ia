import { IReceiptStorageRepository } from '../../domain/repositories/IReceiptStorageRepository';
import { IndexedDBService } from '../database/IndexedDBService';

export class IndexedDBReceiptStorageRepository implements IReceiptStorageRepository {
  private dbService: IndexedDBService;
  private readonly STORE_NAME = 'receiptBlobs';

  constructor() {
    this.dbService = IndexedDBService.getInstance();
  }

  async saveBlob(id: string, blob: Blob): Promise<void> {
    const data = {
      id,
      blob,
      uploadedAt: new Date().toISOString(),
    };

    await this.dbService.put(this.STORE_NAME, data);
  }

  async getBlob(id: string): Promise<Blob | null> {
    const data = await this.dbService.get(this.STORE_NAME, id);
    return data ? data.blob : null;
  }

  async deleteBlob(id: string): Promise<void> {
    await this.dbService.delete(this.STORE_NAME, id);
  }

  async getTotalSize(): Promise<number> {
    const allData = await this.dbService.getAll(this.STORE_NAME);
    return allData.reduce((total, item) => total + (item.blob?.size || 0), 0);
  }
}
