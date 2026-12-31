import React from 'react';
import { Link } from 'react-router-dom';
import { FileQuestion } from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import Button from '../components/Button.jsx';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-[#0B0F14]">
      <Navbar />
      <main className="flex-1 flex flex-col items-center justify-center px-4 text-center space-y-4">
        <FileQuestion className="h-14 w-14 text-[#E63946]" />
        <h1 className="font-display text-4xl font-bold text-[#F5F5F5]">404 — Case Missing</h1>
        <p className="text-sm text-[#A0AAB5] max-w-md">
          The page or case file you are looking for does not exist in our archives.
        </p>
        <Link to="/"><Button>Back to Headquarters</Button></Link>
      </main>
      <Footer />
    </div>
  );
}
