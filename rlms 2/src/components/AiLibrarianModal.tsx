import React, { useState } from 'react';
import { Sparkles, X, Send, Bot, User as UserIcon, BookOpen, RefreshCw, MessageSquare } from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';

export const AiLibrarianModal: React.FC = () => {
  const { aiAssistantOpen, setAiAssistantOpen, books, categories, shelves, settings, setActiveView } = useLibrary();

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    {
      role: 'assistant',
      text: `Hello! I am **RYSA AI**, your intelligent AI Librarian assistant.\n\nHow can I help you today? You can ask me:\n- *"Where are the Computer Science books located?"*\n- *"What shelf contains books on Networking?"*\n- *"I need Chemistry books for Form Four"*\n- *"What are the library borrowing policies and fine rates?"*`,
    },
  ]);

  if (!aiAssistantOpen) return null;

  const quickPrompts = [
    'Where is Computer Science shelf located?',
    'I need Chemistry books for Form Four',
    'Show all networking books and their shelves',
    'What is the daily fine rate?',
  ];

  const handleSend = async (textToSend?: string) => {
    const prompt = textToSend || input;
    if (!prompt.trim() || loading) return;

    const userMsg = { role: 'user' as const, text: prompt };
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          context: {
            catalogSummary: books.map((b) => ({
              title: b.title,
              author: b.author,
              category: b.category,
              isbn: b.isbn,
              shelfCode: b.shelfNumber,
              shelfFloor: b.shelfFloor,
              shelfSection: b.shelfSection,
              available: b.availableCopies > 0,
            })),
            shelves: shelves.map((s) => ({
              code: s.code,
              name: s.name,
              floor: s.floor,
              section: s.section,
              description: s.description,
              status: s.status,
            })),
            categories: categories.map((c) => c.name),
            policies: {
              maxBooks: settings.maxBooksPerStudent,
              durationDays: settings.borrowDurationDays,
              fineRate: settings.dailyFineRate,
              openingHours: settings.openingHours,
            },
          },
          conversationHistory: messages.map((m) => ({ role: m.role, content: m.text })),
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await response.json();
        if (data.text) {
          setMessages((prev) => [...prev, { role: 'assistant', text: data.text }]);
        } else if (data.error) {
          setMessages((prev) => [...prev, { role: 'assistant', text: `⚠️ **Notice:** ${data.error}` }]);
        } else {
          setMessages((prev) => [...prev, { role: 'assistant', text: 'I received an empty response. How else may I assist you with library operations?' }]);
        }
      } else {
        const text = await response.text();
        console.warn('Non-JSON AI response received:', text);
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text: `⚠️ **AI Service Notice:** The server returned an unexpected response (${response.status} ${response.statusText}). Please check GEMINI_API_KEY configuration.`,
          },
        ]);
      }
    } catch (e: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `I apologize, I encountered an issue connecting to the AI Assistant service. Please verify your GEMINI_API_KEY environment variable.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-end animate-in fade-in duration-150">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 h-full shadow-2xl border-l border-slate-200 dark:border-slate-800 flex flex-col">
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-[#0B4F8C] via-[#083C6C] to-[#1565C0] text-white flex items-center justify-between shadow-sm border-b border-[#D4AF37]/30">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#D4AF37] text-slate-950 flex items-center justify-center font-bold shadow-md border border-amber-300">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-serif-editorial font-bold tracking-tight">RYSA AI Librarian<span className="text-[#D4AF37]">.</span></h2>
              <p className="text-[10px] text-blue-200 font-sans">Powered by Gemini 3.6 Flash</p>
            </div>
          </div>
          <button
            onClick={() => setAiAssistantOpen(false)}
            className="p-1.5 rounded-lg hover:bg-white/10 text-blue-100 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Message Thread */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/50 dark:bg-slate-950/50">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 font-bold text-xs ${
                  m.role === 'user'
                    ? 'bg-[#0B4F8C] text-white'
                    : 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300'
                }`}
              >
                {m.role === 'user' ? <UserIcon className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>
              <div
                className={`max-w-[85%] p-3.5 rounded-2xl text-xs leading-relaxed shadow-2xs ${
                  m.role === 'user'
                    ? 'bg-[#0B4F8C] text-white rounded-tr-none'
                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-slate-700/80 rounded-tl-none whitespace-pre-line'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 p-3 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 text-xs w-fit animate-pulse">
              <RefreshCw className="w-4 h-4 animate-spin text-[#0B4F8C] dark:text-blue-400" />
              <span>Consulting library catalog &amp; shelf records...</span>
            </div>
          )}
        </div>

        {/* Quick Prompts */}
        <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Suggested Queries</p>
          <div className="flex flex-wrap gap-1.5">
            {quickPrompts.map((prompt, i) => (
              <button
                key={i}
                onClick={() => handleSend(prompt)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950 hover:text-[#0B4F8C] dark:hover:text-blue-300 text-[11px] font-medium text-slate-700 dark:text-slate-300 transition-colors border border-slate-200/60 dark:border-slate-700"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Input Bar */}
        <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask RYSA AI anything about books or shelf locations..."
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-100 outline-hidden focus:ring-2 focus:ring-[#0B4F8C]"
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || loading}
            className="p-2.5 rounded-xl bg-[#0B4F8C] hover:bg-[#083c6c] text-white disabled:opacity-50 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
