import { useState, useCallback, useEffect } from 'react';
import { ExpenseFilters } from '../../domain/types/Expense.types';
import { SQLiteExpenseRepository } from '../../infrastructure/repositories/SQLiteExpenseRepository';

export type CloudProvider = 'email' | 'google-sheets' | 'dropbox' | 'onedrive' | 'google-drive';
export type ExportTemplate = 'tax-report' | 'monthly-summary' | 'category-analysis' | 'custom';
export type ScheduleFrequency = 'daily' | 'weekly' | 'monthly' | 'never';

export interface CloudIntegration {
  id: CloudProvider;
  name: string;
  icon: string;
  connected: boolean;
  lastSync?: Date;
  autoSync?: boolean;
}

export interface ExportHistory {
  id: string;
  timestamp: Date;
  destination: string;
  format: string;
  recordCount: number;
  status: 'success' | 'pending' | 'failed';
  shareLink?: string;
}

export interface ExportSchedule {
  id: string;
  template: ExportTemplate;
  frequency: ScheduleFrequency;
  destination: CloudProvider;
  nextRun?: Date;
  enabled: boolean;
}

export interface ShareableLink {
  url: string;
  qrCode: string;
  expiresAt: Date;
  accessCount: number;
}

export const useCloudExport = () => {
  const [repository] = useState(() => new SQLiteExpenseRepository());
  const [isExporting, setIsExporting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // Cloud integrations state
  const [integrations, setIntegrations] = useState<CloudIntegration[]>([
    { id: 'email', name: 'Email', icon: '📧', connected: false },
    { id: 'google-sheets', name: 'Google Sheets', icon: '📊', connected: false },
    { id: 'dropbox', name: 'Dropbox', icon: '📦', connected: false },
    { id: 'onedrive', name: 'OneDrive', icon: '☁️', connected: false },
    { id: 'google-drive', name: 'Google Drive', icon: '💾', connected: false },
  ]);

  // Export history state
  const [exportHistory, setExportHistory] = useState<ExportHistory[]>([]);

  // Scheduled exports state
  const [schedules, setSchedules] = useState<ExportSchedule[]>([]);

  // Load from localStorage on mount
  useEffect(() => {
    const savedIntegrations = localStorage.getItem('cloudIntegrations');
    const savedHistory = localStorage.getItem('exportHistory');
    const savedSchedules = localStorage.getItem('exportSchedules');

    if (savedIntegrations) {
      setIntegrations(JSON.parse(savedIntegrations));
    }
    if (savedHistory) {
      const history = JSON.parse(savedHistory);
      // Convert timestamp strings back to Date objects
      setExportHistory(history.map((h: any) => ({
        ...h,
        timestamp: new Date(h.timestamp),
      })));
    }
    if (savedSchedules) {
      const scheds = JSON.parse(savedSchedules);
      setSchedules(scheds.map((s: any) => ({
        ...s,
        nextRun: s.nextRun ? new Date(s.nextRun) : undefined,
      })));
    }
  }, []);

  // Save to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('cloudIntegrations', JSON.stringify(integrations));
  }, [integrations]);

  useEffect(() => {
    localStorage.setItem('exportHistory', JSON.stringify(exportHistory));
  }, [exportHistory]);

  useEffect(() => {
    localStorage.setItem('exportSchedules', JSON.stringify(schedules));
  }, [schedules]);

  const connectIntegration = useCallback((provider: CloudProvider) => {
    // Simulate connection
    setIsSyncing(true);
    setTimeout(() => {
      setIntegrations((prev) =>
        prev.map((int) =>
          int.id === provider
            ? { ...int, connected: true, lastSync: new Date() }
            : int
        )
      );
      setIsSyncing(false);
    }, 1500);
  }, []);

  const disconnectIntegration = useCallback((provider: CloudProvider) => {
    setIntegrations((prev) =>
      prev.map((int) =>
        int.id === provider
          ? { ...int, connected: false, lastSync: undefined, autoSync: false }
          : int
      )
    );
  }, []);

  const toggleAutoSync = useCallback((provider: CloudProvider) => {
    setIntegrations((prev) =>
      prev.map((int) =>
        int.id === provider ? { ...int, autoSync: !int.autoSync } : int
      )
    );
  }, []);

  const exportToCloud = useCallback(
    async (
      provider: CloudProvider,
      template: ExportTemplate,
      filters?: ExpenseFilters
    ): Promise<ExportHistory> => {
      setIsExporting(true);
      try {
        // Fetch data
        const expenses = filters
          ? await repository.findByFilters(filters)
          : await repository.findAll();

        // Simulate export delay
        await new Promise((resolve) => setTimeout(resolve, 2000));

        // Create history entry
        const historyEntry: ExportHistory = {
          id: `export_${Date.now()}`,
          timestamp: new Date(),
          destination: provider,
          format: template,
          recordCount: expenses.length,
          status: 'success',
        };

        setExportHistory((prev) => [historyEntry, ...prev]);

        // Update integration last sync
        setIntegrations((prev) =>
          prev.map((int) =>
            int.id === provider ? { ...int, lastSync: new Date() } : int
          )
        );

        return historyEntry;
      } finally {
        setIsExporting(false);
      }
    },
    [repository]
  );

  const generateShareableLink = useCallback(
    async (): Promise<ShareableLink> => {
      // Simulate link generation
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const linkId = Math.random().toString(36).substring(7);
      const url = `https://expense-tracker.app/share/${linkId}`;

      return {
        url,
        qrCode: url, // QR component will use this
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        accessCount: 0,
      };
    },
    []
  );

  const createSchedule = useCallback(
    (
      template: ExportTemplate,
      frequency: ScheduleFrequency,
      destination: CloudProvider
    ): ExportSchedule => {
      const schedule: ExportSchedule = {
        id: `schedule_${Date.now()}`,
        template,
        frequency,
        destination,
        nextRun: frequency !== 'never' ? new Date(Date.now() + 24 * 60 * 60 * 1000) : undefined,
        enabled: true,
      };

      setSchedules((prev) => [...prev, schedule]);
      return schedule;
    },
    []
  );

  const deleteSchedule = useCallback((scheduleId: string) => {
    setSchedules((prev) => prev.filter((s) => s.id !== scheduleId));
  }, []);

  const toggleSchedule = useCallback((scheduleId: string) => {
    setSchedules((prev) =>
      prev.map((s) => (s.id === scheduleId ? { ...s, enabled: !s.enabled } : s))
    );
  }, []);

  const clearHistory = useCallback(() => {
    setExportHistory([]);
  }, []);

  const syncAll = useCallback(async () => {
    setIsSyncing(true);
    const connectedIntegrations = integrations.filter((i) => i.connected && i.autoSync);

    // Simulate syncing all
    await new Promise((resolve) => setTimeout(resolve, 2000));

    setIntegrations((prev) =>
      prev.map((int) =>
        connectedIntegrations.some((ci) => ci.id === int.id)
          ? { ...int, lastSync: new Date() }
          : int
      )
    );

    setIsSyncing(false);
  }, [integrations]);

  return {
    // State
    integrations,
    exportHistory,
    schedules,
    isExporting,
    isSyncing,

    // Actions
    connectIntegration,
    disconnectIntegration,
    toggleAutoSync,
    exportToCloud,
    generateShareableLink,
    createSchedule,
    deleteSchedule,
    toggleSchedule,
    clearHistory,
    syncAll,
  };
};
