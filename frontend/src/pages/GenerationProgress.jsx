import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Fingerprint, CheckCircle2, AlertTriangle, RotateCcw } from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import Button from '../components/Button.jsx';
import { mysteryService } from '../services/mysteryService.js';
import { investigationService } from '../services/investigationService.js';

const STAGE_STEPS = [
  { key: 'analysis', label: 'Analysing your scenario...' },
  { key: 'blueprint', label: 'Creating suspects & establishing timeline...' },
  { key: 'evidence', label: 'Generating investigation evidence...' },
  { key: 'validation', label: 'Connecting the clues & verifying consistency...' },
  { key: 'finalizing', label: 'Preparing your investigation room...' },
];

export default function GenerationProgress() {
  const { mysteryId } = useParams();
  const navigate = useNavigate();

  const [status, setStatus] = useState('generating');
  const [stage, setStage] = useState('queued');
  const [message, setMessage] = useState('Analysing your scenario...');
  const [progress, setProgress] = useState(5);
  const [errorMessage, setErrorMessage] = useState(null);
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    let active = true;
    let timer = null;

    const poll = async () => {
      try {
        const res = await mysteryService.getMysteryStatus(mysteryId);
        if (!active) return;

        const data = res.data;
        setStatus(data.status);
        setStage(data.generationStatus?.stage || 'queued');
        setMessage(data.generationStatus?.message || 'Generating case file...');
        setProgress(data.generationStatus?.progress ?? 10);
        setErrorMessage(data.generationStatus?.errorMessage || null);

        if (data.status === 'ready') {
          const sessionRes = await investigationService.startSession(mysteryId);
          const sessionId = sessionRes.data?.session?._id;
          if (active && sessionId) {
            navigate(`/investigate/${mysteryId}/${sessionId}`, { replace: true });
          }
          return;
        }

        if (data.status === 'generating') {
          timer = setTimeout(poll, 2000);
        }
      } catch (err) {
        if (!active) return;
        setStatus('failed');
        setErrorMessage(err.message || 'Unable to check generation progress.');
      }
    };

    poll();

    return () => {
      active = false;
      if (timer) clearTimeout(timer);
    };
  }, [mysteryId, navigate]);

  const handleRetry = async () => {
    setRetrying(true);
    setErrorMessage(null);
    setStatus('generating');
    setProgress(5);
    setStage('queued');
    setMessage('Retrying mystery generation...');
    try {
      await mysteryService.retryMystery(mysteryId);
      window.location.reload();
    } catch (err) {
      setStatus('failed');
      setErrorMessage(err.message);
    } finally {
      setRetrying(false);
    }
  };

  const activeIndex = STAGE_STEPS.findIndex((s) => s.key === stage);

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0F14]">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-xl rounded-2xl border border-[#303B48] bg-[#141B24] p-8 shadow-dossier space-y-6">
          {status === 'failed' ? (
            <div className="text-center space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#E63946]/50 bg-[#E63946]/15 text-[#E63946]">
                <AlertTriangle className="h-7 w-7" />
              </div>
              <h2 className="font-display text-2xl font-bold text-[#F5F5F5]">
                Generation Failed
              </h2>
              <p className="text-sm text-[#A0AAB5] leading-relaxed">
                {errorMessage || 'Something went wrong while constructing the case file.'}
              </p>
              <div className="flex justify-center gap-3 pt-2">
                <Button onClick={handleRetry} loading={retrying}>
                  <RotateCcw className="h-4 w-4" />
                  Retry Generation
                </Button>
                <Link to="/create">
                  <Button variant="secondary">Back to Form</Button>
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="text-center space-y-3">
                <div className="relative mx-auto h-16 w-16">
                  <div className="h-16 w-16 rounded-full border-2 border-[#303B48] border-t-[#E63946] animate-spin" />
                  <Fingerprint className="h-7 w-7 text-[#D4AF37] absolute inset-0 m-auto" />
                </div>
                <h2 className="font-display text-2xl font-bold text-[#F5F5F5]">
                  Constructing Case File
                </h2>
                <p className="font-evidence text-xs text-[#D4AF37]">{message}</p>
              </div>

              <div className="space-y-2">
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#0B0F14] border border-[#303B48]">
                  <div
                    className="h-full bg-gradient-to-r from-[#E63946] to-[#D4AF37] transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.max(5, progress))}%` }}
                  />
                </div>
                <p className="text-right font-evidence text-xs text-[#A0AAB5]">{progress}%</p>
              </div>

              <div className="space-y-2.5 pt-2">
                {STAGE_STEPS.map((step, idx) => {
                  const done = activeIndex > idx || status === 'ready';
                  const current = activeIndex === idx;
                  return (
                    <div
                      key={step.key}
                      className={`flex items-center gap-3 rounded-lg border px-3.5 py-2.5 text-xs ${
                        done
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                          : current
                          ? 'border-[#D4AF37]/60 bg-[#D4AF37]/10 text-[#F5F5F5]'
                          : 'border-[#303B48]/70 bg-[#0B0F14] text-[#A0AAB5]'
                      }`}
                    >
                      <CheckCircle2
                        className={`h-4 w-4 shrink-0 ${
                          done ? 'text-emerald-400' : current ? 'text-[#D4AF37]' : 'text-[#303B48]'
                        }`}
                      />
                      <span>{step.label}</span>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
