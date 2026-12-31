import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Fingerprint, Menu, X } from 'lucide-react';
import Button from './Button.jsx';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'How It Works', to: '/#how-it-works' },
    { label: 'About', to: '/#about' },
  ];

  const handleHashClick = (to) => {
    setOpen(false);
    if (to.startsWith('/#') && location.pathname === '/') {
      const id = to.slice(2);
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#303B48]/80 bg-[#0B0F14]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E63946]/50 bg-[#1B2430] text-[#E63946] group-hover:shadow-crimson transition-all">
            <Fingerprint className="h-5 w-5" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display text-lg font-bold tracking-tight text-[#F5F5F5]">
              AI Mystery Room
            </span>
            <span className="font-evidence text-[10px] uppercase tracking-widest text-[#D4AF37]">
              Case File Unit
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-7">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              onClick={() => handleHashClick(link.to)}
              className="text-sm text-[#A0AAB5] hover:text-[#F5F5F5] transition-colors"
            >
              {link.label}
            </Link>
          ))}
          <Link to="/create">
            <Button size="sm">Create Mystery</Button>
          </Link>
        </nav>

        <button
          onClick={() => setOpen((v) => !v)}
          className="md:hidden rounded-lg border border-[#303B48] p-2 text-[#A0AAB5] hover:text-white"
          aria-label="Toggle navigation menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-[#303B48] bg-[#141B24] px-4 py-4 space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              onClick={() => handleHashClick(link.to)}
              className="block py-1.5 text-sm text-[#A0AAB5] hover:text-white"
            >
              {link.label}
            </Link>
          ))}
          <Link to="/create" onClick={() => setOpen(false)} className="block pt-2">
            <Button className="w-full">Create Mystery</Button>
          </Link>
        </div>
      )}
    </header>
  );
}
