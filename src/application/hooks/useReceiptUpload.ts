import { useState, useRef } from 'react';

export interface UseReceiptUploadOptions {
  onUpload: (file: File) => Promise<void>;
  maxSize?: number;
  acceptedFormats?: string[];
}

export const useReceiptUpload = ({
  onUpload,
  maxSize = 5 * 1024 * 1024,
  acceptedFormats = ['image/jpeg', 'image/jpg', 'image/png'],
}: UseReceiptUploadOptions) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): boolean => {
    setError(null);

    // Validar tipo
    if (!acceptedFormats.includes(file.type)) {
      setError(`Invalid file type. Accepted: ${acceptedFormats.join(', ')}`);
      return false;
    }

    // Validar tamaño
    if (file.size > maxSize) {
      setError(`File too large. Maximum size: ${maxSize / 1024 / 1024}MB`);
      return false;
    }

    return true;
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!validateFile(file)) return;

    setUploading(true);
    setError(null);

    try {
      await onUpload(file);
    } catch (err: any) {
      setError(err.message || 'Upload failed');
    } finally {
      setUploading(false);
      // Reset input
      if (event.target) {
        event.target.value = '';
      }
    }
  };

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  const openCamera = () => {
    cameraInputRef.current?.click();
  };

  return {
    uploading,
    error,
    fileInputRef,
    cameraInputRef,
    handleFileSelect,
    openFilePicker,
    openCamera,
  };
};
