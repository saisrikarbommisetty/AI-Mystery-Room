import React from 'react';
import { Fingerprint } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-[#303B48] bg-[#0B0F14]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <Fingerprint className="h-6 w-6 text-[#E63946]" />
            <div>
              <p className="font-display font-semibold text-[#F5F5F5]">AI Mystery Room</p>
              <p className="text-xs text-[#A0AAB5]">
                Every generated mystery, character, and piece of evidence is purely fictional.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6 text-xs text-[#A0AAB5]">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <Link to="/create" className="hover:text-white transition-colors">Create Mystery</Link>
            <span className="font-evidence text-[#D4AF37]">MERN + Gemini AI</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
