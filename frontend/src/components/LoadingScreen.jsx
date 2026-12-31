import React from 'react';
import { Fingerprint } from 'lucide-react';

export default function LoadingScreen({ message = 'Loading case file...', subtitle = '' }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <div className="relative mb-6">
        <div className="h-16 w-16 rounded-full border-2 border-[#303B48] border-t-[#E63946] animate-spin" />
        <Fingerprint className="h-7 w-7 text-[#D4AF37] absolute inset-0 m-auto" />
      </div>
      <h3 className="font-display text-xl font-semibold text-[#F5F5F5]">{message}</h3>
      {subtitle && <p className="mt-2 max-w-md text-sm text-[#A0AAB5]">{subtitle}</p>}
    </div>
  );
}
