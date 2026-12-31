import React from 'react';
import {
  MessageSquare,
  Image as ImageIcon,
  Video,
  FileText,
  Mic,
  CheckCircle2,
  Clock,
  MapPin,
} from 'lucide-react';

export const EVIDENCE_META = {
  whatsapp: {
    label: 'WhatsApp',
    icon: MessageSquare,
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
  image: {
    label: 'Photograph',
    icon: ImageIcon,
    badge: 'bg-[#D4AF37]/15 text-[#D4AF37] border-[#D4AF37]/30',
  },
  cctv: {
    label: 'CCTV',
    icon: Video,
    badge: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  },
  document: {
    label: 'Document',
    icon: FileText,
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  },
  witness_statement: {
    label: 'Witness',
    icon: Mic,
    badge: 'bg-[#E63946]/15 text-[#E63946] border-[#E63946]/30',
  },
};

export default function EvidenceCard({ evidence, isReviewed = false, onClick }) {
  const meta = EVIDENCE_META[evidence.evidenceType] || EVIDENCE_META.document;
  const Icon = meta.icon;

  return (
    <button
      onClick={onClick}
      className={`text-left w-full rounded-xl border p-4 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-dossier ${
        isReviewed
          ? 'border-[#303B48] bg-[#141B24]/90'
          : 'border-[#303B48] bg-[#1B2430] hover:border-[#E63946]/60'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-evidence text-[11px] ${meta.badge}`}>
          <Icon className="h-3 w-3" />
          {meta.label}
        </span>

        {isReviewed ? (
          <span className="inline-flex items-center gap-1 font-evidence text-[10px] text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Reviewed
          </span>
        ) : (
          <span className="font-evidence text-[10px] uppercase tracking-wider text-[#D4AF37]">
            New
          </span>
        )}
      </div>

      <h3 className="font-display text-base font-semibold text-[#F5F5F5] line-clamp-1">
        {evidence.title}
      </h3>
      <p className="mt-1.5 text-xs leading-relaxed text-[#A0AAB5] line-clamp-2">
        {evidence.description}
      </p>

      <div className="mt-4 pt-3 border-t border-[#303B48]/70 flex flex-wrap items-center gap-x-3 gap-y-1 font-evidence text-[11px] text-[#A0AAB5]">
        {evidence.timestamp && (
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3 text-[#D4AF37]" />
            {evidence.timestamp}
          </span>
        )}
        {evidence.location && (
          <span className="inline-flex items-center gap-1 truncate max-w-[160px]">
            <MapPin className="h-3 w-3 text-[#E63946]" />
            {evidence.location}
          </span>
        )}
      </div>
    </button>
  );
}
