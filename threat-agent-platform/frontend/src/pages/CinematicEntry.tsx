import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowDown, Shield, Mail, FileText, Server, Zap, CheckCircle2 } from 'lucide-react';
import { CinematicScene } from '../components/three/CinematicScene';
import cyberAudio from '../utils/CyberSoundEngine';

gsap.registerPlugin(ScrollTrigger);

const CHAPTERS = [
  {
    num: '01',
    code: 'THE SIGNAL',
    title: 'The Pursuit of Intelligence',
    subtitle:
      'Anomalous telemetry surfaces at the perimeter. Before human analysts can triage the alert, Sentinel deploys an autonomous interception unit.',
  },
  {
    num: '02',
    code: 'THE PURSUIT',
    title: 'Interception at Wire Speed',
    subtitle:
      'Packet streams, SMTP envelopes, and edge proxy logs are captured in motion—tracing lateral movement across 192.168.1.0/24 in milliseconds.',
  },
  {
    num: '03',
    code: 'THE INVESTIGATION',
    title: 'Five Minds. One Hypothesis.',
    subtitle:
      'Specialist agents converge from distinct forensic angles—correlating phishing ingress, path traversal, and C2 infrastructure simultaneously.',
  },
  {
    num: '04',
    code: 'THE CONSENSUS',
    title: 'Zero-Ambiguity Verdict',
    subtitle:
      'Adversarial Red Team validation confirms exploitability at 96% confidence. Containment playbooks are synthesized and staged for execution.',
  },
  {
    num: '05',
    code: 'COMMAND ENVIRONMENT',
    title: 'Enter Sentinel Operations',
    subtitle:
      'Step inside the spatial investigation canvas, live threat relationship graph, and empirical telemetry suite.',
  },
];

const AGENT_PREVIEW = [
  { id: 'email', name: 'Email Hunter', role: 'DKIM/SPF & Macro Stager Analysis', icon: Mail, color: '#D59A54' },
  { id: 'log', name: 'Log Forensics', role: 'Apache CVE-2021-41773 Traversal Audit', icon: FileText, color: '#77968A' },
  { id: 'net', name: 'Network Recon', role: 'Autonomous C2 & Tor Relay Mapping', icon: Server, color: '#48B9AD' },
  { id: 'red', name: 'Red Team Validator', role: 'Adversarial Exploitability Proof', icon: Zap, color: '#D75C60' },
  { id: 'blue', name: 'Blue Commander', role: 'Deterministic Containment Consensus', icon: CheckCircle2, color: '#7CE8DF' },
];

export default function CinematicEntry() {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollProgress = useRef<number>(0);
  const mousePos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const [activeChapter, setActiveChapter] = useState(0);
  const [selectedAgent, setSelectedAgent] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mousePos.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: -(e.clientY / window.innerHeight) * 2 + 1,
      };
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: reducedMotion ? false : 0.6,
        onUpdate: (self) => {
          scrollProgress.current = self.progress;
          const idx = Math.min(4, Math.floor(self.progress * 4.99));
          setActiveChapter(idx);
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const jumpToChapter = (idx: number) => {
    if (!containerRef.current) return;
    cyberAudio.tactileClick();
    const totalHeight = containerRef.current.scrollHeight - window.innerHeight;
    const targetY = (idx / 4) * totalHeight;
    window.scrollTo({ top: targetY, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const enterApp = (path = '/overview') => {
    cyberAudio.tactileClick();
    navigate(path);
  };

  return (
    <div ref={containerRef} className="relative w-full bg-[#0B0E11] text-[#ECEBE4] select-none">
      {/* Fixed 3D Cinematic Canvas */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <CinematicScene
          scrollProgress={scrollProgress}
          mousePos={mousePos}
          reducedMotion={reducedMotion}
        />
        {/* Subtle edge vignette for crisp editorial contrast */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 60% 50%, transparent 35%, rgba(11,14,17,0.72) 100%)',
          }}
        />
      </div>

      {/* Minimal Floating Top Bar (Wordmark + Skip) */}
      <header className="fixed top-0 left-0 right-0 z-40 px-6 sm:px-10 py-6 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-3 pointer-events-auto">
          <div className="w-8 h-8 rounded-full border border-white/15 bg-[#0B0E11]/70 backdrop-blur-md flex items-center justify-center">
            <Shield className="w-4 h-4 text-[#7CE8DF]" />
          </div>
          <span className="font-display font-semibold tracking-[0.18em] text-xs text-[#ECEBE4]">
            SENTINEL
          </span>
          <span className="hidden sm:inline-block text-xs text-[#8E9B99] font-mono pl-2 border-l border-white/10">
            {CHAPTERS[activeChapter].num} / 05
          </span>
        </div>

        <button
          onClick={() => enterApp('/overview')}
          className="pointer-events-auto group flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#101418]/80 hover:bg-[#151B20] border border-white/15 hover:border-[#48B9AD]/60 backdrop-blur-xl text-xs font-medium text-[#ECEBE4] transition-all cursor-pointer"
        >
          <span>Enter Platform</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#7CE8DF] group-hover:translate-x-0.5 transition-transform" />
        </button>
      </header>

      {/* Left Vertical Chapter Rail */}
      <nav
        aria-label="Story Chapters"
        className="fixed left-6 sm:left-10 top-1/2 -translate-y-1/2 z-40 hidden md:flex flex-col gap-4"
      >
        {CHAPTERS.map((ch, idx) => {
          const isActive = activeChapter === idx;
          return (
            <button
              key={ch.num}
              onClick={() => jumpToChapter(idx)}
              className="group flex items-center gap-3 text-left cursor-pointer"
            >
              <span
                className={`h-[1px] transition-all duration-300 ${
                  isActive ? 'w-8 bg-[#7CE8DF]' : 'w-3 bg-white/25 group-hover:w-5 group-hover:bg-white/60'
                }`}
              />
              <span
                className={`text-[11px] font-mono tracking-wider transition-opacity duration-300 ${
                  isActive ? 'opacity-100 text-[#7CE8DF]' : 'opacity-0 group-hover:opacity-75 text-[#8E9B99]'
                }`}
              >
                {ch.num} {ch.code}
              </span>
            </button>
          );
        })}
      </nav>

      {/* 5 Scroll-Storytelling Chapters */}
      <div className="relative z-10">
        {/* CHAPTER 01 — THE SIGNAL */}
        <section className="min-h-screen flex flex-col justify-end pb-20 sm:pb-24 px-6 sm:px-16 md:px-28">
          <div className="max-w-2xl">
            <p className="text-xs font-mono tracking-[0.22em] text-[#7CE8DF] mb-4">
              01 — THE SIGNAL
            </p>
            <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-semibold tracking-[-0.035em] leading-[0.98] text-[#ECEBE4] mb-6">
              {CHAPTERS[0].title}
            </h1>
            <p className="text-base sm:text-lg text-[#C8D0CE] leading-relaxed max-w-xl font-light">
              {CHAPTERS[0].subtitle}
            </p>
            <div className="mt-10 flex items-center gap-6">
              <button
                onClick={() => jumpToChapter(1)}
                className="flex items-center gap-2 text-xs font-medium tracking-wider uppercase text-[#8E9B99] hover:text-[#ECEBE4] transition-colors cursor-pointer"
              >
                <span>Scroll to pursue</span>
                <ArrowDown className="w-3.5 h-3.5 animate-bounce text-[#7CE8DF]" />
              </button>
            </div>
          </div>
        </section>

        {/* CHAPTER 02 — THE PURSUIT */}
        <section className="min-h-screen flex flex-col justify-center items-end px-6 sm:px-16 md:px-28">
          <div className="max-w-xl text-left md:text-right">
            <p className="text-xs font-mono tracking-[0.22em] text-[#48B9AD] mb-4">
              02 — THE PURSUIT
            </p>
            <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.03em] leading-[1.02] text-[#ECEBE4] mb-5">
              {CHAPTERS[1].title}
            </h2>
            <p className="text-base text-[#C8D0CE] leading-relaxed font-light">
              {CHAPTERS[1].subtitle}
            </p>
            <div className="mt-8 inline-flex items-center gap-4 text-xs font-mono text-[#8E9B99] border-t border-white/10 pt-4">
              <span>INGESTION: 1,420 EVT/S</span>
              <span className="text-white/20">|</span>
              <span className="text-[#7CE8DF]">SUBNET: 192.168.1.0/24</span>
            </div>
          </div>
        </section>

        {/* CHAPTER 03 — THE INVESTIGATION */}
        <section className="min-h-screen flex flex-col justify-center px-6 sm:px-16 md:px-28">
          <div className="max-w-xl">
            <p className="text-xs font-mono tracking-[0.22em] text-[#D59A54] mb-4">
              03 — THE INVESTIGATION
            </p>
            <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.03em] leading-[1.02] text-[#ECEBE4] mb-5">
              {CHAPTERS[2].title}
            </h2>
            <p className="text-base text-[#C8D0CE] leading-relaxed font-light mb-8">
              {CHAPTERS[2].subtitle}
            </p>

            {/* Interactive Agent Selector (Editorial List, Not Cards) */}
            <div className="border-t border-white/10">
              {AGENT_PREVIEW.map((agent, i) => {
                const Icon = agent.icon;
                const active = selectedAgent === i;
                return (
                  <button
                    key={agent.id}
                    onClick={() => {
                      cyberAudio.tactileClick();
                      setSelectedAgent(i);
                    }}
                    className={`w-full flex items-center justify-between py-3.5 border-b border-white/10 text-left transition-all cursor-pointer ${
                      active ? 'opacity-100' : 'opacity-55 hover:opacity-85'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4" style={{ color: agent.color }} />
                      <span className="font-display font-medium text-sm text-[#ECEBE4]">
                        {agent.name}
                      </span>
                    </div>
                    <span className="text-xs text-[#8E9B99] hidden sm:inline">
                      {agent.role}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* CHAPTER 04 — THE CONSENSUS */}
        <section className="min-h-screen flex flex-col justify-center items-end px-6 sm:px-16 md:px-28">
          <div className="max-w-xl text-left md:text-right">
            <p className="text-xs font-mono tracking-[0.22em] text-[#7CE8DF] mb-4">
              04 — THE CONSENSUS
            </p>
            <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.03em] leading-[1.02] text-[#ECEBE4] mb-5">
              {CHAPTERS[3].title}
            </h2>
            <p className="text-base text-[#C8D0CE] leading-relaxed font-light mb-8">
              {CHAPTERS[3].subtitle}
            </p>
            <div className="inline-flex flex-wrap md:justify-end gap-6 border-t border-white/10 pt-5">
              <div>
                <div className="font-display text-3xl font-semibold text-[#ECEBE4]">96%</div>
                <div className="text-xs text-[#8E9B99]">Swarm Confidence</div>
              </div>
              <div className="border-l border-white/10 pl-6">
                <div className="font-display text-3xl font-semibold text-[#48B9AD]">1.4s</div>
                <div className="text-xs text-[#8E9B99]">Mean Consensus</div>
              </div>
              <div className="border-l border-white/10 pl-6">
                <div className="font-display text-3xl font-semibold text-[#D75C60]">SEV-1</div>
                <div className="text-xs text-[#8E9B99]">CVE-2021-41773</div>
              </div>
            </div>
          </div>
        </section>

        {/* CHAPTER 05 — THE COMMAND ENVIRONMENT */}
        <section className="min-h-screen flex flex-col justify-center items-center text-center px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-mono tracking-[0.22em] text-[#48B9AD] mb-4">
              05 — COMMAND ENVIRONMENT
            </p>
            <h2 className="font-display text-4xl sm:text-6xl lg:text-7xl font-semibold tracking-[-0.035em] leading-[1.0] text-[#ECEBE4] mb-6">
              {CHAPTERS[4].title}
            </h2>
            <p className="text-base sm:text-lg text-[#C8D0CE] leading-relaxed font-light mb-10">
              {CHAPTERS[4].subtitle}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <button
                onClick={() => enterApp('/investigate')}
                className="group flex items-center gap-3 px-7 py-3.5 rounded-full bg-[#ECEBE4] hover:bg-[#7CE8DF] text-[#0B0E11] font-semibold text-sm transition-all cursor-pointer shadow-tealGlow"
              >
                <span>Open Spatial Investigation</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => enterApp('/overview')}
                className="px-7 py-3.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-[#ECEBE4] font-medium text-sm transition-all cursor-pointer backdrop-blur-md"
              >
                Security Overview
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
