import { useState, useEffect } from 'react';
import { useLocation, Link, NavLink } from 'react-router-dom';
import {
  Trophy,
  User,
  Crosshair, Trophy as RankTrophy, MessageSquare,
  HelpCircle,
} from 'lucide-react';

const SB_URL = 'https://mpunhsycpsawxgznwnjh.supabase.co';
const SB_KEY = 'sb_publishable_xLAI-ML8s3YTs6VgI3tL9A_C6YOFHmc';

export default function Navbar() {
  const location = useLocation();
  const [isQuerySolver, setIsQuerySolver] = useState(false);
  const [hasUnreadDm, setHasUnreadDm] = useState(false);

  const savedUser = (() => {
    try {
      const raw = localStorage.getItem('booyarewards_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  const isDeveloper = () => {
    if (!savedUser) return false;
    const devUsernames = ['admin', 'sagar', 'sagar_ff', 'sagar kumar', 'ₜᵍʳgtk_모✓'];
    const devEmails = ['sagar93927@gmail.com', 'admin@booyarewards.in'];
    return (
      devUsernames.includes(savedUser.username?.toLowerCase()) ||
      devEmails.includes(savedUser.email?.toLowerCase())
    );
  };

  useEffect(() => {
    if (!savedUser) {
      setIsQuerySolver(false);
      setHasUnreadDm(false);
      return;
    }

    if (isDeveloper()) {
      setIsQuerySolver(true);
    } else {
      fetch(`${SB_URL}/rest/v1/team_roles?select=*&username=ilike.${encodeURIComponent(savedUser.username)}`, {
        headers: {
          apikey: SB_KEY,
          Authorization: `Bearer ${SB_KEY}`,
        },
      })
        .then((r) => r.json())
        .then((rows) => {
          setIsQuerySolver(Boolean(Array.isArray(rows) && rows[0]?.canSolveQueries));
        })
        .catch(() => {});
    }

    fetch(`${SB_URL}/rest/v1/queries_dm?select=id,senderRole,isReadByUser&username=eq.${encodeURIComponent(savedUser.username)}`, {
      headers: {
        apikey: SB_KEY,
        Authorization: `Bearer ${SB_KEY}`,
      },
    })
      .then((r) => r.json())
      .then((msgs) => {
        if (Array.isArray(msgs) && msgs.some((m) => m.senderRole === 'solver' && !m.isReadByUser)) {
          setHasUnreadDm(true);
        } else {
          setHasUnreadDm(false);
        }
      })
      .catch(() => {});
  }, [savedUser?.username, location.pathname]);

  if (location.pathname === '/' || location.pathname === '/auth') {
    return null;
  }

  const bonusBalance = Number(savedUser?.bonusBalance || 0);

  const supportTabLabel = isQuerySolver ? 'QUERIES 💬' : 'DOUBT 💬';
  const mobileSupportLabel = isQuerySolver ? 'Queries' : 'Doubt';

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#070709]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-3.5 py-3 sm:px-6 lg:px-8">
          <Link to="/tournaments" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/50 bg-amber-500/20 shadow-[0_0_15px_rgba(250,204,21,0.4)]">
              <img src="/app-logo.png" alt="Logo" className="h-7 w-7 rounded-full object-cover" />
            </div>
            <div>
              <span className="font-gaming text-base tracking-wider text-white sm:text-xl">
                BOOYA<span className="text-amber-400">REWARDS</span>
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 md:flex text-xs font-bold">
            <NavLink
              to="/tournaments"
              className={({ isActive }) =>
                isActive ? 'text-amber-400' : 'text-slate-300 hover:text-white'
              }
            >
              ARENA ⚔️
            </NavLink>
            <NavLink
              to="/community"
              className={({ isActive }) =>
                isActive ? 'text-amber-400' : 'text-slate-300 hover:text-white'
              }
            >
              COMMUNITY 📢
            </NavLink>
            <NavLink
              to="/queries"
              className={({ isActive }) =>
                isActive ? 'text-amber-400' : 'text-slate-300 hover:text-white'
              }
            >
              <span className="relative inline-flex items-center gap-1.5">
                {supportTabLabel}
                {hasUnreadDm && !isQuerySolver && (
                  <span className="h-2.5 w-2.5 rounded-full bg-red-500 animate-ping" />
                )}
              </span>
            </NavLink>

          <NavLink
            to="/leaderboards"
            className={({ isActive }) =>
              `flex flex-col items-center py-1.5 text-[10px] font-bold ${
                isActive ? 'text-amber-400' : 'text-slate-400'
              }`
            }
          >
            <Trophy className="h-4 w-4" />
            <span>Ranks</span>
          </NavLink>
            <NavLink
              to="/leaderboards"
              className={({ isActive }) =>
                isActive ? 'text-amber-400' : 'text-slate-300 hover:text-white'
              }
            >
              RANKS 👑
            </NavLink>
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                isActive ? 'text-amber-400' : 'text-slate-300 hover:text-white'
              }
            >
              MY PROFILE 👤
            </NavLink>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/dashboard"
              className="flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-400/10 px-3 py-1.5 text-xs font-bold text-amber-300"
              title="Total Match Earnings"
            >
              <Trophy className="h-3.5 w-3.5 text-amber-400" />
              <span>🎁 ₹{bonusBalance}</span>
            </Link>

            {savedUser ? (
              <Link
                to="/dashboard"
                className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-white"
              >
                <User className="h-3.5 w-3.5 text-amber-400" />
                <span className="max-w-[85px] truncate sm:max-w-none">@{savedUser.username}</span>
                {isDeveloper() && (
                  <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-sky-500 text-[8px] font-black text-black">
                    ✓
                  </span>
                )}
              </Link>
            ) : (
              <Link
                to="/auth"
                className="rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-black text-black"
              >
                LOGIN
              </Link>
            )}
          </div>
        </div>
      </header>

      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/15 bg-[#070709]/98 py-1 backdrop-blur-xl md:hidden">
        <div className="grid grid-cols-5">
          <NavLink
            to="/tournaments"
            className={({ isActive }) =>
              `flex flex-col items-center py-1.5 text-[10px] font-bold ${
                isActive ? 'text-amber-400' : 'text-slate-400'
              }`
            }
          >
            <Crosshair className="h-4 w-4" />
            <span>Arena</span>
          </NavLink>

          <NavLink
            to="/community"
            className={({ isActive }) =>
              `flex flex-col items-center py-1.5 text-[10px] font-bold ${
                isActive ? 'text-amber-400' : 'text-slate-400'
              }`
            }
          >
            <MessageSquare className="h-4 w-4" />
            <span>Community</span>
          </NavLink>

          <NavLink
            to="/queries"
            className={({ isActive }) =>
              `relative flex flex-col items-center py-1.5 text-[10px] font-bold ${
                isActive ? 'text-amber-400' : 'text-slate-400'
              }`
            }
          >
            <HelpCircle className="h-4 w-4" />
            <span>{mobileSupportLabel}</span>
            {hasUnreadDm && !isQuerySolver && (
              <span className="absolute right-4 top-1 h-2 w-2 rounded-full bg-red-500 animate-ping" />
            )}
          </NavLink>

          <NavLink
            to="/leaderboards"
            className={({ isActive }) =>
              `flex flex-col items-center py-1.5 text-[10px] font-bold ${
                isActive ? 'text-amber-400' : 'text-slate-400'
              }`
            }
          >
            <Trophy className="h-4 w-4" />
            <span>Ranks</span>
          </NavLink>

          <NavLink
            to={savedUser ? "/dashboard" : "/auth"}
            className={({ isActive }) =>
              `flex flex-col items-center py-1.5 text-[10px] font-bold ${
                isActive ? 'text-amber-400' : 'text-slate-400'
              }`
            }
          >
            <User className="h-4 w-4" />
            <span>{savedUser ? "Profile" : "Login"}</span>
          </NavLink>
        </div>
      </nav>
    </>
  );
}
