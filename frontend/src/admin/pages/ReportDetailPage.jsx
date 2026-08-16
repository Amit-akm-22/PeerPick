import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { reportService } from '../services/reportService';
import { useToast } from '../hooks/useToast';
import { ToastContainer } from '../components/ui/Toast';
import PageHeader from '../components/shared/PageHeader';
import StatusBadge from '../components/shared/StatusBadge';
import ErrorState from '../components/shared/ErrorState';
import UserAvatar from '../components/shared/UserAvatar';
import { formatDate } from '../utils';

export default function ReportDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [adminNote, setAdminNote] = useState('');

  const fetchReport = async () => {
    setLoading(true); setError(null);
    try {
      const res = await reportService.getReportById(id);
      setReport(res.data.data);
      setAdminNote(res.data.data.adminNote || '');
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load report.');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchReport(); }, [id]);

  const updateStatus = async (status) => {
    setActionLoading(true);
    try {
      await reportService.updateReport(id, { status, adminNote });
      toast.success(`Report marked as ${status}.`);
      fetchReport();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Update failed.');
    } finally { setActionLoading(false); }
  };

  if (loading) return <div className="flex justify-center h-48 items-center"><div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" /></div>;
  if (error) return <ErrorState message={error} />;
  if (!report) return null;

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader title="Report Detail" backTo="/admin/reports" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Main Info */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <span className="uppercase text-xs font-bold tracking-wider text-surface-400">Target: {report.targetType}</span>
              <StatusBadge status={report.status} />
            </div>
            <h2 className="text-lg font-semibold text-surface-100 capitalize mb-2">{report.reason.replace(/_/g, ' ')}</h2>
            <p className="text-sm text-surface-300 bg-surface-800/50 p-4 rounded-lg leading-relaxed">{report.description || 'No additional description provided.'}</p>
          </div>

          {/* Action Area */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-surface-200 mb-3">Moderation Action</h3>
            <textarea
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              placeholder="Internal notes on how this was handled..."
              className="input-base h-24 resize-none mb-4"
            />
            <div className="flex flex-wrap gap-3">
              <button onClick={() => updateStatus('reviewed')} disabled={actionLoading || report.status === 'reviewed'} className="btn-secondary">Mark Reviewed</button>
              <button onClick={() => updateStatus('dismissed')} disabled={actionLoading || report.status === 'dismissed'} className="btn-ghost text-red-400 hover:bg-red-950/30">Dismiss Report</button>
              <div className="flex-1" />
              <button onClick={() => updateStatus('resolved')} disabled={actionLoading || report.status === 'resolved'} className="btn-primary bg-emerald-600 hover:bg-emerald-500 focus:ring-emerald-500">Mark Resolved</button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1 space-y-6">
          {/* Target Link */}
          <div className="card p-5 border-brand-900/50">
            <h3 className="text-xs font-semibold text-surface-500 uppercase tracking-wider mb-3">Target Entity</h3>
            <button
              onClick={() => navigate(`/admin/${report.targetType}s/${report.targetId}`)}
              className="w-full btn-secondary text-sm"
            >
              View Reported {report.targetType}
            </button>
          </div>

          {/* Reporter */}
          <div className="card p-5">
            <h3 className="text-xs font-semibold text-surface-500 uppercase tracking-wider mb-3">Reported By</h3>
            <div className="flex items-center gap-3">
              <UserAvatar user={report.reporter} size="md" />
              <div>
                <button onClick={() => navigate(`/admin/users/${report.reporter?._id}`)} className="text-sm font-medium text-brand-400 hover:underline">{report.reporter?.name || 'Unknown'}</button>
                <p className="text-xs text-surface-500">{formatDate(report.createdAt, true)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <ToastContainer toasts={toast.toasts} onRemove={toast.removeToast} />
    </div>
  );
}
