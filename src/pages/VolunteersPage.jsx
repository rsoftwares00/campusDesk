import { useEffect, useState, useCallback } from 'react';
import { Calendar, MapPin, Plus, Users, Check, X } from 'lucide-react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useGsapEntrance } from '../hooks/useGsapEntrance.js';
import Modal from '../components/Modal.jsx';
import StatusIndicator from '../components/StatusIndicator.jsx';
import { formatDate } from '../utils/formatters.js';

export default function VolunteersPage() {
  const { user, socket } = useAuth();
  const isAdmin = user?.role === 'admin';
  const isPrivileged = user?.role === 'admin' || user?.role === 'staff';

  const [events, setEvents] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [applyModal, setApplyModal] = useState({ open: false, event: null });
  const [applyForm, setApplyForm] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    eventName: '',
    eventDate: '',
    availability: 'Full Day (9:00 AM - 6:00 PM)',
    skills: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [eventForm, setEventForm] = useState({
    title: '',
    date: '',
    location: '',
    slotsTotal: 30,
    category: 'Campus Event',
    description: '',
  });

  const containerRef = useGsapEntrance([loading]);

  const fetchData = useCallback(async () => {
    try {
      const [evRes, volRes] = await Promise.all([
        api.get('/volunteers/events'),
        api.get('/volunteers'),
      ]);
      setEvents(evRes.data.data.events || []);
      setVolunteers(volRes.data.data.volunteers || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (!socket) return;
    const refresh = () => fetchData();
    socket.on('volunteer:created', refresh);
    socket.on('volunteer:updated', refresh);
    return () => {
      socket.off('volunteer:created', refresh);
      socket.off('volunteer:updated', refresh);
    };
  }, [socket, fetchData]);

  const openApplyForEvent = (ev) => {
    setApplyForm({
      fullName: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      eventName: ev ? ev.title : '',
      eventDate: ev ? ev.date : '',
      availability: 'Full Day (9:00 AM - 6:00 PM)',
      skills: '',
      notes: '',
    });
    setApplyModal({ open: true, event: ev || null });
  };

  const handleVolunteerSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/volunteers', applyForm);
      setApplyModal({ open: false, event: null });
      fetchData();
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/volunteers/events', eventForm);
      setEventModalOpen(false);
      setEventForm({
        title: '',
        date: '',
        location: '',
        slotsTotal: 30,
        category: 'Campus Event',
        description: '',
      });
      fetchData();
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    await api.patch(`/volunteers/${id}/status`, { status });
    fetchData();
  };

  return (
    <div ref={containerRef} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#191919]">Volunteer Program</h2>
          <p className="text-xs text-[#667085] mt-0.5">
            Sign up for upcoming campus events and coordinate volunteer shifts.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {isAdmin && (
            <button
              type="button"
              onClick={() => setEventModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#D0D5DD] bg-white hover:bg-[#F9FAFB] text-xs font-semibold text-[#191919] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Event</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => openApplyForEvent(events[0] || null)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#299D91] hover:bg-[#23877D] text-white text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <Users className="w-4 h-4" />
            <span>Register as Volunteer</span>
          </button>
        </div>
      </div>

      {/* Campus Events Card Grid (matching Figma 105. Balances card grid) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {events.map((ev) => (
          <article
            key={ev._id}
            data-animate="card"
            className="bg-white rounded-xl border border-[#ECEEF2] p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between text-xs text-[#667085] mb-2">
                <span className="font-medium text-[#299D91]">{ev.category}</span>
                <span className="tabular-nums">
                  {ev.registeredCount || 0}/{ev.slotsTotal} volunteers
                </span>
              </div>
              <h3 className="text-base font-bold text-[#191919]">{ev.title}</h3>
              <p className="text-xs text-[#475467] mt-1.5 leading-relaxed">
                {ev.description}
              </p>
            </div>

            <div className="pt-3 border-t border-[#F0F1F4] flex items-center justify-between gap-3">
              <div className="text-[11px] text-[#667085] space-y-0.5 min-w-0">
                <p className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3 h-3 shrink-0" />
                  <span>{ev.date}</span>
                </p>
                <p className="inline-flex items-center gap-1.5 block truncate">
                  <MapPin className="w-3 h-3 shrink-0" />
                  <span className="truncate">{ev.location}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => openApplyForEvent(ev)}
                className="px-3.5 py-2 rounded-lg bg-[#299D91] hover:bg-[#23877D] text-white text-xs font-semibold shrink-0 cursor-pointer"
              >
                Register
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Volunteer Roster Table */}
      <section data-animate="section" className="bg-white rounded-xl border border-[#ECEEF2] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#F0F1F4] flex items-center justify-between">
          <h3 className="text-base font-semibold text-[#191919]">
            {isPrivileged ? 'Campus Volunteer Roster' : 'My Volunteer Applications'}
          </h3>
          <span className="text-xs text-[#667085] tabular-nums">
            {volunteers.length} records
          </span>
        </div>

        {volunteers.length === 0 ? (
          <div className="p-10 text-center text-xs text-[#667085]">
            No volunteer registrations found yet. Choose an event above to sign up.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#F0F1F4] text-[11px] font-semibold text-[#667085]">
                  <th className="py-3.5 px-5">Volunteer</th>
                  <th className="py-3.5 px-4">Event</th>
                  <th className="py-3.5 px-4">Availability</th>
                  <th className="py-3.5 px-4">Skills</th>
                  <th className="py-3.5 px-4">Applied</th>
                  <th className="py-3.5 px-4">Status</th>
                  {isAdmin && <th className="py-3.5 px-5 text-right">Manage</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4F6] text-xs">
                {volunteers.map((v) => (
                  <tr key={v._id} className="hover:bg-[#F9FAFB]">
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-[#191919]">{v.fullName}</p>
                      <p className="text-[11px] text-[#667085]">{v.email}</p>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[#191919]">{v.eventName}</td>
                    <td className="py-3.5 px-4 text-[#475467]">{v.availability}</td>
                    <td className="py-3.5 px-4 text-[#475467]">{v.skills || 'General Support'}</td>
                    <td className="py-3.5 px-4 text-[#667085] tabular-nums">
                      {formatDate(v.createdAt)}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusIndicator status={v.status} />
                    </td>
                    {isAdmin && (
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {v.status !== 'Approved' && (
                            <button
                              type="button"
                              onClick={() => handleStatusUpdate(v._id, 'Approved')}
                              className="p-1.5 rounded-lg bg-[#EBF7F5] text-[#299D91] hover:bg-[#D5EFEA] cursor-pointer"
                              title="Approve Volunteer"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {v.status !== 'Declined' && (
                            <button
                              type="button"
                              onClick={() => handleStatusUpdate(v._id, 'Declined')}
                              className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                              title="Decline Volunteer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Register Volunteer Modal */}
      <Modal
        isOpen={applyModal.open}
        onClose={() => setApplyModal({ open: false, event: null })}
        title="Volunteer Registration"
        subtitle="Submit your availability and skills for the selected event."
      >
        <form onSubmit={handleVolunteerSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={applyForm.fullName}
                onChange={(e) => setApplyForm({ ...applyForm, fullName: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D0D5DD] focus:outline-none focus:border-[#299D91]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
                Phone Number
              </label>
              <input
                type="text"
                value={applyForm.phone}
                onChange={(e) => setApplyForm({ ...applyForm, phone: e.target.value })}
                placeholder="+92 300 0000000"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D0D5DD] focus:outline-none focus:border-[#299D91]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
              Campus Event
            </label>
            <select
              required
              value={applyForm.eventName}
              onChange={(e) => {
                const chosen = events.find((ev) => ev.title === e.target.value);
                setApplyForm({
                  ...applyForm,
                  eventName: e.target.value,
                  eventDate: chosen?.date || '',
                });
              }}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#D0D5DD] focus:outline-none focus:border-[#299D91]"
            >
              <option value="" disabled>
                Select an event
              </option>
              {events.map((ev) => (
                <option key={ev._id} value={ev.title}>
                  {ev.title} ({ev.date})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
              Availability Shift
            </label>
            <select
              value={applyForm.availability}
              onChange={(e) => setApplyForm({ ...applyForm, availability: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#D0D5DD] focus:outline-none focus:border-[#299D91]"
            >
              <option value="Full Day (9:00 AM - 6:00 PM)">Full Day (9:00 AM - 6:00 PM)</option>
              <option value="Morning Shift (9:00 AM - 1:30 PM)">Morning Shift (9:00 AM - 1:30 PM)</option>
              <option value="Afternoon Shift (1:30 PM - 6:00 PM)">Afternoon Shift (1:30 PM - 6:00 PM)</option>
              <option value="Weekend Prep Only">Weekend Prep Only</option>
            </select>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
              Skills / Preferred Role
            </label>
            <input
              type="text"
              value={applyForm.skills}
              onChange={(e) => setApplyForm({ ...applyForm, skills: e.target.value })}
              placeholder="e.g., Check-in Desk, AV Support, Photography"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D0D5DD] focus:outline-none focus:border-[#299D91]"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setApplyModal({ open: false, event: null })}
              className="px-4 py-2 rounded-lg border border-[#D0D5DD] text-xs font-semibold text-[#344054] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-lg bg-[#299D91] hover:bg-[#23877D] text-white text-xs font-semibold cursor-pointer"
            >
              {submitting ? 'Submitting...' : 'Submit Registration'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Admin Create Event Modal */}
      <Modal
        isOpen={eventModalOpen}
        onClose={() => setEventModalOpen(false)}
        title="Create Campus Event"
        subtitle="Publish a new event for student and staff volunteers."
      >
        <form onSubmit={handleCreateEvent} className="space-y-4">
          <div>
            <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
              Event Title
            </label>
            <input
              type="text"
              required
              value={eventForm.title}
              onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
              placeholder="e.g., Robotics Workshop 2026"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D0D5DD] focus:outline-none focus:border-[#299D91]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
                Date
              </label>
              <input
                type="text"
                required
                value={eventForm.date}
                onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                placeholder="July 12, 2026"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D0D5DD] focus:outline-none focus:border-[#299D91]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
                Volunteer Slots
              </label>
              <input
                type="number"
                min={1}
                max={500}
                value={eventForm.slotsTotal}
                onChange={(e) => setEventForm({ ...eventForm, slotsTotal: Number(e.target.value) })}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D0D5DD] focus:outline-none focus:border-[#299D91]"
              />
            </div>
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
              Location
            </label>
            <input
              type="text"
              required
              value={eventForm.location}
              onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
              placeholder="Main Auditorium"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D0D5DD] focus:outline-none focus:border-[#299D91]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
              Description
            </label>
            <textarea
              rows={2}
              value={eventForm.description}
              onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D0D5DD] focus:outline-none focus:border-[#299D91]"
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setEventModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-[#D0D5DD] text-xs font-semibold text-[#344054] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-lg bg-[#299D91] hover:bg-[#23877D] text-white text-xs font-semibold cursor-pointer"
            >
              Publish Event
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
