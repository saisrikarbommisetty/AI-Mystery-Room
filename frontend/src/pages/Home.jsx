import React from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Users,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  FileSearch,
  Gavel,
  ArrowRight,
  Clock,
  Video,
} from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import Button from '../components/Button.jsx';

const EXAMPLE_CASES = [
  {
    category: 'Murder Mystery',
    difficulty: 'Hard',
    title: 'The Midnight Study at Blackwood Manor',
    summary:
      'A collector collapses inside a locked library before an auction. Four guests claim airtight alibis—until a deleted chat surfaces.',
  },
  {
    category: 'Corporate Crime',
    difficulty: 'Medium',
    title: 'Ghost Ledger in Tower 9',
    summary:
      'Millions vanish hours before a merger vote. Compare badge logs, bank statements, and late-night WhatsApp messages to find the insider.',
  },
  {
    category: 'Missing Person',
    difficulty: 'Expert',
    title: 'Platform 4: Last Departure',
    summary:
      'A journalist disappears after sending a single blurred photo. Trace CCTV frames and witness statements to uncover what actually happened.',
  },
];

const STEPS = [
  {
    icon: Sparkles,
    title: '1. Describe Your Scenario',
    desc: 'Write a short fictional crime or mystery idea, pick category, difficulty, suspect count, and investigation style.',
  },
  {
    icon: FileSearch,
    title: '2. AI Builds the Case File',
    desc: 'Gemini generates suspects, motives, a fixed hidden culprit, consistent timelines, WhatsApp chats, CCTV frames, and documents.',
  },
  {
    icon: Search,
    title: '3. Investigate & Connect Clues',
    desc: 'Examine evidence, review suspect profiles, pin clues on your interactive board, keep notes, and request subtle hints.',
  },
  {
    icon: Gavel,
    title: '4. Accuse & Reveal the Truth',
    desc: 'Lock in your final accusation with reasoning. The backend verifies your choice deterministically and reveals the full solution.',
  },
];

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-[#0B0F14]">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-[#303B48]/70 investigation-grid-bg">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0B0F14]/30 via-[#0B0F14]/70 to-[#0B0F14]" />
          <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
            <div className="max-w-3xl space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#1B2430]/80 px-3.5 py-1 font-evidence text-xs text-[#D4AF37]">
                <ShieldCheck className="h-3.5 w-3.5" />
                AI-Powered Detective Investigation Platform
              </div>

              <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-[#F5F5F5] leading-[1.08]">
                Every Mystery Has a Secret.{' '}
                <span className="text-[#E63946]">Can You Find It?</span>
              </h1>

              <p className="text-lg text-[#A0AAB5] leading-relaxed max-w-2xl">
                Create your own mystery, investigate AI-generated evidence, uncover hidden connections, and identify the culprit. Don&apos;t just read a story—solve it.
              </p>

              <div className="flex flex-wrap gap-3.5 pt-2">
                <Link to="/create">
                  <Button size="lg">
                    Start Investigation
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <a href="#how-it-works">
                  <Button variant="secondary" size="lg">
                    How It Works
                  </Button>
                </a>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-8 border-t border-[#303B48]/70">
                {[
                  { icon: Users, label: '3–6 Suspects' },
                  { icon: MessageSquare, label: 'WhatsApp Chats' },
                  { icon: Video, label: 'CCTV Evidence' },
                  { icon: Clock, label: 'Linked Timelines' },
                ].map(({ icon: Icon, label }) => (
                  <div key={label} className="flex items-center gap-2 text-xs font-evidence text-[#A0AAB5]">
                    <Icon className="h-4 w-4 text-[#D4AF37]" />
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mb-12 max-w-2xl">
            <span className="font-evidence text-xs uppercase tracking-widest text-[#D4AF37]">
              Investigation Protocol
            </span>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#F5F5F5]">
              How the Investigation Works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {STEPS.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="rounded-xl border border-[#303B48] bg-[#141B24] p-6 space-y-3 hover:border-[#D4AF37]/50 transition-colors"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E63946]/40 bg-[#E63946]/10 text-[#E63946]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-semibold text-[#F5F5F5]">{title}</h3>
                <p className="text-sm leading-relaxed text-[#A0AAB5]">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Featured Examples */}
        <section className="border-y border-[#303B48]/70 bg-[#141B24]/50">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="font-evidence text-xs uppercase tracking-widest text-[#E63946]">
                  Case Inspiration
                </span>
                <h2 className="mt-2 font-display text-3xl font-bold text-[#F5F5F5]">
                  Featured Mystery Archetypes
                </h2>
              </div>
              <Link to="/create" className="text-sm text-[#D4AF37] hover:underline inline-flex items-center gap-1">
                Build your own case <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {EXAMPLE_CASES.map((c) => (
                <div
                  key={c.title}
                  className="rounded-xl border border-[#303B48] bg-[#1B2430] p-6 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 font-evidence text-[11px]">
                      <span className="text-[#D4AF37]">{c.category}</span>
                      <span className="rounded border border-[#303B48] bg-[#0B0F14] px-2 py-0.5 text-[#A0AAB5]">
                        {c.difficulty}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-[#F5F5F5]">
                      {c.title}
                    </h3>
                    <p className="text-sm text-[#A0AAB5] leading-relaxed">{c.summary}</p>
                  </div>
                  <Link
                    to="/create"
                    state={{ prefillScenario: c.summary, prefillCategory: c.category, prefillDifficulty: c.difficulty }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E63946] hover:text-white transition-colors"
                  >
                    Use as starting scenario <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* About */}
        <section id="about" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 text-center">
          <div className="mx-auto max-w-2xl space-y-5">
            <h2 className="font-display text-3xl font-bold text-[#F5F5F5]">
              Built for Logical Deduction
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#A0AAB5]">
              Every investigation locks its culprit on the server before you see a single clue. No shifting answers, no AI guesswork at reveal time—only verifiable evidence, red herrings, and your detective instincts.
            </p>
            <div className="pt-2">
              <Link to="/create">
                <Button size="lg">
                  Create Your First Mystery
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
