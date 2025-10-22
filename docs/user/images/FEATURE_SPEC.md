# Receipt Attachment Feature Specification

## Feature Overview

The Receipt Attachment feature allows users to attach physical or digital receipts to their expense entries, providing visual proof of transactions and improving expense documentation.

## User Stories

### US-1: Upload Receipt from File
**As a** user
**I want to** attach a receipt image from my device
**So that** I can keep digital copies of my expense receipts

**Acceptance Criteria:**
- User can click "Seleccionar Archivo" to browse files
- Supported formats: JPG, PNG, PDF
- Maximum file size: 5 MB
- File preview shown after upload
- User can delete uploaded file before saving

**Mockup Reference:** `mockup-1-form-with-uploader.html`, `mockup-2-file-uploaded.html`

---

### US-2: Capture Receipt with Camera
**As a** mobile user
**I want to** capture a receipt photo with my camera
**So that** I can quickly document expenses on the go

**Acceptance Criteria:**
- "Capturar Foto" button opens camera interface
- Camera shows alignment guides
- Auto-detection indicates when receipt is in frame
- Captured photo is automatically attached
- Works on both Android and iOS devices

**Mockup Reference:** `mockup-8-mobile-camera.html`, `mockup-1-form-with-uploader.html`

---

### US-3: Preview Receipt
**As a** user
**I want to** view my attached receipt in full size
**So that** I can verify the details are readable

**Acceptance Criteria:**
- "Vista Previa" button opens full-screen modal
- Receipt displays at readable size
- Metadata shown: filename, size, date, type
- Download button available
- Modal can be closed with X or Escape key

**Mockup Reference:** `mockup-3-preview-modal.html`

---

### US-4: Identify Expenses with Receipts
**As a** user
**I want to** see which expenses have receipts attached
**So that** I know which transactions are documented

**Acceptance Criteria:**
- Paperclip icon shown next to expenses with receipts
- Icon visible in expense list
- Icon has tooltip "Recibo adjunto"
- Consistent styling across the app

**Mockup Reference:** `mockup-4-expense-list.html`

---

### US-5: View Receipt in Expense Details
**As a** user
**I want to** see the receipt when viewing expense details
**So that** I can review the complete expense information

**Acceptance Criteria:**
- Dedicated "Recibo Adjunto" section in detail view
- Receipt thumbnail displayed
- Action buttons: Ver Recibo, Descargar, Compartir
- Section only shown if receipt exists

**Mockup Reference:** `mockup-5-expense-detail.html`

---

### US-6: Track Documentation Rate
**As a** user
**I want to** see statistics about my receipt documentation
**So that** I can monitor my expense tracking habits

**Acceptance Criteria:**
- Dashboard shows total receipts attached
- Percentage of expenses with documentation
- Card highlights when documentation rate is high (>70%)
- Recent expenses with receipts displayed

**Mockup Reference:** `mockup-6-dashboard.html`

---

### US-7: Export Expenses with Receipts
**As a** user
**I want to** include receipts when exporting my expenses
**So that** I can provide complete documentation for accounting

**Acceptance Criteria:**
- Checkbox "Incluir recibos adjuntos" in export modal
- ZIP structure preview shown when enabled
- File size estimate displayed
- Receipts organized in /recibos/ folder
- CSV references receipt filenames

**Mockup Reference:** `mockup-7-export-modal.html`

---

## Technical Requirements

### Data Model

#### Receipt Entity
```typescript
interface Receipt {
  id: string;
  expenseId: string;
  filename: string;
  originalFilename: string;
  mimeType: string;
  size: number;
  data: string; // Base64 encoded or Blob URL
  uploadedAt: Date;
  metadata?: {
    width?: number;
    height?: number;
    source?: 'camera' | 'file';
  };
}
```

#### Expense Entity Updates
```typescript
interface Expense {
  // ... existing fields
  receiptId?: string;
  hasReceipt: boolean; // Computed property
}
```

### Storage

#### Browser Storage (Current Architecture)
- Store receipt data as Base64 in SQLite database
- Separate `receipts` table with foreign key to `expenses`
- Implement size limits (recommend 5MB per receipt)
- Monitor total storage usage

#### Schema Migration
```sql
CREATE TABLE IF NOT EXISTS receipts (
  id TEXT PRIMARY KEY,
  expense_id TEXT NOT NULL,
  filename TEXT NOT NULL,
  original_filename TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size INTEGER NOT NULL,
  data TEXT NOT NULL,
  uploaded_at TEXT NOT NULL,
  metadata TEXT,
  FOREIGN KEY (expense_id) REFERENCES expenses(id) ON DELETE CASCADE
);

CREATE INDEX idx_receipts_expense_id ON receipts(expense_id);
```

### API Endpoints (Future Cloud Integration)

```typescript
// Upload receipt
POST /api/receipts
Content-Type: multipart/form-data
Body: { file: File, expenseId: string }
Response: { receiptId: string, url: string }

// Get receipt
GET /api/receipts/:id
Response: { receipt: Receipt, signedUrl: string }

// Delete receipt
DELETE /api/receipts/:id
Response: { success: boolean }

// Download receipt
GET /api/receipts/:id/download
Response: File download
```

### File Handling

#### Upload Process
1. Validate file type (MIME check)
2. Validate file size (<= 5MB)
3. Generate unique filename
4. Resize/compress if needed (optional)
5. Convert to Base64 or upload to storage
6. Save metadata to database
7. Update expense record

#### Camera Capture (Mobile)
1. Request camera permissions
2. Open camera with constraints (rear camera, high resolution)
3. Show preview with guides
4. Capture image
5. Compress/optimize
6. Attach to expense

### Performance Considerations

#### Image Optimization
- Compress images on upload (target: 200KB max for photos)
- Use progressive JPEG encoding
- Generate thumbnails for list views (100x100px)
- Lazy load full images

#### Storage Management
- Warn when approaching storage limits (80% of quota)
- Provide cleanup tools for old receipts
- Implement pagination for receipt lists

#### Loading States
- Show upload progress indicator
- Display skeleton loaders for images
- Handle offline scenarios gracefully

### Security

#### Validation
- MIME type validation (not just extension)
- File signature verification (magic bytes)
- Size limits enforced client and server-side
- Sanitize filenames

#### Privacy
- Receipts are user-private (never public)
- No EXIF data extraction without consent
- Secure deletion (overwrite data)

### Accessibility

- Alt text for receipt images
- Keyboard navigation for upload
- Screen reader announcements for upload states
- High contrast mode support
- Touch target sizes (minimum 44x44px)

## User Experience

### Upload Flow
1. User fills expense form
2. Scrolls to "Adjuntar Recibo" section
3. Clicks "Capturar Foto" or "Seleccionar Archivo"
4. Selects/captures receipt
5. Sees preview and confirmation
6. Can delete and re-upload if needed
7. Saves expense with receipt

### Mobile Camera Flow
1. User taps "Capturar Foto"
2. Permission prompt (first time only)
3. Camera opens with guides and instructions
4. User aligns receipt in frame
5. Detection indicator shows "Recibo detectado"
6. User taps large circular capture button
7. Review captured image
8. Confirm or retake

### Error Handling

#### File Too Large
```
⚠️ El archivo es demasiado grande
El tamaño máximo permitido es 5 MB.
Por favor, selecciona un archivo más pequeño.
```

#### Invalid Format
```
⚠️ Formato no compatible
Solo se permiten archivos JPG, PNG y PDF.
```

#### Camera Permission Denied
```
⚠️ Permiso de cámara denegado
Para capturar fotos de recibos, necesitamos acceso a tu cámara.
Por favor, habilita el permiso en la configuración de tu navegador.
```

#### Storage Full
```
⚠️ Almacenamiento lleno
No hay suficiente espacio para guardar el recibo.
Considera eliminar gastos antiguos o recibos que ya no necesites.
```

## Future Enhancements

### Phase 2 Features
- [ ] OCR text extraction from receipts
- [ ] Auto-fill expense amount from receipt
- [ ] Receipt image editing (crop, rotate)
- [ ] Multiple receipts per expense
- [ ] Receipt categories/tags

### Phase 3 Features
- [ ] Cloud storage integration (S3, Google Drive)
- [ ] Receipt search by text content
- [ ] Expense report generation with receipts
- [ ] Email receipts directly to app
- [ ] Receipt templates for common merchants

### Advanced Features
- [ ] AI-powered receipt parsing
- [ ] Automatic categorization from receipts
- [ ] Currency detection and conversion
- [ ] Duplicate receipt detection
- [ ] Receipt sharing between users

## Testing Checklist

### Unit Tests
- [ ] Receipt upload validation
- [ ] File size limits
- [ ] MIME type checking
- [ ] Base64 encoding/decoding
- [ ] Database CRUD operations

### Integration Tests
- [ ] Upload and attach receipt to expense
- [ ] Delete receipt when expense deleted
- [ ] Export with receipts creates correct ZIP
- [ ] Camera capture on mobile devices

### UI Tests
- [ ] Upload button opens file picker
- [ ] Camera button opens camera
- [ ] Preview modal displays correctly
- [ ] Delete removes receipt
- [ ] Expense list shows paperclip icons

### Accessibility Tests
- [ ] Keyboard navigation works
- [ ] Screen reader announces states
- [ ] Alt text present on images
- [ ] Touch targets meet minimum size
- [ ] High contrast mode supported

### Performance Tests
- [ ] Large file upload (<5MB) completes
- [ ] Multiple receipts load quickly
- [ ] Export with 50+ receipts works
- [ ] Storage quota respected

### Browser/Device Tests
- [ ] Chrome desktop
- [ ] Firefox desktop
- [ ] Safari desktop
- [ ] Chrome mobile (Android)
- [ ] Safari mobile (iOS)
- [ ] Edge desktop

## Success Metrics

### Usage Metrics
- **Receipt Attachment Rate**: % of expenses with receipts
  - Target: 60% within 3 months
- **Camera vs File Upload**: Ratio of capture methods
- **Average Receipt Size**: Optimize for storage efficiency
  - Target: <200KB per receipt

### User Satisfaction
- **Feature Usage**: % of active users attaching receipts
  - Target: 70% of users
- **Support Tickets**: Receipt-related issues
  - Target: <5% of total tickets
- **User Feedback**: NPS score for feature
  - Target: >8/10

### Technical Metrics
- **Upload Success Rate**: % of successful uploads
  - Target: >95%
- **Storage Usage**: Average storage per user
  - Monitor: Stay under browser limits
- **Load Time**: Receipt preview load time
  - Target: <2 seconds

## Documentation Requirements

### User Documentation
- [ ] How to attach receipts guide
- [ ] Camera capture tutorial
- [ ] Export with receipts walkthrough
- [ ] Troubleshooting common issues

### Developer Documentation
- [ ] API documentation
- [ ] Database schema
- [ ] Storage architecture
- [ ] File handling best practices

### Video Tutorials
- [ ] Attaching receipts (2 min)
- [ ] Using camera capture (1 min)
- [ ] Exporting with receipts (2 min)

---

**Document Version**: 1.0
**Last Updated**: October 22, 2025
**Status**: Ready for Development
**Mockups**: 8 screens completed
