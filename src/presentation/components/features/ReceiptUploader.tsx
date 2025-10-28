import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { useReceiptUpload } from '../../../application/hooks/useReceiptUpload';
import { Button } from '../ui/Button';
import { Camera, FolderOpen } from 'lucide-react';

interface ReceiptUploaderProps {
  onUpload: (file: File) => Promise<void>;
  disabled?: boolean;
}

export const ReceiptUploader: FC<ReceiptUploaderProps> = ({ onUpload, disabled }) => {
  const { t } = useTranslation();
  const {
    uploading,
    error,
    fileInputRef,
    cameraInputRef,
    handleFileSelect,
    openFilePicker,
    openCamera,
  } = useReceiptUpload({ onUpload });

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
        {t('receipt.label')} ({t('common.optional')})
      </label>

      {/* Área de drop zone */}
      <div
        className={`
          border-2 border-dashed rounded-lg p-6
          ${error ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}
          bg-gray-50 dark:bg-gray-800/50
          text-center
        `}
      >
        <div className="space-y-2">
          <div className="flex justify-center gap-4 text-gray-400">
            <Camera className="w-10 h-10" />
            <FolderOpen className="w-10 h-10" />
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {t('receipt.dropzoneText')}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-500">
            {t('receipt.formatInfo')}
          </p>
        </div>
      </div>

      {/* Botones de acción */}
      <div className="flex gap-3">
        <Button
          type="button"
          variant="secondary"
          onClick={openCamera}
          disabled={disabled || uploading}
          className="flex-1"
        >
          <Camera className="w-4 h-4 mr-2" />
          {t('receipt.capturePhoto')}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={openFilePicker}
          disabled={disabled || uploading}
          className="flex-1"
        >
          <FolderOpen className="w-4 h-4 mr-2" />
          {t('receipt.selectFile')}
        </Button>
      </div>

      {/* Estado de carga */}
      {uploading && (
        <div className="text-sm text-primary-600 dark:text-primary-400">
          {t('receipt.uploading')}...
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="text-sm text-red-600 dark:text-red-400">{error}</div>
      )}

      {/* Input oculto para archivo */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Input oculto para cámara */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png"
        capture="environment"
        onChange={handleFileSelect}
        className="hidden"
      />
    </div>
  );
};
