import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  Gamepad2,
  ImagePlus,
  PlusCircle,
  Shield,
  ShieldAlert,
  Sparkles,
  Swords,
  Target,
  Trash2,
  Trophy,
  Users,
  X,
  Zap,
} from 'lucide-react';
import CreateTournamentModal from '../components/CreateTournamentModal';

const CATEGORIES_DATA = {
  all: { id: 'all', title: 'All Matches', badge: '🔥 ALL FORMATS', icon: Trophy },
  last_zone: { id: 'last_zone', title: 'Last Zone Survival', badge: '🛡️ ZERO KILL / HEAL', icon: Shield },
  per_kill: { id: 'per_kill', title: 'Per Kill Mode', badge: '🎯 KILL & EARN', icon: Target },
  hybrid: { id: 'hybrid', title: 'Survival + Per Kill', badge: '🔥 HYBRID ARENA', icon: Flame },
  special: { id: 'special', title: 'Special Challenge Modes', badge: '🥊 CUSTOM RULES', icon: Swords },
  maha_tandav: { id: 'maha_tandav', title: '6v6 Maha Tandav', badge: '⚡ DOUBLE CASH PRIZE', icon: Zap },
};

const ENTRY_TIERS = [
  { id: 'All', label: 'All Tiers' },
  { id: '5', label: '₹5 Entry' },
  { id: '10', label: '₹10 Entry' },
  { id: '15', label: '₹15 Entry' },
  { id: '20', label: '₹20 Entry' },
  { id: '25', label: '₹25 Entry' },
];

const ADMIN_UPI_ID = 'sagar93927@fam';
const SUPABASE_URL = 'https://mpunhsycpsawxgznwnjh.supabase.co';
const SUPABASE_KEY = 'sb_publishable_xLAI-ML8s3YTs6VgI3tL9A_C6YOFHmc';
const API_BASE = 'https://onrender.com';

const sbHeaders = {
  apikey: SUPABASE_KEY,
  Authorization: `Bearer ${SUPABASE_KEY}`,
  'Content-Type': 'application/json',
};

export default function TournamentsPage() {
  const navigate = useNavigate();

  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [matchStatusTab, setMatchStatusTab] = useState('ACTIVE');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedTier, setSelectedTier] = useState('All');
  const [isCreatorOpen, setIsCreatorOpen] = useState(false);
  const [accessAlert, setAccessAlert] = useState('');
  const [payingTournament, setPayingTournament] = useState(null);

  const [events, setEvents] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [eventForm, setEventForm] = useState({ title: '', subtitle: '', tag: 'MEGA EVENT 🔥', image: '' });
  const [eventError, setEventError] = useState('');

  const [myTeamRole, setMyTeamRole] = useState(null);
  const [selectedPlayerProfile, setSelectedPlayerProfile] = useState(null);
  const [payoutAmount, setPayoutAmount] = useState('50');
  const [payoutMsg, setPayoutMsg] = useState('');

  const currentUser = (() => {
    try {
      const raw = localStorage.getItem('booyarewards_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  const isMainDeveloper = () => {
    if (!currentUser) return false;
    const devUsernames = ['admin', 'sagar', 'sagar_ff', 'sagar kumar', 'ₜᵍʳgtk_모✓'];
    const devEmails = ['sagar93927@gmail.com', 'admin@booyarewards.in'];
    return (
      devUsernames.includes(currentUser.username?.toLowerCase()) ||
      devEmails.includes(currentUser.email?.toLowerCase())
    );
  };

  const canHostTournaments = () => isMainDeveloper() || Boolean(myTeamRole?.canHostTournaments);
  const canManageEvents = () => isMainDeveloper() || Boolean(myTeamRole?.canManageEvents);
  const canManagePayouts = () => isMainDeveloper() || Boolean(myTeamRole?.canManagePayouts);

  const fetchAllData = async () => {
    try {
      const [tRes, eRes] = await Promise.all([
        fetch(`${SUPABASE_URL}/rest/v1/tournaments?select=*&order=id.desc`, { headers: sbHeaders }),
        fetch(`${SUPABASE_URL}/rest/v1/events?select=*&order=id.desc`, { headers: sbHeaders }),
      ]);

      if (tRes.ok) {
        const tRows = await tRes.json();
        if (Array.isArray(tRows)) setTournaments(tRows);
      }

      if (eRes.ok) {
        const eRows = await eRes.json();
        if (Array.isArray(eRows)) setEvents(eRows);
      }

      if (currentUser) {
        fetch(`${API_BASE}/api/v1/team`)
          .then((r) => r.json())
          .then((teamData) => {
            if (Array.isArray(teamData.team)) {
              const found = teamData.team.find(
                (m) => m.username?.toLowerCase() === currentUser.username?.toLowerCase()
              );
              setMyTeamRole(found || null);
            }
          })
          .catch(() => {});
      }
    } catch (err) {
      console.error('Supabase load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  useEffect(() => {
    if (events.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % events.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [events.length]);

  const handleEventImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setEventForm((prev) => ({ ...prev, image: reader.result }));
    reader.readAsDataURL(file);
  };

  const handlePublishEvent = async (e) => {
    e.preventDefault();
    setEventError('');
    if (!eventForm.image) {
      setEventError('Event ka Banner photo upload karna zaroori hai!');
      return;
    }
    const newEv = {
      id: Date.now(),
      title: eventForm.title.trim() || 'BOOYAREWARDS SPECIAL EVENT',
      subtitle: eventForm.subtitle.trim(),
      tag: eventForm.tag.trim() || 'LIVE EVENT 🔥',
      image: eventForm.image,
    };
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/events`, {
        method: 'POST',
        headers: sbHeaders,
        body: JSON.stringify(newEv),
      });
      if (res.ok) {
        setEvents((prev) => [newEv, ...prev]);
        setCurrentSlide(0);
        setEventForm({ title: '', subtitle: '', tag: 'MEGA EVENT 🔥', image: '' });
        setIsEventModalOpen(false);
      } else {
        setEventError('Event upload failed.');
      }
    } catch {
      setEventError('Event upload failed.');
    }
  };

  const handleDeleteEvent = async (evId) => {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/events?id=eq.${evId}`, {
        method: 'DELETE',
        headers: sbHeaders,
      });
      if (res.ok) {
        setEvents((prev) => prev.filter((item) => item.id !== evId));
        setCurrentSlide(0);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenCreator = () => {
    if (!currentUser) {
      navigate('/auth');
      return;
    }
    if (canHostTournaments()) {
      setAccessAlert('');
      setIsCreatorOpen(true);
    } else {
      setAccessAlert('Host feature sirf BOOYAREWARDS Developer aur Tournament Allotted Team ke liye hai!');
      setTimeout(() => setAccessAlert(''), 5000);
    }
  };

  const handleDeleteTournament = async (tId) => {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/tournaments?id=eq.${tId}`, {
        method: 'DELETE',
        headers: sbHeaders,
      });
      if (res.ok) setTournaments((prev) => prev.filter((item) => item.id !== tId));
    } catch (err) {
      console.error(err);
    }
  };

  const handleTriggerJoin = (t) => {
    if (!currentUser) {
      navigate('/auth');
      return;
    }
    const joinedList = t.joinedPlayers || [];
    if (joinedList.some((p) => p.username === currentUser.username)) return;
    if (joinedList.length >= (t.maxSlots || 48)) return;

    if (t.entryFee === 'FREE' || t.entryFee === '₹0' || !t.entryFee) {
      finalizeJoin(t.id);
    } else {
      setPayingTournament(t);
    }
  };

  const finalizeJoin = async (tId) => {
    const target = tournaments.find((item) => item.id === tId);
    if (!target) return;

    const playerCard = {
      username: currentUser.username,
      fullName: currentUser.fullName || currentUser.username,
      ffName: currentUser.ffName || '',
      ffUid: currentUser.ffUid || '',
      dpPreview: currentUser.dpPreview || '',
      bio: currentUser.bio || '',
      instaLink: currentUser.instaLink || '',
      level: currentUser.level || 1,
      wins: currentUser.wins || 0,
      matches: currentUser.matches || 0,
      upiId: currentUser.upiId || '',
      qrPreview: currentUser.qrPreview || '',
      phone: currentUser.phone || '',
    };

    const existingJoined = Array.isArray(target.joinedPlayers) ? target.joinedPlayers : [];
    const updatedJoined = existingJoined.some((p) => p.username === playerCard.username)
      ? existingJoined
      : [...existingJoined, playerCard];

    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/tournaments?id=eq.${tId}`, {
        method: 'PATCH',
        headers: sbHeaders,
        body: JSON.stringify({ joinedPlayers: updatedJoined }),
      });

      if (res.ok) {
        setTournaments((prev) =>
          prev.map((item) => (item.id === tId ? { ...item, joinedPlayers: updatedJoined } : item))
        );
      }

      fetch(`${API_BASE}/api/v1/tournaments/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tournamentId: tId,
          username: currentUser.username,
          email: currentUser.email,
        }),
      }).catch(() => {});
    } catch (err) {
      console.error(err);
    } finally {
      setPayingTournament(null);
    }
  };

  const handleEndTournament = async (tId) => {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/tournaments?id=eq.${tId}`, {
        method: 'PATCH',
        headers: sbHeaders,
        body: JSON.stringify({ status: 'ENDED' }),
      });
      if (res.ok) {
        setTournaments((prev) =>
          prev.map((item) => (item.id === tId ? { ...item, status: 'ENDED' } : item))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendPrizePayout = async () => {
    if (!selectedPlayerProfile) return;
    setPayoutMsg('');
    try {
      const res = await fetch(`${API_BASE}/api/v1/users/payout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: selectedPlayerProfile.username,
          addAmount: Number(payoutAmount) || 0,
          addWin: true,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setPayoutMsg(`₹${payoutAmount} credited to @${selectedPlayerProfile.username}! ✓`);
        setSelectedPlayerProfile((prev) => ({ ...prev, wins: data.user?.wins ?? prev.wins }));
      }
    } catch {
      setPayoutMsg('Payout update failed.');
    }
  };

  const getRoomUnlockStatus = (matchTimestamp) => {
    if (!matchTimestamp) return { isUnlocked: false, timeLeftText: 'In 15 Min' };
    const diffMs = matchTimestamp - Date.now();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins <= 15 && diffMs > -7200000) return { isUnlocked: true, timeLeftText: 'UNLOCKED NOW 🔓' };
    if (diffMins <= 0) return { isUnlocked: true, timeLeftText: 'MATCH LIVE 🔥' };
    return { isUnlocked: false, timeLeftText: `Unlocks in ${diffMins - 15}m` };
  };

  const filteredMatches = tournaments.filter((t) => {
    if ((t.status || 'ACTIVE') !== matchStatusTab) return false;
    if (matchStatusTab === 'ACTIVE') {
      if (selectedCategory !== 'all' && (t.categoryKey || 'last_zone') !== selectedCategory) return false;
      if (selectedTier !== 'All') {
        const numericFee = parseInt(String(t.entryFee).replace(/\D/g, ''), 10) || 0;
        if (numericFee !== Number(selectedTier)) return false;
      }
    }
    return true;
  });

  return (
    <div className="bg-arena-hud min-h-screen pb-24 pt-4 text-white sm:py-8">
      <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
        {/* EVENT CAROUSEL */}
        {events.length > 0 && (
          <div className="relative mb-5 overflow-hidden rounded-2xl border border-amber-400/50 bg-[#111115] shadow-[0_0_30px_rgba(250,204,21,0.2)]">
            <div
              className="flex transition-transform duration-700 ease-out"
              style={{ transform: `translateX(-${currentSlide * 100}%)` }}
            >
              {events.map((ev) => (
                <div key={ev.id} className="relative w-full shrink-0">
                  <img src={ev.image} alt={ev.title} className="h-44 w-full object-cover sm:h-64" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2 sm:bottom-5 sm:left-6 sm:right-6">
                    <div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-black text-black">
                        <Sparkles className="h-3 w-3" /> {ev.tag}
                      </span>
                      <h2 className="font-gaming mt-1 text-xl text-white sm:text-3xl">{ev.title}</h2>
                      {ev.subtitle && <p className="text-xs text-slate-200 sm:text-sm">{ev.subtitle}</p>}
                    </div>
                    {canManageEvents() && (
                      <button
                        type="button"
                        onClick={() => handleDeleteEvent(ev.id)}
                        className="flex items-center gap-1 rounded-lg bg-red-600/90 px-3 py-1.5 text-[10px] font-black text-white hover:bg-red-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> DELETE
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {events.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setCurrentSlide((p) => (p - 1 + events.length) % events.length)}
                  className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-1.5 text-white hover:bg-amber-400 hover:text-black"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentSlide((p) => (p + 1) % events.length)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-1.5 text-white hover:bg-amber-400 hover:text-black"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
        )}

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#111115] p-4 shadow-lg sm:p-6">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-0.5 text-[10px] font-black text-amber-300">
              <Trophy className="h-3.5 w-3.5" /> OFFICIAL BATTLEGROUND ARENA ⚔️
            </div>
            <h1 className="font-gaming mt-1 text-2xl text-white sm:text-3xl">FREE FIRE TOURNAMENTS</h1>
            <p className="text-[11px] text-slate-400">Instant Supabase Cloud Sync • Tap any joined player to view Profile</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canManageEvents() && (
              <button
                onClick={() => setIsEventModalOpen(true)}
                className="flex shrink-0 items-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-400/15 px-3.5 py-3 text-xs font-black text-amber-300 hover:bg-amber-400/25 active:scale-95"
              >
                <ImagePlus className="h-4 w-4" />
                <span>+ EVENT SLIDE</span>
              </button>
            )}
            <button
              onClick={handleOpenCreator}
              className="flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 px-4 py-3 text-xs font-black text-black shadow-[0_0_20px_rgba(250,204,21,0.4)] active:scale-95 sm:px-5"
            >
              <PlusCircle className="h-4 w-4" />
              <span className="hidden sm:inline">+ HOST TOURNAMENT</span>
              <span className="sm:hidden">+ HOST</span>
            </button>
          </div>
        </div>

        {accessAlert && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/15 p-3 text-xs font-semibold text-amber-200">
            <ShieldAlert className="h-5 w-5 shrink-0 text-amber-400" />
            <span>{accessAlert}</span>
          </div>
        )}

        {/* LIVE vs FINISHED TOGGLE */}
        <div className="mt-4 flex gap-2 rounded-xl border border-white/10 bg-[#0A0A0D] p-1.5">
          <button
            onClick={() => setMatchStatusTab('ACTIVE')}
            className={`flex-1 rounded-lg py-2.5 text-xs font-black transition ${
              matchStatusTab === 'ACTIVE' ? 'bg-amber-400 text-black shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            🔥 LIVE & UPCOMING MATCHES
          </button>
          <button
            onClick={() => setMatchStatusTab('ENDED')}
            className={`flex-1 rounded-lg py-2.5 text-xs font-black transition ${
              matchStatusTab === 'ENDED' ? 'bg-amber-400 text-black shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            🏁 FINISHED / ENDED MATCHES
          </button>
        </div>

        {/* Categories & Tiers */}
        {matchStatusTab === 'ACTIVE' && (
          <>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
              {Object.values(CATEGORIES_DATA).map((cat) => {
                const Icon = cat.icon;
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      setSelectedTier('All');
                    }}
                    className={`flex flex-col items-start justify-between rounded-xl border p-3 text-left transition active:scale-95 ${
                      isSelected
                        ? 'border-amber-400 bg-gradient-to-br from-amber-500/20 to-yellow-500/10 text-white'
                        : 'border-white/10 bg-[#0A0A0D] text-slate-400 hover:border-white/20'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <Icon className={`h-4 w-4 ${isSelected ? 'text-amber-400' : 'text-slate-500'}`} />
                      {isSelected && <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />}
                    </div>
                    <div className="mt-2">
                      <p className="text-[10px] font-bold text-slate-400">{cat.badge}</p>
                      <p className="font-gaming mt-0.5 text-xs text-white sm:text-sm">{cat.title}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
              {ENTRY_TIERS.map((tier) => (
                <button
                  key={tier.id}
                  onClick={() => setSelectedTier(tier.id)}
                  className={`shrink-0 rounded-xl px-4 py-2 text-xs font-bold transition active:scale-95 ${
                    selectedTier === tier.id
                      ? 'border border-amber-400 bg-amber-400 text-black'
                      : 'border border-white/10 bg-[#0A0A0D] text-slate-300 hover:border-white/25'
                  }`}
                >
                  {tier.label}
                </button>
              ))}
            </div>
          </>
        )}

        {/* Matches Grid */}
        <div className="mt-6">
          <p className="font-gaming mb-3 text-base text-white">
            {matchStatusTab === 'ACTIVE' ? 'AVAILABLE MATCHES' : 'FINISHED MATCHES'} ({filteredMatches.length})
          </p>

          {loading ? (
            <div className="rounded-2xl border border-white/10 bg-[#0A0A0D] p-10 text-center text-xs text-slate-400">
              Loading matches from Supabase Cloud...
            </div>
          ) : filteredMatches.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-[#0A0A0D] p-8 text-center sm:p-12">
              <Gamepad2 className="mx-auto h-8 w-8 text-amber-400" />
              <h3 className="font-gaming mt-3 text-lg text-white">
                {matchStatusTab === 'ACTIVE' ? 'ABHI KOI MATCH SCHEDULE NAHI HAI ⏳' : 'ABHI KOI FINISHED MATCH NAHI HAI 🏁'}
              </h3>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredMatches.map((t) => {
                const joinedList = Array.isArray(t.joinedPlayers) ? t.joinedPlayers : [];
                const isJoined = currentUser ? joinedList.some((p) => p.username === currentUser.username) : false;
                const isFull = joinedList.length >= (t.maxSlots || 48);
                const unlockInfo = getRoomUnlockStatus(t.matchTimestamp);
                const isEnded = (t.status || 'ACTIVE') === 'ENDED';
                const displayPrize = String(t.winningReward || '').includes('Pool (UPI Payout)')
                  ? 'AS PER POSTER DETAILS 🏆'
                  : t.winningReward || 'AS PER POSTER DETAILS 🏆';

                return (
                  <div key={t.id} className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111115] p-4 shadow-lg sm:p-5">
                    <div>
                      {t.thumbnail && (
                        <div className="mb-3 overflow-hidden rounded-xl border border-white/10">
                          <img src={t.thumbnail} alt={t.title} className="h-40 w-full object-cover sm:h-44" />
                        </div>
                      )}

                      <div className="flex items-center justify-between text-[11px] font-bold">
                        <span className="rounded bg-amber-500/20 px-2 py-0.5 text-amber-300">
                          {t.game?.toUpperCase()} • {t.mode}
                        </span>
                        <div className="flex items-center gap-2">
                          {isEnded ? (
                            <span className="rounded bg-amber-500/20 px-2 py-0.5 text-amber-300">🏁 ENDED</span>
                          ) : (
                            <span className="text-emerald-400">● ACTIVE</span>
                          )}
                          {canHostTournaments() && (
                            <button
                              type="button"
                              onClick={() => handleDeleteTournament(t.id)}
                              className="flex items-center gap-1 rounded bg-red-500/20 px-2 py-0.5 text-[10px] font-black text-red-400 hover:bg-red-500/35"
                            >
                              <Trash2 className="h-3 w-3" /> DELETE
                            </button>
                          )}
                        </div>
                      </div>

                      <h3 className="font-gaming mt-2 text-lg text-white sm:text-xl">{t.title}</h3>
                      {t.startsIn && <p className="mt-0.5 text-[11px] text-slate-400">📅 {t.startsIn}</p>}

                      <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-[#070709] p-2.5 text-xs">
                        <div>
                          <p className="text-[10px] text-slate-400">ENTRY FEE</p>
                          <p className="font-gaming text-sm text-emerald-400">{t.entryFee}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400">SLOTS FILLED</p>
                          <p className="font-gaming text-sm text-amber-300">
                            {joinedList.length} / {t.maxSlots || 48}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 rounded-xl border border-white/10 bg-[#070709] p-2.5">
                        <div className="mb-2 flex items-center justify-between">
                          <span className="flex items-center gap-1 text-[10px] font-bold text-slate-300">
                            <Users className="h-3.5 w-3.5 text-amber-400" /> JOINED PLAYERS ({joinedList.length})
                          </span>
                          <span className="text-[9px] text-amber-400">Tap profile</span>
                        </div>

                        {joinedList.length === 0 ? (
                          <p className="py-2 text-center text-[11px] text-slate-500">Abhi kisi ne join nahi kiya!</p>
                        ) : (
                          <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-none">
                            {joinedList.map((player, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => {
                                  setPayoutMsg('');
                                  setSelectedPlayerProfile(player);
                                }}
                                className="flex w-24 shrink-0 flex-col items-center rounded-xl border border-white/10 bg-[#111115] p-2 text-center hover:border-amber-400/60"
                              >
                                {player.dpPreview ? (
                                  <img src={player.dpPreview} alt={player.username} className="h-11 w-11 rounded-full border border-amber-400/50 object-cover" />
                                ) : (
                                  <div className="flex h-11 w-11 items-center justify-center rounded-full border border-amber-400/40 bg-amber-500/15 font-gaming text-sm text-amber-300">
                                    {(player.username || 'P')[0].toUpperCase()}
                                  </div>
                                )}
                                <p className="mt-1.5 w-full truncate text-[10px] font-bold text-white">@{player.username}</p>
                                <span className="mt-1 rounded bg-amber-500/15 px-1.5 py-0.5 text-[8px] font-bold text-amber-300">Profile</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {isJoined && !isEnded && (
                        <div className="mt-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-amber-300">🔐 ROOM PASSWORD:</span>
                            <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                              {unlockInfo.timeLeftText}
                            </span>
                          </div>
                          {unlockInfo.isUnlocked ? (
                            <div className="mt-2 rounded-lg bg-[#070709] p-2 text-center font-mono text-sm font-bold text-amber-300">
                              {t.roomPassword}
                            </div>
                          ) : (
                            <p className="mt-1.5 text-[11px] text-slate-300">Match se 15 min pehle unlock hoga.</p>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 border-t border-white/10 pt-3">
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <div>
                          <p className="text-[10px] text-slate-400">PRIZE POOL</p>
                          <p className="font-gaming text-sm text-amber-300">{displayPrize}</p>
                        </div>
                        {canHostTournaments() && !isEnded && (
                          <button
                            onClick={() => handleEndTournament(t.id)}
                            className="shrink-0 rounded-lg border border-amber-400/40 bg-amber-400/15 px-2.5 py-1.5 text-[10px] font-black text-amber-300"
                          >
                            END MATCH 🏁
                          </button>
                        )}
                      </div>

                      {!isEnded ? (
                        <button
                          onClick={() => handleTriggerJoin(t)}
                          disabled={isJoined || isFull}
                          className={`w-full rounded-xl py-2.5 text-xs font-black transition ${
                            isJoined
                              ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                              : isFull
                              ? 'border border-red-500/40 bg-red-500/20 text-red-300'
                              : 'bg-gradient-to-r from-amber-400 to-yellow-500 text-black'
                          }`}
                        >
                          {isJoined ? 'SLOT CONFIRMED ✓' : isFull ? '🔒 ROOM FULL' : `JOIN ARENA (${t.entryFee}) ⚔️`}
                        </button>
                      ) : (
                        <div className="rounded-xl border border-white/10 bg-[#070709] py-2 text-center text-[11px] font-bold text-slate-400">
                          Match Finished
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ADD EVENT MODAL */}
      {isEventModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-2xl border border-amber-400/50 bg-[#0B0D17] p-6 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-gaming text-lg text-amber-300">🎞️ ADD EVENT SLIDE BANNER</h3>
              <button onClick={() => setIsEventModalOpen(false)} className="p-1 text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handlePublishEvent} className="mt-4 space-y-4 text-xs">
              {eventError && <div className="rounded-xl bg-red-500/20 p-2.5 text-red-300">{eventError}</div>}
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-amber-400/50 bg-[#070709] p-4">
                {eventForm.image ? (
                  <img src={eventForm.image} alt="Preview" className="h-28 w-full rounded-lg object-cover" />
                ) : (
                  <span className="font-bold text-slate-300">Upload Event Slide Banner Image *</span>
                )}
                <input type="file" accept="image/*" onChange={handleEventImageUpload} className="hidden" />
              </label>
              <input
                type="text"
                value={eventForm.title}
                onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                placeholder="Event Title (Optional)"
                className="w-full rounded-xl border border-white/15 bg-[#070709] px-3.5 py-2.5 text-white outline-none"
              />
              <input
                type="text"
                value={eventForm.subtitle}
                onChange={(e) => setEventForm({ ...eventForm, subtitle: e.target.value })}
                placeholder="Subtitle / Offer Info"
                className="w-full rounded-xl border border-white/15 bg-[#070709] px-3.5 py-2.5 text-white outline-none"
              />
              <button type="submit" className="w-full rounded-xl bg-amber-400 py-3 font-black text-black">
                PUBLISH EVENT SLIDE 🚀
              </button>
            </form>
          </div>
        </div>
      )}

      {/* PLAYER PROFILE MODAL */}
      {selectedPlayerProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
          <div className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-amber-500/40 bg-[#0B0D17] p-5 text-white">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="font-gaming text-sm text-amber-300">PLAYER ESPORTS PROFILE</span>
              <button onClick={() => setSelectedPlayerProfile(null)} className="p-1 text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 text-center">
              <h3 className="font-gaming text-lg text-white">{selectedPlayerProfile.fullName || selectedPlayerProfile.username}</h3>
              <p className="text-xs font-bold text-amber-400">@{selectedPlayerProfile.username}</p>
              <p className="mt-1 text-xs text-slate-300">FF: {selectedPlayerProfile.ffName} • UID: {selectedPlayerProfile.ffUid}</p>
            </div>
            {canManagePayouts() && (
              <div className="mt-4 space-y-2.5 rounded-xl border border-amber-400/40 bg-amber-500/10 p-3.5 text-xs">
                <p>UPI ID: <strong className="font-mono text-emerald-400">{selectedPlayerProfile.upiId || 'N/A'}</strong></p>
                {selectedPlayerProfile.qrPreview && (
                  <img src={selectedPlayerProfile.qrPreview} alt="QR" className="mx-auto h-32 w-32 rounded bg-white p-1 object-contain" />
                )}
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={payoutAmount}
                    onChange={(e) => setPayoutAmount(e.target.value)}
                    className="w-24 rounded-lg bg-[#070709] px-2.5 py-2 text-xs font-bold text-white"
                  />
                  <button onClick={handleSendPrizePayout} className="flex-1 rounded-lg bg-emerald-500 py-2 font-black text-black">
                    + CREDIT EARNING
                  </button>
                </div>
                {payoutMsg && <p className="text-center font-bold text-emerald-300">{payoutMsg}</p>}
              </div>
            )}
          </div>
        </div>
      )}

      {/* DIRECT UPI PAYMENT MODAL */}
      {payingTournament && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-2xl border border-amber-400/50 bg-[#0B0D17] p-6 text-white">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-gaming text-lg text-amber-300">⚡ DIRECT UPI PAYMENT</h3>
              <button onClick={() => setPayingTournament(null)} className="p-1 text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-xs">
              <p>Match: <strong>{payingTournament.title}</strong></p>
              <p>Entry Fee: <strong className="text-emerald-400">{payingTournament.entryFee}</strong></p>
              <p>Admin UPI: <strong className="font-mono text-amber-300">{ADMIN_UPI_ID}</strong></p>
              <a
                href={`upi://pay?pa=${ADMIN_UPI_ID}&pn=BOOYAREWARDS&am=${String(payingTournament.entryFee).replace('₹', '')}&cu=INR`}
                className="block w-full rounded-xl bg-amber-400 py-3 text-center font-black text-black"
              >
                💳 PAY {payingTournament.entryFee} VIA UPI APP
              </a>
              <button
                onClick={() => finalizeJoin(payingTournament.id)}
                className="w-full rounded-xl border border-emerald-500/40 bg-emerald-500/20 py-3 font-bold text-emerald-300"
              >
                I HAVE PAID! CONFIRM SLOT ✓
              </button>
            </div>
          </div>
        </div>
      )}

      <CreateTournamentModal
        isOpen={isCreatorOpen}
        onClose={() => setIsCreatorOpen(false)}
        onCreated={(newT) => setTournaments((prev) => [newT, ...prev])}
      />
    </div>
  );
}
