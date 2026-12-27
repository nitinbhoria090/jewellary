import { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';
import api from '../services/api';

export default function AIAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const INITIAL_MESSAGE =
    'Hello! I am the Royal Jewellers AI assistant. Ask me about diamond ring prices, gold jewellery, bridal collections or any product details. How can I help you today?';

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{ role: 'assistant', text: INITIAL_MESSAGE }]);
    }
  }, [open, messages.length]);

  async function sendMessage() {
    const text = input.trim();
    if (!text || loading) return;

    const userMessage = { role: 'user', text };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.post('/ai/chat', { message: text });
      const assistantMessage = { role: 'assistant', text: res.data.reply || 'Sorry, I could not get a response.' };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      const errorMessage = {
        role: 'assistant',
        text: 'Sorry, I am having trouble connecting. Please try again or contact the showroom directly.',
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="ai-assistant">
      <button
        className="ai-toggle"
        aria-label={open ? 'Close assistant' : 'Open AI assistant'}
        onClick={() => setOpen((prev) => !prev)}
      >
        {!open ? <MessageCircle size={22} /> : <X size={22} />}
      </button>

      {open && (
        <div className="ai-panel">
          <div className="ai-header">
            <div className="ai-brand">
              <span className="ai-dot" /> Royal Jewellers Assistant
            </div>
            <button className="ai-close" aria-label="Close assistant" onClick={() => setOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <div className="ai-messages" ref={messagesEndRef}>
            {messages.map((msg, idx) => (
              <div key={idx} className={`ai-message ${msg.role}`}>
                <div className="ai-bubble">{msg.text}</div>
              </div>
            ))}
            {loading && (
              <div className="ai-message assistant">
                <div className="ai-bubble ai-typing">
                  <span className="dot"></span>
                  <span className="dot"></span>
                  <span className="dot"></span>
                </div>
              </div>
            )}
          </div>

          <div className="ai-input-area">
            <input
              className="ai-input"
              placeholder="Ask about diamond rings, prices, collections..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              disabled={loading}
            />
            <button className="ai-send" disabled={loading} onClick={sendMessage} aria-label="Send">
              <Send size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
