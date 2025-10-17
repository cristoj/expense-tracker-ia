import { FC, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';
import { ExpenseCategory } from '../../../domain/types/Expense.types';
import { useAdvancedExport, ExportFormat } from '../../../application/hooks/useAdvancedExport';
import { getCategoryTranslationKey } from '../../../utils/categoryTranslation';
import { format } from 'date-fns';

interface AdvancedExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const categories: ExpenseCategory[] = ['Food', 'Transportation', 'Entertainment', 'Shopping', 'Bills', 'Other'];

const formatIcons: Record<ExportFormat, string> = {
  csv: '📊',
  json: '{ }',
  pdf: '📄',
};

const formatDescriptions: Record<ExportFormat, { title: string; desc: string }> = {
  csv: {
    title: 'CSV (Excel)',
    desc: 'Spreadsheet format, perfect for Excel or Google Sheets',
  },
  json: {
    title: 'JSON',
    desc: 'Structured data format, ideal for developers and data analysis',
  },
  pdf: {
    title: 'PDF Document',
    desc: 'Professional report format, ready to print or share',
  },
};

export const AdvancedExportModal: FC<AdvancedExportModalProps> = ({ isOpen, onClose }) => {
  const { t } = useTranslation();
  const { generatePreview, performExport, clearPreview, previewData, isExporting, isLoadingPreview } =
    useAdvancedExport();

  // Form state
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('csv');
  const [filename, setFilename] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<ExpenseCategory[]>([]);
  const [showPreview, setShowPreview] = useState(false);

  // Initialize filename on open
  useEffect(() => {
    if (isOpen) {
      const today = new Date().toISOString().split('T')[0];
      setFilename(`expenses_${today}`);
    }
  }, [isOpen]);

  // Auto-generate preview when filters change
  useEffect(() => {
    if (isOpen && showPreview) {
      const timer = setTimeout(() => {
        generatePreview(
          {
            startDate: startDate || undefined,
            endDate: endDate || undefined,
          },
          selectedCategories.length > 0 ? selectedCategories : undefined
        );
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [startDate, endDate, selectedCategories, isOpen, showPreview, generatePreview]);

  const handleCategoryToggle = (category: ExpenseCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category]
    );
  };

  const handlePreview = () => {
    setShowPreview(true);
    generatePreview(
      {
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      },
      selectedCategories.length > 0 ? selectedCategories : undefined
    );
  };

  const handleExport = async () => {
    await performExport({
      format: selectedFormat,
      filename,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      categories: selectedCategories.length > 0 ? selectedCategories : undefined,
    });
    handleClose();
  };

  const handleClose = () => {
    clearPreview();
    setShowPreview(false);
    setStartDate('');
    setEndDate('');
    setSelectedCategories([]);
    onClose();
  };

  const hasFilters = startDate || endDate || selectedCategories.length > 0;

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Advanced Data Export" size="xl">
      <div className="space-y-6">
        {/* Format Selection */}
        <div>
          <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">
            1. Select Export Format
          </label>
          <div className="grid grid-cols-3 gap-3">
            {(['csv', 'json', 'pdf'] as ExportFormat[]).map((format) => (
              <button
                key={format}
                onClick={() => setSelectedFormat(format)}
                className={`p-4 border-2 rounded-lg transition-all hover:shadow-md ${
                  selectedFormat === format
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 shadow-md'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
              >
                <div className="text-3xl mb-2">{formatIcons[format]}</div>
                <div className="font-semibold text-gray-900 dark:text-gray-100 text-sm">
                  {formatDescriptions[format].title}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {formatDescriptions[format].desc}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Filename Input */}
        <div>
          <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">
            2. Custom Filename
          </label>
          <Input
            value={filename}
            onChange={(e) => setFilename(e.target.value)}
            placeholder="expenses_export"
            className="font-mono"
          />
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Extension (.{selectedFormat}) will be added automatically
          </p>
        </div>

        {/* Filters */}
        <div>
          <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">
            3. Apply Filters (Optional)
          </label>

          {/* Date Range */}
          <div className="mb-4">
            <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">Date Range</p>
            <div className="grid grid-cols-2 gap-3">
              <Input
                type="date"
                label="From"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                max={endDate || new Date().toISOString().split('T')[0]}
              />
              <Input
                type="date"
                label="To"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={startDate}
                max={new Date().toISOString().split('T')[0]}
              />
            </div>
          </div>

          {/* Categories */}
          <div>
            <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">Categories</p>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => {
                const isSelected = selectedCategories.includes(category);
                return (
                  <button
                    key={category}
                    onClick={() => handleCategoryToggle(category)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                      isSelected
                        ? 'bg-primary-600 text-white shadow-md'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                  >
                    {t(getCategoryTranslationKey(category))}
                  </button>
                );
              })}
            </div>
            {selectedCategories.length > 0 && (
              <button
                onClick={() => setSelectedCategories([])}
                className="text-xs text-primary-600 dark:text-primary-400 hover:underline mt-2"
              >
                Clear all categories
              </button>
            )}
          </div>
        </div>

        {/* Preview Button */}
        {!showPreview && (
          <div className="flex justify-center pt-2">
            <Button variant="secondary" onClick={handlePreview} isLoading={isLoadingPreview}>
              <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                />
              </svg>
              Preview Data
            </Button>
          </div>
        )}

        {/* Preview Section */}
        {showPreview && previewData && (
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">4. Data Preview</h3>
              <button
                onClick={() => setShowPreview(false)}
                className="text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              >
                Hide Preview
              </button>
            </div>

            {/* Summary */}
            <div className="bg-gradient-to-r from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20 rounded-lg p-4 mb-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Records to Export</p>
                  <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">{previewData.count}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Total Amount</p>
                  <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                    ${previewData.totalAmount.toFixed(2)}
                  </p>
                </div>
              </div>
              {hasFilters && (
                <div className="mt-3 pt-3 border-t border-primary-200 dark:border-primary-800">
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">Active Filters:</p>
                  <div className="flex flex-wrap gap-2">
                    {startDate && (
                      <Badge variant="info" size="sm">
                        From: {format(new Date(startDate), 'MMM dd, yyyy')}
                      </Badge>
                    )}
                    {endDate && (
                      <Badge variant="info" size="sm">
                        To: {format(new Date(endDate), 'MMM dd, yyyy')}
                      </Badge>
                    )}
                    {selectedCategories.map((cat) => (
                      <Badge key={cat} variant="success" size="sm">
                        {t(getCategoryTranslationKey(cat))}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Preview Table */}
            {previewData.count > 0 ? (
              <div className="max-h-64 overflow-auto border border-gray-200 dark:border-gray-700 rounded-lg">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-800 sticky top-0">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-semibold text-gray-700 dark:text-gray-300">
                        Date
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-semibold text-gray-700 dark:text-gray-300">
                        Category
                      </th>
                      <th className="px-4 py-2 text-right text-xs font-semibold text-gray-700 dark:text-gray-300">
                        Amount
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-semibold text-gray-700 dark:text-gray-300">
                        Description
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                    {previewData.expenses.slice(0, 10).map((expense) => (
                      <tr key={expense.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                        <td className="px-4 py-2 text-sm text-gray-900 dark:text-gray-100 whitespace-nowrap">
                          {format(new Date(expense.date), 'MMM dd, yyyy')}
                        </td>
                        <td className="px-4 py-2 text-sm">
                          <Badge size="sm">{t(getCategoryTranslationKey(expense.category))}</Badge>
                        </td>
                        <td className="px-4 py-2 text-sm text-gray-900 dark:text-gray-100 text-right font-medium">
                          ${expense.amount.toFixed(2)}
                        </td>
                        <td className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 truncate max-w-xs">
                          {expense.description}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <svg className="w-12 h-12 mx-auto mb-3 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <p>No expenses found with current filters</p>
                <p className="text-sm mt-1">Try adjusting your filter criteria</p>
              </div>
            )}

            {previewData.count > 10 && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
                Showing first 10 of {previewData.count} records
              </p>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
          <Button variant="secondary" onClick={handleClose} className="flex-1">
            Cancel
          </Button>
          <Button
            onClick={handleExport}
            isLoading={isExporting}
            disabled={!filename || (showPreview && previewData?.count === 0)}
            className="flex-1"
          >
            <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
            {isExporting ? 'Exporting...' : `Export as ${selectedFormat.toUpperCase()}`}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
