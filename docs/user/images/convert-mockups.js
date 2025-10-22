const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const mockups = [
  { html: 'mockup-1-form-with-uploader.html', png: 'receipt-attachment-1-form-with-uploader.png', width: 1400, height: 1200 },
  { html: 'mockup-2-file-uploaded.html', png: 'receipt-attachment-2-file-uploaded.png', width: 1400, height: 1200 },
  { html: 'mockup-3-preview-modal.html', png: 'receipt-attachment-3-preview-modal.png', width: 1400, height: 1000 },
  { html: 'mockup-4-expense-list.html', png: 'receipt-attachment-4-expense-list.png', width: 1400, height: 1400 },
  { html: 'mockup-5-expense-detail.html', png: 'receipt-attachment-5-expense-detail.png', width: 1400, height: 1200 },
  { html: 'mockup-6-dashboard.html', png: 'receipt-attachment-6-dashboard.png', width: 1400, height: 1400 },
  { html: 'mockup-7-export-modal.html', png: 'receipt-attachment-7-export-modal.png', width: 1400, height: 1200 },
  { html: 'mockup-8-mobile-camera.html', png: 'receipt-attachment-8-mobile-camera.png', width: 400, height: 850 },
];

(async () => {
  console.log('🚀 Starting mockup conversion to PNG...\n');

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    for (let i = 0; i < mockups.length; i++) {
      const mockup = mockups[i];
      const htmlPath = path.join(__dirname, mockup.html);
      const pngPath = path.join(__dirname, mockup.png);

      console.log(`[${i + 1}/${mockups.length}] Converting ${mockup.html}...`);

      if (!fs.existsSync(htmlPath)) {
        console.log(`   ❌ File not found: ${htmlPath}`);
        continue;
      }

      const page = await browser.newPage();
      await page.setViewport({
        width: mockup.width,
        height: mockup.height,
        deviceScaleFactor: 2 // Retina quality
      });

      await page.goto(`file://${htmlPath}`, {
        waitUntil: 'networkidle0'
      });

      // Wait a bit for any animations/fonts to load
      await new Promise(resolve => setTimeout(resolve, 500));

      await page.screenshot({
        path: pngPath,
        fullPage: true,
        type: 'png'
      });

      const stats = fs.statSync(pngPath);
      const sizeKB = (stats.size / 1024).toFixed(1);
      console.log(`   ✅ Created ${mockup.png} (${sizeKB} KB)`);

      await page.close();
    }

    console.log('\n✨ Conversion complete! All mockups saved as PNG files.');
    console.log(`📁 Location: ${__dirname}`);

  } catch (error) {
    console.error('❌ Error during conversion:', error);
  } finally {
    await browser.close();
  }
})();
