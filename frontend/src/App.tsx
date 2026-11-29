import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Lenis from 'lenis';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Sidebar from './components/Sidebar';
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
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      smoothWheel: true,
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);

  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <div className="min-h-screen w-full bg-[#101316] text-[#E7E5DE] font-sans flex flex-col antialiased selection:bg-[#48B9AD]/20 selection:text-[#48B9AD]">
            {/* Obsidian Intelligence Navigation */}
            <Sidebar />

            {/* Main Stage Viewport */}
            <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/" element={<OverviewPage />} />
                <Route path="/overview" element={<OverviewPage />} />

                {/* 2. Investigation Workspace (Multi-Agent Swarm Deliberation) */}
                <Route path="/investigate" element={<WarRoom />} />
                <Route path="/war-room" element={<WarRoom />} />

                {/* 3. Threat Intelligence (Relationship Graph & Ballistic Radar) */}
                <Route path="/intelligence" element={<Topology />} />
                <Route path="/topology" element={<Topology />} />

                {/* 4. Data Sources (Feeds & Ingestion Conduits) */}
                <Route path="/sources" element={<Integrations />} />
                <Route path="/integrations" element={<Integrations />} />

                {/* 5. Analytics (Evaluation & Empirical Benchmarks) */}
                <Route path="/analytics" element={<BenchmarksPage />} />
                <Route path="/benchmarks" element={<BenchmarksPage />} />

                {/* Direct case archive compatibility route */}
                <Route path="/incidents" element={<Incidents />} />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </div>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
