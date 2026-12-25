import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronRight,
  Crosshair,
  FileText,
  Flame,
  ShieldCheck,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import MindMapModal from '../components/MindMapModal';

const sampleShowcaseTournaments = [
  {
    id: 1,
    title: 'BERMUDA SURVIVAL CLASH ⚡',
    game: 'Free Fire',
    format: 'Normal Survival • Squad ⚔️',
    entryFee: '₹50',
    prizePool: '₹1,900 Pool 💰',
    startsIn: '01h 45m',
    status: 'FILLING FAST 🔥',
  },
  {
    id: 2,
    title: 'LAST ZONE PROTOCOL 🎯',
    game: 'Free Fire',
    format: 'Last Zone Survival • Solo 👑',
    entryFee: '₹30',
    prizePool: '₹1,100 Pool 💰',
    startsIn: '00h 40m',
    status: 'LIVE SOON ⏳',
  },
  {
    id: 3,
    title: 'BGMI ERANGEL SHOWDOWN 💥',
    game: 'BGMI',
    format: 'Normal Survival • Duo 🛡️',
    entryFee: '₹80',
    prizePool: '₹1,500 Pool 💰',
    startsIn: '03h 15m',
    status: 'OPEN 🟢',
  },
];

const recentWinnersProof = [
  { rank: '🥇 1st Place', player: 'SHADOW_FF', uid: '194827361', amount: '₹1,000', ref: 'UPI***8492' },
  { rank: '🥈 2nd Place', player: 'VIPER_X', uid: '284719204', amount: '₹600', ref: 'UPI***3104' },
  { rank: '🥉 3rd Place', player: 'REAPER_99', uid: '481920311', amount: '₹300', ref: 'UPI***9921' },
];

export default function HomePage() {
  const [guideOpen, setGuideOpen] = useState(false);
  const [guideTab, setGuideTab] = useState('page1');
  const [secondsLeft, setSecondsLeft] = useState(1800);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 1800));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (sec) => {
    const hrs = String(Math.floor(sec / 3600)).padStart(2, '0');
    const mins = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
    const secs = String(sec % 60).padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
  };

  const openGuide = (tab) => {
    setGuideTab(tab);
    setGuideOpen(true);
  };

  return (
    <div className="bg-[#050814] text-white">
      {/* NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-amber-500/25 bg-[#050814]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/50 bg-gradient-to-br from-amber-500/25 to-amber-500/15 shadow-[0_0_20px_rgba(250,204,21,0.4)]">
              <Trophy className="h-5 w-5 text-amber-400" />
            </div>
            <div>
              <div className="font-gaming text-2xl tracking-wider text-white">
                BOOYA<span className="text-amber-400">REWARDS</span> 🔥
              </div>
              <p className="text-[9px] font-bold tracking-[0.24em] text-amber-300">
                OFFICIAL ESPORTS ARENA ⚔️
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              onClick={() => openGuide('page1')}
              className="hidden items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs font-bold text-amber-300 transition hover:bg-amber-500/20 sm:inline-flex"
            >
              <FileText className="h-4 w-4" />
              📜 GUIDE & PDF
            </button>
            <Link
              to="/auth"
              className="rounded-xl border border-amber-400/60 bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 px-5 py-2.5 text-xs font-black tracking-wider text-black shadow-[0_0_25px_rgba(255,107,0,0.45)] transition hover:scale-105 hover:brightness-110"
            >
              ⚡ LOGIN / SIGN UP
            </Link>
          </div>
        </div>
      </header>

      {/* DYNAMIC FREE FIRE HERO SECTION WITH WALLPAPER */}
      <section className="bg-ff-hero relative border-b border-amber-500/20 px-4 pb-20 pt-14 sm:px-6 lg:px-8 lg:pt-24">
        <div className="mx-auto max-w-7xl">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-400/50 bg-amber-500/20 px-4 py-1.5 text-xs font-black tracking-[0.18em] text-amber-300 shadow-[0_0_20px_rgba(250,204,21,0.3)]">
                <Flame className="h-4 w-4 text-orange-400 animate-pulse" />
                INDIA&apos;S #1 DAILY TOURNAMENT ARENA 🔥
              </div>

              {/* Aggressive Anime Style Heading */}
              <h1 className="leading-[0.98]">
                <span className="font-anime block text-6xl text-amber-300 drop-shadow-[0_0_35px_rgba(255,209,102,0.6)] sm:text-8xl">
                  PLAY! 💥
                </span>
                <span className="font-gaming mt-1 block text-5xl font-black text-amber-400 drop-shadow-[0_0_30px_rgba(250,204,21,0.5)] sm:text-7xl">
                  COMPETE & WIN ⚔️
                </span>
                <span className="font-gaming mt-1 block text-4xl font-black text-white sm:text-6xl">
                  DIRECT UPI PAYOUT 💰
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-sm font-medium leading-relaxed text-slate-200 sm:text-base drop-shadow">
                Drop into verified <span className="font-bold text-amber-300">Free Fire</span> &{' '}
                <span className="font-bold text-amber-300">BGMI</span> custom lobbies! 🎯 15-minute
                auto password unlock, zero fraud, aur har tournament ke baad shopping-style public
                payout receipt! 🏆
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/auth"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-500 px-7 py-4 text-xs font-black tracking-[0.16em] text-black shadow-[0_0_35px_rgba(250,204,21,0.5)] transition hover:scale-105 hover:brightness-110"
                >
                  🚀 ENTER ARENA NOW
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <button
                  onClick={() => openGuide('page1')}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-black/40 px-6 py-4 text-xs font-bold tracking-[0.14em] text-white backdrop-blur-md transition hover:border-amber-400/60 hover:bg-black/60"
                >
                  📖 HOW IT WORKS
                  <ChevronRight className="h-4 w-4 text-amber-400" />
                </button>
              </div>

              <div className="mt-10 grid max-w-lg grid-cols-3 gap-4 rounded-2xl border border-white/10 bg-black/50 p-4 backdrop-blur-md">
                <div>
                  <p className="font-gaming text-2xl text-amber-300 sm:text-3xl">48K+ 👥</p>
                  <p className="text-[10px] font-bold text-slate-300">PLAYERS JOINED</p>
                </div>
                <div>
                  <p className="font-gaming text-2xl text-amber-300 sm:text-3xl">1,200+ 🏆</p>
                  <p className="text-[10px] font-bold text-slate-300">MATCHES HOSTED</p>
                </div>
                <div>
                  <p className="font-gaming text-2xl text-emerald-400 sm:text-3xl">100% ⚡</p>
                  <p className="text-[10px] font-bold text-slate-300">VERIFIED UPI</p>
                </div>
              </div>
            </div>

            {/* Right Side Featured Match Card */}
            <div className="lg:col-span-5">
              <div className="clip-esports bg-gradient-to-br from-amber-400/80 via-amber-400/60 to-orange-500/80 p-[2px] shadow-[0_0_60px_rgba(250,204,21,0.35)]">
                <div className="clip-esports relative overflow-hidden bg-gradient-to-br from-[#0c1224] via-[#070b16] to-[#04060c] p-6 sm:p-7">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/40 bg-red-500/20 px-3 py-1 text-[11px] font-black text-red-300">
                      <span className="h-2 w-2 animate-ping rounded-full bg-red-400" />
                      LIVE ARENA 🔥
                    </span>
                    <span className="text-[11px] font-bold text-amber-300">
                      FREE FIRE // SQUAD ⚔️
                    </span>
                  </div>

                  <div className="mt-5 flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/15">
                      <Trophy className="h-6 w-6 text-amber-300" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-amber-400 tracking-wider">FEATURED LOBBY</p>
                      <h2 className="font-gaming text-xl text-white sm:text-2xl">
                        BERMUDA SURVIVAL CLASH ⚡
                      </h2>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3 border-y border-white/10 py-3 text-xs">
                    <div>
                      <p className="text-slate-400">Mode</p>
                      <p className="font-bold text-white">Squad (4v4) 🛡️</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Entry Fee</p>
                      <p className="font-bold text-emerald-400">₹50 / Player 💳</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Auto Password</p>
                      <p className="font-bold text-amber-300">In 15 Min 🔐</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Winning Pool</p>
                      <p className="font-bold text-amber-300">₹1,900 Pool 💰</p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] text-slate-400">COUNTDOWN: </span>
                      <span className="font-gaming text-lg text-amber-300">
                        {formatTimer(secondsLeft)} ⏳
                      </span>
                    </div>
                    <Link
                      to="/auth"
                      className="rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 px-4 py-2 text-xs font-black text-black transition hover:brightness-110"
                    >
                      JOIN NOW 🚀
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SHOWCASE TOURNAMENTS */}
      <section className="bg-arena-hud border-b border-amber-500/20 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="text-xs font-black tracking-[0.2em] text-amber-400">ACTIVE BATTLES 🎮</p>
              <h2 className="font-gaming mt-1 text-3xl text-white sm:text-4xl">
                UPCOMING TOURNAMENTS 🔥
              </h2>
            </div>
            <Link
              to="/auth"
              className="inline-flex items-center gap-1 text-xs font-bold text-amber-300 hover:underline"
            >
              VIEW ALL & JOIN
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {sampleShowcaseTournaments.map((t) => (
              <div
                key={t.id}
                className="flex flex-col justify-between rounded-2xl border border-amber-500/30 bg-[#0A0F1E] p-5 shadow-lg transition hover:border-amber-400 hover:shadow-[0_0_30px_rgba(250,204,21,0.2)]"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="rounded bg-amber-500/20 px-2.5 py-1 text-amber-300">
                      {t.game.toUpperCase()}
                    </span>
                    <span className="text-emerald-400 font-bold">{t.status}</span>
                  </div>

                  <h3 className="font-gaming mt-4 text-xl text-white">{t.title}</h3>
                  <p className="mt-1 text-xs text-slate-400">{t.format}</p>

                  <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-[#050814] p-3 text-xs">
                    <div>
                      <p className="text-[10px] text-slate-400">ENTRY FEE</p>
                      <p className="font-gaming text-base text-white">{t.entryFee}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">STARTS</p>
                      <p className="font-gaming text-base text-amber-300">{t.startsIn}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                  <div>
                    <p className="text-[10px] text-slate-400">PRIZE</p>
                    <p className="font-gaming text-lg text-amber-300">{t.prizePool}</p>
                  </div>
                  <Link
                    to="/auth"
                    className="rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 px-5 py-2.5 text-xs font-black text-black transition hover:brightness-110"
                  >
                    LOGIN TO PLAY ⚔️
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 100% TRANSPARENT PUBLIC PROOF */}
      <section className="py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs font-black text-emerald-400">
                <ShieldCheck className="h-4 w-4" />
                100% PROOF GUARANTEE 🛡️
              </div>
              <h2 className="font-gaming mt-3 text-3xl text-white sm:text-4xl">
                SHOPPING-STYLE ORDER TRACKING RECEIPT 🧾
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-300">
                Zero cheating! Match khatam hone ke baad public ledger par proof aata hai: kis player ne kitni entry di, total kitna jama hua, aur kis winner ko UPI gaya! 💸
              </p>

              <div className="mt-6">
                <button
                  onClick={() => openGuide('proof')}
                  className="inline-flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500/15 px-6 py-3.5 text-xs font-black text-amber-300 transition hover:bg-amber-500/25"
                >
                  <Sparkles className="h-4 w-4" />
                  VIEW PAYOUT PROOF 📜
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-emerald-500/40 bg-[#0A0F1E] p-6 shadow-[0_0_40px_rgba(16,185,129,0.15)]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                  <div>
                    <p className="text-[10px] font-black text-emerald-400">
                      SETTLED TOURNAMENT • #BR-1042
                    </p>
                    <h3 className="font-gaming text-xl text-white">
                      BERMUDA SURVIVAL CLASH ⚡
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    PAID VIA UPI ✓
                  </span>
                </div>

                <div className="mt-5 divide-y divide-white/10 rounded-xl border border-white/10 bg-[#050814]">
                  {recentWinnersProof.map((w) => (
                    <div
                      key={w.rank}
                      className="flex items-center justify-between px-4 py-3.5 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <Award className="h-4 w-4 text-amber-300" />
                        <div>
                          <p className="font-bold text-white">
                            {w.rank} — {w.player}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            UID: {w.uid} • Ref: {w.ref}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-gaming text-base text-amber-300">{w.amount}</p>
                        <span className="text-[10px] font-black text-emerald-400">SUCCESS ✓</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-amber-500/20 bg-[#03050c] py-8 text-center text-xs text-slate-500">
        <p>© {new Date().getFullYear()} BOOYAREWARDS. Official Skill Esports Tournament Platform. 🔥</p>
      </footer>

      <MindMapModal
        isOpen={guideOpen}
        onClose={() => setGuideOpen(false)}
        defaultTab={guideTab}
      />
    </div>
  );
}
