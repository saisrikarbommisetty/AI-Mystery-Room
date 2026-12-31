import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  FileText,
  Users,
  FolderSearch,
  Clock,
  Network,
  NotebookPen,
  Bot,
  Gavel,
  LogOut,
  Search,
  MapPin,
  Calendar,
  Target,
  Trash2,
  Plus,
  X,
  AlertTriangle,
  Fingerprint,
} from 'lucide-react';
import { mysteryService } from '../services/mysteryService.js';
import { investigationService } from '../services/investigationService.js';
import { useToast } from '../context/ToastContext.jsx';
import LoadingScreen from '../components/LoadingScreen.jsx';
import Button from '../components/Button.jsx';
import SuspectCard from '../components/SuspectCard.jsx';
import EvidenceCard from '../components/EvidenceCard.jsx';
import EvidenceViewer from '../components/EvidenceViewer.jsx';
import Timeline from '../components/Timeline.jsx';
import InvestigationBoard from '../components/InvestigationBoard.jsx';
import ChatAssistant from '../components/ChatAssistant.jsx';

const TABS = [
  { id: 'overview', label: 'Case Overview', icon: FileText },
  { id: 'suspects', label: 'Suspects', icon: Users },
  { id: 'evidence', label: 'Evidence', icon: FolderSearch },
  { id: 'timeline', label: 'Timeline', icon: Clock },
  { id: 'board', label: 'Board', icon: Network },
  { id: 'notes', label: 'Notes', icon: NotebookPen },
  { id: 'assistant', label: 'Assistant', icon: Bot },
  { id: 'accuse', label: 'Accuse', icon: Gavel },
];

const EVIDENCE_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'whatsapp', label: 'Messages' },
  { id: 'image', label: 'Images' },
  { id: 'cctv', label: 'CCTV' },
  { id: 'document', label: 'Documents' },
  { id: 'witness_statement', label: 'Witness' },
];

export default function InvestigationRoom() {
  const { mysteryId, sessionId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [mystery, setMystery] = useState(null);
  const [suspects, setSuspects] = useState([]);
  const [evidence, setEvidence] = useState([]);
  const [timeline, setTimeline] = useState([]);
  const [session, setSession] = useState(null);
  const [board, setBoard] = useState(null);

  const [activeTab, setActiveTab] = useState('overview');
  const [selectedSuspect, setSelectedSuspect] = useState(null);
  const [activeEvidence, setActiveEvidence] = useState(null);
  const [evidenceFilter, setEvidenceFilter] = useState('all');
  const [evidenceSearch, setEvidenceSearch] = useState('');

  // Notes state
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  // Accusation state
  const [accusedId, setAccusedId] = useState('');
  const [reasoning, setReasoning] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submittingAccusation, setSubmittingAccusation] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const [ovRes, susRes, evRes, tlRes, sessRes, boardRes] = await Promise.all([
          mysteryService.getMysteryOverview(mysteryId),
          mysteryService.getSuspects(mysteryId),
          mysteryService.getEvidence(mysteryId),
          mysteryService.getTimeline(mysteryId),
          investigationService.getSession(sessionId),
          investigationService.getBoard(sessionId),
        ]);
        if (!mounted) return;

        const sess = sessRes.data.session;
        if (sess.sessionStatus === 'completed') {
          navigate(`/results/${sessionId}`, { replace: true });
          return;
        }

        setMystery(ovRes.data.mystery);
        setSuspects(susRes.data.suspects || []);
        setEvidence(evRes.data.evidence || []);
        setTimeline(tlRes.data.timeline || []);
        setSession(sess);
        setBoard(boardRes.data.board);
      } catch (err) {
        showToast(err.message || 'Failed to load investigation room.', 'error');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => { mounted = false; };
  }, [mysteryId, sessionId, navigate, showToast]);

  const reviewedSet = useMemo(
    () => new Set((session?.reviewedEvidenceIds || []).map(String)),
    [session]
  );

  const filteredEvidence = useMemo(() => {
    return evidence.filter((ev) => {
      const matchesType = evidenceFilter === 'all' || ev.evidenceType === evidenceFilter;
      const q = evidenceSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        ev.title?.toLowerCase().includes(q) ||
        ev.description?.toLowerCase().includes(q) ||
        ev.location?.toLowerCase().includes(q) ||
        (ev.relatedSuspectNames || []).some((n) => n.toLowerCase().includes(q));
      return matchesType && matchesSearch;
    });
  }, [evidence, evidenceFilter, evidenceSearch]);

  const progressPct = evidence.length
    ? Math.round((reviewedSet.size / evidence.length) * 100)
    : 0;

  const handleMarkReviewed = async (evidenceId) => {
    try {
      const res = await investigationService.markEvidenceReviewed(sessionId, evidenceId);
      setSession((prev) => ({
        ...prev,
        reviewedEvidenceIds: res.data.reviewedEvidenceIds,
      }));
      showToast('Evidence marked as reviewed.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteContent.trim()) return;
    setSavingNote(true);
    try {
      const res = await investigationService.updateNotes(sessionId, {
        action: 'add',
        title: noteTitle.trim() || 'Case Note',
        content: noteContent.trim(),
      });
      setSession((prev) => ({ ...prev, investigationNotes: res.data.notes }));
      setNoteTitle('');
      setNoteContent('');
      showToast('Note saved.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingNote(false);
    }
  };

  const handleDeleteNote = async (noteId) => {
    try {
      const res = await investigationService.updateNotes(sessionId, {
        action: 'delete',
        noteId,
      });
      setSession((prev) => ({ ...prev, investigationNotes: res.data.notes }));
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveBoard = async (payload) => {
    try {
      const res = await investigationService.saveBoard(sessionId, payload);
      setBoard(res.data.board);
      showToast('Investigation board saved.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAskAssistant = async (question) => {
    try {
      const res = await investigationService.askAssistant(sessionId, question);
      setSession((prev) => ({ ...prev, assistantHistory: res.data.history }));
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleRequestHint = async () => {
    try {
      const res = await investigationService.requestHint(sessionId);
      setSession((prev) => ({ ...prev, hintsUsed: res.data.hintsUsed }));
      showToast(`Hint Level ${res.data.hint.level} revealed.`, 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleFinalAccusation = async () => {
    if (!accusedId) return;
    setSubmittingAccusation(true);
    try {
      await investigationService.submitAccusation(sessionId, {
        selectedSuspectId: accusedId,
        reasoning: reasoning.trim(),
      });
      setConfirmOpen(false);
      navigate(`/results/${sessionId}`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmittingAccusation(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0F14]">
        <LoadingScreen message="Opening investigation room..." subtitle="Gathering suspect files, exhibits, and timelines." />
      </div>
    );
  }

  if (!mystery || !session) {
    return (
      <div className="min-h-screen bg-[#0B0F14] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <AlertTriangle className="h-10 w-10 text-[#E63946]" />
        <h2 className="font-display text-2xl font-bold text-[#F5F5F5]">Case File Not Found</h2>
        <Link to="/create"><Button>Create New Mystery</Button></Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0F14]">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#303B48] bg-[#141B24]/95 backdrop-blur-md">
        <div className="mx-auto max-w-[1440px] px-4 py-3 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Fingerprint className="h-6 w-6 text-[#E63946] shrink-0" />
            <div className="min-w-0">
              <h1 className="font-display text-base sm:text-lg font-bold text-[#F5F5F5] truncate">
                {mystery.title}
              </h1>
              <p className="font-evidence text-[11px] text-[#A0AAB5] truncate">
                {mystery.category} • {mystery.difficulty} • Active Investigation
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="hidden sm:flex items-center gap-2.5">
              <span className="font-evidence text-xs text-[#D4AF37]">
                {reviewedSet.size}/{evidence.length} Reviewed ({progressPct}%)
              </span>
              <div className="h-2 w-24 rounded-full bg-[#0B0F14] border border-[#303B48] overflow-hidden">
                <div
                  className="h-full bg-[#D4AF37] transition-all"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
            <Link to="/">
              <Button variant="ghost" size="sm">
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Exit</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 overflow-x-auto">
          <nav className="flex gap-1 min-w-max pb-2">
            {TABS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-medium transition-all ${
                    active
                      ? id === 'accuse'
                        ? 'bg-[#E63946] text-white'
                        : 'bg-[#1B2430] text-[#F5F5F5] border border-[#D4AF37]/50'
                      : 'text-[#A0AAB5] hover:text-white hover:bg-[#1B2430]/60'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
        {/* CASE OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="rounded-2xl border border-[#303B48] bg-[#141B24] p-6 sm:p-8 space-y-4">
                <span className="font-evidence text-xs uppercase tracking-widest text-[#D4AF37]">
                  Official Case Briefing
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F5F5]">
                  {mystery.title}
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-[#D0D7DE] whitespace-pre-wrap">
                  {mystery.storyIntroduction}
                </p>
              </div>

              <div className="rounded-xl border border-[#303B48] bg-[#1B2430] p-6 space-y-3">
                <h3 className="font-display text-lg font-semibold text-[#F5F5F5]">
                  Incident Summary
                </h3>
                <p className="text-sm leading-relaxed text-[#A0AAB5]">
                  {mystery.incidentDetails}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-xl border border-[#303B48] bg-[#141B24] p-5 space-y-4">
                <h3 className="font-display text-base font-semibold text-[#F5F5F5]">
                  Case Metadata
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="flex items-start gap-2.5 text-[#A0AAB5]">
                    <MapPin className="h-4 w-4 text-[#E63946] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[11px] font-evidence uppercase text-[#A0AAB5]">Location</p>
                      <p className="text-[#F5F5F5]">{mystery.location}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 text-[#A0AAB5]">
                    <Calendar className="h-4 w-4 text-[#D4AF37] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[11px] font-evidence uppercase text-[#A0AAB5]">Date</p>
                      <p className="text-[#F5F5F5]">{mystery.incidentDate}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 text-[#A0AAB5]">
                    <Target className="h-4 w-4 text-sky-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[11px] font-evidence uppercase text-[#A0AAB5]">Objective</p>
                      <p className="text-[#F5F5F5]">{mystery.investigationObjective}</p>
                    </div>
                  </div>
                </div>
              </div>

              {mystery.initialNotes?.length > 0 && (
                <div className="rounded-xl border border-[#D4AF37]/30 bg-[#1B2430] p-5 space-y-3">
                  <h3 className="font-display text-sm font-semibold text-[#D4AF37]">
                    Initial Field Observations
                  </h3>
                  <ul className="space-y-2 text-xs text-[#D0D7DE] list-disc list-inside">
                    {mystery.initialNotes.map((note, idx) => (
                      <li key={idx}>{note}</li>
                    ))}
                  </ul>
                </div>
              )}

              <Button className="w-full" onClick={() => setActiveTab('evidence')}>
                <FolderSearch className="h-4 w-4" />
                Open Evidence Locker ({evidence.length})
              </Button>
            </div>
          </div>
        )}

        {/* SUSPECTS */}
        {activeTab === 'suspects' && (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#F5F5F5]">
                Persons of Interest ({suspects.length})
              </h2>
              <p className="text-sm text-[#A0AAB5]">
                Click any suspect card to examine their full dossier, motive, and publicly stated alibi.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {suspects.map((s) => (
                <SuspectCard key={s._id} suspect={s} onClick={() => setSelectedSuspect(s)} />
              ))}
            </div>
          </div>
        )}

        {/* EVIDENCE */}
        {activeTab === 'evidence' && (
          <div className="space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {EVIDENCE_FILTERS.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setEvidenceFilter(f.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                      evidenceFilter === f.id
                        ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#D4AF37]'
                        : 'border-[#303B48] bg-[#1B2430] text-[#A0AAB5] hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-72">
                <Search className="h-4 w-4 text-[#A0AAB5] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={evidenceSearch}
                  onChange={(e) => setEvidenceSearch(e.target.value)}
                  placeholder="Search evidence, suspects..."
                  className="w-full rounded-lg border border-[#303B48] bg-[#141B24] pl-9 pr-3 py-2 text-sm text-[#F5F5F5] placeholder:text-[#A0AAB5] focus:border-[#E63946] focus:outline-none"
                />
              </div>
            </div>

            {filteredEvidence.length === 0 ? (
              <div className="rounded-xl border border-[#303B48] bg-[#141B24] p-12 text-center text-sm text-[#A0AAB5]">
                No evidence items match your current filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredEvidence.map((ev) => (
                  <EvidenceCard
                    key={ev._id}
                    evidence={ev}
                    isReviewed={reviewedSet.has(String(ev._id))}
                    onClick={() => setActiveEvidence(ev)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* TIMELINE */}
        {activeTab === 'timeline' && (
          <div className="max-w-4xl">
            <Timeline entries={timeline} title="Reported Investigation Timeline" accent="gold" />
          </div>
        )}

        {/* INVESTIGATION BOARD */}
        {activeTab === 'board' && (
          <InvestigationBoard
            initialBoard={board}
            suspects={suspects}
            evidence={evidence}
            onSave={handleSaveBoard}
          />
        )}

        {/* NOTES */}
        {activeTab === 'notes' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form
              onSubmit={handleAddNote}
              className="rounded-xl border border-[#303B48] bg-[#141B24] p-5 space-y-4 h-fit"
            >
              <h3 className="font-display text-lg font-semibold text-[#F5F5F5]">
                Add Private Note
              </h3>
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Note title (optional)"
                className="w-full rounded-lg border border-[#303B48] bg-[#0B0F14] px-3 py-2 text-sm text-[#F5F5F5]"
              />
              <textarea
                rows={5}
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Record a contradiction, theory, or timeline observation..."
                className="w-full rounded-lg border border-[#303B48] bg-[#0B0F14] px-3 py-2 text-sm text-[#F5F5F5]"
              />
              <Button type="submit" className="w-full" loading={savingNote}>
                <Plus className="h-4 w-4" />
                Save Note
              </Button>
            </form>

            <div className="lg:col-span-2 space-y-3">
              {(session.investigationNotes || []).length === 0 ? (
                <div className="rounded-xl border border-[#303B48] bg-[#141B24] p-10 text-center text-sm text-[#A0AAB5]">
                  No investigation notes saved yet.
                </div>
              ) : (
                session.investigationNotes.map((note) => (
                  <div
                    key={note._id}
                    className="rounded-xl border border-[#303B48] bg-[#1B2430] p-5 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h4 className="font-display font-semibold text-[#F5F5F5]">{note.title}</h4>
                      <button
                        onClick={() => handleDeleteNote(note._id)}
                        className="text-[#A0AAB5] hover:text-[#E63946]"
                        aria-label="Delete note"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-sm text-[#D0D7DE] whitespace-pre-wrap leading-relaxed">
                      {note.content}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* AI ASSISTANT */}
        {activeTab === 'assistant' && (
          <ChatAssistant
            history={session.assistantHistory || []}
            hintsUsed={session.hintsUsed || []}
            onAsk={handleAskAssistant}
            onRequestHint={handleRequestHint}
          />
        )}

        {/* FINAL ACCUSATION */}
        {activeTab === 'accuse' && (
          <div className="max-w-5xl space-y-6">
            <div className="rounded-xl border border-[#E63946]/40 bg-[#1B1215] p-5 space-y-1">
              <h2 className="font-display text-2xl font-bold text-[#F5F5F5] flex items-center gap-2">
                <Gavel className="h-6 w-6 text-[#E63946]" />
                Submit Final Accusation
              </h2>
              <p className="text-sm text-[#A0AAB5]">
                Select the suspect you believe is responsible. Once confirmed, your answer is final and the true solution will be revealed.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {suspects.map((s) => (
                <SuspectCard
                  key={s._id}
                  suspect={s}
                  isSelected={accusedId === s._id}
                  onClick={() => setAccusedId(s._id)}
                />
              ))}
            </div>

            <div className="rounded-xl border border-[#303B48] bg-[#141B24] p-6 space-y-4">
              <label htmlFor="reasoning" className="block text-sm font-medium text-[#F5F5F5]">
                Why do you believe this person is responsible?{' '}
                <span className="text-[#A0AAB5] font-normal">(Optional — worth up to 10 points)</span>
              </label>
              <textarea
                id="reasoning"
                rows={4}
                value={reasoning}
                onChange={(e) => setReasoning(e.target.value)}
                placeholder="Summarize the key contradiction or evidence linking them to the crime..."
                className="w-full rounded-lg border border-[#303B48] bg-[#0B0F14] px-4 py-3 text-sm text-[#F5F5F5] focus:border-[#E63946] focus:outline-none"
              />
              <div className="flex justify-end">
                <Button
                  size="lg"
                  disabled={!accusedId}
                  onClick={() => setConfirmOpen(true)}
                >
                  <Gavel className="h-4 w-4" />
                  Submit Final Accusation
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Suspect Profile Modal */}
      {selectedSuspect && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setSelectedSuspect(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-[#303B48] bg-[#141B24] shadow-dossier overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#303B48] bg-[#1B2430] px-6 py-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#F5F5F5]">
                  {selectedSuspect.name}
                </h2>
                <p className="text-xs text-[#D4AF37]">
                  {selectedSuspect.occupation} • Age {selectedSuspect.age} • {selectedSuspect.relationship}
                </p>
              </div>
              <button
                onClick={() => setSelectedSuspect(null)}
                className="rounded-lg border border-[#303B48] p-1.5 text-[#A0AAB5] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-y-auto p-6 space-y-4 text-sm">
              {selectedSuspect.profileImage && (
                <img
                  src={selectedSuspect.profileImage}
                  alt={selectedSuspect.name}
                  className="h-52 w-full rounded-xl object-cover border border-[#303B48]"
                />
              )}
              <div>
                <p className="font-evidence text-[11px] uppercase text-[#D4AF37] mb-1">Background</p>
                <p className="text-[#D0D7DE] leading-relaxed">{selectedSuspect.background}</p>
              </div>
              <div>
                <p className="font-evidence text-[11px] uppercase text-[#E63946] mb-1">Known Motive</p>
                <p className="text-[#D0D7DE] leading-relaxed">{selectedSuspect.motive}</p>
              </div>
              <div>
                <p className="font-evidence text-[11px] uppercase text-sky-400 mb-1">Stated Alibi</p>
                <p className="text-[#D0D7DE] leading-relaxed">{selectedSuspect.alibi}</p>
              </div>
              <div>
                <p className="font-evidence text-[11px] uppercase text-[#A0AAB5] mb-1">Personality</p>
                <p className="text-[#D0D7DE] leading-relaxed">{selectedSuspect.personality}</p>
              </div>
              {selectedSuspect.investigationNotes && (
                <div className="rounded-lg border border-[#303B48] bg-[#0B0F14] p-3.5 text-xs text-[#A0AAB5]">
                  <strong className="text-[#F5F5F5]">Field Note: </strong>
                  {selectedSuspect.investigationNotes}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Evidence Viewer Modal */}
      {activeEvidence && (
        <EvidenceViewer
          evidence={activeEvidence}
          isReviewed={reviewedSet.has(String(activeEvidence._id))}
          onMarkReviewed={handleMarkReviewed}
          onClose={() => setActiveEvidence(null)}
        />
      )}

      {/* Accusation Confirmation Modal */}
      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => !submittingAccusation && setConfirmOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#E63946]/60 bg-[#141B24] p-6 space-y-5 shadow-dossier"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-2">
              <h3 className="font-display text-xl font-bold text-[#F5F5F5]">
                Confirm Final Accusation
              </h3>
              <p className="text-sm text-[#A0AAB5] leading-relaxed">
                Are you sure you want to submit your final accusation? You may not change your answer afterward.
              </p>
              <p className="rounded-lg border border-[#303B48] bg-[#0B0F14] px-3.5 py-2.5 text-sm text-[#D4AF37] font-medium">
                Accusing: {suspects.find((s) => s._id === accusedId)?.name}
              </p>
            </div>
            <div className="flex justify-end gap-3">
              <Button
                variant="secondary"
                disabled={submittingAccusation}
                onClick={() => setConfirmOpen(false)}
              >
                Cancel
              </Button>
              <Button
                loading={submittingAccusation}
                onClick={handleFinalAccusation}
              >
                Confirm &amp; Reveal Truth
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
