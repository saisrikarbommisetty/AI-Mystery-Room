import React from 'react';
import { User, Briefcase, Link2 } from 'lucide-react';

export default function SuspectCard({ suspect, onClick, isSelected = false }) {
  return (
    <button
      onClick={onClick}
      className={`group text-left w-full rounded-xl border transition-all duration-200 overflow-hidden bg-[#1B2430] hover:-translate-y-0.5 hover:shadow-dossier ${
        isSelected
          ? 'border-[#E63946] ring-2 ring-[#E63946]/40 shadow-crimson'
          : 'border-[#303B48] hover:border-[#D4AF37]/60'
      }`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#141B24] border-b border-[#303B48]">
        {suspect.profileImage ? (
          <img
            src={suspect.profileImage}
            alt={suspect.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[#A0AAB5]">
            <User className="h-12 w-12" />
          </div>
        )}
        <span className="absolute top-3 left-3 rounded bg-[#0B0F14]/85 border border-[#303B48] px-2 py-0.5 font-evidence text-[10px] uppercase tracking-wider text-[#D4AF37]">
          {suspect.suspectKey?.replace('_', ' ') || 'SUSPECT'}
        </span>
      </div>

      <div className="p-4 space-y-2">
        <h3 className="font-display text-lg font-semibold text-[#F5F5F5] group-hover:text-white">
          {suspect.name}
        </h3>
        <div className="flex flex-wrap gap-2 text-xs text-[#A0AAB5]">
          <span className="inline-flex items-center gap-1">
            <Briefcase className="h-3.5 w-3.5 text-[#D4AF37]" />
            {suspect.occupation}
          </span>
        </div>
        <p className="inline-flex items-center gap-1 text-xs text-[#A0AAB5]">
          <Link2 className="h-3.5 w-3.5 text-[#E63946]" />
          {suspect.relationship}
        </p>
        <p className="text-xs leading-relaxed text-[#A0AAB5] line-clamp-2 pt-1">
          {suspect.background}
        </p>
      </div>
    </button>
  );
}
