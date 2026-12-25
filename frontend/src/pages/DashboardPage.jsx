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
  Trophy,
  Wallet,
} from 'lucide-react';

const API_BASE = 'https://booyarewards-api.onrender.com' + '.onrender.com';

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

  // EXCLUSIVE DEVELOPER & BOOYA TEAM PLAYER SEARCH & FULL PROFILE VIEW
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [viewingPlayer, setViewingPlayer] = useState(null);
  const [prizeAmount, setPrizeAmount] = useState('50');
  const [payoutSuccess, setPayoutSuccess] = useState('');

  const [profileTab, setProfileTab] = useState('matches');

  if (!user) return null;

  const isSuperAdminOrTeam = () => {
    const adminUsernames = ['admin', 'sagar', 'sagar_ff', 'sagar kumar', 'booyateam'];
    const adminEmails = ['sagar93927@gmail.com', 'admin@booyarewards.in'];
    return (
      adminUsernames.includes(user.username?.toLowerCase()) ||
      adminEmails.includes(user.email?.toLowerCase())
    );
  };

  useEffect(() => {
    const syncFreshUser = async () => {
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
        // silent fallback
      }
    };
    syncFreshUser();
  }, []);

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
      setSearchError('Backend server wake up ho raha hai—20 second baad retry karein.');
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    if (isSuperAdminOrTeam()) {
      fetchPlayers('');
    }
  }, []);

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
        console.error('DP cloud save failed:', err);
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

  const matchHistory = [...(activeProfile.matchHistory || [])].reverse();
  const payoutHistory = [...(activeProfile.payoutHistory || [])].reverse();

  return (
    <div className="bg-arena-hud min-h-screen pb-24 pt-4 text-white sm:py-8">
      <div className="mx-auto max-w-5xl px-3.5 sm:px-6 lg:px-8 space-y-5">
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

        {/* DIRECT TEAM PAYOUT BAR */}
        {isInspectingOther && isSuperAdminOrTeam() && (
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
                + CREDIT WALLET & WIN
              </button>
            </div>

            {payoutSuccess && (
              <p className="mt-3 text-xs font-bold text-emerald-300">{payoutSuccess}</p>
            )}
          </div>
        )}

        {/* ROYAL ESPORTS PLAYER CARD WITH COVER BANNER */}
        <div className="overflow-hidden rounded-2xl border border-amber-400/30 bg-[#111115] shadow-[0_0_35px_rgba(250,204,21,0.1)]">
          {/* Royal Golden-Black Cover Strip */}
          <div className="relative h-24 w-full bg-gradient-to-r from-[#1a1506] via-amber-500/25 to-[#121216] sm:h-28">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(250,204,21,0.22),transparent_60%)]" />
            <div className="absolute right-4 top-3 flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-black/60 px-3 py-1 text-[10px] font-black text-amber-300 backdrop-blur-md">
              <Sparkles className="h-3 w-3" /> BOOYAREWARDS ELITE CARD
            </div>
          </div>

          <div className="px-5 pb-6 sm:px-7">
            <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
                {/* Glowing Golden DP Ring */}
                <div className="relative w-fit shrink-0">
                  {activeProfile.dpPreview ? (
                    <img
                      src={activeProfile.dpPreview}
                      alt={activeProfile.username}
                      className="h-24 w-24 rounded-full border-4 border-amber-400 bg-[#070709] object-cover shadow-[0_0_25px_rgba(250,204,21,0.45)] sm:h-28 sm:w-28"
                    />
                  ) : (
                    <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-amber-400 bg-[#181611] font-gaming text-3xl text-amber-300 shadow-[0_0_25px_rgba(250,204,21,0.4)] sm:h-28 sm:w-28">
                      {(activeProfile.username || 'P')[0].toUpperCase()}
                    </div>
                  )}
                  {!isInspectingOther && (
                    <label className="absolute bottom-0 right-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-[#111115] bg-amber-400 text-black shadow-lg hover:bg-amber-300">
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
                    {!isInspectingOther && isSuperAdminOrTeam() ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/50 bg-amber-400/20 px-2.5 py-0.5 text-[10px] font-black text-amber-300">
                        <Crown className="h-3 w-3" /> DEVELOPER / TEAM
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

            {/* Bio, Instagram & Achievement Badges */}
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
                        : 'https://instagram.com' + '/' + activeProfile.instaLink.replace('@', '')
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-pink-500/30 bg-pink-500/10 px-2.5 py-1 text-[10px] font-bold text-pink-400 hover:bg-pink-500/20"
                  >
                    📸 {activeProfile.instaLink}
                  </a>
                )}
              </div>

              {saveProfileMsg && (
                <p className="text-xs font-bold text-emerald-400">{saveProfileMsg}</p>
              )}
            </div>

            {/* FULL EDIT PROFILE FORM */}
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
                    <label className="mb-1 block text-[11px] font-bold text-slate-300">
                      Mobile / WhatsApp Number
                    </label>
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
                    <label className="mb-1 block text-[11px] font-bold text-amber-300">
                      Registered Email Address
                    </label>
                    <input
                      type="email"
                      value={editForm.newEmail}
                      onChange={(e) => setEditForm({ ...editForm, newEmail: e.target.value })}
                      className="w-full rounded-xl border border-white/15 bg-[#111115] px-3 py-2 text-xs text-white outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-amber-300">
                      New Password (Optional - min 6 chars)
                    </label>
                    <div className="relative">
                      <input
                        type={showNewPass ? 'text' : 'password'}
                        value={editForm.newPassword}
                        onChange={(e) => setEditForm({ ...editForm, newPassword: e.target.value })}
                        placeholder="Leave blank to keep old password"
                        className="w-full rounded-xl border border-white/15 bg-[#111115] px-3 py-2 pr-9 text-xs text-white outline-none focus:border-amber-400"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPass(!showNewPass)}
                        className="absolute right-2.5 top-2 text-slate-400 hover:text-white"
                      >
                        {showNewPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-slate-300">
                      Free Fire In-Game Name (IGN)
                    </label>
                    <input
                      type="text"
                      value={editForm.ffName}
                      onChange={(e) => setEditForm({ ...editForm, ffName: e.target.value })}
                      className="w-full rounded-xl border border-white/15 bg-[#111115] px-3 py-2 text-xs text-white outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-slate-300">
                      Free Fire UID
                    </label>
                    <input
                      type="text"
                      value={editForm.ffUid}
                      onChange={(e) => setEditForm({ ...editForm, ffUid: e.target.value })}
                      className="w-full rounded-xl border border-white/15 bg-[#111115] px-3 py-2 text-xs text-white outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-emerald-400">
                      Payout UPI ID (Prize Money lene ke liye) *
                    </label>
                    <input
                      type="text"
                      value={editForm.upiId}
                      onChange={(e) => setEditForm({ ...editForm, upiId: e.target.value })}
                      placeholder="e.g. yourname@ybl or 9876543210@paytm"
                      className="w-full rounded-xl border border-emerald-500/40 bg-[#111115] px-3 py-2 text-xs font-mono text-emerald-300 outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-pink-400">
                      Instagram ID ya Link
                    </label>
                    <input
                      type="text"
                      value={editForm.instaLink}
                      onChange={(e) => setEditForm({ ...editForm, instaLink: e.target.value })}
                      placeholder="e.g. @sagar_ff"
                      className="w-full rounded-xl border border-white/15 bg-[#111115] px-3 py-2 text-xs text-white outline-none focus:border-pink-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold text-slate-300">Gaming Bio</label>
                  <input
                    type="text"
                    value={editForm.bio}
                    onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                    placeholder="Apne baare mein likhein..."
                    className="w-full rounded-xl border border-white/15 bg-[#111115] px-3 py-2 text-xs text-white outline-none focus:border-amber-400"
                  />
                </div>

                <div className="flex gap-2.5 pt-1">
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-black text-black hover:bg-amber-300"
                  >
                    <Save className="h-4 w-4" /> SAVE PROFILE CHANGES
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

            {/* RANK & XP PROGRESS BAR */}
            <div className="mt-5 rounded-xl border border-amber-500/30 bg-[#070709] p-3.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-gaming text-amber-300">
                  LEVEL {level} • {rankTitle}
                </span>
                <span className="font-mono text-[11px] text-slate-400">{xp} XP</span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-300 shadow-[0_0_12px_rgba(250,204,21,0.6)] transition-all"
                  style={{ width: `${xpPercent}%` }}
                />
              </div>
            </div>

            {/* 4 PRO ESPORTS STATS CARDS */}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-emerald-500/25 bg-gradient-to-b from-emerald-500/10 to-[#070709] p-3.5">
                <p className="text-[10px] font-bold text-slate-400">TOTAL EARNINGS ??</p>
                <p className="font-gaming mt-1 text-xl text-emerald-400">
                  {activeProfile.walletBalance || '₹0'}
                </p>
              </div>
              <div className="rounded-xl border border-amber-500/25 bg-gradient-to-b from-amber-500/10 to-[#070709] p-3.5">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-bold text-slate-400">FREE FIRE UID</p>
                  <button
                    type="button"
                    onClick={() => handleCopyUid(activeProfile.ffUid)}
                    className="text-amber-300 hover:text-white"
                    title="Copy UID"
                  >
                    {copiedUid ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
                <p className="font-mono mt-1 text-sm font-bold text-amber-300">
                  {activeProfile.ffUid || 'Not Set'}
                </p>
                <p className="truncate text-[10px] text-slate-400">{activeProfile.ffName || ''}</p>
              </div>
              <div className="rounded-xl border border-amber-500/25 bg-gradient-to-b from-amber-500/10 to-[#070709] p-3.5">
                <p className="text-[10px] font-bold text-slate-400">MATCHES / WINS</p>
                <p className="font-gaming mt-1 text-xl text-amber-300">
                  {totalMatches} / {totalWins} 🏆
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#070709] p-3.5">
                <p className="text-[10px] font-bold text-slate-400">PAYOUT UPI ID</p>
                <p className="font-mono mt-1 truncate text-xs font-bold text-emerald-400">
                  {activeProfile.upiId || 'Not Set'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* EXCLUSIVE DEVELOPER & ALLOTTED BOOYA TEAM PLAYER SEARCH BAR */}
        {!isInspectingOther && isSuperAdminOrTeam() && (
          <div className="rounded-2xl border border-amber-400/40 bg-gradient-to-br from-[#111115] to-[#17140b] p-5 shadow-xl sm:p-6">
            <div className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-amber-400" />
              <div>
                <h2 className="font-gaming text-base text-amber-300 sm:text-lg">
                  DEVELOPER & BOOYA TEAM — PLAYER SEARCH & PAYOUT HUB
                </h2>
                <p className="text-[11px] text-slate-400">
                  Kisi bhi player par click karein — unka poora profile khulega jahan se aap direct pay kar sakte hain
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
                  className="w-full rounded-xl border border-white/15 bg-[#070709] py-2.5 pl-10 pr-4 text-xs font-semibold text-white outline-none focus:border-amber-400"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-black text-black hover:bg-amber-300 active:scale-95"
              >
                {searching ? 'SEARCHING...' : 'SEARCH'}
              </button>
            </form>

            {searchError && (
              <p className="mt-3 text-xs font-semibold text-red-400">{searchError}</p>
            )}

            <div className="mt-4">
              <p className="mb-2 text-[10px] font-bold text-slate-400">
                MATCHING PLAYERS ({searchResults.length})
              </p>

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
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-[#070709] p-3 text-left transition hover:border-amber-400/60 active:scale-95"
                  >
                    <div className="flex items-center gap-3">
                      {p.dpPreview ? (
                        <img
                          src={p.dpPreview}
                          alt={p.username}
                          className="h-10 w-10 rounded-full border border-amber-400 object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-500/20 font-gaming text-sm text-amber-300">
                          {(p.username || 'P')[0].toUpperCase()}
                        </div>
                      )}
                      <div>
                        <p className="text-xs font-bold text-white">@{p.username}</p>
                        <p className="text-[10px] text-slate-400">
                          FF: {p.ffName || 'N/A'} • UID: {p.ffUid || 'N/A'}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-lg bg-amber-400/15 px-2.5 py-1 text-[10px] font-black text-amber-300">
                      OPEN PROFILE →
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* RICH PLAYER HISTORY & ACCOUNT DETAILS TABS */}
        <div className="rounded-2xl border border-white/10 bg-[#111115] p-5 shadow-xl sm:p-6">
          <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
            <button
              onClick={() => setProfileTab('matches')}
              className={`rounded-lg px-3.5 py-2 text-xs font-black transition ${
                profileTab === 'matches'
                  ? 'bg-amber-400 text-black'
                  : 'bg-[#070709] text-slate-400 hover:text-white'
              }`}
            >
              ⚔️ MATCH HISTORY ({matchHistory.length})
            </button>
            <button
              onClick={() => setProfileTab('payouts')}
              className={`rounded-lg px-3.5 py-2 text-xs font-black transition ${
                profileTab === 'payouts'
                  ? 'bg-emerald-400 text-black'
                  : 'bg-[#070709] text-slate-400 hover:text-white'
              }`}
            >
              💸 PRIZE PAYOUTS ({payoutHistory.length})
            </button>
            <button
              onClick={() => setProfileTab('details')}
              className={`rounded-lg px-3.5 py-2 text-xs font-black transition ${
                profileTab === 'details'
                  ? 'bg-amber-400 text-black'
                  : 'bg-[#070709] text-slate-400 hover:text-white'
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
                  {!isInspectingOther && (
                    <button
                      onClick={() => navigate('/tournaments')}
                      className="mt-3 rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-black"
                    >
                      EXPLORE TOURNAMENTS ⚔️
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {matchHistory.map((m, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-[#070709] p-3.5 text-xs"
                    >
                      <div>
                        <p className="font-gaming text-sm text-white">{m.title}</p>
                        <p className="text-[11px] text-slate-400">
                          {m.category} • {m.date}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                          {m.status}
                        </span>
                        <p className="mt-1 font-bold text-emerald-400">{m.entryFee}</p>
                      </div>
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
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-[#070709] p-3.5 text-xs"
                    >
                      <div>
                        <p className="font-bold text-white">{pay.note}</p>
                        <p className="text-[11px] text-slate-400">{pay.date}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-gaming text-base text-emerald-400">+{pay.amount}</p>
                        <span className="text-[10px] font-bold text-emerald-300">{pay.status}</span>
                      </div>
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
                <p>
                  <span className="text-slate-400">Email:</span>{' '}
                  <strong className="text-white">{activeProfile.email}</strong>
                </p>
                <p>
                  <span className="text-slate-400">Mobile / WhatsApp:</span>{' '}
                  <strong className="text-white">{activeProfile.phone || 'Not Added'}</strong>
                </p>
                <p>
                  <span className="text-slate-400">Free Fire IGN:</span>{' '}
                  <strong className="text-white">{activeProfile.ffName || 'Not Set'}</strong>
                </p>
                <p>
                  <span className="text-slate-400">Free Fire UID:</span>{' '}
                  <strong className="font-mono text-amber-300">
                    {activeProfile.ffUid || 'Not Set'}
                  </strong>
                </p>
                <p>
                  <span className="text-slate-400">Payout UPI ID:</span>{' '}
                  <strong className="font-mono text-emerald-400">
                    {activeProfile.upiId || 'Not Set'}
                  </strong>
                </p>
              </div>

              {activeProfile.qrPreview && (
                <div className="flex flex-col items-center justify-center rounded-xl border border-white/10 bg-[#070709] p-4">
                  <img
                    src={activeProfile.qrPreview}
                    alt="UPI QR"
                    className="h-36 w-36 rounded-lg bg-white p-1.5 object-contain"
                  />
                  <span className="mt-2 text-[11px] font-bold text-slate-300">
                    Registered Prize QR Code
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
