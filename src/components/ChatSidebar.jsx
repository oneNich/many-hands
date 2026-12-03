import { useState, useRef, useEffect } from 'react';
import { useData } from '../lib/data.jsx';
import { useAuth } from '../lib/auth.jsx';
import { chatWithClaude } from '../lib/claude.js';
import { Icons } from './ui.jsx';

export default function ChatSidebar() {
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem('chat_history');
    return saved ? JSON.parse(saved) : [];
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const messagesEndRef = useRef(null);
  const { tasks, issues, members } = useData();
  const { member } = useAuth();

  // Save messages to localStorage
  useEffect(() => {
    localStorage.setItem('chat_history', JSON.stringify(messages));
  }, [messages]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const getContextData = () => {
    return `
Current user: ${member?.name}

Your tasks:
${tasks?.filter((t) => t.assigneeId === member?.id).slice(0, 5).map((t) => `- ${t.title} (${t.status})`).join('\n') || 'No assigned tasks'}

Recent issues:
${issues?.slice(0, 5).map((i) => `- ${i.title} (${i.status})`).join('\n') || 'No issues'}

Team members: ${members?.map((m) => m.name).join(', ') || 'No members'}
`;
  };

  const systemPrompt = `You are an AI assistant for the Many Hands volunteer coordination app. You help users manage tasks, issues, and collaborate with team members.

${getContextData()}

Help the user with:
- Task management and tracking
- Issue resolution suggestions
- Team collaboration advice
- General questions about their work

Be concise, helpful, and actionable.`;

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await chatWithClaude([...messages, userMessage], systemPrompt);
      setMessages((prev) => [...prev, { role: 'assistant', content: response }]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Sorry, I encountered an error. Please try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="chat-button"
        title="AI Assistant"
        aria-label="Open AI Assistant"
      >
        <span>💬</span>
      </button>

      {/* Chat panel */}
      {isOpen && (
        <div className="chat-sidebar">
          <div className="chat-header">
            <h3>AI Assistant</h3>
            <button onClick={() => setIsOpen(false)} className="chat-close">
              ✕
            </button>
          </div>

          <div className="chat-messages">
            {messages.length === 0 && (
              <div className="chat-welcome">
                <p>Hi! I'm your AI assistant. Ask me anything about your tasks and team.</p>
              </div>
            )}
            {messages.map((msg, i) => (
              <div key={i} className={`chat-message ${msg.role}`}>
                <div className="chat-content">{msg.content}</div>
              </div>
            ))}
            {loading && (
              <div className="chat-message assistant">
                <div className="chat-content">...</div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="chat-input-group">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask me anything..."
              disabled={loading}
            />
            <button onClick={handleSend} disabled={loading || !input.trim()}>
              Send
            </button>
          </div>

          <button
            onClick={() => {
              setMessages([]);
              localStorage.removeItem('chat_history');
            }}
            className="chat-clear"
          >
            Clear history
          </button>
        </div>
      )}
    </>
  );
}
