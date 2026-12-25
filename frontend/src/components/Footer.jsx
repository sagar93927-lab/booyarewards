import { Link } from 'react-router-dom';
import { Trophy, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#07070A]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2.5">
              <Trophy className="h-5 w-5 text-[#FF6B00]" />
              <span className="font-display text-xl font-bold tracking-wider">
                BOOYA<span className="text-[#FF6B00]">REWARDS</span>
              </span>
            </div>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-slate-400">
              A skill-based competitive gaming ecosystem. Play tournaments, climb the XP
              leaderboards, unlock achievements, and earn Virtual Reward Points (VRP).
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-xs font-semibold tracking-wider text-slate-400">
            <Link to="/tournaments" className="hover:text-[#FF6B00]">TOURNAMENTS</Link>
            <Link to="/games" className="hover:text-[#FF6B00]">GAMES</Link>
            <Link to="/leaderboards" className="hover:text-[#FF6B00]">LEADERBOARDS</Link>
            <Link to="/dashboard" className="hover:text-[#FF6B00]">DASHBOARD</Link>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-[11px] text-slate-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} BOOYAREWARDS. All rights reserved.</p>
          <p className="flex items-center gap-1.5 text-slate-400">
            <ShieldCheck className="h-4 w-4 text-[#F59E0B]" />
            Free-to-join skill platform • Virtual Reward Points (VRP) only — no real-money betting.
          </p>
        </div>
      </div>
    </footer>
  );
}
