import { FC, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Receipt } from '../../../domain/entities/Receipt';
import { useReceipts } from '../../../application/hooks/useReceipts';
import { FileText, Search, Trash2 } from 'lucide-react';

interface ReceiptThumbnailProps {
  receipt: Receipt;
  onPreview: () => void;
  onDelete: () => void;
  showActions?: boolean;
}

export const ReceiptThumbnail: FC<ReceiptThumbnailProps> = ({
  receipt,
  onPreview,
  onDelete,
  showActions = true,
}) => {
  const { t } = useTranslation();
  const { getReceiptWithBlob } = useReceipts();
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  useEffect(() => {
    const loadImage = async () => {
      const receiptWithBlob = await getReceiptWithBlob(receipt.id);
      if (receiptWithBlob) {
        const url = URL.createObjectURL(receiptWithBlob.blob);
        setImageUrl(url);
      }
    };

    loadImage();

    // Cleanup
    return () => {
      if (imageUrl) {
        URL.revokeObjectURL(imageUrl);
      }
    };
  }, [receipt.id]);

  return (
    <div className="border border-gray-300 dark:border-gray-600 rounded-lg p-4 space-y-3">
      {/* Miniatura */}
      <div className="relative w-full h-40 bg-gray-100 dark:bg-gray-800 rounded-md overflow-hidden">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={receipt.fileName}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            {t('common.loading')}...
          </div>
        )}
      </div>

      {/* Info */}
      <div className="text-sm">
        <p className="font-medium text-gray-900 dark:text-gray-100 truncate flex items-center gap-2">
          <FileText className="w-4 h-4" />
          {receipt.fileName}
        </p>
        <p className="text-gray-500 dark:text-gray-400">
          {receipt.getFileSizeFormatted()}
        </p>
      </div>

      {/* Acciones */}
      {showActions && (
        <div className="flex gap-2">
          <button
            onClick={onPreview}
            className="flex-1 px-3 py-2 text-sm bg-primary-600 text-white rounded-md hover:bg-primary-700 flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" />
            {t('receipt.preview')}
          </button>
          <button
            onClick={onDelete}
            className="px-3 py-2 text-sm bg-red-600 text-white rounded-md hover:bg-red-700 flex items-center justify-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            {t('common.delete')}
          </button>
        </div>
      )}
    </div>
  );
};
