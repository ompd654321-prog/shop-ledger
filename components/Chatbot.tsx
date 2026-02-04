
import React, { useState, useRef, useEffect } from 'react';
import { Customer, Transaction, ChatMessage } from '../types';
import { getGeminiResponse } from '../services/geminiService';
import { Send, Mic, Bot, Sparkles, MessageCircle } from 'lucide-react';

interface ChatbotProps {
  customers: Customer[];
  transactions: Transaction[];
  shopName: string;
}

const Chatbot: React.FC<ChatbotProps> = ({ customers, transactions, shopName }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'model', text: `Hi! I am ${shopName} Assistant. Ask me about your shop records, debts, or daily summaries.` }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await getGeminiResponse(input, customers, transactions, shopName);
      const aiMsg: ChatMessage = { 
        id: (Date.now() + 1).toString(), 
        role: 'model', 
        text: response.text,
        dataCard: response.dataCard
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      setMessages(prev => [...prev, { id: 'err', role: 'model', text: 'Sorry, I encountered an error. Please check your connection.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const sendWhatsAppReminder = (data: any) => {
    const cleanPhone = data.phone.replace(/\D/g, '');
    const message = `Hi ${data.name}, this is a friendly reminder from ${shopName} regarding your outstanding balance of ₹${data.debt}. Last entry: ${data.lastPurchase}. Thank you!`;
    const url = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(message)}`;
    window.location.href = url;
  };

  const suggestions = [
    "Who owes most?",
    "Today's summary",
    "List all debts"
  ];

  return (
    <div className="flex flex-col h-full animate-in slide-in-from-bottom-4 duration-300">
      {/* Bot Identity Header */}
      <div className="p-4 flex items-center gap-3 border-b border-zinc-900 bg-zinc-950/50 backdrop-blur-sm">
        <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
          <Bot className="text-white" size={24} />
        </div>
        <div className="min-w-0">
          <h3 className="font-bold text-sm tracking-tight truncate">{shopName} AI</h3>
          <p className="text-[9px] text-zinc-500 uppercase tracking-widest font-black flex items-center gap-1">
            <Sparkles size={8} className="text-blue-400" />
            Live Intelligence Active
          </p>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide bg-zinc-950">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[88%] ${m.role === 'user' ? 'bg-blue-600 text-white rounded-2xl rounded-tr-none shadow-md' : 'bg-zinc-900 border border-zinc-800 rounded-2xl rounded-tl-none shadow-sm'} p-4`}>
              <p className="text-sm leading-relaxed whitespace-pre-wrap font-medium">{m.text}</p>
              
              {m.dataCard && (
                <div className="mt-4 p-4 rounded-2xl bg-zinc-950/80 border border-blue-500/20 shadow-inner">
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="text-lg font-black text-blue-400 tracking-tighter">₹ {m.dataCard.debt}</h4>
                    <span className="text-[8px] bg-blue-500/10 text-blue-400 px-2 py-1 rounded-lg font-black uppercase tracking-widest">Pending</span>
                  </div>
                  <div className="space-y-1.5 mb-4">
                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Customer: <span className="text-zinc-200">{m.dataCard.name}</span></p>
                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Phone: <span className="text-zinc-200">{m.dataCard.phone}</span></p>
                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Last Entry: <span className="text-zinc-200">{m.dataCard.lastPurchase}</span></p>
                  </div>
                  <button 
                    onClick={() => sendWhatsAppReminder(m.dataCard)}
                    className="w-full py-3 bg-emerald-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-emerald-500 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 active:scale-95"
                  >
                    <MessageCircle size={14} />
                    WhatsApp Reminder
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-zinc-900 rounded-2xl p-4 flex gap-1.5 shadow-sm">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:0.4s]"></span>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 space-y-3 bg-zinc-900/40 backdrop-blur-md border-t border-zinc-900 sticky bottom-0">
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
          {suggestions.map((s, idx) => (
            <button 
              key={idx} 
              onClick={() => setInput(s)}
              className="whitespace-nowrap bg-zinc-900 border border-zinc-800 text-zinc-400 px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest hover:border-blue-500/50 transition-colors active:scale-95"
            >
              {s}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex-1 relative">
            <input 
              type="text" 
              placeholder="Ask about your records..." 
              className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl py-4 pl-5 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all font-medium"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <button 
              onClick={handleSend}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-500/20 active:scale-90 disabled:opacity-50 disabled:bg-zinc-800 transition-all"
              disabled={!input.trim() || isLoading}
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
