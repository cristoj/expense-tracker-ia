export class ImageCompressionService {
  private static readonly MAX_SIZE = 5 * 1024 * 1024; // 5MB
  private static readonly COMPRESSION_THRESHOLD = 2 * 1024 * 1024; // 2MB
  private static readonly COMPRESSION_QUALITY = 0.85;
  private static readonly MAX_DIMENSION = 1920;

  static async validateAndCompress(file: File): Promise<Blob> {
    // Validar tipo de archivo
    if (!this.isValidImageType(file)) {
      throw new Error('Invalid file type. Only JPG and PNG are allowed.');
    }

    // Validar tamaño
    if (file.size > this.MAX_SIZE) {
      throw new Error(`File size exceeds ${this.MAX_SIZE / 1024 / 1024}MB limit.`);
    }

    // Si es menor al umbral, retornar sin comprimir
    if (file.size < this.COMPRESSION_THRESHOLD) {
      return file;
    }

    // Comprimir imagen
    return await this.compressImage(file);
  }

  private static isValidImageType(file: File): boolean {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    return validTypes.includes(file.type);
  }

  private static async compressImage(file: File): Promise<Blob> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        reject(new Error('Failed to get canvas context'));
        return;
      }

      img.onload = () => {
        // Calcular nuevas dimensiones manteniendo aspect ratio
        let { width, height } = img;
        if (width > this.MAX_DIMENSION || height > this.MAX_DIMENSION) {
          if (width > height) {
            height = (height / width) * this.MAX_DIMENSION;
            width = this.MAX_DIMENSION;
          } else {
            width = (width / height) * this.MAX_DIMENSION;
            height = this.MAX_DIMENSION;
          }
        }

        canvas.width = width;
        canvas.height = height;

        // Dibujar imagen redimensionada
        ctx.drawImage(img, 0, 0, width, height);

        // Convertir a Blob con compresión
        canvas.toBlob(
          (blob) => {
            if (blob) {
              console.log(
                `Compressed from ${(file.size / 1024).toFixed(2)}KB to ${(blob.size / 1024).toFixed(2)}KB`
              );
              resolve(blob);
            } else {
              reject(new Error('Failed to compress image'));
            }
          },
          file.type,
          this.COMPRESSION_QUALITY
        );

        // Cleanup
        URL.revokeObjectURL(img.src);
      };

      img.onerror = () => {
        URL.revokeObjectURL(img.src);
        reject(new Error('Failed to load image'));
      };

      img.src = URL.createObjectURL(file);
    });
  }

  static async createThumbnail(blob: Blob, maxSize: number = 200): Promise<Blob> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        reject(new Error('Failed to get canvas context'));
        return;
      }

      img.onload = () => {
        let { width, height } = img;

        // Calcular dimensiones del thumbnail
        if (width > height) {
          height = (height / width) * maxSize;
          width = maxSize;
        } else {
          width = (width / height) * maxSize;
          height = maxSize;
        }

        canvas.width = width;
        canvas.height = height;

        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (thumbnailBlob) => {
            if (thumbnailBlob) {
              resolve(thumbnailBlob);
            } else {
              reject(new Error('Failed to create thumbnail'));
            }
            URL.revokeObjectURL(img.src);
          },
          'image/jpeg',
          0.8
        );
      };

      img.onerror = () => {
        URL.revokeObjectURL(img.src);
        reject(new Error('Failed to load image'));
      };

      img.src = URL.createObjectURL(blob);
    });
  }
}
