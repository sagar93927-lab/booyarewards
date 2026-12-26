import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  Camera,
  Check,
  Copy,
  Crown,
  Edit3,
  Eye,
  EyeOff,
  Flame,
  Gamepad2,
  LogOut,
  Save,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Trophy,
  UserPlus,
  Wallet,
} from 'lucide-react';

const API_BASE = 'https://booyarewards-api.onrender.com';

export default function DashboardPage() {
  const navigate = useNavigate();

  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('booyarewards_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (!user) {
      navigate('/auth');
    }
  }, [user, navigate]);

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [copiedUid, setCopiedUid] = useState(false);
  const [editForm, setEditForm] = useState({
    fullName: '',
    newEmail: '',
    newPassword: '',
    bio: '',
    instaLink: '',
    phone: '',
    ffName: '',
    ffUid: '',
    upiId: '',
  });
  const [saveProfileMsg, setSaveProfileMsg] = useState('');
  const [saveProfileErr, setSaveProfileErr] = useState('');

  // OPTION 1: PLAYER SEARCH & PAYOUT STATE
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [viewingPlayer, setViewingPlayer] = useState(null);
  const [prizeAmount, setPrizeAmount] = useState('50');
  const [payoutSuccess, setPayoutSuccess] = useState('');

  // OPTION 2: SEPARATE TEAM ALLOT & PERMISSION MANAGER STATE
  const [teamMembers, setTeamMembers] = useState([]);
  const [myTeamRole, setMyTeamRole] = useState(null);
  const [assignForm, setAssignForm] = useState({
    username: '',
    roleTitle: 'Host & Live Match Creator', canHostTournaments: true, canManagePayouts: false, canManageEvents: false, canManageCommunity: false, canSolveQueries: false, isSocialPromoter: false,
  });
  const [teamMsg, setTeamMsg] = useState('');
  const [teamErr, setTeamErr] = useState('');

  const [profileTab, setProfileTab] = useState('matches'); const [totalSignups, setTotalSignups] = useState(0);

  if (!user) return null;

  const isMainDeveloper = () => {
    const devUsernames = ['admin', 'sagar', 'sagar_ff', 'sagar kumar', 'ₜᵍʳgtk_모✓'];
    const devEmails = ['sagar93927@gmail.com', 'admin@booyarewards.in'];
    return (
      devUsernames.includes(user.username?.toLowerCase()) ||
      devEmails.includes(user.email?.toLowerCase())
    );
  };

  const canManagePayouts = () => isMainDeveloper() || Boolean(myTeamRole?.canManagePayouts);

  const fetchTeamRoles = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/team`);
      const data = await res.json();
      if (res.ok && Array.isArray(data.team)) {
        setTeamMembers(data.team);
        const mine = data.team.find(
          (m) => m.username?.toLowerCase() === user.username?.toLowerCase()
        );
        setMyTeamRole(mine || null);
      }
    } catch {
      // silent
    }
  };

  const fetchPlayers = async (queryText = '') => {
    setSearching(true);
    setSearchError('');
    try {
      const res = await fetch(
        `${API_BASE}/api/v1/users/search?q=${encodeURIComponent(queryText)}`
      );
      const data = await res.json();
      if (res.ok && Array.isArray(data.users)) {
        setSearchResults(data.users);
      } else {
        setSearchError('Players load nahi ho paye.');
      }
    } catch {
      setSearchError('Server wake up ho raha hai—20 second baad Search button dabayein.');
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    const initDashboard = async () => {
      try {
        const res = await fetch(
          `${API_BASE}/api/v1/users/search?q=${encodeURIComponent(user.username)}`
        );
        const data = await res.json();
        if (res.ok && Array.isArray(data.users)) {
          const exact = data.users.find(
            (u) => u.username?.toLowerCase() === user.username?.toLowerCase()
          );
          if (exact) {
            const merged = { ...exact, isLoggedIn: true };
            setUser(merged);
            localStorage.setItem('booyarewards_user', JSON.stringify(merged));
          }
        }
      } catch {
        // silent
      }
      fetchTeamRoles(); fetch(API_BASE + "/api/v1/users/count").then(r => r.json()).then(d => { if (typeof d.totalUsers === "number") setTotalSignups(d.totalUsers); }).catch(() => {});
      if (isMainDeveloper()) {
        fetchPlayers('');
      }
    };
    initDashboard();
  }, []);

  const handleAssignTeam = async (e) => {
    e.preventDefault();
    setTeamMsg('');
    setTeamErr('');
    if (!assignForm.username.trim()) {
      setTeamErr('Player ka @username likhna zaroori hai.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/v1/team/assign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(assignForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setTeamErr(data.detail || 'Allot failed.');
        return;
      }
      setTeamMsg(`@${data.member.username} ko BOOYA Team mein allot kar diya gaya! ✓`);
      setAssignForm({
        username: '',
        roleTitle: 'Host & Live Match Creator', canHostTournaments: true, canManagePayouts: false, canManageEvents: false, canManageCommunity: false, canSolveQueries: false, isSocialPromoter: false,
      });
      fetchTeamRoles(); fetch(API_BASE + "/api/v1/users/count").then(r => r.json()).then(d => { if (typeof d.totalUsers === "number") setTotalSignups(d.totalUsers); }).catch(() => {});
    } catch {
      setTeamErr('Backend server se connect nahi ho pa raha.');
    }
  };

  const handleTogglePermission = async (member, fieldKey) => {
    const updatedPayload = { ...member, [fieldKey]: !member[fieldKey] };
    try {
      const res = await fetch(`${API_BASE}/api/v1/team/assign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedPayload),
      });
      if (res.ok) fetchTeamRoles(); fetch(API_BASE + "/api/v1/users/count").then(r => r.json()).then(d => { if (typeof d.totalUsers === "number") setTotalSignups(d.totalUsers); }).catch(() => {});
    } catch {
      // silent
    }
  };

  const handleUnallotMember = async (targetUsername) => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/team/${encodeURIComponent(targetUsername)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setTeamMsg(`@${targetUsername} ko BOOYA Team se unallot (remove) kar diya gaya.`);
        fetchTeamRoles(); fetch(API_BASE + "/api/v1/users/count").then(r => r.json()).then(d => { if (typeof d.totalUsers === "number") setTotalSignups(d.totalUsers); }).catch(() => {});
      }
    } catch {
      // silent
    }
  };

  const handleOpenEditForm = () => {
    if (!isEditingProfile) {
      setEditForm({
        fullName: user.fullName || '',
        newEmail: user.email || '',
        newPassword: '',
        bio: user.bio || '',
        instaLink: user.instaLink || '',
        phone: user.phone || '',
        ffName: user.ffName || '',
        ffUid: user.ffUid || '',
        upiId: user.upiId || '',
      });
      setSaveProfileErr('');
      setSaveProfileMsg('');
    }
    setIsEditingProfile(!isEditingProfile);
  };

  const handleCopyUid = (uid) => {
    if (!uid) return;
    navigator.clipboard.writeText(String(uid));
    setCopiedUid(true);
    setTimeout(() => setCopiedUid(false), 2000);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchPlayers(searchQuery);
  };

  const handleSendPayout = async () => {
    if (!viewingPlayer) return;
    setPayoutSuccess('');
    try {
      const res = await fetch(`${API_BASE}/api/v1/users/payout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: viewingPlayer.username,
          addAmount: Number(prizeAmount) || 0,
          addWin: true,
        }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setViewingPlayer(data.user);
        setSearchResults((prev) =>
          prev.map((u) => (u.username === data.user.username ? data.user : u))
        );
        setPayoutSuccess(`₹${prizeAmount} successfully credited to @${data.user.username}! ✓`);
      }
    } catch {
      setPayoutSuccess('Error: Backend server check karein.');
    }
  };

  const handleDpUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64Img = reader.result;
      const updated = { ...user, dpPreview: base64Img };
      setUser(updated);
      localStorage.setItem('booyarewards_user', JSON.stringify(updated));

      try {
        const res = await fetch(`${API_BASE}/api/v1/user/update-profile`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: user.username,
            email: user.email,
            dpPreview: base64Img,
          }),
        });
        const data = await res.json();
        if (res.ok && data.user) {
          const synced = { ...data.user, isLoggedIn: true };
          setUser(synced);
          localStorage.setItem('booyarewards_user', JSON.stringify(synced));
        }
      } catch (err) {
        console.error(err);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveFullProfile = async (e) => {
    e.preventDefault();
    setSaveProfileMsg('');
    setSaveProfileErr('');

    if (editForm.newPassword && editForm.newPassword.trim().length < 6) {
      setSaveProfileErr('Naya Password kam se kam 6 characters ka hona chahiye.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/v1/user/update-profile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: user.username,
          email: user.email,
          newEmail: editForm.newEmail,
          newPassword: editForm.newPassword,
          fullName: editForm.fullName,
          bio: editForm.bio,
          instaLink: editForm.instaLink,
          phone: editForm.phone,
          ffName: editForm.ffName,
          ffUid: editForm.ffUid,
          upiId: editForm.upiId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveProfileErr(data.detail || 'Profile update failed.');
        return;
      }
      if (data.user) {
        const synced = { ...data.user, isLoggedIn: true };
        setUser(synced);
        localStorage.setItem('booyarewards_user', JSON.stringify(synced));
        setIsEditingProfile(false);
        setSaveProfileMsg('Profile, Email & Password saved in Cloud MongoDB! ✓');
        setTimeout(() => setSaveProfileMsg(''), 3500);
      }
    } catch {
      setSaveProfileErr('Backend server se connect nahi ho pa raha! 20 second baad try karein.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('booyarewards_user');
    navigate('/auth');
  };

  const activeProfile = viewingPlayer || user;
  const isInspectingOther = Boolean(viewingPlayer);

  const xp = activeProfile.xp || 100;
  const level = Math.max(1, Math.floor(xp / 250) + 1);
  const rankTitle =
    level >= 10
      ? 'GRANDMASTER 🔥'
      : level >= 6
      ? 'HEROIC ⚔️'
      : level >= 3
      ? 'DIAMOND ELITE 💎'
      : 'RISING WARRIOR 🛡️';
  const xpPercent = Math.min(100, Math.round(((xp % 250) / 250) * 100));

  const totalMatches = Number(activeProfile.matches || 0);
  const totalWins = Number(activeProfile.wins || 0);
  const winRate = totalMatches > 0 ? Math.round((totalWins / totalMatches) * 100) : 0;

  const calculatedEarnings = (activeProfile.payoutHistory || []).reduce((acc, p) => {
    const num = parseInt(String(p.amount || '0').replace(/\D/g, ''), 10) || 0;
    return acc + num;
  }, 0);

  const matchHistory = [...(activeProfile.matchHistory || [])].reverse();
  const payoutHistory = [...(activeProfile.payoutHistory || [])].reverse();

  return (
    <div className="bg-arena-hud min-h-screen pb-24 pt-4 text-white sm:py-8">
      <div className="mx-auto max-w-5xl px-3.5 sm:px-6 lg:px-8 space-y-6">
        {/* BACK TO MY DASHBOARD BANNER */}
        {isInspectingOther && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/50 bg-amber-500/15 p-4">
            <div className="flex items-center gap-2.5">
              <Crown className="h-5 w-5 text-amber-400" />
              <span className="text-xs font-bold text-amber-200">
                Viewing Full Esports Profile of <strong>@{activeProfile.username}</strong>
              </span>
            </div>
            <button
              onClick={() => {
                setViewingPlayer(null);
                setPayoutSuccess('');
                setProfileTab('matches');
              }}
              className="flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-black hover:bg-amber-300"
            >
              <ArrowLeft className="h-4 w-4" /> BACK TO MY PROFILE & SEARCH
            </button>
          </div>
        )}

        {/* DIRECT PAYOUT STRIP (When inspecting a searched player) */}
        {isInspectingOther && canManagePayouts() && (
          <div className="rounded-2xl border border-emerald-400/40 bg-[#111115] p-5 shadow-xl">
            <h3 className="font-gaming text-base text-emerald-300">
              💸 DIRECT PRIZE PAYOUT TO @{activeProfile.username}
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              UPI ID:{' '}
              <strong className="font-mono text-emerald-400">
                {activeProfile.upiId || 'Not Set (Check Account & QR tab below)'}
              </strong>{' '}
              • Mobile: <strong className="text-white">{activeProfile.phone || 'N/A'}</strong>
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <input
                type="number"
                value={prizeAmount}
                onChange={(e) => setPrizeAmount(e.target.value)}
                placeholder="₹ Amount"
                className="w-28 rounded-xl border border-white/15 bg-[#070709] px-3.5 py-2.5 text-xs font-bold text-white outline-none focus:border-emerald-400"
              />

              {activeProfile.upiId && (
                <a
                  href={`upi://pay?pa=${activeProfile.upiId}&pn=${activeProfile.username}&am=${prizeAmount}&cu=INR&tn=BOOYAREWARDS_Prize`}
                  className="rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-black text-black shadow hover:bg-amber-300"
                >
                  💳 PAY ₹{prizeAmount} VIA UPI APP NOW
                </a>
              )}

              <button
                type="button"
                onClick={handleSendPayout}
                className="rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-black text-black shadow hover:bg-emerald-400"
              >
                + RECORD EARNING & WIN
              </button>
            </div>

            {payoutSuccess && (
              <p className="mt-3 text-xs font-bold text-emerald-300">{payoutSuccess}</p>
            )}
          </div>
        )}

        {/* 1. MAIN PLAYER PROFILE CARD */}
        <div className="overflow-hidden rounded-2xl border border-amber-400/30 bg-[#111115] shadow-[0_0_35px_rgba(250,204,21,0.1)]">
          <div className="relative h-24 w-full bg-gradient-to-r from-[#1a1506] via-amber-500/25 to-[#121216] sm:h-28">
            <div className="absolute right-4 top-3 flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-black/60 px-3 py-1 text-[10px] font-black text-amber-300">
              <Sparkles className="h-3 w-3" /> BOOYAREWARDS ELITE CARD
            </div>
          </div>

          <div className="px-5 pb-6 sm:px-7">
            <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
                <div className="relative w-fit shrink-0">
                  {activeProfile.dpPreview ? (
                    <img
                      src={activeProfile.dpPreview}
                      alt={activeProfile.username}
                      className="h-24 w-24 rounded-full border-4 border-amber-400 bg-[#070709] object-cover shadow-[0_0_25px_rgba(250,204,21,0.45)] sm:h-28 sm:w-28"
                    />
                  ) : (
                    <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-amber-400 bg-[#181611] font-gaming text-3xl text-amber-300 sm:h-28 sm:w-28">
                      {(activeProfile.username || 'P')[0].toUpperCase()}
                    </div>
                  )}
                  {!isInspectingOther && (
                    <label className="absolute bottom-0 right-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-[#111115] bg-amber-400 text-black shadow-lg">
                      <Camera className="h-4 w-4" />
                      <input type="file" accept="image/*" onChange={handleDpUpload} className="hidden" />
                    </label>
                  )}
                </div>

                <div className="pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="font-gaming text-xl text-white sm:text-2xl">
                      {activeProfile.fullName || activeProfile.username}
                    </h1>
                    {!isInspectingOther && isMainDeveloper() ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/50 bg-amber-400/20 px-2.5 py-0.5 text-[10px] font-black text-amber-300">
                        <Crown className="h-3 w-3" /> FOUNDER / DEVELOPER
                      </span>
                    ) : !isInspectingOther && myTeamRole ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/50 bg-emerald-400/20 px-2.5 py-0.5 text-[10px] font-black text-emerald-300">
                        <ShieldCheck className="h-3 w-3" /> BOOYA TEAM • {myTeamRole.roleTitle.toUpperCase()}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-black text-amber-300">
                        <ShieldCheck className="h-3 w-3" /> VERIFIED PRO
                      </span>
                    )}

                    {!isInspectingOther && (
                      <button
                        onClick={handleOpenEditForm}
                        className="inline-flex items-center gap-1 rounded-lg border border-amber-400/50 bg-amber-400/15 px-2.5 py-1 text-[10px] font-black text-amber-300 hover:bg-amber-400/25"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> EDIT PROFILE
                      </button>
                    )}
                  </div>

                  <p className="text-xs font-bold text-amber-400">@{activeProfile.username}</p>
                </div>
              </div>

              {!isInspectingOther && (
                <button
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 self-start rounded-xl border border-red-500/40 bg-red-500/15 px-4 py-2 text-xs font-bold text-red-300 hover:bg-red-500/25 sm:self-end"
                >
                  <LogOut className="h-4 w-4" /> LOGOUT
                </button>
              )}
            </div>

            <div className="mt-4 space-y-2.5">
              <p className="text-xs text-slate-300 sm:text-sm">{activeProfile.bio}</p>

              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-lg border border-amber-400/30 bg-amber-500/10 px-2.5 py-1 text-[10px] font-bold text-amber-300">
                  <Flame className="h-3 w-3" /> ARENA CONTENDER
                </span>
                {totalWins > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold text-emerald-300">
                    <Trophy className="h-3 w-3" /> BOOYAH CHAMPION ({totalWins}x)
                  </span>
                )}
                <span className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-bold text-slate-300">
                  <Award className="h-3 w-3 text-amber-400" /> WIN RATE: {winRate}%
                </span>
                {activeProfile.instaLink && (
                  <a
                    href={
                      activeProfile.instaLink.startsWith('http')
                        ? activeProfile.instaLink
                        : 'https://instagram.com' + activeProfile.instaLink.replace('@', '')
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-pink-500/30 bg-pink-500/10 px-2.5 py-1 text-[10px] font-bold text-pink-400"
                  >
                    📸 {activeProfile.instaLink}
                  </a>
                )}
              </div>

              {saveProfileMsg && (
                <p className="text-xs font-bold text-emerald-400">{saveProfileMsg}</p>
              )}
            </div>

            {/* EDIT PROFILE FORM */}
            {!isInspectingOther && isEditingProfile && (
              <form
                onSubmit={handleSaveFullProfile}
                className="mt-5 space-y-4 rounded-2xl border border-amber-400/40 bg-[#070709] p-4 sm:p-5"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                  <h3 className="font-gaming text-sm text-amber-300">
                    ✏️ EDIT PROFILE, EMAIL, PASSWORD & UPI ID
                  </h3>
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(false)}
                    className="text-xs font-bold text-slate-400 hover:text-white"
                  >
                    Close ✕
                  </button>
                </div>

                {saveProfileErr && (
                  <div className="rounded-xl border border-red-500/40 bg-red-500/15 p-2.5 text-xs font-semibold text-red-300">
                    {saveProfileErr}
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5 pb-1">
                {[
                  { label: '⚔️ Host & Live Match Creator', title: 'Host & Live Match Creator', host: true, pay: false, ev: false, comm: false, qry: false, promo: false },
                  { label: '🛡️ Panel & Payout Manager', title: 'Panel & Payout Manager', host: false, pay: true, ev: false, comm: false, qry: false, promo: false },
                  { label: '📢 Community Manager', title: 'Community Manager', host: false, pay: false, ev: false, comm: true, qry: false, promo: false },
                  { label: '💬 Query Solver', title: 'Query Solver', host: false, pay: false, ev: false, comm: false, qry: true, promo: false },
                  { label: '🎞️ Event Manager', title: 'Event Manager', host: false, pay: false, ev: true, comm: false, qry: false, promo: false },
                  { label: '📣 Social Promoter', title: 'Social Promoter', host: false, pay: false, ev: false, comm: false, qry: false, promo: true },
                ].map((p) => (
                  <button
                    key={p.title}
                    type="button"
                    onClick={() =>
                      setAssignForm((prev) => ({
                        ...prev,
                        roleTitle: p.title,
                        canHostTournaments: p.host,
                        canManagePayouts: p.pay,
                        canManageEvents: p.ev,
                        canManageCommunity: p.comm,
                        canSolveQueries: p.qry,
                        isSocialPromoter: p.promo,
                      }))
                    }
                    className={`rounded-lg border px-2.5 py-1 text-[10px] font-black transition ${
                      assignForm.roleTitle === p.title
                        ? 'border-amber-400 bg-amber-400 text-black'
                        : 'border-white/15 bg-[#070709] text-slate-300 hover:border-amber-400/50'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-slate-300">Full Name</label>
                    <input
                      type="text"
                      value={editForm.fullName}
                      onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                      className="w-full rounded-xl border border-white/15 bg-[#111115] px-3 py-2 text-xs text-white outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-slate-300">Mobile Number</label>
                    <input
                      type="tel"
                      maxLength={10}
                      value={editForm.phone}
                      onChange={(e) =>
                        setEditForm({ ...editForm, phone: e.target.value.replace(/\D/g, '') })
                      }
                      className="w-full rounded-xl border border-white/15 bg-[#111115] px-3 py-2 text-xs text-white outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-amber-300">Registered Email</label>
                    <input
                      type="email"
                      value={editForm.newEmail}
                      onChange={(e) => setEditForm({ ...editForm, newEmail: e.target.value })}
                      className="w-full rounded-xl border border-white/15 bg-[#111115] px-3 py-2 text-xs text-white outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-amber-300">New Password (Optional)</label>
                    <div className="relative">
                      <input
                        type={showNewPass ? 'text' : 'password'}
                        value={editForm.newPassword}
                        onChange={(e) => setEditForm({ ...editForm, newPassword: e.target.value })}
                        placeholder="Leave blank to keep old"
                        className="w-full rounded-xl border border-white/15 bg-[#111115] px-3 py-2 pr-9 text-xs text-white outline-none focus:border-amber-400"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPass(!showNewPass)}
                        className="absolute right-2.5 top-2 text-slate-400"
                      >
                        {showNewPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-slate-300">Free Fire IGN</label>
                    <input
                      type="text"
                      value={editForm.ffName}
                      onChange={(e) => setEditForm({ ...editForm, ffName: e.target.value })}
                      className="w-full rounded-xl border border-white/15 bg-[#111115] px-3 py-2 text-xs text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-slate-300">Free Fire UID</label>
                    <input
                      type="text"
                      value={editForm.ffUid}
                      onChange={(e) => setEditForm({ ...editForm, ffUid: e.target.value })}
                      className="w-full rounded-xl border border-white/15 bg-[#111115] px-3 py-2 text-xs text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-emerald-400">Payout UPI ID *</label>
                    <input
                      type="text"
                      value={editForm.upiId}
                      onChange={(e) => setEditForm({ ...editForm, upiId: e.target.value })}
                      className="w-full rounded-xl border border-emerald-500/40 bg-[#111115] px-3 py-2 text-xs font-mono text-emerald-300 outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-pink-400">Instagram ID</label>
                    <input
                      type="text"
                      value={editForm.instaLink}
                      onChange={(e) => setEditForm({ ...editForm, instaLink: e.target.value })}
                      className="w-full rounded-xl border border-white/15 bg-[#111115] px-3 py-2 text-xs text-white outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold text-slate-300">Gaming Bio</label>
                  <input
                    type="text"
                    value={editForm.bio}
                    onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                    className="w-full rounded-xl border border-white/15 bg-[#111115] px-3 py-2 text-xs text-white outline-none"
                  />
                </div>

                <div className="flex gap-2.5">
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-black text-black"
                  >
                    <Save className="h-4 w-4" /> SAVE CHANGES
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(false)}
                    className="rounded-xl bg-white/10 px-4 py-2.5 text-xs font-bold text-slate-300"
                  >
                    CANCEL
                  </button>
                </div>
              </form>
            )}

            {/* RANK & XP BAR */}
            <div className="mt-5 rounded-xl border border-amber-500/30 bg-[#070709] p-3.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-gaming text-amber-300">LEVEL {level} • {rankTitle}</span>
                <span className="font-mono text-[11px] text-slate-400">{xp} XP</span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-300 transition-all"
                  style={{ width: `${xpPercent}%` }}
                />
              </div>
            </div>

            {/* 4 STATS CARDS */}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-emerald-500/25 bg-gradient-to-b from-emerald-500/10 to-[#070709] p-3.5">
                <p className="text-[10px] font-bold text-slate-400">TOTAL EARNINGS 🏆</p>
                <p className="font-gaming mt-1 text-xl text-emerald-400">₹{calculatedEarnings}</p>
              </div>
              <div className="rounded-xl border border-amber-500/25 bg-gradient-to-b from-amber-500/10 to-[#070709] p-3.5">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-bold text-slate-400">FREE FIRE UID</p>
                  <button type="button" onClick={() => handleCopyUid(activeProfile.ffUid)} className="text-amber-300">
                    {copiedUid ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
                <p className="font-mono mt-1 text-sm font-bold text-amber-300">{activeProfile.ffUid || 'Not Set'}</p>
                <p className="truncate text-[10px] text-slate-400">{activeProfile.ffName || ''}</p>
              </div>
              <div className="rounded-xl border border-amber-500/25 bg-gradient-to-b from-amber-500/10 to-[#070709] p-3.5">
                <p className="text-[10px] font-bold text-slate-400">MATCHES / WINS</p>
                <p className="font-gaming mt-1 text-xl text-amber-300">{totalMatches} / {totalWins} 🏆</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#070709] p-3.5">
                <p className="text-[10px] font-bold text-slate-400">PAYOUT UPI ID</p>
                <p className="font-mono mt-1 truncate text-xs font-bold text-emerald-400">{activeProfile.upiId || 'Not Set'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* 2. HISTORY & ACCOUNT DETAILS TABS */}
        <div className="rounded-2xl border border-white/10 bg-[#111115] p-5 shadow-xl sm:p-6">
          <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
            <button
              onClick={() => setProfileTab('matches')}
              className={`rounded-lg px-3.5 py-2 text-xs font-black ${
                profileTab === 'matches' ? 'bg-amber-400 text-black' : 'bg-[#070709] text-slate-400'
              }`}
            >
              ⚔️ MATCH HISTORY ({matchHistory.length})
            </button>
            <button
              onClick={() => setProfileTab('payouts')}
              className={`rounded-lg px-3.5 py-2 text-xs font-black ${
                profileTab === 'payouts' ? 'bg-emerald-400 text-black' : 'bg-[#070709] text-slate-400'
              }`}
            >
              💸 PRIZE PAYOUTS ({payoutHistory.length})
            </button>
            <button
              onClick={() => setProfileTab('details')}
              className={`rounded-lg px-3.5 py-2 text-xs font-black ${
                profileTab === 'details' ? 'bg-amber-400 text-black' : 'bg-[#070709] text-slate-400'
              }`}
            >
              🪪 ACCOUNT & QR
            </button>
          </div>

          {profileTab === 'matches' && (
            <div className="mt-4">
              {matchHistory.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/15 bg-[#070709] p-6 text-center">
                  <Gamepad2 className="mx-auto h-7 w-7 text-amber-400" />
                  <p className="font-gaming mt-2 text-sm text-white">ABHI KOI MATCH HISTORY NAHI HAI</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {matchHistory.map((m, idx) => (
                    <div key={idx} className="flex items-center justify-between rounded-xl border border-white/10 bg-[#070709] p-3.5 text-xs">
                      <div>
                        <p className="font-gaming text-sm text-white">{m.title}</p>
                        <p className="text-[11px] text-slate-400">{m.category} • {m.date}</p>
                      </div>
                      <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">{m.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {profileTab === 'payouts' && (
            <div className="mt-4">
              {payoutHistory.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/15 bg-[#070709] p-6 text-center">
                  <Wallet className="mx-auto h-7 w-7 text-emerald-400" />
                  <p className="font-gaming mt-2 text-sm text-white">NO PAYOUT RECEIPTS YET</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {payoutHistory.map((pay, idx) => (
                    <div key={idx} className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-[#070709] p-3.5 text-xs">
                      <div>
                        <p className="font-bold text-white">{pay.note}</p>
                        <p className="text-[11px] text-slate-400">{pay.date}</p>
                      </div>
                      <p className="font-gaming text-base text-emerald-400">+{pay.amount}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {profileTab === 'details' && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 rounded-xl border border-white/10 bg-[#070709] p-4 text-xs">
                <p className="font-gaming text-sm text-amber-300">REGISTERED PLAYER DETAILS</p>
                <p><span className="text-slate-400">Email:</span> <strong className="text-white">{activeProfile.email}</strong></p>
                <p><span className="text-slate-400">Mobile:</span> <strong className="text-white">{activeProfile.phone || 'Not Added'}</strong></p>
                <p><span className="text-slate-400">Free Fire IGN:</span> <strong className="text-white">{activeProfile.ffName || 'Not Set'}</strong></p>
                <p><span className="text-slate-400">Free Fire UID:</span> <strong className="font-mono text-amber-300">{activeProfile.ffUid || 'Not Set'}</strong></p>
                <p><span className="text-slate-400">Payout UPI ID:</span> <strong className="font-mono text-emerald-400">{activeProfile.upiId || 'Not Set'}</strong></p>
              </div>
              {activeProfile.qrPreview && (
                <div className="flex flex-col items-center justify-center rounded-xl border border-white/10 bg-[#070709] p-4">
                  <img src={activeProfile.qrPreview} alt="UPI QR" className="h-36 w-36 rounded-lg bg-white p-1.5 object-contain" />
                  <span className="mt-2 text-[11px] font-bold text-slate-300">Registered Prize QR Code</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 3. SEPARATE OPTION 1: PLAYER SEARCH & PRIZE PAYOUT HUB */}
        {!isInspectingOther && canManagePayouts() && (
          <div className="rounded-2xl border border-emerald-400/40 bg-gradient-to-br from-[#0e1512] to-[#111115] p-5 shadow-xl sm:p-6">
            <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
              <Wallet className="h-5 w-5 text-emerald-400" />
              <div>
                <h2 className="font-gaming text-base text-emerald-300 sm:text-lg">
                  💸 OPTION 1: PLAYER SEARCH & PRIZE PAYOUT HUB
                </h2>
                <p className="text-[11px] text-slate-400">
                  Sirf kisi bhi player ko search karke unke UPI/QR par direct prize bhejne ke liye
                </p>
              </div>
            </div>

            <form onSubmit={handleSearchSubmit} className="mt-4 flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSearchQuery(val);
                    fetchPlayers(val);
                  }}
                  placeholder="Type @username, Free Fire UID, or Name..."
                  className="w-full rounded-xl border border-white/15 bg-[#070709] py-2.5 pl-10 pr-4 text-xs font-semibold text-white outline-none focus:border-emerald-400"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-emerald-400 px-5 py-2.5 text-xs font-black text-black hover:bg-emerald-300"
              >
                {searching ? 'SEARCHING...' : 'SEARCH'}
              </button>
            </form>

            {searchError && <p className="mt-3 text-xs font-semibold text-red-400">{searchError}</p>}

            <div className="mt-4">
              <p className="mb-2 text-[10px] font-bold text-slate-400">MATCHING PLAYERS ({searchResults.length})</p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {searchResults.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setPayoutSuccess('');
                      setViewingPlayer(p);
                      setProfileTab('details');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-[#070709] p-3 text-left transition hover:border-emerald-400/60"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/20 font-gaming text-sm text-emerald-300">
                        {(p.username || 'P')[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">@{p.username}</p>
                        <p className="text-[10px] text-slate-400">FF: {p.ffName || 'N/A'} • UID: {p.ffUid || 'N/A'}</p>
                      </div>
                    </div>
                    <span className="rounded-lg bg-emerald-400/15 px-2.5 py-1 text-[10px] font-black text-emerald-300">
                      PAY NOW →
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 4. SEPARATE OPTION 2: FOUNDER / DEVELOPER TEAM ALLOT & PERMISSION MANAGER */}
        {!isInspectingOther && isMainDeveloper() && (
          <div className="rounded-2xl border border-amber-400/50 bg-gradient-to-br from-[#16130a] to-[#111115] p-5 shadow-xl sm:p-6">
            <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
              <UserPlus className="h-5 w-5 text-amber-400" />
              <div>
                <h2 className="font-gaming text-base text-amber-300 sm:text-lg">
                  👑 OPTION 2: BOOYA TEAM ALLOT & PERMISSION MANAGER
                </h2>
                <p className="text-[11px] text-slate-400">
                  Sirf aapke liye: kisi bhi member ko team mein allot karein, unke kaam (permissions) set karein, ya unallot karein
                </p>
              </div>
            </div>

            <form onSubmit={handleAssignTeam} className="mt-4 space-y-3 text-xs">
              {teamErr && <div className="rounded-xl bg-red-500/15 p-2.5 text-red-300">{teamErr}</div>}
              {teamMsg && <div className="rounded-xl bg-emerald-500/15 p-2.5 text-emerald-300">{teamMsg}</div>}

              <div className="flex flex-wrap gap-1.5 pb-1">
                {[
                  { label: '⚔️ Host & Live Match Creator', title: 'Host & Live Match Creator', host: true, pay: false, ev: false, comm: false, qry: false, promo: false },
                  { label: '🛡️ Panel & Payout Manager', title: 'Panel & Payout Manager', host: false, pay: true, ev: false, comm: false, qry: false, promo: false },
                  { label: '📢 Community Manager', title: 'Community Manager', host: false, pay: false, ev: false, comm: true, qry: false, promo: false },
                  { label: '💬 Query Solver', title: 'Query Solver', host: false, pay: false, ev: false, comm: false, qry: true, promo: false },
                  { label: '🎞️ Event Manager', title: 'Event Manager', host: false, pay: false, ev: true, comm: false, qry: false, promo: false },
                  { label: '📣 Social Promoter', title: 'Social Promoter', host: false, pay: false, ev: false, comm: false, qry: false, promo: true },
                ].map((p) => (
                  <button
                    key={p.title}
                    type="button"
                    onClick={() =>
                      setAssignForm((prev) => ({
                        ...prev,
                        roleTitle: p.title,
                        canHostTournaments: p.host,
                        canManagePayouts: p.pay,
                        canManageEvents: p.ev,
                        canManageCommunity: p.comm,
                        canSolveQueries: p.qry,
                        isSocialPromoter: p.promo,
                      }))
                    }
                    className={`rounded-lg border px-2.5 py-1 text-[10px] font-black transition ${
                      assignForm.roleTitle === p.title
                        ? 'border-amber-400 bg-amber-400 text-black'
                        : 'border-white/15 bg-[#070709] text-slate-300 hover:border-amber-400/50'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-300">Player Username (@username) *</label>
                  <input
                    type="text"
                    value={assignForm.username}
                    onChange={(e) => setAssignForm({ ...assignForm, username: e.target.value })}
                    placeholder="e.g., @DANGEROUSFF"
                    className="w-full rounded-xl border border-white/15 bg-[#070709] px-3.5 py-2.5 text-white outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-300">Role / Designation Title</label>
                  <input
                    type="text"
                    value={assignForm.roleTitle}
                    onChange={(e) => setAssignForm({ ...assignForm, roleTitle: e.target.value })}
                    placeholder="e.g., Community Mod / Tournament Host"
                    className="w-full rounded-xl border border-white/15 bg-[#070709] px-3.5 py-2.5 text-white outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-4">
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-[#070709] p-2.5 font-bold text-slate-200">
                  <input
                    type="checkbox"
                    checked={assignForm.canHostTournaments}
                    onChange={(e) => setAssignForm({ ...assignForm, canHostTournaments: e.target.checked })}
                    className="accent-amber-400"
                  />
                  <span>⚔️ Host Matches</span>
                </label>

                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-[#070709] p-2.5 font-bold text-slate-200">
                  <input
                    type="checkbox"
                    checked={assignForm.canManagePayouts}
                    onChange={(e) => setAssignForm({ ...assignForm, canManagePayouts: e.target.checked })}
                    className="accent-emerald-400"
                  />
                  <span>🛡️ Panel & Payouts</span>
                </label>

                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-[#070709] p-2.5 font-bold text-slate-200">
                  <input
                    type="checkbox"
                    checked={assignForm.canManageEvents}
                    onChange={(e) => setAssignForm({ ...assignForm, canManageEvents: e.target.checked })}
                    className="accent-amber-400"
                  />
                  <span>🎞️ Event Slides</span>
                </label>

                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-[#070709] p-2.5 font-bold text-slate-200">
                  <input
                    type="checkbox"
                    checked={assignForm.canManageCommunity}
                    onChange={(e) => setAssignForm({ ...assignForm, canManageCommunity: e.target.checked })}
                    className="accent-amber-400"
                  />
                  <span>📢 Community</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-[#070709] p-2.5 font-bold text-slate-200">
                  <input type="checkbox" checked={Boolean(assignForm.canSolveQueries)} onChange={(e) => setAssignForm({ ...assignForm, canSolveQueries: e.target.checked })} className="accent-sky-400" />
                  <span>💬 Query Solver</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-[#070709] p-2.5 font-bold text-slate-200">
                  <input type="checkbox" checked={Boolean(assignForm.isSocialPromoter)} onChange={(e) => setAssignForm({ ...assignForm, isSocialPromoter: e.target.checked })} className="accent-pink-400" />
                  <span>📣 Social Promoter</span>
                </label>
              </div>

              <button
                type="submit"
                className="rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-black text-black hover:bg-amber-300"
              >
                + ALLOT MEMBER TO TEAM ✓
              </button>
            </form>

            {/* Allotted Members List */}
            <div className="mt-6 space-y-3">
              <p className="text-[11px] font-black text-amber-300">
                ALLOTTED TEAM MEMBERS ({teamMembers.length})
              </p>

              {teamMembers.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/15 bg-[#070709] p-4 text-center text-xs text-slate-400">
                  Abhi koi member allot nahi hai.
                </div>
              ) : (
                teamMembers.map((member) => (
                  <div key={member.username} className="rounded-xl border border-white/15 bg-[#070709] p-3.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-gaming text-sm text-white">
                        @{member.username}{' '}
                        <span className="ml-1 rounded bg-amber-400/15 px-2 py-0.5 font-sans text-[10px] font-bold text-amber-300">
                          {member.roleTitle}
                        </span>
                      </p>

                      <button
                        type="button"
                        onClick={() => handleUnallotMember(member.username)}
                        className="flex items-center gap-1 rounded-lg bg-red-500/20 px-3 py-1 text-[10px] font-black text-red-400 hover:bg-red-500/35"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> UNALLOT / REMOVE
                      </button>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleTogglePermission(member, 'canHostTournaments')}
                        className={`rounded-lg px-2.5 py-1 text-[10px] font-bold ${
                          member.canHostTournaments
                            ? 'border border-emerald-500/40 bg-emerald-500/20 text-emerald-300'
                            : 'border border-white/10 bg-white/5 text-slate-500'
                        }`}
                      >
                        {member.canHostTournaments ? '✓ Host Matches ON' : '✕ Host Matches OFF'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTogglePermission(member, 'canManagePayouts')}
                        className={`rounded-lg px-2.5 py-1 text-[10px] font-bold ${
                          member.canManagePayouts
                            ? 'border border-emerald-500/40 bg-emerald-500/20 text-emerald-300'
                            : 'border border-white/10 bg-white/5 text-slate-500'
                        }`}
                      >
                        {member.canManagePayouts ? '✓ Panel & Payouts ON' : '✕ Panel & Payouts OFF'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTogglePermission(member, 'canManageEvents')}
                        className={`rounded-lg px-2.5 py-1 text-[10px] font-bold ${
                          member.canManageEvents
                            ? 'border border-emerald-500/40 bg-emerald-500/20 text-emerald-300'
                            : 'border border-white/10 bg-white/5 text-slate-500'
                        }`}
                      >
                        {member.canManageEvents ? '✓ Event Slides ON' : '✕ Event Slides OFF'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTogglePermission(member, 'canManageCommunity')}
                        className={`rounded-lg px-2.5 py-1 text-[10px] font-bold ${
                          member.canManageCommunity
                            ? 'border border-emerald-500/40 bg-emerald-500/20 text-emerald-300'
                            : 'border border-white/10 bg-white/5 text-slate-500'
                        }`}
                      >
                        {member.canManageCommunity ? '✓ Community ON' : '✕ Community OFF'}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      
        {!isInspectingOther && (isMainDeveloper() || Boolean(myTeamRole)) && (<div className="mt-6 flex items-center justify-between rounded-2xl border border-amber-400/40 bg-[#111115] px-5 py-4 shadow-lg"><span className="font-gaming text-base text-amber-300">👥 TOTAL REGISTERED SIGN-UPS ON BOOYAREWARDS</span><span className="font-gaming text-2xl text-emerald-400">{totalSignups}</span></div>)}
      </div>
    </div>
  );
}
