import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Sparkles, AlertTriangle } from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import Button from '../components/Button.jsx';
import { mysteryService } from '../services/mysteryService.js';
import { useToast } from '../context/ToastContext.jsx';

const CATEGORIES = [
  'Murder Mystery',
  'Missing Person',
  'Theft / Robbery',
  'Corporate Crime',
  'Cybercrime',
  'Betrayal',
  'General Mystery',
  'Custom',
];

const DIFFICULTIES = ['Easy', 'Medium', 'Hard', 'Expert'];

const STYLES = [
  'Mixed investigation',
  'Evidence-focused',
  'Timeline-focused',
  'Psychological',
];

const MIN_CHARS = 30;
const MAX_CHARS = 3000;

export default function CreateMystery() {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [scenario, setScenario] = useState(location.state?.prefillScenario || '');
  const [category, setCategory] = useState(location.state?.prefillCategory || 'Murder Mystery');
  const [difficulty, setDifficulty] = useState(location.state?.prefillDifficulty || 'Medium');
  const [suspectCount, setSuspectCount] = useState(4);
  const [investigationStyle, setInvestigationStyle] = useState('Mixed investigation');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const charCount = scenario.trim().length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (charCount < MIN_CHARS) {
      setError(`Please describe your mystery in at least ${MIN_CHARS} characters.`);
      return;
    }
    if (scenario.length > MAX_CHARS) {
      setError(`Scenario cannot exceed ${MAX_CHARS} characters.`);
      return;
    }

    setSubmitting(true);
    try {
      const response = await mysteryService.createMystery({
        scenario: scenario.trim(),
        category,
        difficulty,
        suspectCount: Number(suspectCount),
        investigationStyle,
      });

      const mysteryId = response.data?.mysteryId;
      showToast('Case file generation initiated!', 'success');
      navigate(`/generate/${mysteryId}`);
    } catch (err) {
      setError(err.message || 'Failed to start mystery generation.');
      showToast(err.message || 'Failed to start mystery generation.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0F14]">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 space-y-2">
          <span className="font-evidence text-xs uppercase tracking-widest text-[#D4AF37]">
            New Case Request
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F5F5F5]">
            Create a Mystery Investigation
          </h1>
          <p className="text-sm text-[#A0AAB5]">
            Provide a fictional scenario and our AI engine will construct suspects, interconnected evidence, timelines, and a hidden solution.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#303B48] bg-[#141B24] p-6 sm:p-8 space-y-6 shadow-dossier"
        >
          {error && (
            <div className="flex items-start gap-3 rounded-lg border border-[#E63946]/50 bg-[#E63946]/10 px-4 py-3 text-sm text-[#F5F5F5]">
              <AlertTriangle className="h-4 w-4 text-[#E63946] shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Scenario */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="scenario" className="text-sm font-medium text-[#F5F5F5]">
                Mystery Scenario <span className="text-[#E63946]">*</span>
              </label>
              <span
                className={`font-evidence text-xs ${
                  charCount < MIN_CHARS ? 'text-[#A0AAB5]' : charCount > MAX_CHARS ? 'text-[#E63946]' : 'text-emerald-400'
                }`}
              >
                {scenario.length} / {MAX_CHARS}
              </span>
            </div>

            <textarea
              id="scenario"
              rows={6}
              value={scenario}
              onChange={(e) => setScenario(e.target.value)}
              maxLength={MAX_CHARS}
              placeholder="Describe your mystery. For example, a businessman disappears from his mansion, and the only people present were his wife, driver, and personal assistant."
              className="w-full rounded-xl border border-[#303B48] bg-[#0B0F14] px-4 py-3 text-sm text-[#F5F5F5] placeholder:text-[#A0AAB5]/60 focus:border-[#E63946] focus:outline-none focus:ring-1 focus:ring-[#E63946]"
            />
            <p className="text-xs text-[#A0AAB5]">
              Minimum {MIN_CHARS} characters. Include setting, characters, or stakes for richer evidence.
            </p>
          </div>

          {/* Options Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label htmlFor="category" className="text-sm font-medium text-[#F5F5F5]">
                Mystery Category
              </label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-[#303B48] bg-[#0B0F14] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#E63946] focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="difficulty" className="text-sm font-medium text-[#F5F5F5]">
                Difficulty Level
              </label>
              <select
                id="difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full rounded-lg border border-[#303B48] bg-[#0B0F14] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#E63946] focus:outline-none"
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="suspectCount" className="text-sm font-medium text-[#F5F5F5]">
                Number of Suspects
              </label>
              <select
                id="suspectCount"
                value={suspectCount}
                onChange={(e) => setSuspectCount(Number(e.target.value))}
                className="w-full rounded-lg border border-[#303B48] bg-[#0B0F14] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#E63946] focus:outline-none"
              >
                {[3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>{n} suspects</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="style" className="text-sm font-medium text-[#F5F5F5]">
                Investigation Style
              </label>
              <select
                id="style"
                value={investigationStyle}
                onChange={(e) => setInvestigationStyle(e.target.value)}
                className="w-full rounded-lg border border-[#303B48] bg-[#0B0F14] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#E63946] focus:outline-none"
              >
                {STYLES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-4 border-t border-[#303B48] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs text-[#A0AAB5]">
              All generated investigations are fictional and stored in MongoDB.
            </p>
            <Button type="submit" size="lg" loading={submitting}>
              <Sparkles className="h-4 w-4" />
              Generate Mystery
            </Button>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
}
