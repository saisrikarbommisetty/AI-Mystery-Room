import React from 'react';
import { Clock, User, FileSearch } from 'lucide-react';

export default function Timeline({ entries = [], title = 'Case Timeline', accent = 'gold' }) {
  if (!entries.length) {
    return (
      <div className="rounded-xl border border-[#303B48] bg-[#1B2430] p-8 text-center text-sm text-[#A0AAB5]">
        No timeline events recorded yet.
      </div>
    );
  }

  const dotClass = accent === 'red' ? 'bg-[#E63946] ring-[#E63946]/30' : 'bg-[#D4AF37] ring-[#D4AF37]/30';
  const timeClass = accent === 'red' ? 'text-[#E63946]' : 'text-[#D4AF37]';

  return (
    <div className="rounded-xl border border-[#303B48] bg-[#141B24] p-5 sm:p-6">
      <h3 className="font-display text-lg font-semibold text-[#F5F5F5] mb-6 flex items-center gap-2">
        <Clock className={`h-5 w-5 ${timeClass}`} />
        {title}
      </h3>

      <div className="relative space-y-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-px before:bg-[#303B48]">
        {entries.map((entry, idx) => (
          <div key={idx} className="relative pl-9">
            <span className={`absolute left-1.5 top-1.5 h-3 w-3 rounded-full ring-4 ${dotClass}`} />
            <div className="rounded-lg border border-[#303B48] bg-[#1B2430] p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`font-evidence text-xs font-semibold ${timeClass}`}>
                  {entry.time}
                </span>
                {entry.source && (
                  <span className="inline-flex items-center gap-1 rounded bg-[#0B0F14] border border-[#303B48] px-2 py-0.5 font-evidence text-[10px] text-[#A0AAB5]">
                    <FileSearch className="h-3 w-3" />
                    {entry.source}
                  </span>
                )}
              </div>
              <p className="text-sm text-[#F5F5F5] leading-relaxed">{entry.event}</p>
              {entry.relatedPerson && (
                <p className="inline-flex items-center gap-1.5 text-xs text-[#A0AAB5]">
                  <User className="h-3.5 w-3.5 text-[#A0AAB5]" />
                  {entry.relatedPerson}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
