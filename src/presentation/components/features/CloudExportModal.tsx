import { FC, useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { QRCodeSVG } from 'qrcode.react';
import {
  useCloudExport,
  CloudProvider,
  ExportTemplate,
  ScheduleFrequency,
  ShareableLink,
} from '../../../application/hooks/useCloudExport';
import { format } from 'date-fns';

interface CloudExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabView = 'export' | 'integrations' | 'schedule' | 'history' | 'share';

const templates: { id: ExportTemplate; name: string; desc: string; icon: string }[] = [
  { id: 'tax-report', name: 'Tax Report', desc: 'Formatted for tax filing purposes', icon: '📋' },
  { id: 'monthly-summary', name: 'Monthly Summary', desc: 'Monthly spending overview', icon: '📅' },
  { id: 'category-analysis', name: 'Category Analysis', desc: 'Detailed category breakdown', icon: '📊' },
  { id: 'custom', name: 'Custom Export', desc: 'Build your own export', icon: '⚙️' },
];

export const CloudExportModal: FC<CloudExportModalProps> = ({ isOpen, onClose }) => {
  const {
    integrations,
    exportHistory,
    schedules,
    isExporting,
    isSyncing,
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
  } = useCloudExport();

  const [activeTab, setActiveTab] = useState<TabView>('export');
  const [selectedTemplate, setSelectedTemplate] = useState<ExportTemplate>('monthly-summary');
  const [selectedProvider, setSelectedProvider] = useState<CloudProvider>('email');
  const [shareableLink, setShareableLink] = useState<ShareableLink | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  // Schedule form state
  const [scheduleTemplate, setScheduleTemplate] = useState<ExportTemplate>('monthly-summary');
  const [scheduleFrequency, setScheduleFrequency] = useState<ScheduleFrequency>('monthly');
  const [scheduleDestination, setScheduleDestination] = useState<CloudProvider>('email');

  const handleExport = async () => {
    try {
      await exportToCloud(selectedProvider, selectedTemplate);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
      // Switch to history tab to show success
      setTimeout(() => setActiveTab('history'), 500);
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const handleGenerateLink = async () => {
    const link = await generateShareableLink();
    setShareableLink(link);
  };

  const handleCreateSchedule = () => {
    createSchedule(scheduleTemplate, scheduleFrequency, scheduleDestination);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const connectedCount = integrations.filter((i) => i.connected).length;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Cloud Export & Sync" size="2xl">
      {/* Success Toast */}
      {showSuccess && (
        <div className="absolute top-4 right-4 z-50 bg-green-500 text-white px-4 py-3 rounded-lg shadow-lg animate-slide-in flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <span className="font-medium">Operation successful!</span>
        </div>
      )}

      <div className="flex flex-col h-[600px]">
        {/* Header with Tabs */}
        <div className="border-b border-gray-200 dark:border-gray-700 mb-4">
          <div className="flex gap-1">
            {[
              { id: 'export', label: 'Quick Export', icon: '🚀' },
              { id: 'integrations', label: 'Integrations', icon: '🔌' },
              { id: 'schedule', label: 'Automation', icon: '⏰' },
              { id: 'history', label: 'History', icon: '📜' },
              { id: 'share', label: 'Share', icon: '🔗' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabView)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                    : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
                {tab.id === 'integrations' && connectedCount > 0 && (
                  <Badge variant="success" size="sm">{connectedCount}</Badge>
                )}
                {tab.id === 'history' && exportHistory.length > 0 && (
                  <Badge variant="info" size="sm">{exportHistory.length}</Badge>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto">
          {/* EXPORT TAB */}
          {activeTab === 'export' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                  ☁️ Export to Cloud
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Send your expense data directly to your favorite cloud services
                </p>
              </div>

              {/* Template Selection */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">
                  Select Export Template
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {templates.map((template) => (
                    <button
                      key={template.id}
                      onClick={() => setSelectedTemplate(template.id)}
                      className={`p-4 border-2 rounded-lg text-left transition-all ${
                        selectedTemplate === template.id
                          ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 shadow-md'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                      }`}
                    >
                      <div className="text-2xl mb-2">{template.icon}</div>
                      <div className="font-semibold text-sm text-gray-900 dark:text-gray-100">
                        {template.name}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {template.desc}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Provider Selection */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">
                  Select Destination
                </label>
                <div className="space-y-2">
                  {integrations.map((integration) => (
                    <button
                      key={integration.id}
                      onClick={() => setSelectedProvider(integration.id)}
                      disabled={!integration.connected}
                      className={`w-full p-3 border-2 rounded-lg flex items-center justify-between transition-all ${
                        selectedProvider === integration.id
                          ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                      } ${!integration.connected && 'opacity-50 cursor-not-allowed'}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{integration.icon}</span>
                        <div className="text-left">
                          <div className="font-medium text-gray-900 dark:text-gray-100">
                            {integration.name}
                          </div>
                          {integration.connected && integration.lastSync && (
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              Last sync: {format(integration.lastSync, 'MMM dd, HH:mm')}
                            </div>
                          )}
                        </div>
                      </div>
                      {integration.connected ? (
                        <Badge variant="success" size="sm">Connected</Badge>
                      ) : (
                        <Badge size="sm">Not connected</Badge>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Export Button */}
              <div className="flex justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
                <Button
                  onClick={handleExport}
                  isLoading={isExporting}
                  disabled={!integrations.find(i => i.id === selectedProvider)?.connected}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  {isExporting ? 'Exporting...' : 'Export to Cloud'}
                </Button>
              </div>
            </div>
          )}

          {/* INTEGRATIONS TAB */}
          {activeTab === 'integrations' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 rounded-lg p-4 flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                    🔌 Connected Services
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {connectedCount} of {integrations.length} services connected
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={syncAll}
                  isLoading={isSyncing}
                >
                  {isSyncing ? 'Syncing...' : 'Sync All'}
                </Button>
              </div>

              <div className="space-y-3">
                {integrations.map((integration) => (
                  <div
                    key={integration.id}
                    className="border border-gray-200 dark:border-gray-700 rounded-lg p-4"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{integration.icon}</span>
                        <div>
                          <div className="font-semibold text-gray-900 dark:text-gray-100">
                            {integration.name}
                          </div>
                          {integration.connected && (
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="success" size="sm">Active</Badge>
                              {integration.lastSync && (
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                  Last sync: {format(integration.lastSync, 'MMM dd, HH:mm')}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {integration.connected ? (
                          <>
                            <button
                              onClick={() => toggleAutoSync(integration.id)}
                              className={`px-3 py-1 text-xs rounded-lg transition-colors ${
                                integration.autoSync
                                  ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                                  : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                              }`}
                            >
                              Auto-sync: {integration.autoSync ? 'ON' : 'OFF'}
                            </button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => disconnectIntegration(integration.id)}
                            >
                              Disconnect
                            </Button>
                          </>
                        ) : (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => connectIntegration(integration.id)}
                            isLoading={isSyncing}
                          >
                            Connect
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SCHEDULE TAB */}
          {activeTab === 'schedule' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                  ⏰ Automated Exports
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Schedule recurring exports to your cloud services
                </p>
              </div>

              {/* Create Schedule Form */}
              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-800/50">
                <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">Create New Schedule</h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Template
                    </label>
                    <select
                      value={scheduleTemplate}
                      onChange={(e) => setScheduleTemplate(e.target.value as ExportTemplate)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                    >
                      {templates.map((t) => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Frequency
                    </label>
                    <select
                      value={scheduleFrequency}
                      onChange={(e) => setScheduleFrequency(e.target.value as ScheduleFrequency)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                    >
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Destination
                    </label>
                    <select
                      value={scheduleDestination}
                      onChange={(e) => setScheduleDestination(e.target.value as CloudProvider)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                    >
                      {integrations.filter(i => i.connected).map((i) => (
                        <option key={i.id} value={i.id}>{i.name}</option>
                      ))}
                    </select>
                  </div>
                  <Button onClick={handleCreateSchedule} className="w-full">
                    Create Schedule
                  </Button>
                </div>
              </div>

              {/* Active Schedules */}
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">Active Schedules</h4>
                {schedules.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <p>No scheduled exports yet</p>
                    <p className="text-sm mt-1">Create one above to get started</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {schedules.map((schedule) => (
                      <div
                        key={schedule.id}
                        className="border border-gray-200 dark:border-gray-700 rounded-lg p-3 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-2 h-2 rounded-full ${schedule.enabled ? 'bg-green-500' : 'bg-gray-400'}`} />
                          <div>
                            <div className="font-medium text-gray-900 dark:text-gray-100">
                              {templates.find(t => t.id === schedule.template)?.name} • {schedule.frequency}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              To {integrations.find(i => i.id === schedule.destination)?.name}
                              {schedule.nextRun && ` • Next: ${format(schedule.nextRun, 'MMM dd')}`}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => toggleSchedule(schedule.id)}
                            className="text-xs px-3 py-1 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                          >
                            {schedule.enabled ? 'Disable' : 'Enable'}
                          </button>
                          <button
                            onClick={() => deleteSchedule(schedule.id)}
                            className="text-xs px-3 py-1 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* HISTORY TAB */}
          {activeTab === 'history' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    Export History
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {exportHistory.length} export{exportHistory.length !== 1 ? 's' : ''} recorded
                  </p>
                </div>
                {exportHistory.length > 0 && (
                  <Button variant="ghost" size="sm" onClick={clearHistory}>
                    Clear All
                  </Button>
                )}
              </div>

              {exportHistory.length === 0 ? (
                <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                  <svg className="w-16 h-16 mx-auto mb-3 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-lg">No export history yet</p>
                  <p className="text-sm mt-1">Your exports will appear here</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {exportHistory.map((entry) => (
                    <div
                      key={entry.id}
                      className="border border-gray-200 dark:border-gray-700 rounded-lg p-3"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-gray-900 dark:text-gray-100">
                              {entry.destination}
                            </span>
                            <Badge variant={entry.status === 'success' ? 'success' : entry.status === 'failed' ? 'error' : 'warning'} size="sm">
                              {entry.status}
                            </Badge>
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            {entry.format} • {entry.recordCount} records • {format(entry.timestamp, 'MMM dd, yyyy HH:mm')}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SHARE TAB */}
          {activeTab === 'share' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                  🔗 Share Your Data
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Generate secure, shareable links with optional expiration
                </p>
              </div>

              {!shareableLink ? (
                <div className="text-center py-8">
                  <div className="w-20 h-20 mx-auto mb-4 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center">
                    <svg className="w-10 h-10 text-primary-600 dark:text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                    </svg>
                  </div>
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                    Generate Shareable Link
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                    Create a secure link to share your expense data with others
                  </p>
                  <Button onClick={handleGenerateLink}>
                    <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Generate Link
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* QR Code */}
                  <div className="flex justify-center p-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <QRCodeSVG value={shareableLink.qrCode} size={200} />
                  </div>

                  {/* Link Details */}
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Shareable Link
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={shareableLink.url}
                          readOnly
                          className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm"
                        />
                        <Button
                          variant="secondary"
                          onClick={() => {
                            navigator.clipboard.writeText(shareableLink.url);
                            setShowSuccess(true);
                            setTimeout(() => setShowSuccess(false), 2000);
                          }}
                        >
                          Copy
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div className="text-xs text-gray-600 dark:text-gray-400">Expires</div>
                        <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          {format(shareableLink.expiresAt, 'MMM dd, yyyy')}
                        </div>
                      </div>
                      <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div className="text-xs text-gray-600 dark:text-gray-400">Access Count</div>
                        <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          {shareableLink.accessCount} views
                        </div>
                      </div>
                    </div>

                    <Button
                      variant="secondary"
                      className="w-full"
                      onClick={() => setShareableLink(null)}
                    >
                      Generate New Link
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};
