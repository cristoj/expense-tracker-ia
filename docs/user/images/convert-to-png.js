#!/usr/bin/env node

/**
 * Convert HTML mockups to PNG images using Puppeteer
 *
 * Usage:
 *   1. Install dependencies: npm install puppeteer
 *   2. Run script: node convert-to-png.js
 *
 * This will generate PNG images from all HTML mockup files
 */

const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const mockups = [
  {
    file: 'mockup-1-form-with-uploader.html',
    output: 'receipt-attachment-1-form-with-uploader.png',
    width: 1400,
    description: 'Expense form with receipt uploader'
  },
  {
    file: 'mockup-2-file-uploaded.html',
    output: 'receipt-attachment-2-file-uploaded.png',
    width: 1400,
    description: 'Expense form with uploaded file'
  },
  {
    file: 'mockup-3-preview-modal.html',
    output: 'receipt-attachment-3-preview-modal.png',
    width: 1400,
    description: 'Receipt preview modal'
  },
  {
    file: 'mockup-4-expense-list.html',
    output: 'receipt-attachment-4-expense-list.png',
    width: 1400,
    description: 'Expense list with receipt indicators'
  },
  {
    file: 'mockup-5-expense-detail.html',
    output: 'receipt-attachment-5-expense-detail.png',
    width: 1400,
    description: 'Expense detail with receipt section'
  },
  {
    file: 'mockup-6-dashboard.html',
    output: 'receipt-attachment-6-dashboard.png',
    width: 1400,
    description: 'Dashboard with receipt statistics'
  },
  {
    file: 'mockup-7-export-modal.html',
    output: 'receipt-attachment-7-export-modal.png',
    width: 1400,
    description: 'Export modal with receipt options'
  },
  {
    file: 'mockup-8-mobile-camera.html',
    output: 'receipt-attachment-8-mobile-camera.png',
    width: 400,
    description: 'Mobile camera interface'
  },
];

async function convertMockups() {
  console.log('🚀 Starting conversion of HTML mockups to PNG...\n');

  // Check if puppeteer is installed
  try {
    require.resolve('puppeteer');
  } catch (e) {
    console.error('❌ Error: Puppeteer is not installed.');
    console.error('Please run: npm install puppeteer\n');
    process.exit(1);
  }

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  let successCount = 0;
  let errorCount = 0;

  for (const mockup of mockups) {
    try {
      const inputPath = path.resolve(__dirname, mockup.file);
      const outputPath = path.resolve(__dirname, mockup.output);

      // Check if input file exists
      if (!fs.existsSync(inputPath)) {
        console.error(`❌ File not found: ${mockup.file}`);
        errorCount++;
        continue;
      }

      console.log(`📸 Converting: ${mockup.file}`);
      console.log(`   Description: ${mockup.description}`);

      const page = await browser.newPage();

      // Set viewport
      await page.setViewport({
        width: mockup.width,
        height: 1080,
        deviceScaleFactor: 2 // Retina/high-DPI for better quality
      });

      // Load the HTML file
      await page.goto('file://' + inputPath, {
        waitUntil: 'networkidle0',
        timeout: 30000
      });

      // Wait a bit for fonts and styles to load
      await page.waitForTimeout(1000);

      // Take screenshot
      await page.screenshot({
        path: outputPath,
        fullPage: true,
        type: 'png'
      });

      await page.close();

      // Get file size
      const stats = fs.statSync(outputPath);
      const fileSizeKB = (stats.size / 1024).toFixed(2);

      console.log(`   ✅ Created: ${mockup.output} (${fileSizeKB} KB)`);
      console.log(`   Dimensions: ${mockup.width}px wide\n`);

      successCount++;
    } catch (error) {
      console.error(`❌ Error converting ${mockup.file}:`, error.message);
      console.log('');
      errorCount++;
    }
  }

  await browser.close();

  // Summary
  console.log('─'.repeat(60));
  console.log('📊 Conversion Summary:');
  console.log(`   ✅ Successful: ${successCount}`);
  console.log(`   ❌ Failed: ${errorCount}`);
  console.log(`   📁 Total files: ${mockups.length}`);
  console.log('─'.repeat(60));

  if (successCount === mockups.length) {
    console.log('\n🎉 All mockups converted successfully!');
    console.log('📂 PNG files are ready in the same directory.\n');
  } else if (successCount > 0) {
    console.log('\n⚠️  Some mockups were converted, but there were errors.');
    console.log('Please check the output above for details.\n');
  } else {
    console.log('\n❌ No mockups were converted. Please check for errors.\n');
  }
}

// Run the conversion
convertMockups().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
