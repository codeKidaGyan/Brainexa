import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageSquare, Send, Sparkles, BrainCircuit, Code, Trash2 } from 'lucide-react';
import { api } from '../lib/api';

const QUICK_PROMPTS = [
  { label: 'Explain useEffect', icon: '⚛️' },
  { label: 'What are closures?', icon: '🔒' },
  { label: 'State management tips', icon: '📦' },
  { label: 'Async/Await explained', icon: '⏳' },
  { label: 'Python list vs tuple', icon: '🐍' },
  { label: 'What is Big O notation?', icon: '📊' },
];

function MessageBubble({ message }) {
  const isUser = message.role === 'user';

  // Simple markdown-like rendering for AI responses
  const renderContent = (text) => {
    if (isUser) return <p className="text-sm leading-relaxed">{text}</p>;

    // Split by code blocks
    const parts = text.split(/(```[\s\S]*?```)/g);
    return parts.map((part, i) => {
      if (part.startsWith('```')) {
        const lines = part.slice(3, -3).split('\n');
        const lang = lines[0] || '';
        const code = lines.slice(1).join('\n') || lines.join('\n');
        return (
          <div key={i} className="my-3 rounded-xl overflow-hidden border border-white/10">
            {lang && (
              <div className="bg-white/5 px-4 py-1.5 text-xs text-slate-500 font-mono flex items-center gap-2">
                <Code size={12} /> {lang}
              </div>
            )}
            <pre className="bg-black/40 p-4 overflow-x-auto text-xs text-slate-300 font-mono leading-relaxed">
              <code>{code}</code>
            </pre>
          </div>
        );
      }

      // Handle bold, inline code, etc.
      const rendered = part.split('\n').map((line, j) => {
        if (!line.trim()) return <br key={j} />;
        if (line.startsWith('**') && line.endsWith('**')) {
          return <p key={j} className="font-semibold text-white mt-3 mb-1">{line.slice(2, -2)}</p>;
        }
        if (line.startsWith('- ') || line.startsWith('• ')) {
          return <li key={j} className="text-sm text-slate-300 ml-4 mb-1 list-disc">{line.slice(2)}</li>;
        }
        if (line.startsWith('| ')) {
          return <p key={j} className="text-sm text-slate-400 font-mono">{line}</p>;
        }

        // Bold within text
        const boldParts = line.split(/(\*\*.*?\*\*)/g);
        const elements = boldParts.map((bp, k) => {
          if (bp.startsWith('**') && bp.endsWith('**')) {
            return <strong key={k} className="text-white font-semibold">{bp.slice(2, -2)}</strong>;
          }
          // Inline code
          const codeParts = bp.split(/(`[^`]+`)/g);
          return codeParts.map((cp, m) => {
            if (cp.startsWith('`') && cp.endsWith('`')) {
              return <code key={m} className="bg-white/10 text-violet-300 px-1.5 py-0.5 rounded text-xs font-mono">{cp.slice(1, -1)}</code>;
            }
            return <span key={m}>{cp}</span>;
          });
        });
        return <p key={j} className="text-sm text-slate-300 leading-relaxed mb-1">{elements}</p>;
      });
      return <div key={i}>{rendered}</div>;
    });
  };

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''} animate-fade-in`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center flex-shrink-0 mt-1">
          <BrainCircuit size={14} className="text-white" />
        </div>
      )}
      <div
        className={[
          'max-w-[80%] rounded-2xl p-4',
          isUser
            ? 'bg-violet-500/20 border border-violet-400/20 rounded-tr-sm text-white'
            : 'bg-white/[0.04] border border-white/10 rounded-tl-sm',
        ].join(' ')}
      >
        {renderContent(message.content)}
        <p className={`text-[10px] mt-2 ${isUser ? 'text-violet-300/50 text-right' : 'text-slate-600'}`}>
          {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
    </div>
  );
}

function SessionSidebar({ sessions, activeSession, onSelectSession, onNewSession }) {
  return (
    <div className="w-80 border-r border-white/10 bg-[#0b0d1b] flex-shrink-0 flex flex-col hidden lg:flex">
      <div className="p-5 border-b border-white/10">
        <button
          onClick={onNewSession}
          className="w-full flex items-center justify-center gap-2 bg-violet-500 text-white rounded-xl py-3 text-sm font-bold hover:bg-violet-400 transition-colors"
        >
          <Sparkles size={16} />
          New Conversation
        </button>
      </div>

      <div className="p-4">
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Recent Sessions</h3>
      </div>

      <div className="flex-grow overflow-y-auto scrollbar-thin px-2 space-y-1">
        {sessions.map(session => (
          <button
            key={session.id}
            onClick={() => onSelectSession(session.id)}
            className={[
              'w-full text-left p-3 rounded-xl transition-all text-sm',
              activeSession === session.id
                ? 'bg-violet-500/15 border border-violet-400/20 text-white'
                : 'hover:bg-white/5 text-slate-400 hover:text-white border border-transparent',
            ].join(' ')}
          >
            <div className="flex items-center gap-2 mb-1">
              <MessageSquare size={13} className="text-violet-400 flex-shrink-0" />
              <span className="font-medium line-clamp-1">{session.topic}</span>
            </div>
            <p className="text-xs text-slate-600 line-clamp-1 ml-5">{session.lastMessage}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function DoubtClear() {
  const location = useLocation();
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const [messages, setMessages] = useState([
    {
      role: 'ai',
      content: "Hello! 👋 I'm your **AI Learning Tutor**. I can help you understand any concept, clear your doubts, or explain topics with code examples.\n\nTry asking me about:\n- React hooks and patterns\n- JavaScript closures and scope\n- Data structures & algorithms\n- Or any topic you're studying!\n\nHow can I help you today?",
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);

  // Load sessions
  useEffect(() => {
    api.getTutorHistory().then(data => setSessions(data.sessions)).catch(() => {});
  }, []);

  // Handle pre-filled context from quiz results
  useEffect(() => {
    if (location.state?.context) {
      setInput(location.state.context);
      // Auto-focus input
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [location.state]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async () => {
    const msg = input.trim();
    if (!msg || isTyping) return;

    const userMsg = { role: 'user', content: msg, timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const context = location.state?.context || undefined;
      const data = await api.askTutor(msg, context);
      const aiMsg = { role: 'ai', content: data.reply, timestamp: data.timestamp };
      setMessages(prev => [...prev, aiMsg]);
    } catch {
      const errorMsg = {
        role: 'ai',
        content: "I apologize, but I'm having trouble connecting right now. Please try again in a moment.",
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleNewSession = () => {
    setMessages([{
      role: 'ai',
      content: "Starting a fresh conversation! What would you like to learn about?",
      timestamp: new Date().toISOString(),
    }]);
    setActiveSession(null);
  };

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden">
      <SessionSidebar
        sessions={sessions}
        activeSession={activeSession}
        onSelectSession={setActiveSession}
        onNewSession={handleNewSession}
      />

      {/* Main Chat Area */}
      <div className="flex-grow flex flex-col min-w-0">
        {/* Chat Header */}
        <div className="h-16 border-b border-white/10 flex items-center justify-between px-6 bg-[#0b0d1b] flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center">
              <BrainCircuit size={18} className="text-white" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">AI Tutor</h2>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs text-slate-500">Online • Ready to help</span>
              </div>
            </div>
          </div>
          <button
            onClick={handleNewSession}
            className="text-slate-500 hover:text-white transition-colors p-2 hover:bg-white/5 rounded-lg"
            title="Clear chat"
          >
            <Trash2 size={16} />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-grow overflow-y-auto p-6 space-y-6 scrollbar-thin">
          {messages.map((msg, idx) => (
            <MessageBubble key={idx} message={msg} />
          ))}

          {isTyping && (
            <div className="flex gap-3 animate-fade-in">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center flex-shrink-0">
                <BrainCircuit size={14} className="text-white" />
              </div>
              <div className="bg-white/[0.04] border border-white/10 rounded-2xl rounded-tl-sm py-4 px-5">
                <div className="flex gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompts */}
        {messages.length <= 1 && (
          <div className="px-6 pb-3">
            <div className="flex flex-wrap gap-2">
              {QUICK_PROMPTS.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => { setInput(prompt.label); inputRef.current?.focus(); }}
                  className="flex items-center gap-2 px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-400 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all"
                >
                  <span>{prompt.icon}</span>
                  {prompt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input Area */}
        <div className="border-t border-white/10 p-4 bg-[#0b0d1b]">
          <div className="max-w-4xl mx-auto relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Ask your doubt... (Shift+Enter for new line)"
              rows={1}
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 px-4 pr-14 text-sm text-white focus:outline-none focus:border-violet-400/50 focus:ring-1 focus:ring-violet-400/20 transition-all resize-none placeholder:text-slate-600"
              style={{ minHeight: '50px', maxHeight: '150px' }}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              className={[
                'absolute right-2 bottom-2 p-2.5 rounded-lg transition-all',
                input.trim() && !isTyping
                  ? 'bg-violet-500 text-white hover:bg-violet-400 shadow-lg shadow-violet-500/20'
                  : 'bg-white/5 text-slate-600 cursor-not-allowed',
              ].join(' ')}
            >
              <Send size={16} />
            </button>
          </div>
          <p className="text-center text-[10px] text-slate-700 mt-2">
            AI responses may not always be accurate. Verify important information.
          </p>
        </div>
      </div>
    </div>
  );
}
