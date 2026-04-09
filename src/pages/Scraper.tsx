import { Link } from "react-router-dom";

export default function Scraper() {
  return (
    <div className="min-h-screen bg-[#0d0200] font-[--font-display] text-[#f5e6d3] flex flex-col items-center justify-center gap-4">
      <h1 className="text-4xl font-bold text-white">Scraper</h1>
      <p className="text-[#a87c6b] text-sm">Coming soon.</p>
      <Link to="/app" className="text-xs text-orange-400 hover:text-orange-300 transition-colors">← Back to Scripts</Link>
    </div>
  );
}
