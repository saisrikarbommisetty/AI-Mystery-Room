import React, { useState } from 'react';
import { Bot, Send, Lightbulb, Sparkles } from 'lucide-react';
import Button from './Button.jsx';

const QUICK_PROMPTS = [
  'Show me inconsistencies in the timeline.',
  'What should I investigate next?',
  'What is suspicious about the chats?',
];

export default function ChatAssistant({
  history = [],
  hintsUsed = [],
  onAsk,
  onRequestHint,
}) {
  const [question, setQuestion] = useState('');
  const [sending, setSending] = useState(false);
  const [hintLoading, setHintLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed || sending) return;
    setSending(true);
    try {
      await onAsk(trimmed);
      setQuestion('');
    } finally {
      setSending(false);
    }
  };

  const handleHint = async () => {
    if (hintLoading || hintsUsed.length >= 3) return;
    setHintLoading(true);
    try {
      await onRequestHint();
    } finally {
      setHintLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* Chat panel */}
      <div className="lg:col-span-2 flex flex-col h-[520px] rounded-xl border border-[#303B48] bg-[#141B24] overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#303B48] bg-[#1B2430] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <Bot className="h-5 w-5 text-[#D4AF37]" />
            <div>
              <h3 className="font-display text-sm font-semibold text-[#F5F5F5]">
                AI Investigation Assistant
              </h3>
              <p className="text-[11px] text-[#A0AAB5]">
                Evidence-aware guidance • Never reveals the culprit directly
              </p>
            </div>
          </div>
          <Sparkles className="h-4 w-4 text-[#D4AF37]" />
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {history.length === 0 && (
            <div className="rounded-lg border border-[#303B48] bg-[#1B2430]/70 p-4 text-sm text-[#A0AAB5] space-y-3">
              <p>
                Ask me to analyze evidence, spot timeline gaps, or suggest what to inspect next. I will only reference verified case files.
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    onClick={() => onAsk(q)}
                    className="rounded-full border border-[#303B48] bg-[#0B0F14] px-3 py-1 text-xs text-[#D4AF37] hover:border-[#D4AF37]"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {history.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-xl px-4 py-2.5 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[#E63946] text-white'
                    : 'border border-[#303B48] bg-[#1B2430] text-[#E8ECF0]'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="border-t border-[#303B48] bg-[#1B2430] p-3 flex gap-2">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about a suspect, clue, or timeline..."
            className="flex-1 rounded-lg border border-[#303B48] bg-[#0B0F14] px-3.5 py-2 text-sm text-[#F5F5F5] placeholder:text-[#A0AAB5] focus:border-[#E63946] focus:outline-none"
          />
          <Button type="submit" size="sm" loading={sending}>
            <Send className="h-4 w-4" />
            Ask
          </Button>
        </form>
      </div>

      {/* Progressive Hint System */}
      <div className="rounded-xl border border-[#303B48] bg-[#141B24] p-5 space-y-4 h-fit">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-[#D4AF37]" />
          <h3 className="font-display text-base font-semibold text-[#F5F5F5]">
            Investigation Hints
          </h3>
        </div>
        <p className="text-xs text-[#A0AAB5] leading-relaxed">
          Request up to 3 progressive hints. Each hint deducts a small penalty from your final detective score.
        </p>

        <Button
          variant="gold"
          className="w-full"
          disabled={hintsUsed.length >= 3}
          loading={hintLoading}
          onClick={handleHint}
        >
          <Lightbulb className="h-4 w-4" />
          {hintsUsed.length >= 3
            ? 'All Hints Revealed'
            : `Request Hint ${hintsUsed.length + 1} of 3`}
        </Button>

        <div className="space-y-3 pt-2">
          {hintsUsed.map((h) => (
            <div
              key={h.level}
              className="rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/10 p-3.5 space-y-1"
            >
              <span className="font-evidence text-[10px] uppercase tracking-wider text-[#D4AF37]">
                Hint Level {h.level}
              </span>
              <p className="text-xs leading-relaxed text-[#F5F5F5]">{h.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
