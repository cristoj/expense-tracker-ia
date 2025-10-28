/**
 * Repository interface for storing Receipt Blobs in IndexedDB
 * Separated from metadata repository following Single Responsibility Principle
 */
export interface IReceiptStorageRepository {
  /**
   * Save Blob to IndexedDB
   */
  saveBlob(id: string, blob: Blob): Promise<void>;

  /**
   * Retrieve Blob by ID
   */
  getBlob(id: string): Promise<Blob | null>;

  /**
   * Delete Blob from IndexedDB
   */
  deleteBlob(id: string): Promise<void>;

  /**
   * Get total storage size used
   */
  getTotalSize(): Promise<number>;
}
