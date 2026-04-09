import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function Landing() {
  const [email, setEmail] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Scriptify — Train Faster, Close Harder, Sell Smarter";
  }, []);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    navigate("/auth");
  };

  return (
    <div className="min-h-screen bg-[#0d0200] font-[--font-display] text-[#f5e6d3]">
      {/* ── Nav ── */}
      <nav className="sticky top-0 z-50 border-b border-[#3d1200] bg-[#0d0200]/85 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <span className="text-white font-bold text-lg tracking-widest uppercase select-none">
            Scriptify
          </span>

          <div className="hidden md:flex items-center gap-8">
            {["Platform", "Methodology", "Pricing", "Case Studies"].map((item) => (
              <span
                key={item}
                className="text-xs font-semibold tracking-widest text-[#a87c6b] hover:text-white transition-colors uppercase cursor-pointer"
              >
                {item}
              </span>
            ))}
          </div>

          <Button
            variant="outline"
            asChild
            className="border-orange-600 text-orange-400 hover:bg-orange-950 hover:text-orange-300 bg-transparent text-xs tracking-widest rounded-full px-5 h-9 cursor-pointer"
          >
            <Link to="/auth">Get Started</Link>
          </Button>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="max-w-7xl mx-auto px-6 py-24 md:py-32 grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20 items-center">
        {/* Left — text */}
        <div>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.1] tracking-tight text-white">
            Train <em className="italic">Faster</em>
            <br />
            Close{" "}
            <em className="italic font-extrabold text-orange-400 not-italic">
              Harder
            </em>
            <br />
            Sell Smarter
          </h1>

          <p className="mt-6 text-base md:text-lg text-[#a87c6b] max-w-md leading-relaxed">
            Grow your sales ability.
          </p>

          <form onSubmit={handleJoin} className="mt-10 flex items-center w-full max-w-md rounded-full bg-[#1a0800] border border-[#3d1200] p-1.5 shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your Email"
              className="flex-1 bg-transparent px-4 text-sm text-white placeholder:text-white/30 outline-none border-none"
            />
            <button
              type="submit"
              className="rounded-full bg-orange-400 hover:bg-orange-300 text-[#1a0800] font-bold px-6 h-10 text-xs tracking-widest uppercase transition-colors cursor-pointer whitespace-nowrap"
            >
              Join Access
            </button>
          </form>
        </div>

        {/* Right — visual card (static) */}
        <div>
          <div className="relative rounded-2xl border border-[#3d1200] bg-[#1a0800] p-1 shadow-[0_32px_64px_rgba(0,0,0,0.6),0_0_60px_rgba(249,115,22,0.08)]">
            <div className="relative h-72 md:h-80 rounded-xl overflow-hidden bg-[#0d0200]">
              <div className="absolute inset-0 bg-gradient-to-br from-orange-950/60 via-transparent to-transparent" />
              <div className="absolute top-1/4 left-1/4 h-48 w-48 rounded-full bg-orange-600/20 blur-3xl" />
              <div className="absolute bottom-0 right-0 h-64 w-64 rounded-full bg-orange-500/10 blur-2xl" />

              <svg viewBox="0 0 400 300" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice">
                <defs>
                  <linearGradient id="rg1" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#7c2d12" stopOpacity="0.9" />
                    <stop offset="40%" stopColor="#ea580c" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.6" />
                  </linearGradient>
                  <linearGradient id="rg2" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#9a3412" stopOpacity="0.7" />
                    <stop offset="50%" stopColor="#f97316" stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#fcd34d" stopOpacity="0.5" />
                  </linearGradient>
                  <filter id="glow">
                    <feGaussianBlur stdDeviation="6" result="coloredBlur" />
                    <feMerge>
                      <feMergeNode in="coloredBlur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <path d="M -20 230 C 60 130,160 270,260 150 C 320 90,370 160,430 100" fill="none" stroke="url(#rg1)" strokeWidth="70" strokeLinecap="round" opacity="0.35" filter="url(#glow)" />
                <path d="M -20 210 C 80 110,180 250,290 130 C 350 70,390 150,440 90" fill="none" stroke="url(#rg2)" strokeWidth="38" strokeLinecap="round" opacity="0.75" filter="url(#glow)" />
                <path d="M -10 205 C 90 120,190 255,295 132 C 352 72,392 148,440 88" fill="none" stroke="url(#rg1)" strokeWidth="16" strokeLinecap="round" opacity="0.9" />
                <path d="M 0 202 C 100 125,200 252,298 130 C 353 72,393 146,440 86" fill="none" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" opacity="0.45" />
              </svg>

              {/* Top badge */}
              <div className="absolute top-3 left-3">
                <div className="flex items-center gap-2 rounded-full bg-[#0d0200]/80 backdrop-blur-sm border border-[#3d1200] px-3 py-1.5">
                  <span className="flex items-center justify-center h-4 w-4 rounded-full bg-orange-900/60">
                    <span className="h-1.5 w-1.5 rounded-full bg-orange-400 shadow-[0_0_6px_rgba(249,115,22,0.9)]" />
                  </span>
                  <div>
                    <p className="text-[9px] font-bold tracking-widest text-[#a87c6b] uppercase leading-none">Optimization</p>
                    <p className="text-[9px] text-white tracking-wide leading-none mt-0.5">Kinetic Logic Active</p>
                  </div>
                </div>
              </div>

              {/* Bottom status */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#0d0200] via-[#0d0200]/80 to-transparent pt-10 pb-4 px-4">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-[9px] font-bold tracking-widest text-[#a87c6b] uppercase">Active Kinetic Sync</p>
                    <p className="text-sm font-semibold text-white mt-0.5">Global Distribution</p>
                  </div>
                  <span className="text-2xl font-bold text-orange-400">84%</span>
                </div>
                <div className="mt-2 h-px w-full rounded-full bg-[#3d1200]">
                  <div className="h-full w-[84%] rounded-full bg-gradient-to-r from-orange-700 to-orange-400" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-[#3d1200] py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-col items-center md:items-start gap-1">
            <span className="font-bold text-white tracking-widest uppercase text-sm">Scriptify</span>
            <span className="text-xs text-[#a87c6b]">© 2026 Scriptify. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-6">
            {["Privacy Policy", "Terms of Service", "Contact", "LinkedIn"].map((link) => (
              <a key={link} href="#" className="text-xs text-[#a87c6b] hover:text-white transition-colors">{link}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
