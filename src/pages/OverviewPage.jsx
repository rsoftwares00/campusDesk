import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  PackageSearch,
  ClipboardList,
  Users,
  Wifi,
  Zap,
  Droplets,
  Wrench,
  Sparkles,
  Shield,
  ArrowRight,
} from 'lucide-react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useGsapEntrance } from '../hooks/useGsapEntrance.js';
import WeeklyComparisonChart from '../components/WeeklyComparisonChart.jsx';
import ResolutionGauge from '../components/ResolutionGauge.jsx';
import StatusIndicator from '../components/StatusIndicator.jsx';
import { formatDate } from '../utils/formatters.js';

const CATEGORY_ICONS = {
  Internet: Wifi,
  Electricity: Zap,
  Water: Droplets,
  Maintenance: Wrench,
  Cleanliness: Sparkles,
  Security: Shield,
};

export default function OverviewPage() {
  const { user, socket } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activityTab, setActivityTab] = useState('All');

  const containerRef = useGsapEntrance([loading]);

  const fetchOverview = useCallback(async () => {
    try {
      const res = await api.get('/dashboard/overview');
      setData(res.data.data);
    } catch {
      // Handled gracefully
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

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
    events.forEach((ev) => socket.on(ev, fetchOverview));
    return () => {
      events.forEach((ev) => socket.off(ev, fetchOverview));
    };
  }, [socket, fetchOverview]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-52 rounded-xl bg-white border border-[#ECEEF2] animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 h-80 rounded-xl bg-white border border-[#ECEEF2] animate-pulse" />
          <div className="lg:col-span-7 h-80 rounded-xl bg-white border border-[#ECEEF2] animate-pulse" />
        </div>
      </div>
    );
  }

  const metrics = data?.metrics || {};
  const totalCases = (metrics.totalLostFound || 0) + (metrics.totalComplaints || 0);
  const resolvedCases = (metrics.resolvedItems || 0) + (metrics.resolvedComplaints || 0);

  const filteredRecords = (data?.recentRecords || []).filter((r) => {
    if (activityTab === 'All') return true;
    if (activityTab === 'Lost & Found') return r.module === 'Lost & Found';
    if (activityTab === 'Complaints') return r.module === 'Complaint';
    if (activityTab === 'Volunteers') return r.module === 'Volunteer';
    return true;
  });

  return (
    <div ref={containerRef} className="space-y-6">
      {/* Row 1: 3-Column Bento Summary matching Figma 104. Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Card 1: Total Activity + Featured Teal Card */}
        <section
          data-animate="card"
          className="bg-white rounded-xl border border-[#ECEEF2] p-5 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-medium text-[#878787]">Campus Cases</h2>
            <span className="text-xs text-[#667085]">Live Summary</span>
          </div>

          <div className="flex items-baseline justify-between mb-4">
            <p className="text-2xl font-bold text-[#191919] tabular-nums">{totalCases}</p>
            <p className="text-xs text-[#667085] tabular-nums">
              {metrics.openComplaints || 0} open tickets
            </p>
          </div>

          <div className="rounded-xl bg-[#299D91] text-white p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-white/80">Active Portal Desk</p>
              <p className="text-base font-bold mt-0.5 tabular-nums">
                {metrics.lostItems || 0} Lost · {metrics.foundItems || 0} Found
              </p>
              <p className="text-[11px] text-white/85 mt-1">
                Report missing gear or track repairs
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/lost-found')}
              className="w-9 h-9 rounded-full bg-white text-[#299D91] flex items-center justify-center shrink-0 hover:scale-105 transition-transform cursor-pointer"
              aria-label="Go to Lost and Found"
            >
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* Card 2: Resolution Progress Gauge */}
        <section
          data-animate="card"
          className="bg-white rounded-xl border border-[#ECEEF2] p-5 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-medium text-[#878787]">Resolution Rate</h2>
            <Link
              to="/complaints"
              className="text-xs font-medium text-[#299D91] hover:text-[#23877D]"
            >
              Details
            </Link>
          </div>

          <div className="grid grid-cols-2 items-center gap-3 my-auto">
            <div className="space-y-3">
              <div>
                <p className="text-xs text-[#878787]">Resolved Cases</p>
                <p className="text-lg font-bold text-[#191919] tabular-nums">{resolvedCases}</p>
              </div>
              <div>
                <p className="text-xs text-[#878787]">Volunteers Active</p>
                <p className="text-lg font-bold text-[#191919] tabular-nums">
                  {metrics.volunteerCount || 0}
                </p>
              </div>
            </div>

            <ResolutionGauge resolved={resolvedCases} total={totalCases} />
          </div>
        </section>

        {/* Card 3: Upcoming Campus Events */}
        <section
          data-animate="card"
          className="bg-white rounded-xl border border-[#ECEEF2] p-5 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-medium text-[#878787]">Upcoming Events</h2>
            <Link
              to="/volunteers"
              className="text-xs font-medium text-[#667085] hover:text-[#191919] inline-flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="space-y-3">
            {(data?.upcomingEvents || []).slice(0, 2).map((ev) => {
              const parts = (ev.date || 'May 24').split(/[\s,]+/);
              const month = parts[0] || 'May';
              const day = parts[1] || '24';

              return (
                <div
                  key={ev._id}
                  className="flex items-center justify-between gap-3 py-2 border-b last:border-b-0 border-[#F0F1F4]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-12 rounded-lg bg-[#F4F5F7] flex flex-col items-center justify-center shrink-0">
                      <span className="text-[10px] font-medium text-[#667085]">{month}</span>
                      <span className="text-sm font-bold text-[#191919] tabular-nums">{day}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#191919] truncate">{ev.title}</p>
                      <p className="text-[11px] text-[#878787] truncate mt-0.5">{ev.location}</p>
                    </div>
                  </div>
                  <Link
                    to="/volunteers"
                    className="px-2.5 py-1.5 rounded-lg border border-[#E8EAEE] text-xs font-semibold text-[#191919] hover:border-[#299D91] hover:text-[#299D91] transition-colors shrink-0"
                  >
                    Join
                  </Link>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Row 2: Recent Activity List + Weekly Statistics & Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Activity (Left 5 cols) */}
        <section
          data-animate="card"
          className="lg:col-span-5 bg-white rounded-xl border border-[#ECEEF2] p-5 flex flex-col"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-[#191919]">Recent Activity</h2>
            {(user?.role === 'admin' || user?.role === 'staff') && (
              <Link
                to="/admin"
                className="text-xs font-medium text-[#667085] hover:text-[#299D91] inline-flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            )}
          </div>

          <div className="flex items-center gap-4 border-b border-[#F0F1F4] mb-4 overflow-x-auto">
            {['All', 'Lost & Found', 'Complaints', 'Volunteers'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActivityTab(tab)}
                className={`pb-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                  activityTab === tab
                    ? 'border-[#299D91] text-[#299D91]'
                    : 'border-transparent text-[#667085] hover:text-[#191919]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="divide-y divide-[#F3F4F6] flex-1">
            {filteredRecords.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#667085]">
                No activity recorded in this category yet.
              </div>
            ) : (
              filteredRecords.slice(0, 6).map((row) => {
                const RowIcon =
                  row.module === 'Lost & Found'
                    ? PackageSearch
                    : row.module === 'Complaint'
                    ? ClipboardList
                    : Users;

                return (
                  <div key={`${row.module}-${row._id}`} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-[#F4F5F7] text-[#475467] flex items-center justify-center shrink-0">
                        <RowIcon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#191919] truncate">{row.title}</p>
                        <p className="text-[11px] text-[#878787] truncate">
                          {row.module} · {row.category}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <StatusIndicator status={row.status} />
                      <p className="text-[11px] text-[#878787] mt-0.5 tabular-nums">
                        {formatDate(row.createdAt)}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Right 7 cols: Weekly Comparison + Complaint Category Breakdown */}
        <div className="lg:col-span-7 space-y-6">
          <section data-animate="card" className="bg-white rounded-xl border border-[#ECEEF2] p-5">
            <WeeklyComparisonChart series={data?.weeklySeries || []} />
          </section>

          <section data-animate="card" className="bg-white rounded-xl border border-[#ECEEF2] p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-[#191919]">Complaints Breakdown</h2>
              <Link
                to="/complaints"
                className="text-xs font-medium text-[#299D91] hover:text-[#23877D]"
              >
                Submit ticket
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {(data?.categoryBreakdown || []).map((cat) => {
                const Icon = CATEGORY_ICONS[cat.category] || ClipboardList;
                return (
                  <Link
                    key={cat.category}
                    to={`/complaints?category=${encodeURIComponent(cat.category)}`}
                    className="flex items-center justify-between gap-3 p-3 rounded-lg border border-[#F0F1F4] hover:border-[#299D91] transition-colors group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-[#F4F5F7] text-[#475467] group-hover:text-[#299D91] flex items-center justify-center shrink-0 transition-colors">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-[#667085] truncate">{cat.category}</p>
                        <p className="text-sm font-bold text-[#191919] tabular-nums">
                          {cat.total} <span className="text-[11px] font-normal text-[#878787]">({cat.resolved} fixed)</span>
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#98A2B3] group-hover:text-[#299D91] shrink-0" />
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
