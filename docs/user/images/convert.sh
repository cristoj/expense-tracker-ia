#!/bin/bash

# Receipt Attachment Mockups - PNG Conversion Script
# This script helps convert HTML mockups to PNG images

echo "========================================"
echo "Receipt Attachment Mockups Converter"
echo "========================================"
echo ""

# Check if we're in the correct directory
if [ ! -f "mockup-1-form-with-uploader.html" ]; then
    echo "❌ Error: Please run this script from the images directory"
    echo "   Expected location: docs/user/images/"
    exit 1
fi

echo "Select conversion method:"
echo ""
echo "1) Automated conversion (requires Node.js and Puppeteer)"
echo "2) View in browser for manual screenshots"
echo "3) View index gallery"
echo "4) Install Puppeteer"
echo "5) Exit"
echo ""
read -p "Enter your choice (1-5): " choice

case $choice in
    1)
        echo ""
        echo "Running automated conversion..."
        echo ""

        # Check if node is installed
        if ! command -v node &> /dev/null; then
            echo "❌ Node.js is not installed."
            echo "   Install it from: https://nodejs.org/"
            exit 1
        fi

        # Check if puppeteer is installed
        if [ ! -d "node_modules/puppeteer" ]; then
            echo "⚠️  Puppeteer not found."
            echo "   Installing Puppeteer... (this may take a few minutes)"
            npm install puppeteer
            echo ""
        fi

        # Run conversion
        node convert-to-png.js

        echo ""
        echo "✅ Conversion complete!"
        echo ""
        read -p "Press Enter to continue..."
        ;;

    2)
        echo ""
        echo "Opening mockups in browser for manual screenshots..."
        echo ""
        echo "To take screenshots in Chrome/Edge:"
        echo "  1. Press F12 to open DevTools"
        echo "  2. Press Ctrl+Shift+P"
        echo "  3. Type 'screenshot'"
        echo "  4. Select 'Capture full size screenshot'"
        echo ""

        # Detect the operating system and open browser
        if [[ "$OSTYPE" == "linux-gnu"* ]]; then
            xdg-open mockup-1-form-with-uploader.html 2>/dev/null &
            sleep 1
            xdg-open mockup-2-file-uploaded.html 2>/dev/null &
            sleep 1
            xdg-open mockup-3-preview-modal.html 2>/dev/null &
            sleep 1
            xdg-open mockup-4-expense-list.html 2>/dev/null &
            sleep 1
            xdg-open mockup-5-expense-detail.html 2>/dev/null &
            sleep 1
            xdg-open mockup-6-dashboard.html 2>/dev/null &
            sleep 1
            xdg-open mockup-7-export-modal.html 2>/dev/null &
            sleep 1
            xdg-open mockup-8-mobile-camera.html 2>/dev/null &
        elif [[ "$OSTYPE" == "darwin"* ]]; then
            open mockup-*.html
        else
            echo "Please manually open the HTML files in your browser"
        fi

        echo ""
        echo "All mockup files opened in your default browser."
        echo ""
        read -p "Press Enter to continue..."
        ;;

    3)
        echo ""
        echo "Opening mockup gallery..."
        echo ""

        # Open the index gallery
        if [[ "$OSTYPE" == "linux-gnu"* ]]; then
            xdg-open index.html 2>/dev/null &
        elif [[ "$OSTYPE" == "darwin"* ]]; then
            open index.html
        else
            echo "Please manually open index.html in your browser"
        fi

        echo "Gallery opened. You can view all mockups in one place."
        echo ""
        read -p "Press Enter to continue..."
        ;;

    4)
        echo ""
        echo "Installing Puppeteer..."
        echo ""

        # Check if node is installed
        if ! command -v node &> /dev/null; then
            echo "❌ Node.js is not installed."
            echo "   Install it from: https://nodejs.org/"
            exit 1
        fi

        npm install puppeteer

        echo ""
        echo "✅ Puppeteer installed successfully!"
        echo "   You can now use option 1 for automated conversion."
        echo ""
        read -p "Press Enter to continue..."
        ;;

    5)
        echo "Goodbye!"
        exit 0
        ;;

    *)
        echo "Invalid choice. Please run the script again."
        exit 1
        ;;
esac

# Check if PNG files were created
png_count=$(ls -1 receipt-attachment-*.png 2>/dev/null | wc -l)

if [ $png_count -gt 0 ]; then
    echo ""
    echo "========================================"
    echo "PNG Files Summary"
    echo "========================================"
    echo ""
    echo "Found $png_count PNG file(s):"
    echo ""
    ls -lh receipt-attachment-*.png 2>/dev/null
    echo ""
fi

echo "For more information, see:"
echo "  - README.md (detailed documentation)"
echo "  - QUICK_START.md (quick reference)"
echo "  - SUMMARY.md (overview)"
echo ""
