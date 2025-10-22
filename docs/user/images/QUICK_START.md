# Quick Start Guide - Converting Mockups to PNG

## Easiest Method: Browser Screenshots

1. **Open each HTML file** in your web browser (double-click the file)

2. **Take a screenshot:**
   - **Chrome/Edge:**
     - Press `F12` to open DevTools
     - Press `Ctrl+Shift+P` (or `Cmd+Shift+P` on Mac)
     - Type "screenshot"
     - Select "Capture full size screenshot"

   - **Firefox:**
     - Press `F12` to open DevTools
     - Click the `...` menu
     - Click "Take a screenshot"
     - Click "Save full page"

3. **Rename the file** to match the expected name:
   - `mockup-1-form-with-uploader.html` → `receipt-attachment-1-form-with-uploader.png`
   - `mockup-2-file-uploaded.html` → `receipt-attachment-2-file-uploaded.png`
   - etc.

## Automated Method: Using the Conversion Script

### Step 1: Install Dependencies

In the terminal, navigate to this directory and run:

```bash
cd /home/cristo/www/html/curso-claude-code/expense-tracker-ai/docs/user/images
npm install puppeteer
```

### Step 2: Run the Conversion Script

```bash
node convert-to-png.js
```

This will automatically:
- Convert all 8 HTML mockups to PNG
- Use high-resolution (2x scale) for crisp images
- Name files correctly
- Show progress and summary

### Step 3: Verify the Results

The script will create 8 PNG files:
- ✅ receipt-attachment-1-form-with-uploader.png
- ✅ receipt-attachment-2-file-uploaded.png
- ✅ receipt-attachment-3-preview-modal.png
- ✅ receipt-attachment-4-expense-list.png
- ✅ receipt-attachment-5-expense-detail.png
- ✅ receipt-attachment-6-dashboard.png
- ✅ receipt-attachment-7-export-modal.png
- ✅ receipt-attachment-8-mobile-camera.png

## Expected File Sizes

Each PNG should be:
- Desktop mockups: ~100-500 KB (1400px width)
- Mobile mockup: ~50-200 KB (400px width)

## Troubleshooting

### Issue: Puppeteer installation fails

**Solution:** Install Chromium separately:
```bash
sudo apt-get update
sudo apt-get install chromium-browser
```

### Issue: Fonts look different

**Solution:** The HTML files use web fonts from CDN. Ensure you have an internet connection when converting.

### Issue: Icons not showing

**Solution:** Font Awesome is loaded from CDN. Check your internet connection.

### Issue: Images are too large

**Solution:** You can compress them using:
```bash
# Install optipng
sudo apt-get install optipng

# Compress all PNGs
optipng -o5 *.png
```

## Alternative: Online Conversion

If you don't want to install Node.js/Puppeteer:

1. Visit https://www.web-capture.net/
2. Upload each HTML file
3. Set width to 1400px (or 400px for mobile)
4. Download the PNG
5. Rename appropriately

## Next Steps

After conversion:
1. Review each image for quality
2. Check that all elements are visible
3. Verify text is readable
4. Use images in documentation or presentations
