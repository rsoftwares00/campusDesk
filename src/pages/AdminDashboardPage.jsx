import { useEffect, useState, useCallback } from 'react';
import { Search } from 'lucide-react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useGsapEntrance } from '../hooks/useGsapEntrance.js';
import StatusIndicator from '../components/StatusIndicator.jsx';
import { formatDate } from '../utils/formatters.js';

export default function AdminDashboardPage() {
  const { user, socket } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [moduleFilter, setModuleFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const containerRef = useGsapEntrance([loading]);

  const loadMasterRecords = useCallback(async () => {
    try {
      const [lfRes, compRes, volRes] = await Promise.all([
        api.get('/lost-found'),
        api.get('/complaints'),
        api.get('/volunteers'),
      ]);

      const lfRows = (lfRes.data.data.items || []).map((i) => ({
        _id: i._id,
        module: 'Lost & Found',
        title: i.title,
        detail: `${i.type === 'lost' ? 'Lost' : 'Found'} · ${i.category} · ${i.location}`,
        owner: i.postedBy?.name || 'Member',
        status: i.status,
        createdAt: i.createdAt,
        options: ['Pending', 'Found', 'Claimed'],
      }));

      const compRows = (compRes.data.data.complaints || []).map((c) => ({
        _id: c._id,
        module: 'Complaint',
        title: c.title,
        detail: `${c.category} · ${c.priority} · ${c.location}`,
        owner: c.submittedBy?.name || 'Member',
        status: c.status,
        createdAt: c.createdAt,
        options: ['Submitted', 'In Progress', 'Resolved'],
      }));

      const volRows = (volRes.data.data.volunteers || []).map((v) => ({
        _id: v._id,
        module: 'Volunteer',
        title: v.eventName,
        detail: `${v.availability} · ${v.skills || 'General'}`,
        owner: v.fullName,
        status: v.status,
        createdAt: v.createdAt,
        options: ['Pending', 'Approved', 'Completed', 'Declined'],
      }));

      setRows(
        [...lfRows, ...compRows, ...volRows].sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMasterRecords();
  }, [loadMasterRecords]);

  useEffect(() => {
    if (!socket) return;
    const events = [
      'lostfound:created',
      'lostfound:updated',
      'complaint:created',
      'complaint:updated',
      'volunteer:created',
      'volunteer:updated',
    ];
    events.forEach((ev) => socket.on(ev, loadMasterRecords));
    return () => {
      events.forEach((ev) => socket.off(ev, loadMasterRecords));
    };
  }, [socket, loadMasterRecords]);

  const handleStatusChange = async (row, nextStatus) => {
    if (row.module === 'Lost & Found') {
      await api.patch(`/lost-found/${row._id}/status`, { status: nextStatus });
    } else if (row.module === 'Complaint') {
      await api.patch(`/complaints/${row._id}/status`, { status: nextStatus });
    } else if (row.module === 'Volunteer' && isAdmin) {
      await api.patch(`/volunteers/${row._id}/status`, { status: nextStatus });
    }
    loadMasterRecords();
  };

  const filtered = rows.filter((r) => {
    if (moduleFilter !== 'All' && r.module !== moduleFilter) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        r.title.toLowerCase().includes(q) ||
        r.detail.toLowerCase().includes(q) ||
        r.owner.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div ref={containerRef} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#191919]">Master Operations Table</h2>
        <p className="text-xs text-[#667085] mt-0.5">
          Unified real-time view of all Lost &amp; Found posts, facility complaints, and volunteer shifts.
        </p>
      </div>

      <div data-animate="section" className="bg-white rounded-xl border border-[#ECEEF2] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#F0F1F4] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-4 overflow-x-auto">
            {['All', 'Lost & Found', 'Complaint', 'Volunteer'].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setModuleFilter(m)}
                className={`text-xs font-semibold whitespace-nowrap pb-1 border-b-2 transition-colors cursor-pointer ${
                  moduleFilter === m
                    ? 'border-[#299D91] text-[#299D91]'
                    : 'border-transparent text-[#667085] hover:text-[#191919]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#878787] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter records..."
              className="w-full sm:w-60 pl-8 pr-3 py-1.5 text-xs rounded-lg border border-[#D0D5DD] focus:outline-none focus:border-[#299D91]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#F0F1F4] text-[11px] font-semibold text-[#667085]">
                <th className="py-3.5 px-5">Module</th>
                <th className="py-3.5 px-4">Title &amp; Details</th>
                <th className="py-3.5 px-4">Submitted By</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Update Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6] text-xs">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#667085]">
                    Loading campus records...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#667085]">
                    No matching records found.
                  </td>
                </tr>
              ) : (
                filtered.map((row) => {
                  const canEditRow = row.module !== 'Volunteer' || isAdmin;
                  return (
                    <tr key={`${row.module}-${row._id}`} className="hover:bg-[#F9FAFB]">
                      <td className="py-3.5 px-5 font-semibold text-[#299D91] whitespace-nowrap">
                        {row.module}
                      </td>
                      <td className="py-3.5 px-4 max-w-xs">
                        <p className="font-semibold text-[#191919] truncate">{row.title}</p>
                        <p className="text-[11px] text-[#667085] truncate">{row.detail}</p>
                      </td>
                      <td className="py-3.5 px-4 text-[#475467] whitespace-nowrap">{row.owner}</td>
                      <td className="py-3.5 px-4 text-[#667085] tabular-nums whitespace-nowrap">
                        {formatDate(row.createdAt)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusIndicator status={row.status} />
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        {canEditRow ? (
                          <select
                            value={row.status}
                            onChange={(e) => handleStatusChange(row, e.target.value)}
                            className="px-2.5 py-1.5 text-xs rounded-lg border border-[#D0D5DD] bg-white focus:outline-none focus:border-[#299D91]"
                          >
                            {row.options.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="text-[11px] text-[#878787]">Admin only</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
