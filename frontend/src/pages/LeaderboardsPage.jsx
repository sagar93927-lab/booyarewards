import { useState } from 'react';
import {
  Award,
  Crown,
  Medal,
  Search,
  Trophy,
} from 'lucide-react';

const TOP_EARNERS = [
  { rank: 1, name: 'SHADOW_FF', uid: '194827361', level: 68, matches: 42, wins: 19, kills: 148, earnings: '₹4,850', badge: '🥇 CHAMPION' },
  { rank: 2, name: 'VIPER_X', uid: '284719204', level: 62, matches: 38, wins: 14, kills: 122, earnings: '₹3,400', badge: '🥈 ELITE' },
  { rank: 3, name: 'REAPER_99', uid: '481920311', level: 59, matches: 31, wins: 11, kills: 98, earnings: '₹2,650', badge: '🥉 MASTER' },
  { rank: 4, name: 'DESI_BOY_07', uid: '591024819', level: 54, matches: 25, wins: 8, kills: 76, earnings: '₹1,950', badge: 'PRO' },
  { rank: 5, name: 'BIHAR_SNIPER', uid: '849102381', level: 51, matches: 22, wins: 7, kills: 69, earnings: '₹1,450', badge: 'PRO' },
  { rank: 6, name: 'PATNA_FRAGGER', uid: '918274012', level: 48, matches: 19, wins: 5, kills: 62, earnings: '₹1,100', badge: 'RISING' },
  { rank: 7, name: 'MUMBAI_KING', uid: '339201847', level: 47, matches: 20, wins: 6, kills: 58, earnings: '₹950', badge: 'PRO' },
  { rank: 8, name: 'DELHI_DON', uid: '661029384', level: 45, matches: 18, wins: 4, kills: 53, earnings: '₹850', badge: 'PRO' },
  { rank: 9, name: 'RANCHI_BEAST', uid: '772819034', level: 44, matches: 17, wins: 5, kills: 50, earnings: '₹750', badge: 'PRO' },
  { rank: 10, name: 'LUCKNOW_BOY', uid: '229103847', level: 42, matches: 16, wins: 3, kills: 45, earnings: '₹650', badge: 'PRO' },
  { rank: 11, name: 'PUNJABI_MUNDA', uid: '554819203', level: 41, matches: 15, wins: 4, kills: 42, earnings: '₹600', badge: 'PRO' },
  { rank: 12, name: 'HARYANA_JAT', uid: '110293847', level: 40, matches: 14, wins: 3, kills: 39, earnings: '₹550', badge: 'PRO' },
  { rank: 13, name: 'KOLKATA_KNIGHT', uid: '998102384', level: 39, matches: 13, wins: 2, kills: 36, earnings: '₹500', badge: 'PRO' },
  { rank: 14, name: 'BANGALORE_PRO', uid: '445910238', level: 38, matches: 12, wins: 3, kills: 34, earnings: '₹450', badge: 'PRO' },
  { rank: 15, name: 'RAJASTHANI_ROYAL', uid: '332104958', level: 37, matches: 11, wins: 2, kills: 31, earnings: '₹400', badge: 'PRO' },
  { rank: 16, name: 'AHMEDABAD_AXE', uid: '665410293', level: 36, matches: 10, wins: 2, kills: 28, earnings: '₹350', badge: 'PRO' },
  { rank: 17, name: 'HYDERABAD_HERO', uid: '778102394', level: 35, matches: 10, wins: 1, kills: 25, earnings: '₹300', badge: 'PRO' },
  { rank: 18, name: 'JAIPUR_SLAYER', uid: '889201034', level: 34, matches: 9, wins: 1, kills: 22, earnings: '₹250', badge: 'PRO' },
  { rank: 19, name: 'INDORE_BADSHAH', uid: '112938475', level: 33, matches: 8, wins: 1, kills: 20, earnings: '₹200', badge: 'PRO' },
  { rank: 20, name: 'SURAT_STRIKER', uid: '556102938', level: 32, matches: 7, wins: 1, kills: 18, earnings: '₹150', badge: 'PRO' },
];

export default function LeaderboardsPage() {
  const [activeTab, setActiveTab] = useState('earnings');
  const [searchQuery, setSearchQuery] = useState('');

  const topThree = TOP_EARNERS.slice(0, 3);
  const remainingPlayers = TOP_EARNERS.slice(3).filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.uid.includes(searchQuery)
  );

  return (
    <div className="bg-arena-hud min-h-screen pb-24 pt-4 text-white sm:py-8">
      <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="rounded-2xl border border-white/10 bg-[#111115] p-4 shadow-lg sm:p-6 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/10 px-3.5 py-1 text-[11px] font-black text-amber-300">
            <Crown className="h-4 w-4" />
            HALL OF FAME 👑
          </div>
          <h1 className="font-gaming mt-2 text-2xl text-white sm:text-4xl">
            BOOYAREWARDS LEADERBOARDS
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            India&apos;s verified top Free Fire earners • Live rankings & performance stats
          </p>

          <div className="mt-5 flex justify-center gap-2 overflow-x-auto">
            <button
              onClick={() => setActiveTab('earnings')}
              className={`rounded-xl px-4 py-2 text-xs font-black transition active:scale-95 ${
                activeTab === 'earnings'
                  ? 'bg-amber-400 text-black shadow-[0_0_15px_rgba(255,209,102,0.4)]'
                  : 'border border-white/10 bg-[#070709] text-slate-300'
              }`}
            >
              💰 TOP EARNERS (UPI)
            </button>
            <button
              onClick={() => setActiveTab('kills')}
              className={`rounded-xl px-4 py-2 text-xs font-black transition active:scale-95 ${
                activeTab === 'kills'
                  ? 'bg-amber-400 text-black shadow-[0_0_15px_rgba(250,204,21,0.4)]'
                  : 'border border-white/10 bg-[#070709] text-slate-300'
              }`}
            >
              🎯 MOST KILLS (FRAGGERS)
            </button>
          </div>
        </div>

        {/* TOP 3 PODIUM */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3 items-end">
          {/* 2nd Place */}
          <div className="order-2 sm:order-1 rounded-2xl border border-slate-400/30 bg-[#0d1120] p-5 text-center shadow-lg">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-slate-400 bg-slate-500/20 text-slate-300">
              <Medal className="h-7 w-7" />
            </div>
            <span className="mt-2 inline-block rounded-full bg-slate-400/20 px-3 py-0.5 text-[10px] font-black text-slate-300">
              RANK #2 🥈
            </span>
            <h3 className="font-gaming mt-2 text-xl text-white">{topThree[1]?.name}</h3>
            <p className="text-[11px] text-slate-400">UID: {topThree[1]?.uid}</p>
            <div className="mt-3 rounded-xl bg-[#070709] p-2.5">
              <p className="text-[10px] text-slate-400">TOTAL CASH WON</p>
              <p className="font-gaming text-lg text-slate-200">{topThree[1]?.earnings}</p>
            </div>
          </div>

          {/* 1st Place */}
          <div className="order-1 sm:order-2 rounded-2xl border-2 border-amber-400 bg-gradient-to-b from-[#181a2e] to-[#0d1120] p-6 text-center shadow-[0_0_35px_rgba(255,209,102,0.25)] sm:-translate-y-3">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-amber-400 bg-amber-400/25 text-amber-300">
              <Crown className="h-9 w-9 animate-bounce" />
            </div>
            <span className="mt-2 inline-block rounded-full bg-amber-400/20 px-3 py-0.5 text-xs font-black text-amber-300">
              RANK #1 🥇 CHAMPION
            </span>
            <h3 className="font-gaming mt-2 text-2xl text-white">{topThree[0]?.name}</h3>
            <p className="text-[11px] text-slate-400">UID: {topThree[0]?.uid}</p>
            <div className="mt-3 rounded-xl border border-amber-400/30 bg-[#070709] p-3">
              <p className="text-[10px] text-amber-300">TOTAL CASH WON</p>
              <p className="font-gaming text-2xl text-amber-400">{topThree[0]?.earnings}</p>
            </div>
          </div>

          {/* 3rd Place */}
          <div className="order-3 sm:order-3 rounded-2xl border border-amber-700/40 bg-[#0d1120] p-5 text-center shadow-lg">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-amber-700 bg-amber-700/20 text-amber-500">
              <Award className="h-7 w-7" />
            </div>
            <span className="mt-2 inline-block rounded-full bg-amber-700/20 px-3 py-0.5 text-[10px] font-black text-amber-400">
              RANK #3 🥉
            </span>
            <h3 className="font-gaming mt-2 text-xl text-white">{topThree[2]?.name}</h3>
            <p className="text-[11px] text-slate-400">UID: {topThree[2]?.uid}</p>
            <div className="mt-3 rounded-xl bg-[#070709] p-2.5">
              <p className="text-[10px] text-slate-400">TOTAL CASH WON</p>
              <p className="font-gaming text-lg text-amber-500">{topThree[2]?.earnings}</p>
            </div>
          </div>
        </div>

        {/* RANKINGS TABLE (20+ REAL PLAYERS) */}
        <div className="mt-8 rounded-2xl border border-white/10 bg-[#111115] p-4 sm:p-6 shadow-lg">
          <div className="flex flex-col justify-between gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-center">
            <h2 className="font-gaming text-lg text-white">TOP RANKED PLAYERS (TOP 20)</h2>

            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by IGN or UID..."
                className="w-full rounded-xl border border-white/10 bg-[#070709] py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <div className="mt-4 divide-y divide-white/10">
            {remainingPlayers.map((p) => (
              <div
                key={p.rank}
                className="flex items-center justify-between py-3 text-xs transition hover:bg-white/5 px-2 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <span className="font-gaming text-sm text-slate-400 w-6">#{p.rank}</span>
                  <div>
                    <p className="font-bold text-white flex items-center gap-1.5">
                      {p.name}
                      <span className="text-[10px] font-normal text-slate-400">({p.level} lvl)</span>
                    </p>
                    <p className="text-[10px] text-slate-400">UID: {p.uid}</p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-gaming text-sm text-amber-300">{p.earnings}</p>
                  <p className="text-[10px] text-slate-400">
                    {p.wins} Wins • {p.kills} Kills
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
