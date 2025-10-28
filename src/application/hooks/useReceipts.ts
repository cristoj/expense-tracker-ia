import { useState, useEffect, useCallback } from 'react';
import { Receipt } from '../../domain/entities/Receipt';
import { CreateReceiptDTO, ReceiptWithBlob } from '../../domain/types/Receipt.types';
import { SQLiteReceiptRepository } from '../../infrastructure/repositories/SQLiteReceiptRepository';
import { IndexedDBReceiptStorageRepository } from '../../infrastructure/repositories/IndexedDBReceiptStorageRepository';
import { IndexedDBService } from '../../infrastructure/database/IndexedDBService';
import { ImageCompressionService } from '../services/ImageCompressionService';

export const useReceipts = () => {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const receiptRepo = new SQLiteReceiptRepository();
  const storageRepo = new IndexedDBReceiptStorageRepository();

  // Inicializar IndexedDB
  useEffect(() => {
    const init = async () => {
      try {
        await IndexedDBService.getInstance().initialize();
      } catch (err) {
        console.error('Failed to initialize IndexedDB:', err);
        setError('Failed to initialize storage');
      }
    };
    init();
  }, []);

  const loadReceipts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const allReceipts = await receiptRepo.findAll();
      setReceipts(allReceipts);
    } catch (err) {
      console.error('Failed to load receipts:', err);
      setError('Failed to load receipts');
    } finally {
      setLoading(false);
    }
  }, []);

  const addReceipt = async (dto: CreateReceiptDTO): Promise<Receipt> => {
    setLoading(true);
    setError(null);

    try {
      // Validar y comprimir imagen
      const compressedBlob = await ImageCompressionService.validateAndCompress(
        dto.file as File
      );

      // Crear entidad Receipt con datos comprimidos
      const receipt = Receipt.create({
        ...dto,
        fileSize: compressedBlob.size,
      });

      // Validar entidad
      const validation = receipt.validate();
      if (!validation.isValid) {
        throw new Error(validation.errors.join(', '));
      }

      // Guardar Blob en IndexedDB
      await storageRepo.saveBlob(receipt.id, compressedBlob);

      // Guardar metadata en SQLite
      await receiptRepo.save(receipt);

      // Actualizar estado
      await loadReceipts();

      return receipt;
    } catch (err: any) {
      console.error('Failed to add receipt:', err);
      setError(err.message || 'Failed to add receipt');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getReceiptWithBlob = async (id: string): Promise<ReceiptWithBlob | null> => {
    try {
      const receipt = await receiptRepo.findById(id);
      if (!receipt) return null;

      const blob = await storageRepo.getBlob(id);
      if (!blob) return null;

      return {
        ...receipt.toData(),
        blob,
      };
    } catch (err) {
      console.error('Failed to get receipt with blob:', err);
      return null;
    }
  };

  const getReceiptByExpenseId = async (expenseId: string): Promise<Receipt | null> => {
    try {
      return await receiptRepo.findByExpenseId(expenseId);
    } catch (err) {
      console.error('Failed to get receipt by expense:', err);
      return null;
    }
  };

  const deleteReceipt = async (id: string): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      // Eliminar Blob de IndexedDB
      await storageRepo.deleteBlob(id);

      // Eliminar metadata de SQLite
      await receiptRepo.delete(id);

      // Actualizar estado
      await loadReceipts();
    } catch (err: any) {
      console.error('Failed to delete receipt:', err);
      setError(err.message || 'Failed to delete receipt');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getReceiptCount = async (): Promise<number> => {
    try {
      return await receiptRepo.count();
    } catch (err) {
      console.error('Failed to get receipt count:', err);
      return 0;
    }
  };

  const getTotalStorageUsed = async (): Promise<number> => {
    try {
      return await storageRepo.getTotalSize();
    } catch (err) {
      console.error('Failed to get storage size:', err);
      return 0;
    }
  };

  return {
    receipts,
    loading,
    error,
    addReceipt,
    getReceiptWithBlob,
    getReceiptByExpenseId,
    deleteReceipt,
    loadReceipts,
    getReceiptCount,
    getTotalStorageUsed,
  };
};
