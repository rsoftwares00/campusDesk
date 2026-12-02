import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, FileText, ExternalLink, ClipboardList, CheckSquare } from 'lucide-react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useGsapEntrance } from '../hooks/useGsapEntrance.js';
import Modal from '../components/Modal.jsx';
import FileDropzone from '../components/FileDropzone.jsx';
import StatusIndicator from '../components/StatusIndicator.jsx';
import { formatDate, isSafeUrl } from '../utils/formatters.js';

const COMPLAINT_CATEGORIES = [
  'Internet',
  'Electricity',
  'Water',
  'Maintenance',
  'Cleanliness',
  'Security',
  'Other',
];

export default function ComplaintsPage() {
  const { user, socket } = useAuth();
  const [searchParams] = useSearchParams();
  const isPrivileged = user?.role === 'admin' || user?.role === 'staff';

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState(searchParams.get('category') || 'All');

  const [createOpen, setCreateOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    title: '',
    category: 'Internet',
    priority: 'Medium',
    location: '',
    description: '',
  });
  const [file, setFile] = useState(null);

  const [reviewModal, setReviewModal] = useState({
    open: false,
    complaint: null,
    status: 'In Progress',
    resolutionNotes: '',
    saving: false,
  });

  const containerRef = useGsapEntrance([loading]);

  const fetchComplaints = useCallback(async () => {
    try {
      const params = {};
      if (statusFilter !== 'All') params.status = statusFilter;
      if (categoryFilter !== 'All') params.category = categoryFilter;
      const res = await api.get('/complaints', { params });
      setComplaints(res.data.data.complaints || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter]);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  useEffect(() => {
    if (!socket) return;
    const onCreated = (c) => {
      setComplaints((prev) => (prev.some((item) => item._id === c._id) ? prev : [c, ...prev]));
    };
    const onUpdated = (updated) => {
      setComplaints((prev) => prev.map((item) => (item._id === updated._id ? updated : item)));
    };
    socket.on('complaint:created', onCreated);
    socket.on('complaint:updated', onUpdated);
    return () => {
      socket.off('complaint:created', onCreated);
      socket.off('complaint:updated', onUpdated);
    };
  }, [socket]);

  const handleSubmitComplaint = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('category', form.category);
      fd.append('priority', form.priority);
      fd.append('location', form.location);
      fd.append('description', form.description);
      if (file) fd.append('attachment', file);

      const res = await api.post('/complaints', fd, { timeout: 60000 });
      const created = res.data.data.complaint;
      setComplaints((prev) => (prev.some((i) => i._id === created._id) ? prev : [created, ...prev]));
      setCreateOpen(false);
      setForm({ title: '', category: 'Internet', priority: 'Medium', location: '', description: '' });
      setFile(null);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!reviewModal.complaint) return;
    setReviewModal((prev) => ({ ...prev, saving: true }));
    try {
      const res = await api.patch(`/complaints/${reviewModal.complaint._id}/status`, {
        status: reviewModal.status,
        resolutionNotes: reviewModal.resolutionNotes,
      });
      const updated = res.data.data.complaint;
      setComplaints((prev) => prev.map((c) => (c._id === updated._id ? updated : c)));
      setReviewModal({ open: false, complaint: null, status: 'In Progress', resolutionNotes: '', saving: false });
    } catch {
      setReviewModal((prev) => ({ ...prev, saving: false }));
    }
  };

  const counts = {
    Submitted: complaints.filter((c) => c.status === 'Submitted').length,
    'In Progress': complaints.filter((c) => c.status === 'In Progress').length,
    Resolved: complaints.filter((c) => c.status === 'Resolved').length,
  };

  return (
    <div ref={containerRef} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#191919]">Facility Complaints</h2>
          <p className="text-xs text-[#667085] mt-0.5">
            {isPrivileged
              ? 'Track, triage, and resolve campus infrastructure tickets in real time.'
              : 'Submit campus facility issues and track live resolution progress.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#299D91] hover:bg-[#23877D] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Submit Complaint</span>
        </button>
      </div>

      {/* Status KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Submitted Queue', value: counts.Submitted, filter: 'Submitted' },
          { label: 'In Progress', value: counts['In Progress'], filter: 'In Progress' },
          { label: 'Resolved Tickets', value: counts.Resolved, filter: 'Resolved' },
        ].map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={() => setStatusFilter(statusFilter === card.filter ? 'All' : card.filter)}
            data-animate="card"
            className={`text-left bg-white rounded-xl border p-5 transition-colors cursor-pointer ${
              statusFilter === card.filter
                ? 'border-[#299D91]'
                : 'border-[#ECEEF2] hover:border-[#D0D5DD]'
            }`}
          >
            <p className="text-xs font-medium text-[#878787]">{card.label}</p>
            <p className="text-2xl font-bold text-[#191919] mt-1 tabular-nums">{card.value}</p>
          </button>
        ))}
      </div>

      {/* Filter Bar + Table */}
      <div data-animate="section" className="bg-white rounded-xl border border-[#ECEEF2] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#F0F1F4] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-4 overflow-x-auto">
            {['All', 'Submitted', 'In Progress', 'Resolved'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`text-xs font-semibold whitespace-nowrap pb-1 border-b-2 transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'border-[#299D91] text-[#299D91]'
                    : 'border-transparent text-[#667085] hover:text-[#191919]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-lg border border-[#D0D5DD] bg-white focus:outline-none focus:border-[#299D91]"
          >
            <option value="All">All Categories</option>
            {COMPLAINT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="p-10 text-center text-xs text-[#667085]">Loading complaints...</div>
        ) : complaints.length === 0 ? (
          <div className="p-12 text-center">
            <ClipboardList className="w-9 h-9 text-[#D0D5DD] mx-auto mb-3" />
            <p className="text-sm font-semibold text-[#191919]">No complaints recorded</p>
            <p className="text-xs text-[#667085] mt-1">
              Submit a ticket if you notice internet, power, water, or maintenance issues.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#F0F1F4] text-[11px] font-semibold text-[#667085]">
                  <th className="py-3.5 px-5">Issue</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Location</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Media</th>
                  {isPrivileged && <th className="py-3.5 px-5 text-right">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4F6] text-xs">
                {complaints.map((c) => {
                  const hasAttachment = c.attachment?.url && isSafeUrl(c.attachment.url);
                  return (
                    <tr key={c._id} className="hover:bg-[#F9FAFB] transition-colors">
                      <td className="py-3.5 px-5 max-w-xs">
                        <p className="font-semibold text-[#191919]">{c.title}</p>
                        <p className="text-[11px] text-[#667085] line-clamp-1 mt-0.5">
                          {c.description}
                        </p>
                        {c.resolutionNotes && (
                          <p className="text-[11px] text-[#299D91] mt-1">
                            Note: {c.resolutionNotes}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-[#475467] whitespace-nowrap">
                        {c.category} · {c.priority}
                      </td>
                      <td className="py-3.5 px-4 text-[#475467] whitespace-nowrap">
                        {c.location || 'Main Campus'}
                      </td>
                      <td className="py-3.5 px-4 text-[#667085] tabular-nums whitespace-nowrap">
                        {formatDate(c.createdAt)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusIndicator status={c.status} />
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {hasAttachment ? (
                          <a
                            href={c.attachment.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[#299D91] font-medium hover:underline"
                          >
                            {c.attachment.resourceType === 'pdf' ? (
                              <FileText className="w-3.5 h-3.5" />
                            ) : (
                              <ExternalLink className="w-3.5 h-3.5" />
                            )}
                            <span>View</span>
                          </a>
                        ) : (
                          <span className="text-[#98A2B3]">—</span>
                        )}
                      </td>
                      {isPrivileged && (
                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() =>
                              setReviewModal({
                                open: true,
                                complaint: c,
                                status: c.status,
                                resolutionNotes: c.resolutionNotes || '',
                                saving: false,
                              })
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E8EAEE] hover:border-[#299D91] text-xs font-semibold text-[#191919] hover:text-[#299D91] transition-colors cursor-pointer"
                          >
                            <CheckSquare className="w-3.5 h-3.5" />
                            <span>Update</span>
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Submit Complaint Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Submit Facility Complaint"
        subtitle="Select the category and attach an optional photo or PDF report."
      >
        {formError && (
          <div className="mb-4 px-3 py-2 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {formError}
          </div>
        )}
        <form onSubmit={handleSubmitComplaint} className="space-y-4">
          <div>
            <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
              Subject
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Lab 4 AC leaking or Wi-Fi offline"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D0D5DD] focus:outline-none focus:border-[#299D91]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#D0D5DD] focus:outline-none focus:border-[#299D91]"
              >
                {COMPLAINT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
                Priority
              </label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#D0D5DD] focus:outline-none focus:border-[#299D91]"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
              Location / Block
            </label>
            <input
              type="text"
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="e.g., Block B, Floor 2"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D0D5DD] focus:outline-none focus:border-[#299D91]"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the issue clearly..."
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D0D5DD] focus:outline-none focus:border-[#299D91]"
            />
          </div>

          <FileDropzone file={file} onFileSelect={setFile} />

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 py-2 rounded-lg border border-[#D0D5DD] text-xs font-semibold text-[#344054] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-lg bg-[#299D91] hover:bg-[#23877D] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
            >
              {submitting ? 'Submitting...' : 'Submit Ticket'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Admin/Staff Update Status Modal */}
      <Modal
        isOpen={reviewModal.open}
        onClose={() => setReviewModal((p) => ({ ...p, open: false }))}
        title="Update Complaint Status"
        subtitle={reviewModal.complaint?.title}
      >
        <form onSubmit={handleUpdateStatus} className="space-y-4">
          <div>
            <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
              New Status
            </label>
            <select
              value={reviewModal.status}
              onChange={(e) => setReviewModal((p) => ({ ...p, status: e.target.value }))}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#D0D5DD] focus:outline-none focus:border-[#299D91]"
            >
              <option value="Submitted">Submitted</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
              Resolution Notes
            </label>
            <textarea
              rows={3}
              value={reviewModal.resolutionNotes}
              onChange={(e) => setReviewModal((p) => ({ ...p, resolutionNotes: e.target.value }))}
              placeholder="Add repair notes for the requester..."
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D0D5DD] focus:outline-none focus:border-[#299D91]"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setReviewModal((p) => ({ ...p, open: false }))}
              className="px-4 py-2 rounded-lg border border-[#D0D5DD] text-xs font-semibold text-[#344054] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={reviewModal.saving}
              className="px-5 py-2 rounded-lg bg-[#299D91] hover:bg-[#23877D] text-white text-xs font-semibold cursor-pointer"
            >
              {reviewModal.saving ? 'Saving...' : 'Save Status'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
