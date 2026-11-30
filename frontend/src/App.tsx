import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Lenis from 'lenis';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import FloatingNav from './components/FloatingNav';
import CinematicEntry from './pages/CinematicEntry';
import OverviewPage from './pages/OverviewPage';
import WarRoom from './pages/WarRoom';
import Topology from './pages/Topology';
import Integrations from './pages/Integrations';
import BenchmarksPage from './pages/BenchmarksPage';
import Incidents from './pages/Incidents';
import Login from './pages/Login';

export default function App() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      smoothWheel: true,
    });

    let rafId: number;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <div className="min-h-screen w-full bg-[#0B0E11] text-[#ECEBE4] font-sans antialiased selection:bg-[#48B9AD]/25 selection:text-[#7CE8DF]">
            <main className="w-full min-h-screen">
              <Routes>
                {/* Cinematic Scroll-Storytelling Entry */}
                <Route path="/" element={<CinematicEntry />} />

                {/* Authentication */}
                <Route path="/login" element={<Login />} />

                {/* 1. Security Overview (Asymmetric Editorial Horizon) */}
                <Route path="/overview" element={<OverviewPage />} />

                {/* 2. Spatial Investigation Canvas (Multi-Agent Swarm) */}
                <Route path="/investigate" element={<WarRoom />} />
                <Route path="/war-room" element={<WarRoom />} />

                {/* 3. Threat Intelligence (Full-Bleed Graph & Globe) */}
                <Route path="/intelligence" element={<Topology />} />
                <Route path="/topology" element={<Topology />} />

                {/* 4. Data Sources (Editorial Conduit & Chronology) */}
                <Route path="/sources" element={<Integrations />} />
                <Route path="/integrations" element={<Integrations />} />

                {/* 5. Analytics (Empirical Benchmarks & Latency Waterfall) */}
                <Route path="/analytics" element={<BenchmarksPage />} />
                <Route path="/benchmarks" element={<BenchmarksPage />} />

                {/* Direct Case Archive */}
                <Route path="/incidents" element={<Incidents />} />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>

            {/* Discreet Floating Control Dock */}
            <FloatingNav />
          </div>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
