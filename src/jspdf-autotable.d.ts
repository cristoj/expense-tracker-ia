declare module 'jspdf-autotable' {
  import { jsPDF } from 'jspdf';

  interface UserOptions {
    head?: any[][];
    body?: any[][];
    startY?: number;
    theme?: 'striped' | 'grid' | 'plain';
    headStyles?: any;
    bodyStyles?: any;
    columnStyles?: Record<number | string, any>;
    margin?: number | { top?: number; right?: number; bottom?: number; left?: number };
    [key: string]: any;
  }

  function autoTable(doc: jsPDF, options: UserOptions): jsPDF;

  export default autoTable;
}
