import { useEffect, useState, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Plus,
  Search,
  Sparkles,
  MapPin,
  FileText,
  MessageSquare,
  CheckCircle2,
  Trash2,
  PackageSearch,
} from 'lucide-react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useGsapEntrance } from '../hooks/useGsapEntrance.js';
import Modal from '../components/Modal.jsx';
import FileDropzone from '../components/FileDropzone.jsx';
import StatusIndicator from '../components/StatusIndicator.jsx';
import { formatDate, isSafeUrl } from '../utils/formatters.js';

const CATEGORIES = [
  'All',
  'Electronics',
  'Documents & IDs',
  'Bags & Accessories',
  'Keys & Wallet',
  'Books & Notes',
  'Other',
];

export default function LostFoundPage() {
  const { user, socket } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('all'); // 'all' | 'lost' | 'found' | 'mine'
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState(searchParams.get('q') || '');

  const [createOpen, setCreateOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    title: '',
    type: 'lost',
    category: 'Electronics',
    location: '',
    description: '',
  });
  const [file, setFile] = useState(null);

  const [matchesModal, setMatchesModal] = useState({ open: false, item: null, matches: [], loading: false });

  const containerRef = useGsapEntrance([loading]);

  const fetchItems = useCallback(async () => {
    try {
      const params = {};
      if (tab === 'lost' || tab === 'found') params.type = tab;
      if (tab === 'mine') params.mine = 'true';
      if (category !== 'All') params.category = category;
      if (query.trim()) params.q = query.trim();

      const res = await api.get('/lost-found', { params });
      setItems(res.data.data.items || []);
    } catch {
      // Handled silently
    } finally {
      setLoading(false);
    }
  }, [tab, category, query]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  useEffect(() => {
    const qFromUrl = searchParams.get('q');
    if (qFromUrl !== null) setQuery(qFromUrl);
  }, [searchParams]);

  useEffect(() => {
    if (!socket) return;
    const onCreated = (item) => {
      setItems((prev) => (prev.some((i) => i._id === item._id) ? prev : [item, ...prev]));
    };
    const onUpdated = (updated) => {
      setItems((prev) => prev.map((i) => (i._id === updated._id ? updated : i)));
    };
    const onDeleted = ({ _id }) => {
      setItems((prev) => prev.filter((i) => i._id !== _id));
    };

    socket.on('lostfound:created', onCreated);
    socket.on('lostfound:updated', onUpdated);
    socket.on('lostfound:deleted', onDeleted);
    return () => {
      socket.off('lostfound:created', onCreated);
      socket.off('lostfound:updated', onUpdated);
      socket.off('lostfound:deleted', onDeleted);
    };
  }, [socket]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('type', form.type);
      fd.append('category', form.category);
      fd.append('location', form.location);
      fd.append('description', form.description);
      if (file) fd.append('attachment', file);

      const res = await api.post('/lost-found', fd);
      const created = res.data.data.item;
      const matches = res.data.data.matches || [];

      setItems((prev) => (prev.some((i) => i._id === created._id) ? prev : [created, ...prev]));
      setCreateOpen(false);
      setForm({ title: '', type: 'lost', category: 'Electronics', location: '', description: '' });
      setFile(null);

      if (matches.length > 0) {
        setMatchesModal({ open: true, item: created, matches, loading: false });
      }
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id, nextStatus) => {
    try {
      const res = await api.patch(`/lost-found/${id}/status`, { status: nextStatus });
      const updated = res.data.data.item;
      setItems((prev) => prev.map((i) => (i._id === updated._id ? updated : i)));
    } catch {
      // ignore
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/lost-found/${id}`);
      setItems((prev) => prev.filter((i) => i._id !== id));
    } catch {
      // ignore
    }
  };

  const openMatches = async (item) => {
    setMatchesModal({ open: true, item, matches: [], loading: true });
    try {
      const res = await api.get(`/lost-found/${item._id}/matches`);
      setMatchesModal({ open: true, item, matches: res.data.data.matches || [], loading: false });
    } catch {
      setMatchesModal({ open: true, item, matches: [], loading: false });
    }
  };

  const startItemChat = (item) => {
    navigate(`/messages?conv=${encodeURIComponent(`item-${item._id}`)}&title=${encodeURIComponent(item.title)}`);
  };

  return (
    <div ref={containerRef} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#191919]">Lost &amp; Found</h2>
          <p className="text-xs text-[#667085] mt-0.5">
            Post missing or recovered campus belongings with automatic keyword matching.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#299D91] hover:bg-[#23877D] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Post Lost / Found</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white rounded-xl border border-[#ECEEF2] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#F4F5F7] rounded-lg overflow-x-auto">
          {[
            { id: 'all', label: 'All Posts' },
            { id: 'lost', label: 'Lost Items' },
            { id: 'found', label: 'Found Items' },
            { id: 'mine', label: 'My Posts' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                tab === t.id
                  ? 'bg-white text-[#191919] shadow-xs'
                  : 'text-[#667085] hover:text-[#191919]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-[#D0D5DD] bg-white text-[#191919] focus:outline-none focus:border-[#299D91]"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All Categories' : c}
              </option>
            ))}
          </select>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#878787] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by keyword or room..."
              className="w-full sm:w-56 pl-8 pr-3 py-2 text-xs rounded-lg border border-[#D0D5DD] bg-white focus:outline-none focus:border-[#299D91]"
            />
          </div>
        </div>
      </div>

      {/* Items Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 rounded-xl bg-white border border-[#ECEEF2] animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#ECEEF2] p-12 text-center">
          <PackageSearch className="w-10 h-10 text-[#D0D5DD] mx-auto mb-3" />
          <p className="text-sm font-semibold text-[#191919]">No items match your filter</p>
          <p className="text-xs text-[#667085] mt-1 mb-4">
            Be the first to report a lost or found item on campus.
          </p>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="px-4 py-2 rounded-lg bg-[#299D91] text-white text-xs font-semibold hover:bg-[#23877D] cursor-pointer"
          >
            Report an Item
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {items.map((item) => {
            const ownerId = String(item.postedBy?._id || item.postedBy);
            const isOwner = ownerId === String(user?._id);
            const canUpdate = isOwner || user?.role === 'admin' || user?.role === 'staff';
            const canDelete = isOwner || user?.role === 'admin';
            const hasSafeMedia = item.attachment?.url && isSafeUrl(item.attachment.url);

            return (
              <article
                key={item._id}
                data-animate="card"
                className="bg-white rounded-xl border border-[#ECEEF2] p-5 flex flex-col justify-between gap-4 hover:border-[#D0D5DD] transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="text-xs text-[#667085] font-medium">
                      <span className={item.type === 'lost' ? 'text-rose-700 font-semibold' : 'text-[#299D91] font-semibold'}>
                        {item.type === 'lost' ? 'Lost' : 'Found'}
                      </span>
                      <span className="mx-1.5">·</span>
                      <span>{item.category}</span>
                    </div>
                    <StatusIndicator status={item.status} />
                  </div>

                  <h3 className="text-base font-bold text-[#191919] leading-snug">
                    {item.title}
                  </h3>

                  <p className="text-xs text-[#475467] mt-2 line-clamp-3 leading-relaxed">
                    {item.description}
                  </p>

                  {hasSafeMedia && (
                    <div className="mt-3">
                      {item.attachment.resourceType === 'pdf' ? (
                        <a
                          href={item.attachment.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#F4F5F7] text-xs font-medium text-[#191919] hover:bg-[#E8EAEE]"
                        >
                          <FileText className="w-4 h-4 text-[#299D91]" />
                          <span className="truncate max-w-[200px]">
                            {item.attachment.originalName || 'View PDF Attachment'}
                          </span>
                        </a>
                      ) : (
                        <img
                          src={item.attachment.url}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-36 object-cover rounded-lg border border-[#ECEEF2]"
                        />
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-[#F0F1F4] space-y-3">
                  <div className="flex items-center justify-between text-[11px] text-[#878787]">
                    <span className="inline-flex items-center gap-1 truncate">
                      <MapPin className="w-3 h-3 shrink-0" />
                      {item.location || 'Main Campus'}
                    </span>
                    <span className="tabular-nums shrink-0">{formatDate(item.createdAt)}</span>
                  </div>

                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openMatches(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E8EAEE] text-xs font-semibold text-[#191919] hover:border-[#299D91] hover:text-[#299D91] transition-colors cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#299D91]" />
                        <span>Matches</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => startItemChat(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E8EAEE] text-xs font-semibold text-[#191919] hover:border-[#299D91] hover:text-[#299D91] transition-colors cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Chat</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {canUpdate && item.status === 'Pending' && (
                        <button
                          type="button"
                          onClick={() =>
                            handleStatusChange(item._id, item.type === 'lost' ? 'Found' : 'Claimed')
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#299D91] hover:bg-[#23877D] text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{item.type === 'lost' ? 'Mark Found' : 'Mark Claimed'}</span>
                        </button>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => handleDelete(item._id)}
                          className="p-1.5 rounded-lg text-[#878787] hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          aria-label="Delete item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Post Item Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Report Lost or Found Item"
        subtitle="Keyword matching will alert owners if a matching post exists."
      >
        {formError && (
          <div className="mb-4 px-3 py-2 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {formError}
          </div>
        )}
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
                Post Type
              </label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#D0D5DD] focus:outline-none focus:border-[#299D91]"
              >
                <option value="lost">Lost Item</option>
                <option value="found">Found Item</option>
              </select>
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#D0D5DD] focus:outline-none focus:border-[#299D91]"
              >
                {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
              Item Title
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Dell USB-C Charger or Student ID"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D0D5DD] focus:outline-none focus:border-[#299D91]"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
              Campus Location
            </label>
            <input
              type="text"
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="e.g., Computer Lab 2, Cafeteria"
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
              placeholder="Include color, brand, stickers, or identifying marks..."
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D0D5DD] focus:outline-none focus:border-[#299D91]"
            />
          </div>

          <FileDropzone file={file} onFileSelect={setFile} />

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 py-2 rounded-lg border border-[#D0D5DD] text-xs font-semibold text-[#344054] hover:bg-[#F9FAFB] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-lg bg-[#299D91] hover:bg-[#23877D] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
            >
              {submitting ? 'Submitting...' : 'Save Post'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Keyword Matches Modal */}
      <Modal
        isOpen={matchesModal.open}
        onClose={() => setMatchesModal({ open: false, item: null, matches: [], loading: false })}
        title="Potential Keyword Matches"
        subtitle={
          matchesModal.item
            ? `Matching opposite-type posts for "${matchesModal.item.title}"`
            : ''
        }
      >
        {matchesModal.loading ? (
          <p className="text-xs text-[#667085] py-6 text-center">Scanning campus posts...</p>
        ) : matchesModal.matches.length === 0 ? (
          <div className="py-6 text-center">
            <p className="text-sm font-medium text-[#191919]">No matching posts yet</p>
            <p className="text-xs text-[#667085] mt-1">
              You will receive a live notification automatically if a matching item is posted.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {matchesModal.matches.map((m) => (
              <div
                key={m.item._id}
                className="p-3.5 rounded-xl border border-[#ECEEF2] bg-[#F9FAFB] flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#299D91]">
                    {m.item.type === 'found' ? 'Found Post' : 'Lost Post'} · {m.item.location}
                  </p>
                  <p className="text-sm font-bold text-[#191919] mt-0.5">{m.item.title}</p>
                  <p className="text-xs text-[#475467] mt-1">{m.item.description}</p>
                  {m.matchedKeywords?.length > 0 && (
                    <p className="text-[11px] text-[#667085] mt-2">
                      Matched keywords: <span className="font-mono">{m.matchedKeywords.join(', ')}</span>
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMatchesModal({ open: false, item: null, matches: [], loading: false });
                    startItemChat(m.item);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#299D91] text-white text-xs font-semibold hover:bg-[#23877D] shrink-0 cursor-pointer"
                >
                  Contact
                </button>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
