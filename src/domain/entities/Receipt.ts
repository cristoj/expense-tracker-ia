import { ReceiptData, CreateReceiptDTO, AllowedMimeType } from '../types/Receipt.types';

export class Receipt {
  private static readonly MAX_SIZE = 5 * 1024 * 1024; // 5MB
  private static readonly ALLOWED_TYPES: AllowedMimeType[] = ['image/jpeg', 'image/jpg', 'image/png'];

  private constructor(
    public readonly id: string,
    public readonly expenseId: string,
    public readonly fileName: string,
    public readonly fileSize: number,
    public readonly mimeType: string,
    public readonly storagePath: string,
    public readonly uploadedAt: string
  ) {}

  static create(dto: CreateReceiptDTO): Receipt {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    return new Receipt(
      id,
      dto.expenseId,
      dto.fileName,
      dto.fileSize,
      dto.mimeType,
      id, // storagePath es el mismo ID para IndexedDB
      now
    );
  }

  static fromData(data: ReceiptData): Receipt {
    return new Receipt(
      data.id,
      data.expenseId,
      data.fileName,
      data.fileSize,
      data.mimeType,
      data.storagePath,
      data.uploadedAt
    );
  }

  toData(): ReceiptData {
    return {
      id: this.id,
      expenseId: this.expenseId,
      fileName: this.fileName,
      fileSize: this.fileSize,
      mimeType: this.mimeType,
      storagePath: this.storagePath,
      uploadedAt: this.uploadedAt,
    };
  }

  validate(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Validar tamaño
    if (this.fileSize <= 0 || this.fileSize > Receipt.MAX_SIZE) {
      errors.push(`File size must be between 0 and ${Receipt.MAX_SIZE / 1024 / 1024}MB`);
    }

    // Validar mime type
    if (!Receipt.ALLOWED_TYPES.includes(this.mimeType as AllowedMimeType)) {
      errors.push(`Only ${Receipt.ALLOWED_TYPES.join(', ')} images are allowed`);
    }

    // Validar fileName
    if (!this.fileName || this.fileName.trim().length === 0) {
      errors.push('File name is required');
    }

    // Validar expenseId
    if (!this.expenseId || this.expenseId.trim().length === 0) {
      errors.push('Expense ID is required');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  getFileSizeFormatted(): string {
    const KB = 1024;
    const MB = KB * 1024;

    if (this.fileSize < KB) {
      return `${this.fileSize} B`;
    } else if (this.fileSize < MB) {
      return `${(this.fileSize / KB).toFixed(2)} KB`;
    } else {
      return `${(this.fileSize / MB).toFixed(2)} MB`;
    }
  }
}
