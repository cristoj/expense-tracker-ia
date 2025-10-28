REF #1

# Feature: Sistema de Adjuntar Recibos

## 📋 Resumen Ejecutivo

Nueva funcionalidad para adjuntar recibos fotográficos (JPG/PNG) a los gastos, mejorando la trazabilidad y documentación fiscal. **Implementación 100% frontend** usando almacenamiento del navegador.

---

## 🎯 Características Principales

- ✅ Adjuntar fotos de recibos desde cámara o archivo
- ✅ Almacenamiento local (SQLite + IndexedDB)
- ✅ Compresión automática de imágenes > 2MB
- ✅ Vista previa y descarga de recibos
- ✅ Indicadores visuales en lista de gastos (📎)
- ✅ Exportación a ZIP con recibos incluidos
- ✅ Funciona 100% offline

---

## 🎨 Mockups Visuales

### 1. Formulario de Carga
![Formulario con cargador de recibos](user/images/receipt-attachment-1-form-with-uploader.png)
*Sección de carga con botones para cámara y archivo*

### 2. Recibo Adjuntado
![Recibo adjuntado](user/images/receipt-attachment-2-file-uploaded.png)
*Vista previa con thumbnail y metadata*

### 3. Vista Previa Completa
![Modal de vista previa](user/images/receipt-attachment-3-preview-modal.png)
*Recibo en tamaño completo con opción de descarga*

### 4. Lista de Gastos
![Lista con indicadores](user/images/receipt-attachment-4-expense-list.png)
*Iconos 📎 indican gastos con recibo*

### 5. Detalle de Gasto
![Detalle con recibo](user/images/receipt-attachment-5-expense-detail.png)
*Modal mostrando gasto y recibo adjunto*

### 6. Dashboard
![Dashboard con estadísticas](user/images/receipt-attachment-6-dashboard.png)
*Card con métricas de recibos (32 de 45 = 71%)*

### 7. Exportación
![Modal de exportación](user/images/receipt-attachment-7-export-modal.png)
*Opción para incluir recibos en ZIP*

### 8. Captura Móvil
![Interfaz de cámara móvil](user/images/receipt-attachment-8-mobile-camera.png)
*Captura optimizada con guías de alineación*

---

## 🏗️ Arquitectura Técnica

### Almacenamiento (Browser-Only)

```
┌─────────────────────────────────────┐
│       NAVEGADOR (Client-Side)       │
├─────────────────────────────────────┤
│  localStorage          IndexedDB    │
│  ├─ expenses           ├─ Blobs     │
│  └─ receipts ✨         └─ Imágenes  │
│                                     │
│  sql.js (WebAssembly SQLite)       │
└─────────────────────────────────────┘
```

### Stack Técnico

- **Frontend**: React + TypeScript + Tailwind CSS
- **DB Metadata**: SQLite (sql.js) → localStorage
- **DB Archivos**: IndexedDB (API nativa navegador)
- **Compresión**: Canvas API
- **Exportación**: JSZip
- **i18n**: react-i18next (ES/EN)

### Nueva Tabla SQLite

```sql
CREATE TABLE receipts (
  id TEXT PRIMARY KEY,
  expenseId TEXT NOT NULL,
  fileName TEXT NOT NULL,
  fileSize INTEGER NOT NULL,
  mimeType TEXT NOT NULL,
  storagePath TEXT NOT NULL,
  uploadedAt TEXT NOT NULL,
  FOREIGN KEY (expenseId) REFERENCES expenses(id) ON DELETE CASCADE
);
```

---

## 📦 Componentes Nuevos

### Domain Layer
- `Receipt` entity (validaciones)
- `IReceiptRepository` interface
- `IReceiptStorageRepository` interface

### Infrastructure Layer
- `SQLiteReceiptRepository` (metadata)
- `IndexedDBReceiptStorageRepository` (Blobs)
- `IndexedDBService` (nuevo servicio)

### Application Layer
- `useReceipts` hook (CRUD)
- `useReceiptUpload` hook (upload)
- `ImageCompressionService` (validación/compresión)

### Presentation Layer
- `ReceiptUploader` component
- `ReceiptThumbnail` component
- `ReceiptPreviewModal` component
- Modificaciones en `ExpenseForm`, `ExpenseList`, `Dashboard`

---

## 📊 Especificaciones

| Aspecto | Especificación |
|---------|----------------|
| **Formatos** | JPG, JPEG, PNG |
| **Tamaño máximo** | 5 MB |
| **Compresión** | Automática si > 2MB (85% calidad) |
| **Resolución recomendada** | 1920x1080px |
| **Almacenamiento metadata** | SQLite → localStorage |
| **Almacenamiento archivos** | IndexedDB |
| **Persistencia** | Automática en cada operación |

---

## 🧪 Testing

### Cobertura Objetivo: > 80%

- **Unit Tests**: Entities, Services, Validaciones
- **Integration Tests**: Repositories, Hooks, IndexedDB
- **Component Tests**: UI components con React Testing Library
- **E2E Tests**: Flujo completo con Playwright

**Tests críticos**:
- Validación de formatos y tamaños
- Compresión de imágenes
- CRUD en SQLiteReceiptRepository
- CRUD en IndexedDBReceiptStorageRepository
- Cascade delete (gasto → recibo)
- Exportación con recibos en ZIP

---

## 📅 Plan de Implementación

### 7 Fases - 27 días (5.5 semanas / 1 dev)

| Fase | Duración | Tareas Clave |
|------|----------|--------------|
| **1. Fundamentos** | 5 días | Domain entities, DB tables, Repositories |
| **2. Servicios** | 4 días | ImageCompressionService, Hooks |
| **3. UI** | 5 días | Componentes React, Integración |
| **4. Integración** | 5 días | ExpenseList, Dashboard, Export |
| **5. i18n** | 3 días | Traducciones ES/EN, Refinamiento |
| **6. Testing** | 4 días | Unit, Integration, E2E tests |
| **7. Deploy** | 1 día | Build, Vercel, Smoke tests |

---

## 🔒 Seguridad (Client-Side)

⚠️ **Aplicación frontend-only**: Todas las validaciones son client-side

### Medidas Implementadas

1. **Validación MIME**: Lista blanca (JPG, PNG)
2. **Límite tamaño**: Rechazo > 5MB
3. **Sanitización**: Nombres de archivo
4. **CSP Headers**: Content Security Policy en Vercel
5. **No scripts**: Solo imágenes, no SVG/HTML con scripts
6. **Aislamiento**: IndexedDB limitada al dominio
7. **Privacy**: Datos nunca salen del dispositivo

### Limitaciones Conocidas

- Sin autenticación (no hay servidor)
- Sin sincronización entre dispositivos
- Usuario técnico puede modificar código (DevTools)
- Datos no encriptados en navegador

**Aceptable porque**: Cada usuario solo accede a sus propios datos locales.

---

## 📈 Dependencias Nuevas

```json
{
  "dependencies": {
    "jszip": "^3.10.1"
  },
  "devDependencies": {
    "@types/jszip": "^3.4.1",
    "@playwright/test": "^1.48.0",
    "vitest": "^2.1.8",
    "fake-indexeddb": "^6.0.0"
  }
}
```

---

## ✨ Ventajas

### Para Usuarios
- 📎 Documentación completa de gastos
- 💼 Preparado para auditorías fiscales
- 📱 Captura instantánea desde móvil
- 🔒 Privacy total (datos locales)
- ⚡ Funciona offline

### Para Desarrollo
- 🏗️ Arquitectura DDD/SOLID mantenida
- 🧪 Alta cobertura de tests (>80%)
- 📦 Código modular y escalable
- 💰 Cero costos de servidor
- 🚀 Sin complejidad de backend

---

## 📝 Limitaciones Actuales

1. **Sin sincronización**: Cada navegador tiene sus datos
2. **Sin backup cloud**: Depende de localStorage/IndexedDB del navegador
3. **Límites navegador**: IndexedDB quota ~50% del disco (Chrome)
4. **Pérdida si se borra navegador**: Recomendar exportar periódicamente

**Futuro**: Backend opcional para sync en la nube manteniendo capacidad offline.

---

## 📚 Documentación Completa

### Documentos Generados

1. **Usuario**: `docs/user/receipt-attachment.md` (16 KB)
   - Guía visual paso a paso
   - Casos de uso
   - FAQ (12 preguntas)
   - Compatibilidad navegadores

2. **Desarrollador**: `docs/dev/receipt-attachment.md` (75 KB)
   - Arquitectura completa DDD
   - Código TypeScript de ejemplo
   - Plan de testing detallado
   - Guía de implementación 7 fases

3. **Mockups**: `docs/user/images/` (8 imágenes PNG, 2.7 MB)
   - Formularios, modales, listas
   - Dashboard, exportación
   - Vista móvil con cámara

4. **GitHub Issue**: [#1](https://github.com/cristoj/expense-tracker-ia/issues/1)
   - Enhancement con todos los detalles
   - Criterios de aceptación
   - Plan de implementación

---

## 🎯 Criterios de Aceptación

- [ ] Usuario puede capturar recibo con cámara
- [ ] Usuario puede seleccionar recibo desde archivo
- [ ] Imágenes > 2MB se comprimen automáticamente
- [ ] Vista previa funciona en modal
- [ ] Descarga de recibos funciona
- [ ] Icono 📎 se muestra en gastos con recibo
- [ ] Exportación genera ZIP con CSV + recibos
- [ ] Cascade delete: eliminar gasto → elimina recibo
- [ ] Funciona en Chrome, Firefox, Safari, Edge
- [ ] Funciona en móviles Android/iOS
- [ ] Traducciones ES/EN completas
- [ ] Tests pasan con >80% cobertura
- [ ] Dark mode soportado
- [ ] Performance: compresión < 2s (4MB)

---

## 🚀 Estado Actual

- ✅ Documentación completa (usuario + desarrollador)
- ✅ Mockups visuales (8 imágenes PNG)
- ✅ GitHub issue creada (#1)
- ✅ Plan de implementación 7 fases
- ✅ Arquitectura DDD definida
- ⏳ Pendiente: Aprobación e inicio Fase 1

---

## 📞 Contacto

**Repositorio**: https://github.com/cristoj/expense-tracker-ia
**Issue**: https://github.com/cristoj/expense-tracker-ia/issues/1
**Documentación**: `docs/user/receipt-attachment.md` y `docs/dev/receipt-attachment.md`

---

**Versión**: 1.1
**Fecha**: 22 de octubre de 2025
**Arquitectura**: 100% Frontend - Sin Backend
**Estado**: Documentación completada, pendiente implementación