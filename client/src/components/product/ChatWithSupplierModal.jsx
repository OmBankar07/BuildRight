import { useState, useEffect, useRef, useCallback } from 'react';
import { Send } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Modal from '../../dashboards/shared/Modal';

// Opens as a self-contained thread for one (customer, supplier, product)
// combo. Lazily creates the conversation on the first message sent — until
// then there's nothing to poll, just an empty prompt state.
export default function ChatWithSupplierModal({ open, onClose, supplier, product }) {
  const [conversationId, setConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  const pollRef = useRef(null);

  const supplierName = supplier?.supplierProfile?.companyName || supplier?.name || 'the supplier';

  const fetchMessages = useCallback((id) => {
    api
      .get(`/messages/conversations/${id}`)
      .then(({ data }) => setMessages(data.data.messages))
      .catch(() => {});
  }, []);

  // Reset the thread whenever a fresh product/supplier chat is opened
  useEffect(() => {
    if (!open) return;
    setConversationId(null);
    setMessages([]);
    setText('');
  }, [open, supplier?._id, product?._id]);

  useEffect(() => {
    if (!open || !conversationId) return;
    fetchMessages(conversationId);
    pollRef.current = setInterval(() => fetchMessages(conversationId), 4000);
    return () => clearInterval(pollRef.current);
  }, [open, conversationId, fetchMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    const trimmed = text.trim();
    if (!trimmed || sending || !supplier?._id) return;
    setSending(true);
    try {
      if (!conversationId) {
        const { data } = await api.post('/messages/start', {
          supplierId: supplier._id,
          productId: product?._id,
          message: trimmed,
        });
        setConversationId(data.data.conversation._id);
        setMessages([data.data.message]);
      } else {
        const { data } = await api.post(`/messages/conversations/${conversationId}`, { text: trimmed });
        setMessages((prev) => [...prev, data.data]);
      }
      setText('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not send message');
    } finally {
      setSending(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={`Chat with ${supplierName}`} maxWidth="max-w-md">
      {product && (
        <div className="flex items-center gap-3 bg-navy-50 rounded-lg p-2.5 mb-3">
          {product.images?.[0] && (
            <img src={product.images[0]} alt={product.name} className="w-10 h-10 rounded-md object-cover shrink-0" />
          )}
          <p className="text-xs font-medium text-navy-700 line-clamp-2">{product.name}</p>
        </div>
      )}

      <div className="h-72 overflow-y-auto flex flex-col gap-2 pr-1">
        {messages.length === 0 ? (
          <p className="text-center text-xs text-navy-400 m-auto px-6">
            Ask {supplierName} about pricing, availability, or delivery — they'll reply here.
          </p>
        ) : (
          messages.map((m) => (
            <div
              key={m._id}
              className={`max-w-[80%] px-3 py-2 rounded-lg text-sm break-words ${
                m.senderRole === 'customer'
                  ? 'self-end bg-accent-500 text-white rounded-br-sm'
                  : 'self-start bg-navy-100 text-navy-800 rounded-bl-sm'
              }`}
            >
              {m.text}
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-navy-100">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type your message..."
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
    </Modal>
  );
}
