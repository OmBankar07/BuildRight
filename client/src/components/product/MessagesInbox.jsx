import { useState, useEffect, useCallback, useRef } from 'react';
import { MessageCircle, Send, Package } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import EmptyState from '../../dashboards/shared/EmptyState';

// Reused by both /customer/messages and /supplier/messages — `role` decides
// which side of each conversation is "me" so bubbles + the other party's
// name render correctly for whichever dashboard this is mounted in.
export default function MessagesInbox({ role }) {
  const [conversations, setConversations] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [activeId, setActiveId] = useState(null);
  const [active, setActive] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  const pollRef = useRef(null);

  const loadConversations = useCallback(() => {
    api
      .get('/messages/conversations')
      .then(({ data }) => setConversations(data.data))
      .catch(() => toast.error('Could not load conversations'))
      .finally(() => setLoadingList(false));
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const loadThread = useCallback((id) => {
    api
      .get(`/messages/conversations/${id}`)
      .then(({ data }) => {
        setActive(data.data.conversation);
        setMessages(data.data.messages);
        // Clear the unread badge for this thread in the list without a full refetch
        setConversations((prev) =>
          prev.map((c) => (c._id === id ? { ...c, [`${role}Unread`]: 0 } : c))
        );
      })
      .catch(() => toast.error('Could not load this conversation'));
  }, [role]);

  useEffect(() => {
    if (!activeId) return;
    loadThread(activeId);
    pollRef.current = setInterval(() => loadThread(activeId), 4000);
    return () => clearInterval(pollRef.current);
  }, [activeId, loadThread]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    const trimmed = text.trim();
    if (!trimmed || sending || !activeId) return;
    setSending(true);
    try {
      const { data } = await api.post(`/messages/conversations/${activeId}`, { text: trimmed });
      setMessages((prev) => [...prev, data.data]);
      setText('');
      loadConversations();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not send message');
    } finally {
      setSending(false);
    }
  };

  const otherParty = (c) => (role === 'supplier' ? c.customer : c.supplier);
  const otherPartyName = (c) => {
    const other = otherParty(c);
    return other?.supplierProfile?.companyName || other?.name || 'Unknown';
  };
  const unreadOf = (c) => c[`${role}Unread`] || 0;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-display font-bold text-navy-900">Messages</h1>

      <div className="bg-white rounded-xl2 shadow-card overflow-hidden grid md:grid-cols-[280px_1fr] h-[calc(100vh-220px)] min-h-[420px]">
        {/* Conversation list */}
        <div className="border-r border-navy-100 overflow-y-auto">
          {loadingList ? (
            <div className="p-4 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-12 bg-navy-50 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : conversations.length === 0 ? (
            <EmptyState
              icon={MessageCircle}
              title="No conversations yet"
              description={role === 'supplier' ? "Customer messages about your products will show up here." : "Chat with a supplier from any product card to start a thread."}
            />
          ) : (
            conversations.map((c) => (
              <button
                key={c._id}
                onClick={() => setActiveId(c._id)}
                className={`w-full text-left px-4 py-3 border-b border-navy-50 hover:bg-navy-50 transition-colors ${
                  activeId === c._id ? 'bg-navy-50' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium text-navy-900 text-sm truncate">{otherPartyName(c)}</p>
                  {unreadOf(c) > 0 && (
                    <span className="bg-accent-500 text-white text-[10px] font-semibold rounded-full w-5 h-5 flex items-center justify-center shrink-0">
                      {unreadOf(c)}
                    </span>
                  )}
                </div>
                {c.product?.name && (
                  <p className="text-[11px] text-accent-500 truncate mt-0.5 flex items-center gap-1">
                    <Package className="w-3 h-3" /> {c.product.name}
                  </p>
                )}
                <p className="text-xs text-navy-400 truncate mt-0.5">{c.lastMessage}</p>
              </button>
            ))
          )}
        </div>

        {/* Thread */}
        <div className="flex flex-col">
          {!active ? (
            <div className="m-auto text-center px-6">
              <MessageCircle className="w-10 h-10 text-navy-200 mx-auto mb-3" />
              <p className="text-sm text-navy-400">Select a conversation to view messages.</p>
            </div>
          ) : (
            <>
              <div className="px-5 py-3 border-b border-navy-100 flex items-center gap-3">
                {active.product?.images?.[0] && (
                  <img src={active.product.images[0]} alt="" className="w-9 h-9 rounded-lg object-cover" />
                )}
                <div>
                  <p className="font-semibold text-navy-900 text-sm">{otherPartyName(active)}</p>
                  {active.product?.name && <p className="text-xs text-navy-400">{active.product.name}</p>}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-2">
                {messages.map((m) => (
                  <div
                    key={m._id}
                    className={`max-w-[70%] px-3 py-2 rounded-lg text-sm break-words ${
                      m.senderRole === role
                        ? 'self-end bg-accent-500 text-white rounded-br-sm'
                        : 'self-start bg-navy-100 text-navy-800 rounded-bl-sm'
                    }`}
                  >
                    {m.text}
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>

              <div className="flex items-center gap-2 p-4 border-t border-navy-100">
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Type your reply..."
                  className="flex-1 border border-navy-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
                />
                <button
                  onClick={handleSend}
                  disabled={sending || !text.trim()}
                  className="w-10 h-10 rounded-lg bg-accent-500 hover:bg-accent-600 disabled:opacity-40 text-white flex items-center justify-center transition-colors shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
