import { useState, useEffect } from 'react';
import { useLocation, Link, NavLink } from 'react-router-dom';
import {
  Trophy,
  User,
  Crosshair,
  MessageSquare,
  HelpCircle,
  Bell,
  CheckCircle2,
  XCircle,
  X,
} from 'lucide-react';

const SB_URL = 'https://mpunhsycpsawxgznwnjh.supabase.co';
const SB_KEY = 'sb_publishable_xLAI-ML8s3YTs6VgI3tL9A_C6YOFHmc';

export default function Navbar() {
  const location = useLocation();
  const [isQuerySolver, setIsQuerySolver] = useState(false);
  const [hasUnreadDm, setHasUnreadDm] = useState(false);
  const [canAuditPayments, setCanAuditPayments] = useState(false);
  const [pendingPayments, setPendingPayments] = useState([]);
  const [isPaidNotifOpen, setIsPaidNotifOpen] = useState(false);
  const [inspectNotifUser, setInspectNotifUser] = useState(null);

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
      setCanAuditPayments(false);
      return;
    }

    const syncNavbarData = async () => {
      let solver = isDeveloper();
      let auditor = isDeveloper();

      if (!solver || !auditor) {
        try {
          const r = await fetch(
            `${SB_URL}/rest/v1/team_roles?select=*&username=ilike.${encodeURIComponent(savedUser.username)}`,
            { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } }
          );
          const rows = await r.json();
          if (Array.isArray(rows) && rows[0]) {
            if (rows[0].canSolveQueries) solver = true;
            if (rows[0].canManagePayouts) auditor = true;
          }
        } catch {}
      }

      setIsQuerySolver(solver);
      setCanAuditPayments(auditor);

      if (auditor) {
        try {
          const tr = await fetch(
            `${SB_URL}/rest/v1/tournaments?select=id,title,entryFee,joinedPlayers`,
            { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } }
          );
          const tl = await tr.json();
          if (Array.isArray(tl)) {
            const list = [];
            tl.forEach((t) => {
              (Array.isArray(t.joinedPlayers) ? t.joinedPlayers : []).forEach((p) => {
                if (p.paymentStatus === 'PENDING') {
                  list.push({
                    tournamentId: t.id,
                    tournamentTitle: t.title,
                    entryFee: p.paidAmount || t.entryFee,
                    player: p,
                  });
                }
              });
            });
            setPendingPayments(list);
          }
        } catch {}
      }

      try {
        if (solver) {
          const mr = await fetch(
            `${SB_URL}/rest/v1/queries_dm?select=id&senderRole=eq.user&isReadBySolver=eq.false`,
            { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } }
          );
          const unreadRows = await mr.json();
          setHasUnreadDm(Boolean(Array.isArray(unreadRows) && unreadRows.length > 0));
        } else {
          const mr = await fetch(
            `${SB_URL}/rest/v1/queries_dm?select=id&username=eq.${encodeURIComponent(savedUser.username)}&senderRole=eq.solver&isReadByUser=eq.false`,
            { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } }
          );
          const unreadRows = await mr.json();
          setHasUnreadDm(Boolean(Array.isArray(unreadRows) && unreadRows.length > 0));
        }
      } catch {}
    };

    syncNavbarData();
  }, [savedUser?.username, location.pathname]);

  const handleNotifDecision = async (item, action) => {
    try {
      const r = await fetch(
        `${SB_URL}/rest/v1/tournaments?id=eq.${item.tournamentId}&select=joinedPlayers`,
        { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } }
      );
      const rows = await r.json();
      const curr = Array.isArray(rows) && rows[0]?.joinedPlayers ? rows[0].joinedPlayers : [];
      const next =
        action === 'APPROVE'
          ? curr.map((p) => (p.username === item.player.username ? { ...p, paymentStatus: 'APPROVED' } : p))
          : curr.filter((p) => p.username !== item.player.username);

      await fetch(`${SB_URL}/rest/v1/tournaments?id=eq.${item.tournamentId}`, {
        method: 'PATCH',
        headers: {
          apikey: SB_KEY,
          Authorization: `Bearer ${SB_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ joinedPlayers: next }),
      });

      setPendingPayments((prev) =>
        prev.filter((x) => !(x.tournamentId === item.tournamentId && x.player.username === item.player.username))
      );
    } catch {}
  };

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
          <Link to="/tournaments" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/50 bg-amber-500/20 shadow-[0_0_15px_rgba(250,204,21,0.4)]">
              <img src="/app-logo.png" alt="Logo" className="h-7 w-7 rounded-full object-cover" />
            </div>
            <span className="font-gaming text-base tracking-wider text-white sm:text-xl">
              BOOYA<span className="text-amber-400">REWARDS</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-5 text-xs font-bold md:flex">
            <NavLink to="/tournaments" className={({ isActive }) => (isActive ? 'text-amber-400' : 'text-slate-300 hover:text-white')}>
              ARENA ⚔️
            </NavLink>

            {canAuditPayments && (
              <button
                type="button"
                onClick={() => setIsPaidNotifOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-black text-emerald-300 hover:bg-emerald-500/25"
              >
                <Bell className="h-3.5 w-3.5" />
                <span>PAID NOTIF</span>
                {pendingPayments.length > 0 && (
                  <span className="rounded-full bg-red-500 px-1.5 text-[9px] font-black text-white">
                    {pendingPayments.length}
                  </span>
                )}
              </button>
            )}

            <NavLink to="/community" className={({ isActive }) => (isActive ? 'text-amber-400' : 'text-slate-300 hover:text-white')}>
              COMMUNITY 📢
            </NavLink>

            <NavLink to="/queries" className={({ isActive }) => (isActive ? 'text-amber-400' : 'text-slate-300 hover:text-white')}>
              <span className="relative inline-flex items-center gap-1.5">
                {supportTabLabel}
                {hasUnreadDm && <span className="h-2.5 w-2.5 rounded-full bg-red-500 animate-ping" />}
              </span>
            </NavLink>

            <NavLink to="/leaderboards" className={({ isActive }) => (isActive ? 'text-amber-400' : 'text-slate-300 hover:text-white')}>
              RANKS 👑
            </NavLink>

            <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'text-amber-400' : 'text-slate-300 hover:text-white')}>
              MY PROFILE 👤
            </NavLink>
          </nav>

          <div className="flex items-center gap-2">
            {canAuditPayments && (
              <button
                type="button"
                onClick={() => setIsPaidNotifOpen(true)}
                className="relative flex items-center gap-1 rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-2 py-1.5 text-[10px] font-black text-emerald-300 md:hidden"
              >
                <Bell className="h-3.5 w-3.5" />
                {pendingPayments.length > 0 && (
                  <span className="rounded-full bg-red-500 px-1 text-[8px] text-white">{pendingPayments.length}</span>
                )}
              </button>
            )}

            <Link
              to="/dashboard"
              className="flex items-center gap-1 rounded-lg border border-amber-400/40 bg-amber-400/10 px-2.5 py-1.5 text-xs font-bold text-amber-300"
            >
              <Trophy className="h-3.5 w-3.5 text-amber-400" />
              <span>🎁 ₹{bonusBalance}</span>
            </Link>

            {savedUser ? (
              <Link
                to="/dashboard"
                className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-bold text-white"
              >
                <User className="h-3.5 w-3.5 text-amber-400" />
                <span className="max-w-[85px] truncate sm:max-w-none">@{savedUser.username}</span>
              </Link>
            ) : (
              <Link to="/auth" className="rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-black text-black">
                LOGIN
              </Link>
            )}
          </div>
        </div>
      </header>

      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/15 bg-[#070709]/98 py-1 backdrop-blur-xl md:hidden">
        <div className="grid grid-cols-5">
          <NavLink to="/tournaments" className={({ isActive }) => `flex flex-col items-center py-1.5 text-[10px] font-bold ${isActive ? 'text-amber-400' : 'text-slate-400'}`}>
            <Crosshair className="h-4 w-4" />
            <span>Arena</span>
          </NavLink>

          <NavLink to="/community" className={({ isActive }) => `flex flex-col items-center py-1.5 text-[10px] font-bold ${isActive ? 'text-amber-400' : 'text-slate-400'}`}>
            <MessageSquare className="h-4 w-4" />
            <span>Community</span>
          </NavLink>

          <NavLink to="/queries" className={({ isActive }) => `relative flex flex-col items-center py-1.5 text-[10px] font-bold ${isActive ? 'text-amber-400' : 'text-slate-400'}`}>
            <HelpCircle className="h-4 w-4" />
            <span>{mobileSupportLabel}</span>
            {hasUnreadDm && <span className="absolute right-4 top-1 h-2 w-2 rounded-full bg-red-500 animate-ping" />}
          </NavLink>

          <NavLink to="/leaderboards" className={({ isActive }) => `flex flex-col items-center py-1.5 text-[10px] font-bold ${isActive ? 'text-amber-400' : 'text-slate-400'}`}>
            <Trophy className="h-4 w-4" />
            <span>Ranks</span>
          </NavLink>

          <NavLink to={savedUser ? '/dashboard' : '/auth'} className={({ isActive }) => `flex flex-col items-center py-1.5 text-[10px] font-bold ${isActive ? 'text-amber-400' : 'text-slate-400'}`}>
            <User className="h-4 w-4" />
            <span>{savedUser ? 'Profile' : 'Login'}</span>
          </NavLink>
        </div>
      </nav>

      {isPaidNotifOpen && canAuditPayments && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
          <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-emerald-400/50 bg-[#0B0D17] p-5 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-gaming text-lg text-emerald-300">🔔 PAID NOTIFICATIONS ({pendingPayments.length})</h3>
              <button onClick={() => setIsPaidNotifOpen(false)} className="p-1 text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-2.5 text-xs">
              {pendingPayments.length === 0 ? (
                <p className="rounded-xl border border-dashed border-white/15 bg-[#070709] p-6 text-center text-slate-400">
                  Abhi koi pending payment nahi hai ✓
                </p>
              ) : (
                pendingPayments.map((item, idx) => (
                  <div key={idx} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#111115] p-3.5">
                    <div>
                      <button type="button" onClick={() => setInspectNotifUser(item.player)} className="font-gaming text-base text-amber-300 underline">
                        @{item.player.username} ↗
                      </button>
                      <p className="mt-0.5 text-[11px] text-white">
                        Match: <strong>{item.tournamentTitle}</strong> • Paid: <strong className="text-emerald-400">{item.entryFee}</strong>
                      </p>
                      <p className="text-[10px] text-slate-400">
                        FF UID: {item.player.ffUid || 'N/A'} • Mobile: {item.player.phone || 'N/A'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button type="button" onClick={() => handleNotifDecision(item, 'APPROVE')} className="flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 text-[10px] font-black text-black">
                        <CheckCircle2 className="h-3.5 w-3.5" /> APPROVE
                      </button>
                      <button type="button" onClick={() => handleNotifDecision(item, 'REJECT')} className="flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-[10px] font-black text-white">
                        <XCircle className="h-3.5 w-3.5" /> REJECT
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {inspectNotifUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md">
          <div className="w-full max-w-sm rounded-2xl border border-amber-400/50 bg-[#0B0D17] p-5 text-xs text-white">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <span className="font-gaming text-sm text-amber-300">PLAYER DETAILS</span>
              <button onClick={() => setInspectNotifUser(null)} className="p-1 text-slate-400 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 space-y-1.5">
              <p className="font-gaming text-lg text-white">{inspectNotifUser.fullName || inspectNotifUser.username}</p>
              <p className="font-bold text-amber-400">@{inspectNotifUser.username}</p>
              <p>FF IGN: <strong>{inspectNotifUser.ffName || 'N/A'}</strong></p>
              <p>FF UID: <strong className="font-mono text-amber-300">{inspectNotifUser.ffUid || 'N/A'}</strong></p>
              <p>Mobile: <strong>{inspectNotifUser.phone || 'N/A'}</strong></p>
              <p>UPI ID: <strong className="font-mono text-emerald-400">{inspectNotifUser.upiId || 'N/A'}</strong></p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
