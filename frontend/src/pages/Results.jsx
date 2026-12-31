import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  Trophy,
  KeyRound,
  AlertTriangle,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import LoadingScreen from '../components/LoadingScreen.jsx';
import Timeline from '../components/Timeline.jsx';
import Button from '../components/Button.jsx';
import { investigationService } from '../services/investigationService.js';

export default function Results() {
  const { sessionId } = useParams();
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await investigationService.getResults(sessionId);
        if (active) setResults(res.data);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load investigation results.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [sessionId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0F14]">
        <Navbar />
        <LoadingScreen message="Compiling final case report..." />
      </div>
    );
  }

  if (error || !results) {
    return (
      <div className="min-h-screen bg-[#0B0F14] flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
          <AlertTriangle className="h-10 w-10 text-[#E63946]" />
          <h2 className="font-display text-2xl font-bold text-[#F5F5F5]">Results Unavailable</h2>
          <p className="text-sm text-[#A0AAB5] max-w-md">{error}</p>
          <Link to="/create"><Button>Start New Mystery</Button></Link>
        </div>
        <Footer />
      </div>
    );
  }

  const {
    mystery,
    isCorrect,
    resultHeadline,
    selectedSuspect,
    actualCulprit,
    score,
    hintsUsed,
    evidenceStats,
    explanation,
    actualTimeline,
    keyEvidence,
    otherSuspects,
  } = results;

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0F14]">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        {/* Verdict Banner */}
        <section
          className={`rounded-2xl border p-6 sm:p-8 shadow-dossier ${
            isCorrect
              ? 'border-emerald-500/50 bg-gradient-to-br from-[#10211B] to-[#141B24]'
              : 'border-[#E63946]/50 bg-gradient-to-br from-[#231216] to-[#141B24]'
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 font-evidence text-xs uppercase tracking-widest">
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    <span className="text-emerald-400">Case Solved</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 text-[#E63946]" />
                    <span className="text-[#E63946]">Incorrect Accusation</span>
                  </>
                )}
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F5F5F5]">
                {mystery.title}
              </h1>
              <p className="text-sm sm:text-base text-[#D0D7DE] leading-relaxed">
                {resultHeadline}
              </p>
            </div>

            <div className="flex items-center gap-4 rounded-xl border border-[#303B48] bg-[#0B0F14]/90 px-6 py-4 shrink-0">
              <Trophy className="h-8 w-8 text-[#D4AF37]" />
              <div>
                <p className="font-evidence text-[11px] uppercase text-[#A0AAB5]">Detective Score</p>
                <p className="font-display text-3xl font-bold text-[#F5F5F5]">
                  {score.total}
                  <span className="text-base text-[#A0AAB5] font-normal">/{score.maxTotal}</span>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Accusation vs Actual Culprit */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-xl border border-[#303B48] bg-[#141B24] p-6 space-y-2">
            <p className="font-evidence text-xs uppercase text-[#A0AAB5]">Your Accusation</p>
            <h3 className="font-display text-2xl font-bold text-[#F5F5F5]">
              {selectedSuspect?.name}
            </h3>
            <p className="text-xs text-[#A0AAB5]">
              {selectedSuspect?.occupation} • {selectedSuspect?.relationship}
            </p>
          </div>

          <div className="rounded-xl border border-[#E63946]/50 bg-[#1B2430] p-6 space-y-2">
            <p className="font-evidence text-xs uppercase text-[#E63946]">Actual Culprit</p>
            <h3 className="font-display text-2xl font-bold text-[#F5F5F5]">
              {actualCulprit?.name}
            </h3>
            <p className="text-xs text-[#D4AF37]">
              {actualCulprit?.occupation} • {actualCulprit?.relationship}
            </p>
          </div>
        </section>

        {/* Score Breakdown */}
        <section className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: 'Culprit ID', val: `${score.culpritPoints} pts` },
            { label: 'Critical Clues', val: `${score.criticalEvidencePoints} pts` },
            { label: 'Coverage', val: `${score.coveragePoints} pts` },
            { label: 'Reasoning', val: `${score.reasoningPoints} pts` },
            { label: `Hints (${hintsUsed.length})`, val: `-${score.hintPenalty} pts`, warn: score.hintPenalty > 0 },
          ].map((item) => (
            <div key={item.label} className="rounded-xl border border-[#303B48] bg-[#141B24] p-4 text-center">
              <p className="font-evidence text-[10px] uppercase text-[#A0AAB5]">{item.label}</p>
              <p className={`mt-1 font-display text-lg font-bold ${item.warn ? 'text-[#E63946]' : 'text-[#F5F5F5]'}`}>
                {item.val}
              </p>
            </div>
          ))}
        </section>

        {/* Full Reveal Narrative */}
        <section className="rounded-2xl border border-[#303B48] bg-[#141B24] p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#F5F5F5]">
            How the Crime Was Committed
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-[#E8ECF0] whitespace-pre-wrap">
            {explanation.aiNarrative || explanation.finalExplanation}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3">
            <div className="rounded-lg border border-[#303B48] bg-[#0B0F14] p-4 space-y-1">
              <p className="font-evidence text-[10px] uppercase text-[#D4AF37]">True Motive</p>
              <p className="text-xs text-[#D0D7DE] leading-relaxed">{explanation.motive}</p>
            </div>
            <div className="rounded-lg border border-[#303B48] bg-[#0B0F14] p-4 space-y-1">
              <p className="font-evidence text-[10px] uppercase text-[#E63946]">Key Contradiction</p>
              <p className="text-xs text-[#D0D7DE] leading-relaxed">{explanation.keyContradiction}</p>
            </div>
            <div className="rounded-lg border border-[#303B48] bg-[#0B0F14] p-4 space-y-1">
              <p className="font-evidence text-[10px] uppercase text-sky-400">Your Reasoning Feedback</p>
              <p className="text-xs text-[#D0D7DE] leading-relaxed">{score.reasoningFeedback}</p>
            </div>
          </div>
        </section>

        {/* Key Evidence */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-[#F5F5F5] flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-[#D4AF37]" />
              Critical Evidence That Exposed the Culprit
            </h2>
            <span className="font-evidence text-xs text-[#A0AAB5]">
              Reviewed {evidenceStats.criticalReviewed}/{evidenceStats.criticalTotal} critical
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {keyEvidence.map((ev) => (
              <div key={ev._id} className="rounded-xl border border-[#303B48] bg-[#1B2430] p-5 space-y-2">
                <div className="flex items-center justify-between font-evidence text-[11px]">
                  <span className="text-[#D4AF37] uppercase">{ev.evidenceType.replace('_', ' ')}</span>
                  <span className={ev.wasReviewed ? 'text-emerald-400' : 'text-[#A0AAB5]'}>
                    {ev.wasReviewed ? 'Reviewed' : 'Missed'}
                  </span>
                </div>
                <h3 className="font-display text-base font-semibold text-[#F5F5F5]">{ev.title}</h3>
                <p className="text-xs text-[#A0AAB5] leading-relaxed">
                  {ev.significanceNote || ev.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Other Suspects & Actual Timeline */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-[#303B48] bg-[#141B24] p-6 space-y-4">
            <h3 className="font-display text-lg font-semibold text-[#F5F5F5]">
              How the Other Suspects Were Involved
            </h3>
            <p className="text-sm text-[#D0D7DE] leading-relaxed">
              {explanation.howOtherSuspectsInvolved}
            </p>
            <div className="space-y-2.5 pt-2">
              {otherSuspects.map((s) => (
                <div key={s._id} className="rounded-lg border border-[#303B48] bg-[#0B0F14] p-3.5 text-xs">
                  <p className="font-semibold text-[#F5F5F5]">
                    {s.name} <span className="text-[#A0AAB5] font-normal">({s.occupation})</span>
                  </p>
                  {s.hiddenSecrets && (
                    <p className="mt-1 text-[#A0AAB5]">{s.hiddenSecrets}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <Timeline entries={actualTimeline} title="Actual Incident Timeline" accent="red" />
        </section>

        <div className="flex flex-wrap justify-center gap-4 pt-4">
          <Link to="/create">
            <Button size="lg">
              <RotateCcw className="h-4 w-4" />
              Solve Another Mystery
            </Button>
          </Link>
          <Link to="/">
            <Button variant="secondary" size="lg">
              Return Home
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
