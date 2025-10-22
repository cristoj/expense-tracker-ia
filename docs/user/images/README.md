# Receipt Attachment Feature Mockups

This directory contains HTML mockups for the receipt attachment feature in the Expense Tracker AI application.

## Mockup Files

The following HTML mockups have been created:

1. **mockup-1-form-with-uploader.html** - Expense form with receipt upload section showing drop zone and two upload buttons
2. **mockup-2-file-uploaded.html** - Expense form after file upload with thumbnail, file info, and action buttons
3. **mockup-3-preview-modal.html** - Full-screen modal for receipt preview with metadata
4. **mockup-4-expense-list.html** - Expense list showing paperclip icons for items with receipts
5. **mockup-5-expense-detail.html** - Expense detail modal with receipt attachment section
6. **mockup-6-dashboard.html** - Dashboard with receipt statistics card
7. **mockup-7-export-modal.html** - Export modal with receipt inclusion options
8. **mockup-8-mobile-camera.html** - Mobile camera interface for capturing receipts

## Converting HTML to PNG

To convert these HTML mockups to PNG images, follow these methods:

### Method 1: Browser Screenshot (Recommended)

1. Open each HTML file in a modern web browser (Chrome, Firefox, or Edge)
2. Use browser developer tools to set viewport size:
   - For desktop mockups: 1400px width
   - For mobile mockup: 400px width
3. Take a full-page screenshot:
   - **Chrome/Edge**: Press `F12` > `Ctrl+Shift+P` > Type "Capture full size screenshot"
   - **Firefox**: Press `F12` > Click "..." menu > "Take a screenshot" > "Save full page"
4. Save with the corresponding name (e.g., `receipt-attachment-1-form-with-uploader.png`)

### Method 2: Using Command Line (Linux/Mac)

If you have `wkhtmltoimage` installed:

```bash
# Install wkhtmltoimage (Ubuntu/Debian)
sudo apt-get install wkhtmltopdf

# Convert each file
wkhtmltoimage --width 1400 mockup-1-form-with-uploader.html receipt-attachment-1-form-with-uploader.png
wkhtmltoimage --width 1400 mockup-2-file-uploaded.html receipt-attachment-2-file-uploaded.png
wkhtmltoimage --width 1400 mockup-3-preview-modal.html receipt-attachment-3-preview-modal.png
wkhtmltoimage --width 1400 mockup-4-expense-list.html receipt-attachment-4-expense-list.png
wkhtmltoimage --width 1400 mockup-5-expense-detail.html receipt-attachment-5-expense-detail.png
wkhtmltoimage --width 1400 mockup-6-dashboard.html receipt-attachment-6-dashboard.png
wkhtmltoimage --width 1400 mockup-7-export-modal.html receipt-attachment-7-export-modal.png
wkhtmltoimage --width 400 mockup-8-mobile-camera.html receipt-attachment-8-mobile-camera.png
```

### Method 3: Using Online Tools

Visit [HTML to Image Converter](https://htmlcsstoimage.com/) and:
1. Paste the HTML content
2. Set the viewport width (1400px for desktop, 400px for mobile)
3. Generate and download the PNG

### Method 4: Using Node.js (Puppeteer)

Create a script `convert.js`:

```javascript
const puppeteer = require('puppeteer');
const path = require('path');

const mockups = [
  { file: 'mockup-1-form-with-uploader.html', output: 'receipt-attachment-1-form-with-uploader.png', width: 1400 },
  { file: 'mockup-2-file-uploaded.html', output: 'receipt-attachment-2-file-uploaded.png', width: 1400 },
  { file: 'mockup-3-preview-modal.html', output: 'receipt-attachment-3-preview-modal.png', width: 1400 },
  { file: 'mockup-4-expense-list.html', output: 'receipt-attachment-4-expense-list.png', width: 1400 },
  { file: 'mockup-5-expense-detail.html', output: 'receipt-attachment-5-expense-detail.png', width: 1400 },
  { file: 'mockup-6-dashboard.html', output: 'receipt-attachment-6-dashboard.png', width: 1400 },
  { file: 'mockup-7-export-modal.html', output: 'receipt-attachment-7-export-modal.png', width: 1400 },
  { file: 'mockup-8-mobile-camera.html', output: 'receipt-attachment-8-mobile-camera.png', width: 400 },
];

(async () => {
  const browser = await puppeteer.launch();

  for (const mockup of mockups) {
    const page = await browser.newPage();
    await page.setViewport({ width: mockup.width, height: 1080 });
    await page.goto('file://' + path.resolve(__dirname, mockup.file));
    await page.screenshot({ path: mockup.output, fullPage: true });
    console.log(`Created: ${mockup.output}`);
  }

  await browser.close();
})();
```

Run:
```bash
npm install puppeteer
node convert.js
```

## Design Specifications

### Color Palette
- Primary Blue: `#2563eb` (blue-600)
- Primary Blue Hover: `#1d4ed8` (blue-700)
- Success Green: `#10b981` (green-600)
- Warning Orange: `#f59e0b` (orange-600)
- Danger Red: `#ef4444` (red-600)
- Background: `#f3f4f6` (gray-100)

### Typography
- Font Family: System fonts (-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto)
- Headings: Font weight 700 (bold)
- Body: Font weight 400 (regular)
- Small text: Font weight 500 (medium)

### Spacing
- Consistent padding: 1.5rem (24px) for cards
- Gap between elements: 1rem (16px)
- Border radius: 0.5rem (8px) for most elements

### Icons
- Icon library: Font Awesome 6.4.0
- Icon sizes: 16px (small), 20px (medium), 24px (large)

## Feature Description

The receipt attachment feature allows users to:

1. **Upload receipts** via camera capture or file selection
2. **Preview receipts** in a full-screen modal
3. **View attached receipts** in expense list and details
4. **Track documentation rate** in the dashboard
5. **Export receipts** along with expense data in ZIP format
6. **Mobile-optimized camera** interface for quick captures

## Next Steps

After converting the HTML mockups to PNG:

1. Review the images for quality and consistency
2. Use them in documentation, presentations, or design reviews
3. Share with stakeholders for feedback
4. Reference them during implementation planning

## Notes

- All mockups use Spanish language as per project default
- Light mode is shown (dark mode can be added if needed)
- Icons use Font Awesome library (requires internet connection to display)
- Mockups are responsive-ready but shown in desktop/mobile specific sizes
