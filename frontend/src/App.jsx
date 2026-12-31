import React from 'react';
import { Route, Routes } from 'react-router-dom';
import Home from './pages/Home.jsx';
import CreateMystery from './pages/CreateMystery.jsx';
import GenerationProgress from './pages/GenerationProgress.jsx';
import InvestigationRoom from './pages/InvestigationRoom.jsx';
import Results from './pages/Results.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/create" element={<CreateMystery />} />
      <Route path="/generate/:mysteryId" element={<GenerationProgress />} />
      <Route path="/investigate/:mysteryId/:sessionId" element={<InvestigationRoom />} />
      <Route path="/results/:sessionId" element={<Results />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
