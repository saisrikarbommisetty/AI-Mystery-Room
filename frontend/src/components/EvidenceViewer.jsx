import React, { useState } from 'react';
import {
  X,
  Clock,
  MapPin,
  Users,
  CheckCircle2,
  ZoomIn,
  ZoomOut,
  CheckCheck,
  Trash2,
  ShieldAlert,
} from 'lucide-react';
import { EVIDENCE_META } from './EvidenceCard.jsx';
import Button from './Button.jsx';

export default function EvidenceViewer({ evidence, isReviewed, onMarkReviewed, onClose }) {
  const [zoomed, setZoomed] = useState(false);

  if (!evidence) return null;

  const meta = EVIDENCE_META[evidence.evidenceType] || EVIDENCE_META.document;
  const Icon = meta.icon;
  const content = evidence.content || {};

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-3xl flex-col rounded-2xl border border-[#303B48] bg-[#141B24] shadow-dossier overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#303B48] bg-[#1B2430] px-6 py-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-evidence text-[11px] ${meta.badge}`}>
                <Icon className="h-3 w-3" />
                {meta.label}
              </span>
              <span className="font-evidence text-xs text-[#A0AAB5]">
                {(evidence.evidenceKey || '').toUpperCase()}
              </span>
            </div>
            <h2 className="font-display text-xl font-bold text-[#F5F5F5]">{evidence.title}</h2>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg border border-[#303B48] p-1.5 text-[#A0AAB5] hover:text-white hover:border-[#E63946]"
            aria-label="Close evidence viewer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-6 py-5 space-y-5">
          <p className="text-sm leading-relaxed text-[#D0D7DE]">{evidence.description}</p>

          {/* Metadata strip */}
          <div className="flex flex-wrap gap-3 rounded-lg border border-[#303B48] bg-[#0B0F14] px-4 py-3 font-evidence text-xs text-[#A0AAB5]">
            {evidence.timestamp && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#D4AF37]" />
                {evidence.timestamp}
              </span>
            )}
            {evidence.location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#E63946]" />
                {evidence.location}
              </span>
            )}
            {evidence.relatedSuspectNames?.length > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-sky-400" />
                {evidence.relatedSuspectNames.join(', ')}
              </span>
            )}
          </div>

          {/* WhatsApp Chat UI */}
          {evidence.evidenceType === 'whatsapp' && (
            <div className="rounded-xl border border-emerald-900/60 bg-[#0b141a] overflow-hidden">
              <div className="flex items-center justify-between bg-[#1f2c34] px-4 py-3 border-b border-white/10">
                <div>
                  <p className="font-semibold text-sm text-[#e9edef]">
                    {content.chatTitle || (content.participants || []).join(' & ') || 'Recovered Chat'}
                  </p>
                  <p className="text-[11px] text-[#8696a0]">
                    {(content.participants || []).join(', ')} • Fictional WhatsApp Transcript
                  </p>
                </div>
                <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-evidence text-emerald-300">
                  EXTRACTED
                </span>
              </div>

              <div className="space-y-3 p-4 max-h-96 overflow-y-auto">
                {(content.messages || []).map((msg, idx) => {
                  const firstParticipant = content.participants?.[0];
                  const isRight = firstParticipant ? msg.sender !== firstParticipant : idx % 2 === 1;
                  return (
                    <div key={idx} className={`flex ${isRight ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[80%] rounded-lg px-3.5 py-2 text-sm shadow ${
                          isRight
                            ? 'bg-[#005c4b] text-[#e9edef] rounded-tr-none'
                            : 'bg-[#202c33] text-[#e9edef] rounded-tl-none'
                        }`}
                      >
                        <p className="text-[11px] font-semibold text-[#D4AF37] mb-0.5">
                          {msg.sender}
                        </p>
                        {msg.isDeleted ? (
                          <p className="italic text-[#A0AAB5] flex items-center gap-1.5">
                            <Trash2 className="h-3.5 w-3.5" />
                            This message was deleted
                          </p>
                        ) : (
                          <p className="leading-snug whitespace-pre-wrap">{msg.text}</p>
                        )}
                        <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-white/60">
                          <span>{msg.time}</span>
                          {msg.status === 'read' && <CheckCheck className="h-3 w-3 text-sky-400" />}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Image / Photo Evidence */}
          {evidence.evidenceType === 'image' && (
            <div className="space-y-3">
              <div className="relative rounded-xl border border-[#303B48] bg-[#0B0F14] overflow-hidden">
                {evidence.mediaUrl && (
                  <img
                    src={evidence.mediaUrl}
                    alt={evidence.title}
                    className={`w-full transition-transform duration-300 cursor-zoom-in ${
                      zoomed ? 'scale-150 cursor-zoom-out' : 'scale-100'
                    }`}
                    onClick={() => setZoomed((z) => !z)}
                  />
                )}
                <button
                  onClick={() => setZoomed((z) => !z)}
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-[#0B0F14]/85 border border-[#303B48] px-3 py-1.5 text-xs text-[#F5F5F5] hover:border-[#D4AF37]"
                >
                  {zoomed ? <ZoomOut className="h-3.5 w-3.5" /> : <ZoomIn className="h-3.5 w-3.5" />}
                  {zoomed ? 'Reset Zoom' : 'Zoom In'}
                </button>
              </div>
              <div className="rounded-lg border border-[#303B48] bg-[#0B0F14] p-4 space-y-2 text-sm">
                {content.caption && <p className="font-medium text-[#D4AF37]">{content.caption}</p>}
                {content.visualDetails && <p className="text-[#D0D7DE] leading-relaxed">{content.visualDetails}</p>}
                {content.objectFound && (
                  <p className="font-evidence text-xs text-[#A0AAB5]">
                    Object Catalogued: <span className="text-[#F5F5F5]">{content.objectFound}</span>
                  </p>
                )}
              </div>
            </div>
          )}

          {/* CCTV Evidence */}
          {evidence.evidenceType === 'cctv' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#2D473A] bg-[#0D1512] overflow-hidden">
                {evidence.mediaUrl && (
                  <img src={evidence.mediaUrl} alt={evidence.title} className="w-full" />
                )}
              </div>
              <div className="rounded-lg border border-[#303B48] bg-[#0B0F14] p-4 space-y-3">
                <div className="flex items-center justify-between font-evidence text-xs text-sky-300">
                  <span>Camera: {content.cameraId || 'CAM-01'}</span>
                  <span>Status: {content.status || 'Archived Frame'}</span>
                </div>
                {content.observations?.length > 0 && (
                  <div>
                    <p className="font-evidence text-[11px] uppercase tracking-wider text-[#D4AF37] mb-1.5">
                      Visual Observations
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm text-[#D0D7DE]">
                      {content.observations.map((obs, idx) => (
                        <li key={idx}>{obs}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {content.activityLog?.length > 0 && (
                  <div>
                    <p className="font-evidence text-[11px] uppercase tracking-wider text-[#A0AAB5] mb-1.5">
                      Camera Activity Log
                    </p>
                    <div className="space-y-1.5 font-evidence text-xs">
                      {content.activityLog.map((entry, idx) => (
                        <div key={idx} className="flex gap-3 border-l-2 border-[#E63946]/60 pl-3 py-0.5">
                          <span className="text-[#D4AF37] shrink-0">{entry.time}</span>
                          <span className="text-[#D0D7DE]">{entry.event}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Document Evidence */}
          {evidence.evidenceType === 'document' && (
            <div className="rounded-xl border border-[#303B48] bg-[#10151C] p-6 font-evidence space-y-4">
              <div className="border-b border-[#303B48] pb-3 flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-widest text-[#D4AF37]">
                    {content.documentType || 'Official Document'}
                  </p>
                  <h4 className="text-base font-semibold text-[#F5F5F5] mt-1">
                    {content.header || evidence.title}
                  </h4>
                </div>
                {content.referenceNumber && (
                  <span className="text-[11px] text-[#A0AAB5] border border-[#303B48] px-2 py-0.5 rounded">
                    {content.referenceNumber}
                  </span>
                )}
              </div>

              {content.keyEntries?.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  {content.keyEntries.map((entry, idx) => (
                    <div key={idx} className="rounded border border-[#303B48]/70 bg-[#0B0F14] px-3 py-2">
                      <span className="text-[#A0AAB5] block text-[10px] uppercase">{entry.label}</span>
                      <span className="text-[#F5F5F5] font-medium">{entry.value}</span>
                    </div>
                  ))}
                </div>
              )}

              <p className="text-sm leading-relaxed text-[#D0D7DE] whitespace-pre-wrap">
                {content.body || evidence.description}
              </p>
            </div>
          )}

          {/* Witness Statement */}
          {evidence.evidenceType === 'witness_statement' && (
            <div className="rounded-xl border border-[#E63946]/30 bg-[#171214] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#303B48] pb-3">
                <div>
                  <p className="font-display text-lg font-semibold text-[#F5F5F5]">
                    {content.witnessName || 'Witness'}
                  </p>
                  <p className="text-xs text-[#A0AAB5]">
                    {content.relationship || 'Connected Witness'}
                    {content.recordedTime ? ` • Recorded at ${content.recordedTime}` : ''}
                  </p>
                </div>
                {content.reliability && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-2.5 py-0.5 font-evidence text-[11px] text-[#D4AF37]">
                    <ShieldAlert className="h-3 w-3" />
                    Reliability: {content.reliability}
                  </span>
                )}
              </div>

              <blockquote className="border-l-2 border-[#E63946] pl-4 text-sm italic leading-relaxed text-[#E8ECF0] whitespace-pre-wrap">
                “{content.statement || evidence.description}”
              </blockquote>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[#303B48] bg-[#1B2430] px-6 py-3.5">
          {isReviewed ? (
            <span className="inline-flex items-center gap-1.5 text-sm text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              Marked as reviewed
            </span>
          ) : (
            <Button variant="gold" size="sm" onClick={() => onMarkReviewed(evidence._id)}>
              <CheckCircle2 className="h-4 w-4" />
              Mark as Reviewed
            </Button>
          )}
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
