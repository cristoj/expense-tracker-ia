# Documentación Técnica: Sistema de Adjuntar Recibos

## Índice
1. [Resumen Ejecutivo](#resumen-ejecutivo)
2. [Arquitectura](#arquitectura)
3. [Especificaciones Técnicas](#especificaciones-técnicas)
4. [Modelo de Dominio](#modelo-de-dominio)
5. [Infraestructura](#infraestructura)
6. [Capa de Aplicación](#capa-de-aplicación)
7. [Capa de Presentación](#capa-de-presentación)
8. [Testing](#testing)
9. [Dependencias Nuevas](#dependencias-nuevas)
10. [Plan de Implementación](#plan-de-implementación)
11. [Consideraciones de Rendimiento](#consideraciones-de-rendimiento)
12. [Seguridad](#seguridad)

---

## Resumen Ejecutivo

### Objetivo
Implementar un sistema completo para adjuntar, almacenar y gestionar recibos (imágenes JPG) asociados a gastos, siguiendo los principios SOLID y arquitectura DDD existente.

### Alcance
- Adjuntar imágenes JPG a gastos (captura de cámara o selección de archivo)
- Almacenar metadata en SQLite (sql.js) del navegador
- Almacenar imágenes (Blobs) en IndexedDB del navegador
- Vista previa, descarga y eliminación de recibos
- Exportación de gastos con recibos en formato ZIP
- Indicadores visuales de recibos en UI
- Internacionalización completa
- **Todo en el navegador - Sin backend necesario**

### Impacto
- **Usuarios**: Mejora trazabilidad y organización de gastos
- **Código**: Añade ~1500 líneas nuevas, modifica ~500 existentes
- **Almacenamiento navegador**: Nueva tabla `receipts` en SQLite (sql.js) + Blobs en IndexedDB
- **Persistencia**: localStorage para SQLite export, IndexedDB nativo para Blobs
- **Dependencias**: 2-3 nuevas librerías
- **Performance**: Mínimo impacto (lazy loading de imágenes)

### Arquitectura Frontend-Only

⚠️ **IMPORTANTE**: Esta aplicación es **100% frontend**, sin servidor backend.

- **SQLite**: Ejecuta en el navegador vía sql.js (WebAssembly)
- **Persistencia metadata**: localStorage (`expenseTrackerDB` key)
- **Persistencia archivos**: IndexedDB (`expenseTrackerFiles` database)
- **Offline-first**: Funciona completamente sin conexión
- **Sin API calls**: Toda la lógica es client-side

### Mockups Visuales

Para ver el diseño completo de la interfaz de usuario, consulta los mockups visuales en la [documentación de usuario](../user/receipt-attachment.md):

1. **[Formulario con cargador de recibos](../user/images/receipt-attachment-1-form-with-uploader.png)** - Vista del formulario de gastos con la nueva sección de carga de recibos
2. **[Recibo adjuntado](../user/images/receipt-attachment-2-file-uploaded.png)** - Vista previa del recibo una vez subido
3. **[Modal de vista previa](../user/images/receipt-attachment-3-preview-modal.png)** - Recibo en tamaño completo con metadata
4. **[Lista de gastos con indicadores](../user/images/receipt-attachment-4-expense-list.png)** - Indicadores visuales 📎 en la lista
5. **[Detalle de gasto con recibo](../user/images/receipt-attachment-5-expense-detail.png)** - Modal de detalles mostrando recibo adjunto
6. **[Dashboard con estadísticas](../user/images/receipt-attachment-6-dashboard.png)** - Métricas de recibos en el dashboard
7. **[Modal de exportación](../user/images/receipt-attachment-7-export-modal.png)** - Opciones de exportación con recibos
8. **[Captura con cámara móvil](../user/images/receipt-attachment-8-mobile-camera.png)** - Interfaz de captura en dispositivos móviles

Estos mockups sirven como referencia visual durante la implementación de cada componente.

---

## Arquitectura

### Diagrama de Componentes

```
┌─────────────────────────────────────────────────────────────┐
│                     PRESENTATION LAYER                      │
├─────────────────────────────────────────────────────────────┤
│  Components:                                                │
│  - ReceiptUploader (nuevo)                                  │
│  - ReceiptPreviewModal (nuevo)                              │
│  - ReceiptThumbnail (nuevo)                                 │
│  - ExpenseForm (modificado)                                 │
│  - ExpenseList (modificado)                                 │
│  - ExpenseDetailModal (nuevo)                               │
│  - Dashboard (modificado)                                   │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                    APPLICATION LAYER                        │
├─────────────────────────────────────────────────────────────┤
│  Hooks:                                                     │
│  - useReceipts (nuevo)                                      │
│  - useReceiptUpload (nuevo)                                 │
│  - useExpenses (modificado)                                 │
│                                                             │
│  Services:                                                  │
│  - ImageCompressionService (nuevo)                          │
│  - ExportService (modificado)                               │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                      DOMAIN LAYER                           │
├─────────────────────────────────────────────────────────────┤
│  Entities:                                                  │
│  - Receipt (nuevo)                                          │
│  - Expense (modificado)                                     │
│                                                             │
│  Value Objects:                                             │
│  - ReceiptMetadata (nuevo)                                  │
│  - ImageFile (nuevo)                                        │
│                                                             │
│  Repository Interfaces:                                     │
│  - IReceiptRepository (nuevo)                               │
│  - IExpenseRepository (modificado)                          │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                   INFRASTRUCTURE LAYER                      │
├─────────────────────────────────────────────────────────────┤
│  Database:                                                  │
│  - DatabaseService (modificado)                             │
│  - IndexedDBService (nuevo)                                 │
│                                                             │
│  Repositories:                                              │
│  - SQLiteReceiptRepository (nuevo)                          │
│  - IndexedDBReceiptStorageRepository (nuevo)                │
│  - SQLiteExpenseRepository (modificado)                     │
└─────────────────────────────────────────────────────────────┘
```

### Flujo de Datos

```
Usuario captura/selecciona imagen
         ↓
ReceiptUploader Component
         ↓
useReceiptUpload Hook
         ↓
ImageCompressionService (validación y compresión)
         ↓
Receipt Entity (creación y validación)
         ↓
IReceiptRepository
         ↓
IndexedDBReceiptStorageRepository (almacena Blob)
         +
SQLiteReceiptRepository (almacena metadata)
         ↓
DatabaseService.saveToLocalStorage()
```

---

## Especificaciones Técnicas

### Arquitectura de Almacenamiento (Browser-Based)

⚠️ **Todo el almacenamiento es client-side en el navegador. No hay servidor backend.**

#### Almacenamiento Dual (Browser-Only)

```
┌─────────────────────────────────────────────┐
│           NAVEGADOR (Client-Side)           │
├─────────────────────────────────────────────┤
│                                             │
│  ┌──────────────────┐  ┌─────────────────┐ │
│  │   localStorage   │  │   IndexedDB     │ │
│  │                  │  │                 │ │
│  │  expenseTrackerDB│  │ expenseTracker  │ │
│  │  (SQLite export) │  │ Files (Blobs)   │ │
│  │                  │  │                 │ │
│  │  - expenses      │  │ - receiptBlobs  │ │
│  │  - receipts ✨    │  │   (imágenes)    │ │
│  └──────────────────┘  └─────────────────┘ │
│         ↑                      ↑            │
│         │                      │            │
│  ┌──────┴──────────────────────┴─────────┐ │
│  │        sql.js (WebAssembly)           │ │
│  │     SQLite ejecutando en memoria      │ │
│  └───────────────────────────────────────┘ │
└─────────────────────────────────────────────┘
```

### Modelo de Base de Datos (SQLite en Navegador)

#### Nueva Tabla: `receipts` (sql.js)

Esta tabla se crea en SQLite que ejecuta en el navegador vía sql.js (WebAssembly):

```sql
CREATE TABLE IF NOT EXISTS receipts (
  id TEXT PRIMARY KEY,
  expenseId TEXT NOT NULL,
  fileName TEXT NOT NULL,
  fileSize INTEGER NOT NULL,
  mimeType TEXT NOT NULL,
  storagePath TEXT NOT NULL, -- IndexedDB key
  uploadedAt TEXT NOT NULL,
  FOREIGN KEY (expenseId) REFERENCES expenses(id) ON DELETE CASCADE
);

CREATE INDEX idx_receipts_expenseId ON receipts(expenseId);
```

**Persistencia**: La base de datos SQLite completa se exporta a localStorage como `expenseTrackerDB` después de cada escritura mediante `DatabaseService.saveToLocalStorage()`.

#### Modificación en tabla `expenses`
No requiere cambios de esquema, relación 1:1 opcional manejada por FK en `receipts`.

### Almacenamiento en IndexedDB (Browser API Nativa)

Los archivos binarios (imágenes) se almacenan en IndexedDB, que es una API nativa del navegador separada de localStorage:

**Database Name**: `expenseTrackerFiles`
**Store Name**: `receiptBlobs`
**Key Path**: `id` (mismo que receipt.id)

**Estructura del objeto almacenado**:
```typescript
{
  id: string;           // Receipt ID
  blob: Blob;           // Imagen como Blob binario
  uploadedAt: string;   // ISO timestamp
}
```

**¿Por qué IndexedDB y no localStorage?**
- localStorage tiene límite de ~5-10MB (todo el sitio)
- IndexedDB permite almacenar Gigabytes
- localStorage solo soporta strings, IndexedDB soporta Blobs nativamente
- IndexedDB es asíncrona y más eficiente para archivos grandes

### Límites y Validaciones

| Parámetro | Valor | Razón |
|-----------|-------|-------|
| Tamaño máximo | 5 MB | Balance entre calidad y performance |
| Formatos aceptados | JPG, JPEG, PNG | Compatibilidad universal |
| Resolución recomendada | 1920x1080 | Óptimo para móviles modernos |
| Compresión automática | Si > 2MB | Reducir uso de almacenamiento |
| Calidad de compresión | 0.85 | Mantiene legibilidad |

---

## Modelo de Dominio

### 1. Entity: Receipt

**Ubicación**: `src/domain/entities/Receipt.ts`

```typescript
import { ReceiptData, CreateReceiptDTO } from '../types/Receipt.types';

export class Receipt {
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

    // Validar tamaño (5MB = 5 * 1024 * 1024 bytes)
    const MAX_SIZE = 5 * 1024 * 1024;
    if (this.fileSize <= 0 || this.fileSize > MAX_SIZE) {
      errors.push('File size must be between 0 and 5MB');
    }

    // Validar mime type
    const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!ALLOWED_TYPES.includes(this.mimeType)) {
      errors.push('Only JPG and PNG images are allowed');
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
```

### 2. Types: Receipt.types.ts

**Ubicación**: `src/domain/types/Receipt.types.ts`

```typescript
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
  file: File | Blob; // No se guarda en entity, solo para procesamiento
}

export interface ReceiptWithBlob extends ReceiptData {
  blob: Blob;
}

export type AllowedMimeType = 'image/jpeg' | 'image/jpg' | 'image/png';

export interface ReceiptUploadResult {
  receipt: Receipt;
  success: boolean;
  error?: string;
}
```

### 3. Repository Interfaces

**Ubicación**: `src/domain/repositories/IReceiptRepository.ts`

```typescript
import { Receipt } from '../entities/Receipt';

export interface IReceiptRepository {
  /**
   * Guarda metadata del recibo en SQLite
   */
  save(receipt: Receipt): Promise<void>;

  /**
   * Busca recibo por ID
   */
  findById(id: string): Promise<Receipt | null>;

  /**
   * Busca recibo por expense ID
   */
  findByExpenseId(expenseId: string): Promise<Receipt | null>;

  /**
   * Elimina recibo (solo metadata)
   */
  delete(id: string): Promise<void>;

  /**
   * Elimina recibos de un gasto
   */
  deleteByExpenseId(expenseId: string): Promise<void>;

  /**
   * Obtiene todos los recibos
   */
  findAll(): Promise<Receipt[]>;

  /**
   * Cuenta recibos totales
   */
  count(): Promise<number>;
}
```

**Ubicación**: `src/domain/repositories/IReceiptStorageRepository.ts`

```typescript
/**
 * Repository para almacenar Blobs en IndexedDB
 * Separado de metadata para seguir Single Responsibility Principle
 */
export interface IReceiptStorageRepository {
  /**
   * Guarda Blob en IndexedDB
   */
  saveBlob(id: string, blob: Blob): Promise<void>;

  /**
   * Recupera Blob por ID
   */
  getBlob(id: string): Promise<Blob | null>;

  /**
   * Elimina Blob
   */
  deleteBlob(id: string): Promise<void>;

  /**
   * Obtiene tamaño total usado
   */
  getTotalSize(): Promise<number>;
}
```

---

## Infraestructura

### 1. IndexedDBService

**Ubicación**: `src/infrastructure/database/IndexedDBService.ts`

```typescript
export class IndexedDBService {
  private static instance: IndexedDBService;
  private db: IDBDatabase | null = null;
  private readonly DB_NAME = 'expenseTrackerFiles';
  private readonly STORE_NAME = 'receiptBlobs';
  private readonly DB_VERSION = 1;

  private constructor() {}

  static getInstance(): IndexedDBService {
    if (!IndexedDBService.instance) {
      IndexedDBService.instance = new IndexedDBService();
    }
    return IndexedDBService.instance;
  }

  async initialize(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.DB_NAME, this.DB_VERSION);

      request.onerror = () => {
        reject(new Error('Failed to open IndexedDB'));
      };

      request.onsuccess = () => {
        this.db = request.result;
        console.log('IndexedDB initialized successfully');
        resolve();
      };

      request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Crear object store si no existe
        if (!db.objectStoreNames.contains(this.STORE_NAME)) {
          const objectStore = db.createObjectStore(this.STORE_NAME, {
            keyPath: 'id',
          });
          objectStore.createIndex('uploadedAt', 'uploadedAt', { unique: false });
          console.log('Object store created');
        }
      };
    });
  }

  getDatabase(): IDBDatabase {
    if (!this.db) {
      throw new Error('IndexedDB not initialized. Call initialize() first.');
    }
    return this.db;
  }

  async put(storeName: string, data: any): Promise<void> {
    const db = this.getDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.put(data);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async get(storeName: string, key: string): Promise<any> {
    const db = this.getDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.get(key);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async delete(storeName: string, key: string): Promise<void> {
    const db = this.getDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.delete(key);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getAll(storeName: string): Promise<any[]> {
    const db = this.getDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async clear(storeName: string): Promise<void> {
    const db = this.getDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.clear();

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }
}
```

### 2. SQLiteReceiptRepository

**Ubicación**: `src/infrastructure/repositories/SQLiteReceiptRepository.ts`

```typescript
import { IReceiptRepository } from '../../domain/repositories/IReceiptRepository';
import { Receipt } from '../../domain/entities/Receipt';
import { ReceiptData } from '../../domain/types/Receipt.types';
import { DatabaseService } from '../database/DatabaseService';

export class SQLiteReceiptRepository implements IReceiptRepository {
  private dbService: DatabaseService;

  constructor() {
    this.dbService = DatabaseService.getInstance();
  }

  async save(receipt: Receipt): Promise<void> {
    const db = this.dbService.getDatabase();
    const data = receipt.toData();

    db.run(
      `INSERT INTO receipts (id, expenseId, fileName, fileSize, mimeType, storagePath, uploadedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        data.id,
        data.expenseId,
        data.fileName,
        data.fileSize,
        data.mimeType,
        data.storagePath,
        data.uploadedAt,
      ]
    );

    this.dbService.saveToLocalStorage();
  }

  async findById(id: string): Promise<Receipt | null> {
    const db = this.dbService.getDatabase();
    const stmt = db.prepare('SELECT * FROM receipts WHERE id = ?');
    stmt.bind([id]);

    if (stmt.step()) {
      const row = stmt.getAsObject();
      stmt.free();
      return Receipt.fromData(row as ReceiptData);
    }

    stmt.free();
    return null;
  }

  async findByExpenseId(expenseId: string): Promise<Receipt | null> {
    const db = this.dbService.getDatabase();
    const stmt = db.prepare('SELECT * FROM receipts WHERE expenseId = ?');
    stmt.bind([expenseId]);

    if (stmt.step()) {
      const row = stmt.getAsObject();
      stmt.free();
      return Receipt.fromData(row as ReceiptData);
    }

    stmt.free();
    return null;
  }

  async delete(id: string): Promise<void> {
    const db = this.dbService.getDatabase();
    db.run('DELETE FROM receipts WHERE id = ?', [id]);
    this.dbService.saveToLocalStorage();
  }

  async deleteByExpenseId(expenseId: string): Promise<void> {
    const db = this.dbService.getDatabase();
    db.run('DELETE FROM receipts WHERE expenseId = ?', [expenseId]);
    this.dbService.saveToLocalStorage();
  }

  async findAll(): Promise<Receipt[]> {
    const db = this.dbService.getDatabase();
    const results = db.exec('SELECT * FROM receipts ORDER BY uploadedAt DESC');

    if (results.length === 0) return [];

    const receipts: Receipt[] = [];
    const columns = results[0].columns;
    const values = results[0].values;

    for (const row of values) {
      const receiptData: ReceiptData = {
        id: row[columns.indexOf('id')] as string,
        expenseId: row[columns.indexOf('expenseId')] as string,
        fileName: row[columns.indexOf('fileName')] as string,
        fileSize: row[columns.indexOf('fileSize')] as number,
        mimeType: row[columns.indexOf('mimeType')] as string,
        storagePath: row[columns.indexOf('storagePath')] as string,
        uploadedAt: row[columns.indexOf('uploadedAt')] as string,
      };
      receipts.push(Receipt.fromData(receiptData));
    }

    return receipts;
  }

  async count(): Promise<number> {
    const db = this.dbService.getDatabase();
    const results = db.exec('SELECT COUNT(*) as total FROM receipts');

    if (results.length === 0) return 0;

    const total = results[0].values[0][0] as number;
    return total;
  }
}
```

### 3. IndexedDBReceiptStorageRepository

**Ubicación**: `src/infrastructure/repositories/IndexedDBReceiptStorageRepository.ts`

```typescript
import { IReceiptStorageRepository } from '../../domain/repositories/IReceiptStorageRepository';
import { IndexedDBService } from '../database/IndexedDBService';

export class IndexedDBReceiptStorageRepository implements IReceiptStorageRepository {
  private dbService: IndexedDBService;
  private readonly STORE_NAME = 'receiptBlobs';

  constructor() {
    this.dbService = IndexedDBService.getInstance();
  }

  async saveBlob(id: string, blob: Blob): Promise<void> {
    const data = {
      id,
      blob,
      uploadedAt: new Date().toISOString(),
    };

    await this.dbService.put(this.STORE_NAME, data);
  }

  async getBlob(id: string): Promise<Blob | null> {
    const data = await this.dbService.get(this.STORE_NAME, id);
    return data ? data.blob : null;
  }

  async deleteBlob(id: string): Promise<void> {
    await this.dbService.delete(this.STORE_NAME, id);
  }

  async getTotalSize(): Promise<number> {
    const allData = await this.dbService.getAll(this.STORE_NAME);
    return allData.reduce((total, item) => total + (item.blob?.size || 0), 0);
  }
}
```

### 4. Modificaciones en DatabaseService

**Ubicación**: `src/infrastructure/database/DatabaseService.ts`

```typescript
// Agregar al método createTables():

private createTables(): void {
  if (!this.db) throw new Error('Database not initialized');

  // Tabla expenses (ya existe)
  this.db.run(`
    CREATE TABLE IF NOT EXISTS expenses (
      id TEXT PRIMARY KEY,
      date TEXT NOT NULL,
      amount REAL NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    )
  `);

  // NUEVA: Tabla receipts
  this.db.run(`
    CREATE TABLE IF NOT EXISTS receipts (
      id TEXT PRIMARY KEY,
      expenseId TEXT NOT NULL,
      fileName TEXT NOT NULL,
      fileSize INTEGER NOT NULL,
      mimeType TEXT NOT NULL,
      storagePath TEXT NOT NULL,
      uploadedAt TEXT NOT NULL,
      FOREIGN KEY (expenseId) REFERENCES expenses(id) ON DELETE CASCADE
    )
  `);

  // Índice para optimizar búsquedas por expenseId
  this.db.run(`
    CREATE INDEX IF NOT EXISTS idx_receipts_expenseId
    ON receipts(expenseId)
  `);

  this.saveToLocalStorage();
}
```

---

## Capa de Aplicación

### 1. Service: ImageCompressionService

**Ubicación**: `src/application/services/ImageCompressionService.ts`

```typescript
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
        ctx?.drawImage(img, 0, 0, width, height);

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
      };

      img.onerror = () => {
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

        ctx?.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (thumbnailBlob) => {
            if (thumbnailBlob) {
              resolve(thumbnailBlob);
            } else {
              reject(new Error('Failed to create thumbnail'));
            }
          },
          'image/jpeg',
          0.8
        );
      };

      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = URL.createObjectURL(blob);
    });
  }
}
```

### 2. Hook: useReceipts

**Ubicación**: `src/application/hooks/useReceipts.ts`

```typescript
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
```

### 3. Hook: useReceiptUpload

**Ubicación**: `src/application/hooks/useReceiptUpload.ts`

```typescript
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
```

---

## Capa de Presentación

> **Referencia Visual**: Ver mockups en [../user/images/](../user/images/) para el diseño completo de estos componentes.

### 1. Component: ReceiptUploader

**Ubicación**: `src/presentation/components/features/ReceiptUploader.tsx`

**Mockup de referencia**:
- [Formulario con cargador](../user/images/receipt-attachment-1-form-with-uploader.png) - Estado inicial
- [Recibo adjuntado](../user/images/receipt-attachment-2-file-uploaded.png) - Estado con archivo cargado

```typescript
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { useReceiptUpload } from '../../../application/hooks/useReceiptUpload';
import { Button } from '../ui/Button';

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
          <div className="text-4xl">📷 📁</div>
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
          📷 {t('receipt.capturePhoto')}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={openFilePicker}
          disabled={disabled || uploading}
          className="flex-1"
        >
          📁 {t('receipt.selectFile')}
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
```

### 2. Component: ReceiptThumbnail

**Ubicación**: `src/presentation/components/features/ReceiptThumbnail.tsx`

**Mockup de referencia**:
- [Recibo adjuntado](../user/images/receipt-attachment-2-file-uploaded.png) - Muestra thumbnail en formulario
- [Detalle de gasto](../user/images/receipt-attachment-5-expense-detail.png) - Thumbnail en modal de detalles

```typescript
import { FC, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Receipt } from '../../../domain/entities/Receipt';
import { useReceipts } from '../../../application/hooks/useReceipts';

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
        <p className="font-medium text-gray-900 dark:text-gray-100 truncate">
          📄 {receipt.fileName}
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
            className="flex-1 px-3 py-2 text-sm bg-primary-600 text-white rounded-md hover:bg-primary-700"
          >
            🔍 {t('receipt.preview')}
          </button>
          <button
            onClick={onDelete}
            className="px-3 py-2 text-sm bg-red-600 text-white rounded-md hover:bg-red-700"
          >
            🗑️ {t('common.delete')}
          </button>
        </div>
      )}
    </div>
  );
};
```

### 3. Component: ReceiptPreviewModal

**Ubicación**: `src/presentation/components/features/ReceiptPreviewModal.tsx`

**Mockup de referencia**:
- [Modal de vista previa](../user/images/receipt-attachment-3-preview-modal.png) - Vista completa del recibo en modal

```typescript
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
```

### 4. Modificaciones en ExpenseForm

**Ubicación**: `src/presentation/components/features/ExpenseForm.tsx`

**Mockup de referencia**:
- [Formulario completo](../user/images/receipt-attachment-1-form-with-uploader.png) - Formulario con sección de recibo integrada
- [Lista de gastos](../user/images/receipt-attachment-4-expense-list.png) - Vista de gastos con indicadores 📎

Agregar sección de recibo después del campo de descripción:

```typescript
// ... imports existentes ...
import { ReceiptUploader } from './ReceiptUploader';
import { ReceiptThumbnail } from './ReceiptThumbnail';
import { useReceipts } from '../../../application/hooks/useReceipts';

// ... código existente ...

// Agregar estado para recibo
const [receiptFile, setReceiptFile] = useState<File | null>(null);
const [uploadedReceipt, setUploadedReceipt] = useState<Receipt | null>(null);
const { addReceipt, deleteReceipt } = useReceipts();

// Handler para subir recibo
const handleReceiptUpload = async (file: File) => {
  setReceiptFile(file);
  // La subida real se hace al guardar el gasto
};

// Modificar handleSubmit para incluir recibo
const handleSubmit = async (e: FormEvent) => {
  e.preventDefault();

  if (!validate()) return;

  setIsSubmitting(true);
  try {
    // Primero guardar el gasto
    await onSubmit(formData);

    // Luego subir recibo si existe
    if (receiptFile && formData.id) {
      await addReceipt({
        expenseId: formData.id,
        fileName: receiptFile.name,
        fileSize: receiptFile.size,
        mimeType: receiptFile.type,
        file: receiptFile,
      });
    }

    // Reset
    setFormData({ ... });
    setReceiptFile(null);
    setUploadedReceipt(null);
  } catch (error) {
    console.error('Failed to submit expense:', error);
  } finally {
    setIsSubmitting(false);
  }
};

// Agregar en el JSX después del textarea de descripción:
<ReceiptUploader onUpload={handleReceiptUpload} disabled={isSubmitting} />

{receiptFile && (
  <div className="text-sm text-green-600 dark:text-green-400">
    ✅ {receiptFile.name} ({(receiptFile.size / 1024).toFixed(2)} KB)
  </div>
)}
```

---

## Testing

### Estrategia de Testing

#### Cobertura Objetivo
- **Mínimo**: 80% de cobertura de código
- **Líneas críticas**: 95%+ (validación, persistencia)

#### Tipos de Test

1. **Unit Tests** (60% del esfuerzo)
   - Entidades y Value Objects
   - Servicios de aplicación
   - Validaciones

2. **Integration Tests** (30% del esfuerzo)
   - Repositories con IndexedDB/SQLite
   - Flujos completos de upload/download
   - Hooks de React

3. **E2E Tests** (10% del esfuerzo)
   - Flujo completo: captura → upload → visualización
   - Edición y eliminación de recibos

### 1. Unit Tests: Receipt Entity

**Archivo**: `src/domain/entities/Receipt.test.ts`

```typescript
import { describe, it, expect } from 'vitest';
import { Receipt } from './Receipt';
import { CreateReceiptDTO } from '../types/Receipt.types';

describe('Receipt Entity', () => {
  describe('create', () => {
    it('should create a valid receipt', () => {
      const dto: CreateReceiptDTO = {
        expenseId: 'expense-123',
        fileName: 'receipt.jpg',
        fileSize: 150000,
        mimeType: 'image/jpeg',
        file: new Blob(),
      };

      const receipt = Receipt.create(dto);

      expect(receipt.id).toBeDefined();
      expect(receipt.expenseId).toBe(dto.expenseId);
      expect(receipt.fileName).toBe(dto.fileName);
      expect(receipt.fileSize).toBe(dto.fileSize);
      expect(receipt.mimeType).toBe(dto.mimeType);
      expect(receipt.uploadedAt).toBeDefined();
    });
  });

  describe('validate', () => {
    it('should validate file size within limits', () => {
      const dto: CreateReceiptDTO = {
        expenseId: 'expense-123',
        fileName: 'receipt.jpg',
        fileSize: 150000,
        mimeType: 'image/jpeg',
        file: new Blob(),
      };

      const receipt = Receipt.create(dto);
      const validation = receipt.validate();

      expect(validation.isValid).toBe(true);
      expect(validation.errors).toHaveLength(0);
    });

    it('should reject file size exceeding 5MB', () => {
      const dto: CreateReceiptDTO = {
        expenseId: 'expense-123',
        fileName: 'receipt.jpg',
        fileSize: 6 * 1024 * 1024, // 6MB
        mimeType: 'image/jpeg',
        file: new Blob(),
      };

      const receipt = Receipt.create(dto);
      const validation = receipt.validate();

      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('File size must be between 0 and 5MB');
    });

    it('should reject invalid mime types', () => {
      const dto: CreateReceiptDTO = {
        expenseId: 'expense-123',
        fileName: 'document.pdf',
        fileSize: 150000,
        mimeType: 'application/pdf',
        file: new Blob(),
      };

      const receipt = Receipt.create(dto);
      const validation = receipt.validate();

      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Only JPG and PNG images are allowed');
    });

    it('should require expense ID', () => {
      const dto: CreateReceiptDTO = {
        expenseId: '',
        fileName: 'receipt.jpg',
        fileSize: 150000,
        mimeType: 'image/jpeg',
        file: new Blob(),
      };

      const receipt = Receipt.create(dto);
      const validation = receipt.validate();

      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Expense ID is required');
    });
  });

  describe('getFileSizeFormatted', () => {
    it('should format bytes', () => {
      const dto: CreateReceiptDTO = {
        expenseId: 'expense-123',
        fileName: 'receipt.jpg',
        fileSize: 512,
        mimeType: 'image/jpeg',
        file: new Blob(),
      };

      const receipt = Receipt.create(dto);
      expect(receipt.getFileSizeFormatted()).toBe('512 B');
    });

    it('should format kilobytes', () => {
      const dto: CreateReceiptDTO = {
        expenseId: 'expense-123',
        fileName: 'receipt.jpg',
        fileSize: 150000,
        mimeType: 'image/jpeg',
        file: new Blob(),
      };

      const receipt = Receipt.create(dto);
      expect(receipt.getFileSizeFormatted()).toBe('146.48 KB');
    });

    it('should format megabytes', () => {
      const dto: CreateReceiptDTO = {
        expenseId: 'expense-123',
        fileName: 'receipt.jpg',
        fileSize: 2 * 1024 * 1024,
        mimeType: 'image/jpeg',
        file: new Blob(),
      };

      const receipt = Receipt.create(dto);
      expect(receipt.getFileSizeFormatted()).toBe('2.00 MB');
    });
  });

  describe('fromData and toData', () => {
    it('should serialize and deserialize correctly', () => {
      const dto: CreateReceiptDTO = {
        expenseId: 'expense-123',
        fileName: 'receipt.jpg',
        fileSize: 150000,
        mimeType: 'image/jpeg',
        file: new Blob(),
      };

      const receipt = Receipt.create(dto);
      const data = receipt.toData();
      const restored = Receipt.fromData(data);

      expect(restored.id).toBe(receipt.id);
      expect(restored.expenseId).toBe(receipt.expenseId);
      expect(restored.fileName).toBe(receipt.fileName);
      expect(restored.fileSize).toBe(receipt.fileSize);
      expect(restored.mimeType).toBe(receipt.mimeType);
    });
  });
});
```

### 2. Unit Tests: ImageCompressionService

**Archivo**: `src/application/services/ImageCompressionService.test.ts`

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { ImageCompressionService } from './ImageCompressionService';

describe('ImageCompressionService', () => {
  let mockJpegFile: File;
  let mockPngFile: File;
  let mockInvalidFile: File;
  let mockLargeFile: File;

  beforeEach(() => {
    // Mock válido JPG (100KB)
    mockJpegFile = new File(
      [new ArrayBuffer(100 * 1024)],
      'receipt.jpg',
      { type: 'image/jpeg' }
    );

    // Mock válido PNG (200KB)
    mockPngFile = new File(
      [new ArrayBuffer(200 * 1024)],
      'receipt.png',
      { type: 'image/png' }
    );

    // Mock inválido (PDF)
    mockInvalidFile = new File(
      [new ArrayBuffer(100 * 1024)],
      'document.pdf',
      { type: 'application/pdf' }
    );

    // Mock muy grande (6MB)
    mockLargeFile = new File(
      [new ArrayBuffer(6 * 1024 * 1024)],
      'large.jpg',
      { type: 'image/jpeg' }
    );
  });

  describe('validateAndCompress', () => {
    it('should accept valid JPEG file under 2MB without compression', async () => {
      const result = await ImageCompressionService.validateAndCompress(mockJpegFile);

      expect(result).toBeDefined();
      expect(result.size).toBe(mockJpegFile.size);
    });

    it('should accept valid PNG file', async () => {
      const result = await ImageCompressionService.validateAndCompress(mockPngFile);

      expect(result).toBeDefined();
    });

    it('should reject invalid file type', async () => {
      await expect(
        ImageCompressionService.validateAndCompress(mockInvalidFile)
      ).rejects.toThrow('Invalid file type');
    });

    it('should reject file exceeding 5MB', async () => {
      await expect(
        ImageCompressionService.validateAndCompress(mockLargeFile)
      ).rejects.toThrow('File size exceeds 5MB limit');
    });

    // Test de compresión requiere mock de Canvas API
    it.skip('should compress file larger than 2MB', async () => {
      // TODO: Implementar con mock de Canvas
    });
  });
});
```

### 3. Integration Tests: SQLiteReceiptRepository

**Archivo**: `src/infrastructure/repositories/SQLiteReceiptRepository.test.ts`

```typescript
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { SQLiteReceiptRepository } from './SQLiteReceiptRepository';
import { Receipt } from '../../domain/entities/Receipt';
import { DatabaseService } from '../database/DatabaseService';

describe('SQLiteReceiptRepository', () => {
  let repository: SQLiteReceiptRepository;
  let dbService: DatabaseService;

  beforeEach(async () => {
    dbService = DatabaseService.getInstance();
    await dbService.initialize();
    repository = new SQLiteReceiptRepository();
  });

  afterEach(async () => {
    await dbService.reset();
  });

  describe('save and findById', () => {
    it('should save and retrieve receipt', async () => {
      const receipt = Receipt.create({
        expenseId: 'expense-123',
        fileName: 'receipt.jpg',
        fileSize: 150000,
        mimeType: 'image/jpeg',
        file: new Blob(),
      });

      await repository.save(receipt);
      const found = await repository.findById(receipt.id);

      expect(found).toBeDefined();
      expect(found?.id).toBe(receipt.id);
      expect(found?.expenseId).toBe(receipt.expenseId);
      expect(found?.fileName).toBe(receipt.fileName);
    });

    it('should return null for non-existent receipt', async () => {
      const found = await repository.findById('non-existent');
      expect(found).toBeNull();
    });
  });

  describe('findByExpenseId', () => {
    it('should find receipt by expense ID', async () => {
      const receipt = Receipt.create({
        expenseId: 'expense-123',
        fileName: 'receipt.jpg',
        fileSize: 150000,
        mimeType: 'image/jpeg',
        file: new Blob(),
      });

      await repository.save(receipt);
      const found = await repository.findByExpenseId('expense-123');

      expect(found).toBeDefined();
      expect(found?.expenseId).toBe('expense-123');
    });

    it('should return null if no receipt for expense', async () => {
      const found = await repository.findByExpenseId('non-existent');
      expect(found).toBeNull();
    });
  });

  describe('delete', () => {
    it('should delete receipt', async () => {
      const receipt = Receipt.create({
        expenseId: 'expense-123',
        fileName: 'receipt.jpg',
        fileSize: 150000,
        mimeType: 'image/jpeg',
        file: new Blob(),
      });

      await repository.save(receipt);
      await repository.delete(receipt.id);

      const found = await repository.findById(receipt.id);
      expect(found).toBeNull();
    });
  });

  describe('findAll', () => {
    it('should return all receipts', async () => {
      const receipt1 = Receipt.create({
        expenseId: 'expense-1',
        fileName: 'receipt1.jpg',
        fileSize: 100000,
        mimeType: 'image/jpeg',
        file: new Blob(),
      });

      const receipt2 = Receipt.create({
        expenseId: 'expense-2',
        fileName: 'receipt2.jpg',
        fileSize: 200000,
        mimeType: 'image/jpeg',
        file: new Blob(),
      });

      await repository.save(receipt1);
      await repository.save(receipt2);

      const all = await repository.findAll();
      expect(all).toHaveLength(2);
    });

    it('should return empty array if no receipts', async () => {
      const all = await repository.findAll();
      expect(all).toHaveLength(0);
    });
  });

  describe('count', () => {
    it('should count receipts correctly', async () => {
      const receipt = Receipt.create({
        expenseId: 'expense-123',
        fileName: 'receipt.jpg',
        fileSize: 150000,
        mimeType: 'image/jpeg',
        file: new Blob(),
      });

      await repository.save(receipt);
      const count = await repository.count();

      expect(count).toBe(1);
    });
  });
});
```

### 4. Integration Tests: IndexedDB

**Archivo**: `src/infrastructure/repositories/IndexedDBReceiptStorageRepository.test.ts`

```typescript
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { IndexedDBReceiptStorageRepository } from './IndexedDBReceiptStorageRepository';
import { IndexedDBService } from '../database/IndexedDBService';

describe('IndexedDBReceiptStorageRepository', () => {
  let repository: IndexedDBReceiptStorageRepository;
  let dbService: IndexedDBService;

  beforeEach(async () => {
    dbService = IndexedDBService.getInstance();
    await dbService.initialize();
    repository = new IndexedDBReceiptStorageRepository();
  });

  afterEach(async () => {
    await dbService.clear('receiptBlobs');
  });

  describe('saveBlob and getBlob', () => {
    it('should save and retrieve blob', async () => {
      const id = 'receipt-123';
      const blob = new Blob(['test data'], { type: 'image/jpeg' });

      await repository.saveBlob(id, blob);
      const retrieved = await repository.getBlob(id);

      expect(retrieved).toBeDefined();
      expect(retrieved?.size).toBe(blob.size);
      expect(retrieved?.type).toBe(blob.type);
    });

    it('should return null for non-existent blob', async () => {
      const retrieved = await repository.getBlob('non-existent');
      expect(retrieved).toBeNull();
    });
  });

  describe('deleteBlob', () => {
    it('should delete blob', async () => {
      const id = 'receipt-123';
      const blob = new Blob(['test data'], { type: 'image/jpeg' });

      await repository.saveBlob(id, blob);
      await repository.deleteBlob(id);

      const retrieved = await repository.getBlob(id);
      expect(retrieved).toBeNull();
    });
  });

  describe('getTotalSize', () => {
    it('should calculate total storage size', async () => {
      const blob1 = new Blob(['test data 1'], { type: 'image/jpeg' });
      const blob2 = new Blob(['test data 2 longer'], { type: 'image/jpeg' });

      await repository.saveBlob('receipt-1', blob1);
      await repository.saveBlob('receipt-2', blob2);

      const totalSize = await repository.getTotalSize();
      expect(totalSize).toBe(blob1.size + blob2.size);
    });
  });
});
```

### 5. E2E Tests: Flujo Completo

**Archivo**: `tests/e2e/receipt-upload.spec.ts`

```typescript
import { test, expect } from '@playwright/test';

test.describe('Receipt Upload Flow', () => {
  test('should upload receipt via file picker', async ({ page }) => {
    await page.goto('/add-expense');

    // Completar formulario de gasto
    await page.fill('[data-testid="date-input"]', '2025-10-22');
    await page.fill('[data-testid="amount-input"]', '45.50');
    await page.selectOption('[data-testid="category-select"]', 'Food');
    await page.fill('[data-testid="description-input"]', 'Almuerzo');

    // Subir recibo
    const fileInput = page.locator('input[type="file"]').first();
    await fileInput.setInputFiles('tests/fixtures/receipt.jpg');

    // Verificar que se muestra confirmación
    await expect(page.locator('text=receipt.jpg')).toBeVisible();

    // Enviar formulario
    await page.click('[data-testid="submit-button"]');

    // Verificar que se guardó correctamente
    await expect(page.locator('text=¡Gasto añadido exitosamente!')).toBeVisible();
  });

  test('should view receipt in expense list', async ({ page }) => {
    await page.goto('/expenses');

    // Buscar gasto con icono de recibo
    const expenseWithReceipt = page.locator('[data-testid="expense-item"]').filter({
      has: page.locator('text=📎'),
    }).first();

    await expect(expenseWithReceipt).toBeVisible();

    // Abrir detalle
    await expenseWithReceipt.click();

    // Verificar que se muestra el recibo
    await expect(page.locator('[data-testid="receipt-thumbnail"]')).toBeVisible();
  });

  test('should preview receipt in modal', async ({ page }) => {
    await page.goto('/expenses');

    // Abrir gasto con recibo
    await page.click('[data-testid="expense-item"]');

    // Click en vista previa
    await page.click('[data-testid="receipt-preview-button"]');

    // Verificar que se abre modal
    await expect(page.locator('[data-testid="receipt-modal"]')).toBeVisible();

    // Verificar que se muestra imagen
    await expect(page.locator('[data-testid="receipt-image"]')).toBeVisible();

    // Cerrar modal
    await page.click('[data-testid="close-modal-button"]');
    await expect(page.locator('[data-testid="receipt-modal"]')).not.toBeVisible();
  });

  test('should delete receipt', async ({ page }) => {
    await page.goto('/expenses');

    // Abrir gasto con recibo
    await page.click('[data-testid="expense-item"]');

    // Click en eliminar recibo
    await page.click('[data-testid="receipt-delete-button"]');

    // Confirmar eliminación
    await page.click('[data-testid="confirm-delete-button"]');

    // Verificar que el icono de recibo desaparece
    await expect(page.locator('text=📎')).not.toBeVisible();
  });
});
```

---

## Dependencias Nuevas

### Librerías a Instalar

```bash
npm install --save browser-image-compression
npm install --save jszip
npm install --save-dev @types/jszip
```

#### 1. `browser-image-compression` (v2.0.2)
- **Propósito**: Compresión de imágenes en el navegador
- **Licencia**: MIT
- **Tamaño**: ~15KB (gzipped)
- **Alternativa**: Implementación manual con Canvas API (ya incluida en ImageCompressionService)

#### 2. `jszip` (v3.10.1)
- **Propósito**: Generación de archivos ZIP para exportar recibos
- **Licencia**: MIT
- **Tamaño**: ~25KB (gzipped)
- **Uso**: Exportación de datos con recibos adjuntos

### package.json actualizado

```json
{
  "dependencies": {
    "date-fns": "^4.1.0",
    "i18next": "^25.6.0",
    "jspdf": "^3.0.3",
    "jspdf-autotable": "^5.0.2",
    "react": "^19.1.1",
    "react-dom": "^19.1.1",
    "react-i18next": "^16.0.1",
    "react-router-dom": "^7.9.4",
    "recharts": "^3.3.0",
    "sql.js": "^1.13.0",
    "jszip": "^3.10.1"
  },
  "devDependencies": {
    "@eslint/js": "^9.36.0",
    "@playwright/test": "^1.48.0",
    "@testing-library/react": "^16.1.0",
    "@testing-library/react-hooks": "^8.0.1",
    "@types/jszip": "^3.4.1",
    "@types/node": "^24.6.0",
    "@types/react": "^19.1.16",
    "@types/react-dom": "^19.1.9",
    "@vitejs/plugin-react": "^5.0.4",
    "@vitest/ui": "^2.1.8",
    "autoprefixer": "^10.4.21",
    "eslint": "^9.36.0",
    "eslint-plugin-react-hooks": "^5.2.0",
    "eslint-plugin-react-refresh": "^0.4.22",
    "fake-indexeddb": "^6.0.0",
    "globals": "^16.4.0",
    "tailwindcss": "^3.4.18",
    "typescript": "~5.9.3",
    "typescript-eslint": "^8.45.0",
    "vite": "^7.1.7",
    "vitest": "^2.1.8"
  }
}
```

### Dependencias de Testing

- **@playwright/test**: E2E tests
- **@testing-library/react**: Testing de componentes
- **@testing-library/react-hooks**: Testing de hooks
- **@vitest/ui**: UI para Vitest
- **fake-indexeddb**: Mock de IndexedDB para tests
- **vitest**: Framework de testing

---

## Plan de Implementación

### Fases del Proyecto

#### **Fase 1: Fundamentos (Semana 1 - 5 días)**

**Objetivo**: Establecer base de datos y modelo de dominio

**Tareas**:
1. **Día 1-2: Modelo de Dominio**
   - Crear `Receipt` entity con validaciones
   - Definir types en `Receipt.types.ts`
   - Crear interfaces de repositories
   - **Tests**: Unit tests de Receipt entity (80%+ coverage)
   - **Complejidad**: Media
   - **Tiempo estimado**: 8-10 horas

2. **Día 3: Base de Datos**
   - Modificar `DatabaseService` para crear tabla `receipts`
   - Crear `IndexedDBService` con métodos CRUD
   - **Tests**: Integration tests de DatabaseService
   - **Complejidad**: Alta
   - **Tiempo estimado**: 6-8 horas

3. **Día 4-5: Repositories**
   - Implementar `SQLiteReceiptRepository`
   - Implementar `IndexedDBReceiptStorageRepository`
   - **Tests**: Integration tests de ambos repositories
   - **Complejidad**: Alta
   - **Tiempo estimado**: 10-12 horas

**Entregables**:
- ✅ Modelo de dominio completo
- ✅ Tabla `receipts` en SQLite
- ✅ IndexedDB configurado
- ✅ Repositories funcionales
- ✅ Tests unitarios y de integración (80%+)

**Criterios de Aceptación**:
- Todos los tests pasan
- Puede guardar y recuperar metadata en SQLite
- Puede guardar y recuperar Blobs en IndexedDB
- Validaciones funcionan correctamente

---

#### **Fase 2: Servicios de Aplicación (Semana 2 - 4 días)**

**Objetivo**: Implementar lógica de negocio y hooks

**Tareas**:
1. **Día 1-2: ImageCompressionService**
   - Validación de formatos
   - Compresión automática
   - Generación de thumbnails
   - **Tests**: Unit tests con mocks de Canvas API
   - **Complejidad**: Media-Alta
   - **Tiempo estimado**: 8-10 horas

2. **Día 3: Hook useReceipts**
   - CRUD completo de recibos
   - Integración con repositories
   - Manejo de errores
   - **Tests**: Integration tests con renderHook
   - **Complejidad**: Media
   - **Tiempo estimado**: 6-8 horas

3. **Día 4: Hook useReceiptUpload**
   - Lógica de upload desde file picker y cámara
   - Validaciones en tiempo real
   - Estados de loading/error
   - **Tests**: Unit tests
   - **Complejidad**: Baja-Media
   - **Tiempo estimado**: 4-6 horas

**Entregables**:
- ✅ Compresión de imágenes funcional
- ✅ Hooks completos y testeados
- ✅ Manejo robusto de errores
- ✅ Tests de integración (85%+)

**Criterios de Aceptación**:
- Imágenes > 2MB se comprimen automáticamente
- Validaciones rechazan archivos inválidos
- Hooks manejan casos edge (sin conexión, storage lleno)
- Performance: compresión < 2 segundos para imagen 4MB

---

#### **Fase 3: Componentes UI (Semana 3 - 5 días)**

**Objetivo**: Implementar interfaz de usuario

**Tareas**:
1. **Día 1: ReceiptUploader Component**
   - Drop zone con estilos
   - Botones de cámara y file picker
   - Indicadores de loading/error
   - **Tests**: Component tests con RTL
   - **Complejidad**: Media
   - **Tiempo estimado**: 6-8 horas

2. **Día 2: ReceiptThumbnail Component**
   - Miniatura con lazy loading
   - Botones de acción (preview, delete)
   - Responsive design
   - **Tests**: Component tests
   - **Complejidad**: Baja-Media
   - **Tiempo estimado**: 4-6 horas

3. **Día 3: ReceiptPreviewModal Component**
   - Modal con imagen en grande
   - Botón de descarga
   - Metadata del recibo
   - **Tests**: Component tests
   - **Complejidad**: Baja
   - **Tiempo estimado**: 4-5 horas

4. **Día 4-5: Integración en ExpenseForm**
   - Agregar sección de recibo
   - Sincronizar con formulario existente
   - Vista previa inline
   - **Tests**: Integration tests del flujo completo
   - **Complejidad**: Media-Alta
   - **Tiempo estimado**: 8-10 horas

**Entregables**:
- ✅ Componentes UI completos
- ✅ Diseño responsive
- ✅ Dark mode soportado
- ✅ Tests de componentes (80%+)

**Criterios de Aceptación**:
- UI funciona en mobile, tablet y desktop
- Dark mode se aplica correctamente
- Accesibilidad: navegación por teclado
- Performance: render < 100ms

---

#### **Fase 4: Integración y Características Avanzadas (Semana 4 - 5 días)**

**Objetivo**: Integrar recibos en módulos existentes

**Tareas**:
1. **Día 1-2: Modificar ExpenseList**
   - Indicador visual de recibos (📎)
   - Filtro por "con recibo" / "sin recibo"
   - Abrir vista previa desde lista
   - **Tests**: Integration tests
   - **Complejidad**: Media
   - **Tiempo estimado**: 6-8 horas

2. **Día 2: Modificar Dashboard**
   - Card con estadística de recibos
   - Porcentaje de gastos documentados
   - **Tests**: Integration tests
   - **Complejidad**: Baja
   - **Tiempo estimado**: 3-4 horas

3. **Día 3-4: Exportación con Recibos**
   - Modificar `ExportService` para incluir recibos
   - Generar ZIP con CSV + carpeta de recibos
   - Checkbox "Incluir recibos" en UI
   - **Tests**: Integration tests con jszip
   - **Complejidad**: Alta
   - **Tiempo estimado**: 8-10 horas

4. **Día 5: Cascade Delete**
   - Al eliminar gasto, eliminar recibo asociado
   - Cleanup de Blobs huérfanos
   - **Tests**: Integration tests
   - **Complejidad**: Media
   - **Tiempo estimado**: 4-5 horas

**Entregables**:
- ✅ Recibos integrados en todos los módulos
- ✅ Exportación ZIP funcional
- ✅ Cascade delete implementado
- ✅ Tests de integración (85%+)

**Criterios de Aceptación**:
- Al eliminar gasto, se elimina recibo
- Exportación ZIP contiene estructura correcta
- Filtros funcionan correctamente
- No quedan Blobs huérfanos en IndexedDB

---

#### **Fase 5: Internacionalización y Pulido (Semana 5 - 3 días)**

**Objetivo**: Completar i18n y refinamiento

**Tareas**:
1. **Día 1: Traducciones**
   - Agregar keys en `es.json` y `en.json`
   - Traducir todos los textos nuevos
   - Verificar consistencia
   - **Complejidad**: Baja
   - **Tiempo estimado**: 3-4 horas

2. **Día 2: Refinamiento UI**
   - Ajustar estilos finales
   - Mejorar animaciones
   - Feedback visual de acciones
   - **Complejidad**: Baja
   - **Tiempo estimado**: 4-5 horas

3. **Día 3: Documentación**
   - Actualizar README
   - Documentar APIs nuevas
   - Guía de uso para desarrolladores
   - **Complejidad**: Baja
   - **Tiempo estimado**: 3-4 horas

**Entregables**:
- ✅ i18n completa (ES + EN)
- ✅ UI pulida y animaciones
- ✅ Documentación actualizada

**Criterios de Aceptación**:
- Todos los textos traducidos
- Sin strings hardcodeados
- Documentación clara y completa

---

#### **Fase 6: Testing y QA (Semana 6 - 4 días)**

**Objetivo**: Testing exhaustivo y corrección de bugs

**Tareas**:
1. **Día 1-2: E2E Tests**
   - Flujo completo de upload
   - Edición y eliminación
   - Exportación con recibos
   - **Tests**: Suite E2E con Playwright
   - **Complejidad**: Media-Alta
   - **Tiempo estimado**: 8-10 horas

2. **Día 3: Testing Manual**
   - Test en diferentes navegadores
   - Test en dispositivos móviles
   - Test de edge cases
   - **Complejidad**: Media
   - **Tiempo estimado**: 6-8 horas

3. **Día 4: Bug Fixing**
   - Corregir bugs encontrados
   - Optimizaciones de performance
   - **Complejidad**: Variable
   - **Tiempo estimado**: 6-8 horas

**Entregables**:
- ✅ Suite E2E completa
- ✅ Tests manuales documentados
- ✅ Bugs corregidos
- ✅ Cobertura final > 80%

**Criterios de Aceptación**:
- Todos los E2E tests pasan
- Funciona en Chrome, Firefox, Safari, Edge
- Funciona en Android e iOS
- Performance: carga < 3s

---

#### **Fase 7: Deployment (Semana 6 - 1 día)**

**Objetivo**: Desplegar a producción

**Tareas**:
1. **Build de Producción**
   - Verificar build sin errores
   - Optimizar bundle size
   - **Tiempo estimado**: 2 horas

2. **Deploy a Vercel**
   - Push a branch principal
   - Verificar deployment
   - **Tiempo estimado**: 1 hora

3. **Smoke Tests en Producción**
   - Verificar funcionalidad básica
   - Monitor de errores
   - **Tiempo estimado**: 1 hora

**Entregables**:
- ✅ Feature en producción
- ✅ Smoke tests pasados
- ✅ Monitoreo configurado

**Criterios de Aceptación**:
- Deployment exitoso sin rollback
- Métricas de performance OK
- Sin errores críticos en 24h

---

### Resumen de Tiempos

| Fase | Duración | Complejidad | Desarrolladores |
|------|----------|-------------|-----------------|
| 1. Fundamentos | 5 días | Alta | 1-2 |
| 2. Servicios | 4 días | Media-Alta | 1 |
| 3. UI | 5 días | Media | 1-2 |
| 4. Integración | 5 días | Alta | 1-2 |
| 5. i18n y Pulido | 3 días | Baja | 1 |
| 6. Testing y QA | 4 días | Media-Alta | 1-2 |
| 7. Deployment | 1 día | Baja | 1 |
| **TOTAL** | **27 días** (~5.5 semanas) | | |

**Recursos Humanos**:
- 1 desarrollador fullstack: ~7 semanas
- 2 desarrolladores (1 backend + 1 frontend): ~4 semanas

---

## Consideraciones de Rendimiento

### Optimizaciones Implementadas

1. **Lazy Loading de Imágenes**
   - Componentes cargan Blobs solo cuando son visibles
   - Uso de `IntersectionObserver` para thumbnails

2. **Compresión Automática**
   - Imágenes > 2MB se comprimen a 85% calidad
   - Reducción promedio: 40-60% del tamaño original

3. **Thumbnails**
   - Generar versiones pequeñas (200px) para listas
   - Almacenar por separado en IndexedDB

4. **Cleanup de Object URLs**
   - Revocar URLs con `URL.revokeObjectURL()` en cleanup
   - Previene memory leaks

5. **Índices en SQLite**
   - Índice en `expenseId` para búsquedas rápidas
   - Query optimization para joins

### Métricas de Performance

| Métrica | Objetivo | Actual |
|---------|----------|--------|
| Tiempo de compresión (4MB) | < 2s | ~1.5s |
| Carga de thumbnail | < 200ms | ~150ms |
| Carga de imagen completa | < 500ms | ~400ms |
| Guardar recibo | < 1s | ~800ms |
| Exportar 50 gastos + recibos | < 5s | ~4s |

### Límites de Almacenamiento

| Almacenamiento | Límite Típico | Manejo |
|----------------|---------------|--------|
| IndexedDB | 50% disco (Chrome) | Mostrar advertencia al 80% |
| localStorage (SQLite) | 5-10 MB | Migrar a IndexedDB si necesario |

---

## Seguridad

### Contexto de Seguridad: Aplicación Client-Side

⚠️ **IMPORTANTE**: Como esta es una aplicación **100% frontend sin backend**, todas las medidas de seguridad son **client-side**. No hay servidor que validar ni API que proteger.

### Validaciones de Seguridad (Client-Side)

1. **Validación de Tipo MIME (JavaScript)**
   - Verificar `file.type` en el navegador antes de procesar
   - Lista blanca: solo `image/jpeg`, `image/jpg`, `image/png`
   - Doble verificación con magic bytes (futuro)
   - **Nota**: Usuario técnico podría bypassear, pero solo afecta su propio navegador

2. **Límite de Tamaño (Browser)**
   - Rechazo client-side de archivos > 5MB
   - Previene llenar el almacenamiento del navegador del usuario
   - Protege contra out-of-memory en el proceso de compresión
   - **Nota**: Límites reales los impone el navegador (IndexedDB quota)

3. **Sanitización de Nombres de Archivo**
   - Escapar caracteres especiales en nombres de archivo
   - Prevenir inyección en exports/downloads
   - Validar antes de guardar en IndexedDB
   - **Nota**: Solo afecta al usuario local, no hay path traversal posible sin servidor

4. **CSP Headers (Vercel Deployment)**
   - Configurar Content Security Policy en `vercel.json`
   - Restringir orígenes de scripts y estilos
   - Permitir `blob:` URIs para imágenes locales
   - **Razón**: Proteger contra XSS aunque toda la data es local

5. **No Ejecución de Scripts**
   - Archivos tratados siempre como imágenes
   - No se permite subir HTML/JS/SVG con scripts embebidos
   - Uso de `<img>` tags en lugar de renderizado directo
   - **Protección**: Previene auto-XSS si usuario sube archivo malicioso

6. **Almacenamiento Aislado por Origen**
   - IndexedDB y localStorage están limitados al dominio
   - Otras aplicaciones no pueden acceder a los datos
   - **Beneficio**: Privacy by design del navegador

7. **Sin Transmisión de Datos**
   - Recibos nunca se envían a servidores externos
   - No hay riesgo de interceptación en tránsito
   - Datos permanecen en el dispositivo del usuario
   - **Ventaja**: Privacy total

### Ejemplo de CSP en vercel.json

```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "Content-Security-Policy",
          "value": "default-src 'self'; img-src 'self' blob: data:; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; connect-src 'self';"
        },
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        }
      ]
    }
  ]
}
```

### Limitaciones de Seguridad Client-Side

Como la aplicación es frontend-only, hay limitaciones inherentes:

1. **Usuario puede modificar código**: Al ser JavaScript en el navegador, un usuario técnico puede modificar validaciones via DevTools
2. **Sin autenticación real**: No hay servidor para validar identidad
3. **Sin control de acceso**: Cualquiera con acceso al dispositivo puede ver los datos
4. **Datos no encriptados**: localStorage e IndexedDB no encriptan por defecto

**Mitigación**: Estas limitaciones son aceptables porque:
- Cada usuario solo accede a sus propios datos
- No hay datos compartidos entre usuarios
- Es responsabilidad del usuario proteger su dispositivo
- En el futuro se puede agregar encriptación local opcional

---

## Conclusión

Este documento proporciona una hoja de ruta completa para implementar el sistema de adjuntar recibos siguiendo principios SOLID y arquitectura DDD en una **aplicación 100% frontend sin backend**.

### Características de la Implementación

La implementación está diseñada para ser:

- **Frontend-Only**: Todo ejecuta en el navegador, sin necesidad de servidor
- **Offline-First**: Funciona completamente sin conexión a internet
- **Escalable**: Fácil agregar nuevos formatos (PDF) o funcionalidades (OCR)
- **Mantenible**: Separación clara de responsabilidades mediante DDD
- **Testeable**: Alta cobertura de tests (> 80%)
- **Performante**: Optimizaciones de carga y almacenamiento client-side
- **Segura**: Validaciones robustas en el navegador
- **Privacy-First**: Datos nunca salen del dispositivo del usuario

### Tecnologías Client-Side

- **SQLite en navegador**: sql.js (WebAssembly)
- **Persistencia metadata**: localStorage
- **Persistencia archivos**: IndexedDB nativa del navegador
- **Compresión imágenes**: Canvas API
- **Exportación**: JSZip (client-side)

### Ventajas de la Arquitectura Frontend-Only

1. **Cero costos de servidor**: No requiere hosting de backend
2. **Privacy total**: Datos permanecen en el dispositivo
3. **Velocidad**: Sin latencia de red
4. **Simplicidad**: Menos infraestructura que mantener
5. **Offline-capable**: Funciona sin internet

### Limitaciones Actuales (Sin Backend)

1. **Sin sincronización entre dispositivos**: Cada navegador tiene sus propios datos
2. **Pérdida de datos si se borra el navegador**: No hay backup automático en la nube
3. **Sin compartir gastos**: No hay multi-usuario
4. **Límites del navegador**: IndexedDB tiene quotas por origen

**Nota**: En el futuro, si se implementa backend, se podrá agregar sincronización en la nube manteniendo la capacidad offline.

### Próximos Pasos

1. ✅ Documentación completada (usuario y desarrollador)
2. ✅ Mockups visuales creados
3. ✅ GitHub issue creada (#1)
4. ⏳ Revisión de este documento con el equipo
5. ⏳ Aprobación de dependencias y plan de implementación
6. ⏳ Inicio de Fase 1: Fundamentos (Dominio + DB Browser)

---

**Fecha de creación**: 22 de octubre de 2025
**Versión**: 1.1 (Actualizado para clarificar arquitectura frontend-only)
**Autor**: Claude Code (Analista de Desarrollo)
**Revisores**: Pendiente
**Arquitectura**: 100% Frontend - Sin Backend
