import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Flame,
  Lock,
  Trophy,
  Users,
  Wallet,
} from 'lucide-react';

const API_BASE = 'https://booyarewards-api' + '.onrender.com';

export default function HomePage() {
  const navigate = useNavigate();
  const [liveMatches, setLiveMatches] = useState([]);
  const [loadingMatches, setLoadingMatches] = useState(true);

  const currentUser = (() => {
    try {
      const raw = localStorage.getItem('booyarewards_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  useEffect(() => {
    const loadRealTournaments = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/v1/tournaments`);
        const data = await res.json();
        if (res.ok && Array.isArray(data.tournaments)) {
          const activeOnly = data.tournaments.filter((t) => (t.status || 'ACTIVE') === 'ACTIVE');
          setLiveMatches(activeOnly.slice(0, 3));
        }
      } catch {
        // silent fallback
      } finally {
        setLoadingMatches(false);
      }
    };
    loadRealTournaments();
  }, []);

  return (
    <div className="min-h-screen bg-[#070709] text-white">
      {/* HERO SECTION WITH FULL FREE FIRE STAGE BACKGROUND */}
      <section
        className="relative overflow-hidden border-b border-amber-400/20 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `linear-gradient(to right, rgba(7, 7, 9, 0.92) 30%, rgba(7, 7, 9, 0.68) 70%, rgba(7, 7, 9, 0.88) 100%), url('/ffws-bg.jpg')`,
        }}
      >
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
          {/* Top Mini Navbar for Landing Page */}
          <div className="mb-10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <img
                src="/app-logo.png"
                alt="BOOYAREWARDS"
                className="h-10 w-10 rounded-full border border-amber-400/60 object-cover shadow-[0_0_15px_rgba(250,204,21,0.4)]"
              />
              <div>
                <span className="font-gaming text-lg tracking-wider text-white sm:text-xl">
                  BOOYA<span className="text-amber-400">REWARDS</span> 🔥
                </span>
                <p className="text-[10px] font-bold tracking-widest text-amber-300">
                  OFFICIAL FREE FIRE ESPORTS ARENA
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate(currentUser ? '/tournaments' : '/auth')}
              className="rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-black text-black shadow-[0_0_20px_rgba(250,204,21,0.4)] transition hover:bg-amber-300 active:scale-95 sm:px-5"
            >
              {currentUser ? 'ENTER ARENA ⚔️' : '⚡ LOGIN / SIGN UP'}
            </button>
          </div>

          <div className="grid items-center gap-8 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/15 px-3.5 py-1 text-[11px] font-black text-amber-300 backdrop-blur-md">
                <Flame className="h-3.5 w-3.5 text-amber-400" />
                INDIA'S TRUSTED DAILY CUSTOM ROOM ARENA
              </div>

              <h1 className="font-gaming mt-4 text-4xl leading-tight text-white sm:text-6xl">
                PLAY! 💥
                <br />
                <span className="text-amber-400">COMPETE & WIN</span> ⚔️
                <br />
                DIRECT UPI PAYOUT 💰
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
                Sirf <strong className="text-amber-300">₹5 se ₹25</strong> ke pocket-friendly entry tiers mein verified Free Fire custom lobbies join karein! Match se{' '}
                <strong className="text-white">15 minute pehle Auto Room ID & Password</strong> unlock hoga, aur match jeetne par seedha aapke{' '}
                <strong className="text-emerald-400">UPI ID / QR Code</strong> par instant prize payout milega!
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3.5">
                <button
                  onClick={() => navigate(currentUser ? '/tournaments' : '/auth')}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 px-6 py-3.5 text-xs font-black text-black shadow-[0_0_25px_rgba(250,204,21,0.45)] transition hover:brightness-110 active:scale-95 sm:text-sm"
                >
                  {currentUser ? 'JOIN LIVE TOURNAMENTS NOW' : 'CREATE FREE ACCOUNT & PLAY'}
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  onClick={() => navigate('/tournaments')}
                  className="rounded-xl border border-white/20 bg-black/50 px-5 py-3.5 text-xs font-bold text-white backdrop-blur-md transition hover:border-amber-400/60"
                >
                  VIEW LIVE LOBBIES ⚔️
                </button>
              </div>

              {/* Real Trust Badges */}
              <div className="mt-8 grid grid-cols-3 gap-3 border-t border-white/15 pt-6 sm:max-w-lg">
                <div>
                  <p className="font-gaming text-xl text-amber-400 sm:text-2xl">₹5 – ₹25</p>
                  <p className="text-[10px] font-bold text-slate-300">LOW ENTRY TIERS</p>
                </div>
                <div>
                  <p className="font-gaming text-xl text-emerald-400 sm:text-2xl">15 MIN</p>
                  <p className="text-[10px] font-bold text-slate-300">AUTO ROOM UNLOCK</p>
                </div>
                <div>
                  <p className="font-gaming text-xl text-amber-300 sm:text-2xl">100% UPI</p>
                  <p className="text-[10px] font-bold text-slate-300">VERIFIED PAYOUTS</p>
                </div>
              </div>
            </div>

            {/* Right Featured Arena Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-amber-400/40 bg-[#0c0c10]/90 p-5 shadow-[0_0_40px_rgba(0,0,0,0.8)] backdrop-blur-md sm:p-6">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/20 px-3 py-1 text-[10px] font-black text-red-400">
                    <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                    LIVE ESPORTS ARENA
                  </span>
                  <span className="text-[11px] font-bold text-amber-300">FREE FIRE • CUSTOM ROOMS</span>
                </div>

                <h3 className="font-gaming mt-3 text-xl text-white">
                  5 THRILLING BATTLE MODES 🏆
                </h3>

                <div className="mt-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#14141a] p-3">
                    <span className="font-bold text-white">🛡️ Last Zone Survival</span>
                    <span className="rounded bg-amber-400/15 px-2 py-0.5 text-[10px] font-black text-amber-300">
                      ZERO KILL / HEAL
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#14141a] p-3">
                    <span className="font-bold text-white">🎯 Per Kill Mode</span>
                    <span className="rounded bg-emerald-400/15 px-2 py-0.5 text-[10px] font-black text-emerald-300">
                      KILL & EARN CASH
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#14141a] p-3">
                    <span className="font-bold text-white">🥊 Special Challenges</span>
                    <span className="rounded bg-amber-400/15 px-2 py-0.5 text-[10px] font-black text-amber-300">
                      FIST / AWM / ONETAP
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#14141a] p-3">
                    <span className="font-bold text-white">⚡ 6v6 Maha Tandav</span>
                    <span className="rounded bg-amber-400/15 px-2 py-0.5 text-[10px] font-black text-amber-300">
                      SQUAD SHOWDOWN
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => navigate(currentUser ? '/tournaments' : '/auth')}
                  className="mt-5 w-full rounded-xl bg-amber-400 py-3 text-xs font-black text-black shadow hover:bg-amber-300 active:scale-95"
                >
                  {currentUser ? 'ENTER TOURNAMENT ARENA →' : 'LOGIN TO JOIN MATCH →'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* REAL LIVE TOURNAMENTS SECTION */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-black tracking-widest text-amber-400">
              REAL-TIME ARENA LOBBIES 🔥
            </p>
            <h2 className="font-gaming mt-1 text-2xl text-white sm:text-3xl">
              LIVE & UPCOMING TOURNAMENTS
            </h2>
          </div>
          <button
            onClick={() => navigate('/tournaments')}
            className="text-xs font-black text-amber-400 hover:underline"
          >
            VIEW ALL MATCHES & JOIN →
          </button>
        </div>

        {loadingMatches ? (
          <div className="mt-6 rounded-2xl border border-white/10 bg-[#111115] p-8 text-center text-xs text-slate-400">
            Loading live matches from Arena...
          </div>
        ) : liveMatches.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-amber-400/30 bg-[#111115] p-8 text-center">
            <Trophy className="mx-auto h-9 w-9 text-amber-400" />
            <h3 className="font-gaming mt-3 text-xl text-white">
              DAILY CUSTOM ROOMS STARTING SOON! 🔥
            </h3>
            <p className="mx-auto mt-1 max-w-md text-xs text-slate-300">
              Apna Free Fire profile aur UPI ID abhi register karke ready rakhein—jaise hi naya match host hoga, turant slot book karein!
            </p>
            <button
              onClick={() => navigate(currentUser ? '/tournaments' : '/auth')}
              className="mt-4 rounded-xl bg-amber-400 px-6 py-2.5 text-xs font-black text-black hover:bg-amber-300"
            >
              {currentUser ? 'GO TO ARENA ⚔️' : 'REGISTER YOUR PLAYER ID NOW →'}
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {liveMatches.map((t) => {
              const joinedCount = (t.joinedPlayers || []).length;
              const displayPrize = String(t.winningReward || '').includes('Pool (UPI Payout)')
                ? 'AS PER POSTER DETAILS 🏆'
                : t.winningReward || 'AS PER POSTER DETAILS 🏆';

              return (
                <div
                  key={t.id}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111115] p-4 shadow-lg"
                >
                  <div>
                    {t.thumbnail && (
                      <div className="mb-3 overflow-hidden rounded-xl border border-white/10">
                        <img
                          src={t.thumbnail}
                          alt={t.title}
                          className="h-40 w-full object-cover"
                        />
                      </div>
                    )}

                    <div className="flex items-center justify-between text-[10px] font-bold">
                      <span className="rounded bg-amber-400/15 px-2 py-0.5 text-amber-300">
                        {t.game?.toUpperCase()} • {t.mode}
                      </span>
                      <span className="text-emerald-400">● OPEN</span>
                    </div>

                    <h3 className="font-gaming mt-2 text-lg text-white">{t.title}</h3>
                    {t.startsIn && (
                      <p className="mt-0.5 text-[11px] text-slate-400">📅 {t.startsIn}</p>
                    )}

                    <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-[#070709] p-2.5 text-xs">
                      <div>
                        <p className="text-[10px] text-slate-400">ENTRY FEE</p>
                        <p className="font-gaming text-sm text-emerald-400">{t.entryFee}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400">PLAYERS JOINED</p>
                        <p className="font-gaming text-sm text-amber-300">
                          {joinedCount} / {t.maxSlots || 48}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                    <div>
                      <p className="text-[9px] text-slate-400">REWARD</p>
                      <p className="font-gaming text-xs text-amber-300">{displayPrize}</p>
                    </div>
                    <button
                      onClick={() => navigate(currentUser ? '/tournaments' : '/auth')}
                      className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-black hover:bg-amber-300"
                    >
                      {currentUser ? 'JOIN MATCH ⚔️' : 'LOGIN TO PLAY ⚔️'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* WHY PLAYERS CHOOSE BOOYAREWARDS */}
      <section className="border-t border-white/10 bg-[#0a0a0d] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-[#111115] p-5">
              <Users className="h-6 w-6 text-amber-400" />
              <h3 className="font-gaming mt-3 text-base text-white">
                LIVE JOINED PLAYERS LIST
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                Har tournament mein dekhein ki kaun-kaun se players ne join kiya hai aur kisi bhi player ke profile par tap karke unka Free Fire stats & Instagram dekhein.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#111115] p-5">
              <Lock className="h-6 w-6 text-amber-400" />
              <h3 className="font-gaming mt-3 text-base text-white">
                15-MIN AUTO ROOM PASSWORD
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                Room ID & Password leak hone ka koi darr nahi! Match shuru hone se theek 15 minute pehle sirf joined players ke screen par password auto-unlock hota hai.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#111115] p-5">
              <Wallet className="h-6 w-6 text-emerald-400" />
              <h3 className="font-gaming mt-3 text-base text-white">
                DIRECT UPI & QR PRIZE PAYOUT
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                Apne profile mein apni UPI ID ya QR code save karein—match khatam hote hi BOOYAREWARDS team seedha aapke UPI par winning prize bhejti hai.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
