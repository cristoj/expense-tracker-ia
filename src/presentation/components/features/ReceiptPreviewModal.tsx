import { FC, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import { Receipt } from '../../../domain/entities/Receipt';
import { useReceipts } from '../../../application/hooks/useReceipts';
import { Modal } from '../ui/Modal';

interface ReceiptPreviewModalProps {
  receipt: Receipt;
  isOpen: boolean;
  onClose: () => void;
}

export const ReceiptPreviewModal: FC<ReceiptPreviewModalProps> = ({
  receipt,
  isOpen,
  onClose,
}) => {
  const { t } = useTranslation();
  const { getReceiptWithBlob } = useReceipts();
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const loadImage = async () => {
      const receiptWithBlob = await getReceiptWithBlob(receipt.id);
      if (receiptWithBlob) {
        const url = URL.createObjectURL(receiptWithBlob.blob);
        setImageUrl(url);
      }
    };

    loadImage();

    return () => {
      if (imageUrl) {
        URL.revokeObjectURL(imageUrl);
      }
    };
  }, [receipt.id, isOpen]);

  const handleDownload = () => {
    if (!imageUrl) return;

    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = receipt.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('receipt.previewTitle')}>
      <div className="space-y-4">
        {/* Imagen en grande */}
        <div className="w-full max-h-[60vh] bg-gray-100 dark:bg-gray-800 rounded-md overflow-hidden">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={receipt.fileName}
              className="w-full h-full object-contain"
            />
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-400">
              {t('common.loading')}...
            </div>
          )}
        </div>

        {/* Metadata */}
        <div className="space-y-2 text-sm">
          <p className="text-gray-700 dark:text-gray-300">
            📄 <strong>{receipt.fileName}</strong>
          </p>
          <p className="text-gray-600 dark:text-gray-400">
            📅 {t('receipt.uploaded')}:{' '}
            {format(new Date(receipt.uploadedAt), 'dd/MM/yyyy HH:mm')}
          </p>
          <p className="text-gray-600 dark:text-gray-400">
            📏 {t('receipt.size')}: {receipt.getFileSizeFormatted()}
          </p>
        </div>

        {/* Botón de descarga */}
        <button
          onClick={handleDownload}
          disabled={!imageUrl}
          className="w-full px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50"
        >
          ⬇️ {t('receipt.download')}
        </button>
      </div>
    </Modal>
  );
};
