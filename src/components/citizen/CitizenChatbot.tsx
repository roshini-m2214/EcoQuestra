import React, { useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'guide' | 'user';
  text: string;
}

const QUICK_PROMPTS = [
  {
    q: 'How do I report pollution?',
    a: 'Open the top-left menu and tap Upload Image. Snap a live photo (faces & plates blur automatically), pin the spot within 100 m of GPS, and press & hold Upload.',
  },
  {
    q: 'Why 100 m GPS limit?',
    a: 'Keeping pins within 100 m of your live Chennai GPS ensures authority crews navigate to the exact street corner without false pins.',
  },
  {
    q: 'Can I edit or delete a post?',
    a: 'Yes! Open My Activity in the menu. You can swipe left or tap Edit/Delete—however, photos cannot be replaced, and deletion locks once cleanup work starts.',
  },
  {
    q: 'When do cleared photos leave the map?',
    a: 'Resolved sites stay on the live map with a Before/After slider for 24 hours, then remain permanently archived inside History.',
  },
];

export const CitizenChatbot: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm-0',
      sender: 'guide',
      text: 'Vanakkam! Need help reporting street pollution in Chennai? Tap a quick question below or ask me.',
    },
  ]);

  const replyToText = (question: string) => {
    const lower = question.toLowerCase();
    let answer =
      'You can report from the top-left menu → Upload Image, track posts in My Activity, and download records in History.';

    if (lower.includes('report') || lower.includes('upload') || lower.includes('camera')) {
      answer = QUICK_PROMPTS[0].a;
    } else if (lower.includes('100') || lower.includes('gps') || lower.includes('location')) {
      answer = QUICK_PROMPTS[1].a;
    } else if (lower.includes('edit') || lower.includes('delete') || lower.includes('swipe')) {
      answer = QUICK_PROMPTS[2].a;
    } else if (lower.includes('24') || lower.includes('history') || lower.includes('clear')) {
      answer = QUICK_PROMPTS[3].a;
    } else if (lower.includes('blur') || lower.includes('face') || lower.includes('plate')) {
      answer =
        'All citizen camera captures automatically apply privacy blur over faces and vehicle number plates before upload.';
    }

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: question },
      { id: `g-${Date.now() + 1}`, sender: 'guide', text: answer },
    ]);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    replyToText(trimmed);
    setInput('');
  };

  return (
    <div className="fixed bottom-4 right-4 z-[950] flex flex-col items-end gap-2">
      {open && (
        <div
          className="animate-origin-in w-[calc(100vw-32px)] max-w-xs sm:max-w-sm rounded-3xl border shadow-2xl overflow-hidden flex flex-col
            bg-[#EDF6F9] border-[#A8DADC] text-[#1D3557]
            dark:bg-[#2F3E46] dark:border-[#52796F] dark:text-[#CAD2C5]"
          style={{ transformOrigin: '92% 95%' }}
        >
          <div className="px-4 py-3 flex items-center justify-between bg-[#006D77] dark:bg-[#52796F] text-[#F1FAEE]">
            <div>
              <h3 className="font-display font-bold text-sm">EcoQuestra Citizen Guide</h3>
              <p className="text-[11px] opacity-85">Chennai onboarding assistant</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close guide"
              className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center hover:bg-white/15 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3 space-y-2.5 max-h-60 overflow-y-auto">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`p-2.5 rounded-2xl text-xs leading-relaxed max-w-[88%] ${
                  m.sender === 'guide'
                    ? 'bg-[#F1FAEE] border border-[#A8DADC]/80 text-[#1D3557] dark:bg-[#354F52] dark:border-[#52796F] dark:text-[#CAD2C5]'
                    : 'ml-auto bg-[#006D77] text-[#F1FAEE] dark:bg-[#52796F]'
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>

          <div className="px-3 pb-2 flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((item) => (
              <button
                key={item.q}
                type="button"
                onClick={() => replyToText(item.q)}
                className="min-h-[36px] px-2.5 py-1 rounded-xl text-[11px] font-semibold border
                  bg-[#F1FAEE] border-[#A8DADC] text-[#006D77] hover:bg-[#FFDDD2]/50
                  dark:bg-[#354F52] dark:border-[#52796F] dark:text-[#84A98C] cursor-pointer text-left"
              >
                {item.q}
              </button>
            ))}
          </div>

          <form
            onSubmit={handleSend}
            className="p-2.5 border-t border-[#A8DADC]/70 dark:border-[#52796F]/70 flex items-center gap-2 bg-[#F1FAEE]/70 dark:bg-[#354F52]/70"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question..."
              className="flex-1 min-h-[40px] px-3 rounded-xl border text-xs
                bg-white border-[#A8DADC] text-[#1D3557]
                dark:bg-[#2F3E46] dark:border-[#52796F] dark:text-[#CAD2C5]"
            />
            <button
              type="submit"
              aria-label="Send question"
              className="min-w-[44px] min-h-[44px] rounded-xl bg-[#006D77] dark:bg-[#52796F] text-white flex items-center justify-center cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Citizen guide chatbot"
        className="min-w-[52px] min-h-[52px] px-4 rounded-2xl shadow-xl inline-flex items-center gap-2 font-display font-bold text-sm
          bg-[#006D77] hover:bg-[#005760] text-[#F1FAEE]
          dark:bg-[#52796F] dark:hover:bg-[#659185] transition-transform active:scale-95 cursor-pointer"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="hidden sm:inline">Guide</span>
      </button>
    </div>
  );
};
