export interface ReceiptData {
  id: string;
  expenseId: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  storagePath: string;
  uploadedAt: string;
}

export interface CreateReceiptDTO {
  expenseId: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  file: File | Blob;
}

export interface ReceiptWithBlob extends ReceiptData {
  blob: Blob;
}

export type AllowedMimeType = 'image/jpeg' | 'image/jpg' | 'image/png';

export interface ReceiptUploadResult {
  success: boolean;
  receipt?: ReceiptData;
  error?: string;
}
