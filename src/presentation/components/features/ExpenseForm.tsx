import { FC, FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CreateExpenseDTO, ExpenseCategory } from '../../../domain/types/Expense.types';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { getCategoryTranslationKey } from '../../../utils/categoryTranslation';
import { ReceiptUploader } from './ReceiptUploader';
import { ReceiptThumbnail } from './ReceiptThumbnail';
import { ReceiptPreviewModal } from './ReceiptPreviewModal';
import { useReceipts } from '../../../application/hooks/useReceipts';
import { Receipt } from '../../../domain/entities/Receipt';
import { CheckCircle, Trash2 } from 'lucide-react';

interface ExpenseFormProps {
  onSubmit: (expense: CreateExpenseDTO) => Promise<{ id: string }>;
  onCancel?: () => void;
}

const categories: ExpenseCategory[] = [
  'Food',
  'Transportation',
  'Entertainment',
  'Shopping',
  'Bills',
  'Other',
];

export const ExpenseForm: FC<ExpenseFormProps> = ({ onSubmit, onCancel }) => {
  const { t } = useTranslation();
  const { addReceipt, deleteReceipt } = useReceipts();
  const [formData, setFormData] = useState<CreateExpenseDTO>({
    date: new Date().toISOString().split('T')[0],
    amount: 0,
    category: 'Other',
    description: '',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof CreateExpenseDTO, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [uploadedReceipt, setUploadedReceipt] = useState<Receipt | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof CreateExpenseDTO, string>> = {};

    if (!formData.date) {
      newErrors.date = t('validation.dateRequired');
    }

    if (!formData.amount || formData.amount <= 0) {
      newErrors.amount = t('validation.amountGreaterThanZero');
    }

    if (!formData.description.trim()) {
      newErrors.description = t('validation.descriptionRequired');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleReceiptUpload = async (file: File) => {
    setReceiptFile(file);
  };

  const handleDeleteReceipt = async () => {
    if (uploadedReceipt) {
      try {
        await deleteReceipt(uploadedReceipt.id);
        setUploadedReceipt(null);
      } catch (error) {
        console.error('Failed to delete receipt:', error);
      }
    }
    setReceiptFile(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      // Crear el gasto y obtener su ID
      const createdExpense = await onSubmit(formData);

      // Si hay un archivo de recibo, subirlo con el ID del gasto
      if (receiptFile && createdExpense.id) {
        try {
          const receipt = await addReceipt({
            expenseId: createdExpense.id,
            fileName: receiptFile.name,
            fileSize: receiptFile.size,
            mimeType: receiptFile.type,
            file: receiptFile,
          });
          setUploadedReceipt(receipt);
        } catch (error) {
          console.error('Failed to upload receipt:', error);
          // No fallar todo si solo el recibo falla
        }
      }

      // Reset form
      setFormData({
        date: new Date().toISOString().split('T')[0],
        amount: 0,
        category: 'Other',
        description: '',
      });
      setErrors({});
      setReceiptFile(null);
      setUploadedReceipt(null);
    } catch (error) {
      console.error('Failed to submit expense:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        type="date"
        label={t('addExpense.date')}
        value={formData.date}
        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
        error={errors.date}
        max={new Date().toISOString().split('T')[0]}
      />

      <Input
        type="number"
        label={t('addExpense.amount')}
        value={formData.amount || ''}
        onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
        error={errors.amount}
        min="0"
        step="0.01"
        placeholder="0.00"
      />

      <Select
        label={t('addExpense.category')}
        value={formData.category}
        onChange={(e) => setFormData({ ...formData, category: e.target.value as ExpenseCategory })}
      >
        {categories.map((category) => (
          <option key={category} value={category}>
            {t(getCategoryTranslationKey(category))}
          </option>
        ))}
      </Select>

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {t('addExpense.description')}
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          className={`
            px-3 py-2 rounded-lg border min-h-[100px]
            bg-white dark:bg-gray-800
            border-gray-300 dark:border-gray-600
            text-gray-900 dark:text-gray-100
            placeholder-gray-400 dark:placeholder-gray-500
            focus:ring-2 focus:ring-primary-500 focus:border-transparent
            transition-colors
            ${errors.description ? 'border-red-500 focus:ring-red-500' : ''}
          `}
          placeholder={t('addExpense.descriptionPlaceholder')}
        />
        {errors.description && (
          <span className="text-sm text-red-600 dark:text-red-400">{errors.description}</span>
        )}
      </div>

      {/* Receipt section */}
      {!uploadedReceipt && !receiptFile && (
        <ReceiptUploader onUpload={handleReceiptUpload} disabled={isSubmitting} />
      )}

      {receiptFile && !uploadedReceipt && (
        <div className="space-y-2">
          <div className="text-sm text-green-600 dark:text-green-400 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              {receiptFile.name} ({(receiptFile.size / 1024).toFixed(2)} KB)
            </span>
            <button
              type="button"
              onClick={handleDeleteReceipt}
              className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 flex items-center gap-1"
            >
              <Trash2 className="w-4 h-4" />
              {t('common.delete')}
            </button>
          </div>
        </div>
      )}

      {uploadedReceipt && (
        <>
          <ReceiptThumbnail
            receipt={uploadedReceipt}
            onPreview={() => setShowPreview(true)}
            onDelete={handleDeleteReceipt}
            showActions={true}
          />
          {showPreview && (
            <ReceiptPreviewModal
              receipt={uploadedReceipt}
              isOpen={showPreview}
              onClose={() => setShowPreview(false)}
            />
          )}
        </>
      )}

      <div className="flex gap-3 pt-4">
        <Button type="submit" isLoading={isSubmitting} className="flex-1">
          {t('addExpense.submitButton')}
        </Button>
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            {t('common.cancel')}
          </Button>
        )}
      </div>
    </form>
  );
};
