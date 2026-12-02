import { useEffect, useState, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send, Paperclip, FileText, X, MessageSquare } from 'lucide-react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useGsapEntrance } from '../hooks/useGsapEntrance.js';
import { formatTime, getInitials, isSafeUrl } from '../utils/formatters.js';

export default function MessagesPage() {
  const { user, socket } = useAuth();
  const [searchParams] = useSearchParams();
  const initialConv = searchParams.get('conv') || 'campus-general';
  const initialTitle = searchParams.get('title') || '';

  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(initialConv);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [sending, setSending] = useState(false);
  const [typingUser, setTypingUser] = useState(null);

  const fileInputRef = useRef(null);
  const bottomRef = useRef(null);
  const containerRef = useGsapEntrance([]);

  const loadConversations = useCallback(async () => {
    try {
      const res = await api.get('/chat/conversations');
      const list = res.data.data.conversations || [];
      if (initialConv && !list.some((c) => c.conversationId === initialConv)) {
        list.unshift({
          conversationId: initialConv,
          title: initialTitle ? `Item: ${initialTitle}` : 'Direct Inquiry',
          subtitle: 'Start a conversation',
          channel: 'direct',
        });
      }
      setConversations(list);
    } catch {
      // ignore
    }
  }, [initialConv, initialTitle]);

  const loadMessages = useCallback(async (convId) => {
    if (!convId) return;
    try {
      const res = await api.get(`/chat/messages/${encodeURIComponent(convId)}`);
      setMessages(res.data.data.messages || []);
    } catch {
      setMessages([]);
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    loadMessages(activeConvId);
    if (socket && activeConvId) {
      socket.emit('chat:join', activeConvId);
    }
  }, [activeConvId, socket, loadMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!socket) return;

    const onMessage = (msg) => {
      if (msg.conversationId === activeConvId) {
        setMessages((prev) => (prev.some((m) => m._id === msg._id) ? prev : [...prev, msg]));
      }
      loadConversations();
    };

    const onTyping = (payload) => {
      if (payload.conversationId === activeConvId && payload.userId !== user?._id) {
        setTypingUser(payload.name);
        setTimeout(() => setTypingUser(null), 2200);
      }
    };

    socket.on('chat:message', onMessage);
    socket.on('chat:typing', onTyping);
    return () => {
      socket.off('chat:message', onMessage);
      socket.off('chat:typing', onTyping);
    };
  }, [socket, activeConvId, user?._id, loadConversations]);

  const handleInputChange = (val) => {
    setText(val);
    if (socket && activeConvId) {
      socket.emit('chat:typing', { conversationId: activeConvId, name: user?.name });
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() && !file) return;
    setSending(true);
    try {
      const fd = new FormData();
      fd.append('conversationId', activeConvId);
      fd.append('text', text.trim());
      if (file) fd.append('attachment', file);

      const res = await api.post('/chat/messages', fd);
      const created = res.data.data.message;
      setMessages((prev) => (prev.some((m) => m._id === created._id) ? prev : [...prev, created]));
      setText('');
      setFile(null);
      loadConversations();
    } finally {
      setSending(false);
    }
  };

  const activeConv = conversations.find((c) => c.conversationId === activeConvId);

  return (
    <div ref={containerRef} className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-[#191919]">Live Support &amp; Chat</h2>
        <p className="text-xs text-[#667085] mt-0.5">
          Real-time messaging with campus staff, administrators, and lost &amp; found item owners.
        </p>
      </div>

      <div
        data-animate="section"
        className="bg-white rounded-xl border border-[#ECEEF2] overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[560px] max-h-[72vh]"
      >
        {/* Conversations List */}
        <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#F0F1F4] flex flex-col max-h-60 lg:max-h-none overflow-y-auto">
          <div className="px-4 py-3.5 border-b border-[#F0F1F4] text-xs font-semibold text-[#667085]">
            Channels &amp; Threads
          </div>
          <div className="divide-y divide-[#F3F4F6]">
            {conversations.map((conv) => {
              const isActive = conv.conversationId === activeConvId;
              return (
                <button
                  key={conv.conversationId}
                  type="button"
                  onClick={() => setActiveConvId(conv.conversationId)}
                  className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                    isActive ? 'bg-[#EBF7F5]' : 'hover:bg-[#F9FAFB]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className={`text-xs font-semibold truncate ${isActive ? 'text-[#299D91]' : 'text-[#191919]'}`}>
                      {conv.title}
                    </p>
                    {conv.lastMessageAt && (
                      <span className="text-[10px] text-[#878787] tabular-nums shrink-0">
                        {formatTime(conv.lastMessageAt)}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#667085] truncate mt-1">
                    {conv.lastMessage || conv.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Chat Stream */}
        <div className="lg:col-span-8 flex flex-col h-full min-h-[420px]">
          <div className="px-5 py-3.5 border-b border-[#F0F1F4] flex items-center justify-between">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#191919] truncate">
                {activeConv?.title || activeConvId}
              </p>
              <p className="text-[11px] text-[#667085] truncate">
                {typingUser ? `${typingUser} is typing...` : activeConv?.subtitle || 'Real-time Socket.io channel'}
              </p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#FAFBFD]">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <MessageSquare className="w-8 h-8 text-[#D0D5DD] mb-2" />
                <p className="text-xs font-medium text-[#191919]">No messages in this thread yet</p>
                <p className="text-[11px] text-[#667085] mt-0.5">
                  Send a message below to start the conversation.
                </p>
              </div>
            ) : (
              messages.map((m) => {
                const senderId = String(m.sender?._id || m.sender);
                const isSelf = senderId === String(user?._id);
                const senderName = m.sender?.name || 'Member';
                const hasAttachment = m.attachment?.url && isSafeUrl(m.attachment.url);

                return (
                  <div
                    key={m._id}
                    className={`flex items-end gap-2.5 ${isSelf ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isSelf && (
                      <div className="w-7 h-7 rounded-full bg-[#191919] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                        {getInitials(senderName)}
                      </div>
                    )}
                    <div
                      className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-xs shadow-xs ${
                        isSelf
                          ? 'bg-[#299D91] text-white rounded-br-xs'
                          : 'bg-white border border-[#ECEEF2] text-[#191919] rounded-bl-xs'
                      }`}
                    >
                      {!isSelf && (
                        <p className="text-[10px] font-semibold text-[#299D91] mb-1">
                          {senderName} · {m.sender?.role || 'member'}
                        </p>
                      )}
                      <p className="leading-relaxed whitespace-pre-wrap">{m.text}</p>

                      {hasAttachment && (
                        <div className="mt-2">
                          {m.attachment.resourceType === 'pdf' ? (
                            <a
                              href={m.attachment.url}
                              target="_blank"
                              rel="noreferrer"
                              className={`inline-flex items-center gap-1.5 underline text-[11px] ${
                                isSelf ? 'text-white' : 'text-[#299D91]'
                              }`}
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>{m.attachment.originalName || 'PDF Document'}</span>
                            </a>
                          ) : (
                            <img
                              src={m.attachment.url}
                              alt="Chat attachment"
                              referrerPolicy="no-referrer"
                              className="max-h-44 rounded-lg object-cover mt-1"
                            />
                          )}
                        </div>
                      )}

                      <p
                        className={`text-[10px] mt-1 tabular-nums ${
                          isSelf ? 'text-white/75 text-right' : 'text-[#878787]'
                        }`}
                      >
                        {formatTime(m.createdAt)}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>

          {/* Composer */}
          <form onSubmit={handleSend} className="p-3.5 border-t border-[#F0F1F4] bg-white space-y-2">
            {file && (
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#F4F5F7] text-xs text-[#191919]">
                <span className="truncate max-w-[200px]">{file.name}</span>
                <button
                  type="button"
                  onClick={() => setFile(null)}
                  className="text-[#667085] hover:text-[#191919]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-2.5 rounded-lg border border-[#E8EAEE] text-[#667085] hover:text-[#191919] hover:bg-[#F9FAFB] cursor-pointer"
                aria-label="Attach image or PDF"
              >
                <Paperclip className="w-4 h-4" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />

              <input
                type="text"
                value={text}
                onChange={(e) => handleInputChange(e.target.value)}
                placeholder="Write a message..."
                className="flex-1 px-3.5 py-2.5 text-xs sm:text-sm rounded-lg border border-[#D0D5DD] focus:outline-none focus:border-[#299D91]"
              />

              <button
                type="submit"
                disabled={sending || (!text.trim() && !file)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#299D91] hover:bg-[#23877D] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
