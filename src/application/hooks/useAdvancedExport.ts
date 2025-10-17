import { useState, useCallback } from 'react';
import { Expense } from '../../domain/entities/Expense';
import { ExpenseCategory, ExpenseFilters } from '../../domain/types/Expense.types';
import { SQLiteExpenseRepository } from '../../infrastructure/repositories/SQLiteExpenseRepository';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export type ExportFormat = 'csv' | 'json' | 'pdf';

export interface ExportOptions {
  format: ExportFormat;
  filename: string;
  startDate?: string;
  endDate?: string;
  categories?: ExpenseCategory[];
}

export interface ExportPreview {
  expenses: Expense[];
  totalAmount: number;
  count: number;
}

export const useAdvancedExport = () => {
  const [repository] = useState(() => new SQLiteExpenseRepository());
  const [isExporting, setIsExporting] = useState(false);
  const [previewData, setPreviewData] = useState<ExportPreview | null>(null);
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);

  const generatePreview = useCallback(
    async (filters: Partial<ExpenseFilters>, categories?: ExpenseCategory[]): Promise<ExportPreview> => {
      setIsLoadingPreview(true);
      try {
        let expenses = await repository.findByFilters(filters);

        // Apply category filter if provided
        if (categories && categories.length > 0) {
          expenses = expenses.filter((exp) => categories.includes(exp.category));
        }

        const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0);

        const preview: ExportPreview = {
          expenses,
          totalAmount,
          count: expenses.length,
        };

        setPreviewData(preview);
        return preview;
      } finally {
        setIsLoadingPreview(false);
      }
    },
    [repository]
  );

  const exportToCSV = useCallback((expenses: Expense[], filename: string) => {
    const headers = ['Date', 'Category', 'Amount', 'Description'];
    const rows = expenses.map((expense) => [
      expense.date,
      expense.category,
      expense.amount.toFixed(2),
      `"${expense.description.replace(/"/g, '""')}"`,
    ]);

    const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, []);

  const exportToJSON = useCallback((expenses: Expense[], filename: string) => {
    const data = expenses.map((expense) => ({
      id: expense.id,
      date: expense.date,
      category: expense.category,
      amount: expense.amount,
      description: expense.description,
      createdAt: expense.createdAt,
      updatedAt: expense.updatedAt,
    }));

    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.json`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, []);

  const exportToPDF = useCallback((expenses: Expense[], filename: string) => {
    const doc = new jsPDF();

    // Add title
    doc.setFontSize(18);
    doc.text('Expense Report', 14, 22);

    // Add metadata
    doc.setFontSize(11);
    doc.setTextColor(100);
    const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    doc.text(`Total Expenses: $${totalAmount.toFixed(2)}`, 14, 32);
    doc.text(`Number of Records: ${expenses.length}`, 14, 38);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 44);

    // Add table
    autoTable(doc, {
      startY: 52,
      head: [['Date', 'Category', 'Amount', 'Description']],
      body: expenses.map((expense) => [
        expense.date,
        expense.category,
        `$${expense.amount.toFixed(2)}`,
        expense.description,
      ]),
      theme: 'grid',
      headStyles: {
        fillColor: [59, 130, 246],
        textColor: [255, 255, 255],
        fontSize: 10,
        fontStyle: 'bold',
      },
      bodyStyles: {
        fontSize: 9,
      },
      columnStyles: {
        0: { cellWidth: 30 },
        1: { cellWidth: 35 },
        2: { cellWidth: 25, halign: 'right' },
        3: { cellWidth: 'auto' },
      },
    });

    doc.save(`${filename}.pdf`);
  }, []);

  const performExport = useCallback(
    async (options: ExportOptions): Promise<void> => {
      setIsExporting(true);
      try {
        // Build filters
        const filters: Partial<ExpenseFilters> = {};
        if (options.startDate) filters.startDate = options.startDate;
        if (options.endDate) filters.endDate = options.endDate;

        // Fetch data
        let expenses = await repository.findByFilters(filters);

        // Apply category filter
        if (options.categories && options.categories.length > 0) {
          expenses = expenses.filter((exp) => options.categories!.includes(exp.category));
        }

        // Simulate processing delay for better UX
        await new Promise((resolve) => setTimeout(resolve, 500));

        // Export based on format
        switch (options.format) {
          case 'csv':
            exportToCSV(expenses, options.filename);
            break;
          case 'json':
            exportToJSON(expenses, options.filename);
            break;
          case 'pdf':
            exportToPDF(expenses, options.filename);
            break;
        }
      } finally {
        setIsExporting(false);
      }
    },
    [repository, exportToCSV, exportToJSON, exportToPDF]
  );

  const clearPreview = useCallback(() => {
    setPreviewData(null);
  }, []);

  return {
    generatePreview,
    performExport,
    clearPreview,
    previewData,
    isExporting,
    isLoadingPreview,
  };
};
