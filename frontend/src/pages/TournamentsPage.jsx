import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Eye,
  FileText,
  Flame,
  Gamepad2,
  ImagePlus,
  PlusCircle,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Swords,
  Target,
  Trash2,
  Trophy,
  Upload,
  UserMinus,
  Users,
  X,
  Zap,
} from 'lucide-react';
import CreateTournamentModal from '../components/CreateTournamentModal';

const CATEGORIES_DATA = {
  all: { id: 'all', title: 'ALL TOURNAMENTS', badge: '🔥 ALL LIVE', icon: Sparkles },
  per_kill: { id: 'per_kill', title: 'PER KILL EARN', badge: '🎯 KILL & EARN', icon: Target },
  last_zone: { id: 'last_zone', title: 'LAST ZONE SURVIVAL', badge: '🛡️ ZERO KILL', icon: Shield },
  esport_pressure: { id: 'esport_pressure', title: 'ESPORT PRESSURE', badge: '🔥 PRO LOBBY', icon: Flame },
  maha_tandav: { id: 'maha_tandav', title: '6V6 MAHA TANDAV', badge: '⚡ CLASH 6V6', icon: Zap },
  squad_4v4: { id: 'squad_4v4', title: '4V4 SQUAD', badge: '👥 CLASH 4V4', icon: Users },
  yt_esport: { id: 'yt_esport', title: 'YT GAMERS ESPORT PRESSURE', badge: '🏆 CREATOR CUP', icon: Trophy },
  special: { id: 'special', title: 'SPECIAL FIGHT', badge: '🥊 CUSTOM RULES', icon: Swords },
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
const API_BASE = 'https://booyarewards-api.onrender.com';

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

  const [detailTournament, setDetailTournament] = useState(null);
  const [isAuditPanelOpen, setIsAuditPanelOpen] = useState(false);
  const [auditTournamentId, setAuditTournamentId] = useState('ALL'); const [auditSearch, setAuditSearch] = useState(''); const [auditStatusFilter, setAuditStatusFilter] = useState('ACTIVE');
  const [viewingResultTournament, setViewingResultTournament] = useState(null);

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

  const isTeamOrAdmin = () => isMainDeveloper() || Boolean(myTeamRole);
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
        fetch(`${SUPABASE_URL}/rest/v1/team_roles?select=*`, { headers: sbHeaders })
          .then((r) => r.json())
          .then((rows) => {
            if (Array.isArray(rows)) {
              const found = rows.find(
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
    const joinedList = Array.isArray(t.joinedPlayers) ? t.joinedPlayers : [];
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
      paidAmount: target.entryFee || '₹0', isCreator: Boolean(currentUser.isCreator),
      paymentStatus: 'PENDING', joinedAt: Date.now(),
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
        if (detailTournament?.id === tId) {
          setDetailTournament((prev) => ({ ...prev, joinedPlayers: updatedJoined }));
        }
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

  const handleRemovePlayerFromTournament = async (tId, targetUsername) => {
    const target = tournaments.find((item) => item.id === tId);
    if (!target) return;
    const updatedJoined = (Array.isArray(target.joinedPlayers) ? target.joinedPlayers : []).filter(
      (p) => p.username !== targetUsername
    );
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
        if (detailTournament?.id === tId) {
          setDetailTournament((prev) => ({ ...prev, joinedPlayers: updatedJoined }));
        }
      }
    } catch (err) {
      console.error(err);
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

  const handleUploadResultSheet = async (tId, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = async () => {
      const fileDataUrl = reader.result;
      try {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/tournaments?id=eq.${tId}`, {
          method: 'PATCH',
          headers: sbHeaders,
          body: JSON.stringify({ resultSheet: fileDataUrl }),
        });
        if (res.ok) {
          setTournaments((prev) =>
            prev.map((item) => (item.id === tId ? { ...item, resultSheet: fileDataUrl } : item))
          );
          if (detailTournament?.id === tId) {
            setDetailTournament((prev) => ({ ...prev, resultSheet: fileDataUrl }));
          }
        }
      } catch (err) {
        console.error(err);
      }
    };
    reader.readAsDataURL(file);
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
      if (selectedCategory !== 'all' && (t.categoryKey || 'per_kill') !== selectedCategory) return false;
      if (selectedTier !== 'All') {
        const numericFee = parseInt(String(t.entryFee).replace(/\D/g, ''), 10) || 0;
        if (numericFee !== Number(selectedTier)) return false;
      }
    }
    return true;
  });

  const allAuditEntries = tournaments.flatMap((t) => {
    if (auditTournamentId !== 'ALL' && String(t.id) !== String(auditTournamentId)) return [];
    const list = Array.isArray(t.joinedPlayers) ? t.joinedPlayers : [];
    return list.map((p) => ({
      tournamentId: t.id,
      tournamentTitle: t.title,
      entryFee: t.entryFee || '₹0',
      player: p,
    }));
  });

  return (
    <div className="bg-arena-hud min-h-screen pb-24 pt-4 text-white sm:py-8">
      <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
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
            <p className="text-[11px] text-slate-400">Tap Details for Full Poster & Roster • Instant Slot Confirmation</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canManagePayouts() && (<button onClick={() => setIsAuditPanelOpen(true)}
                className="flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald-400/50 bg-emerald-500/15 px-3.5 py-3 text-xs font-black text-emerald-300 hover:bg-emerald-500/25 active:scale-95"
              >
                <ClipboardCheck className="h-4 w-4" />
                <span>PAYMENT & PLAYER PANEL ({allAuditEntries.length})</span>
              </button>
            )}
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

        {/* COMPACT 7-FORMAT STRIP (MOBILE SWIPE + DESKTOP 7-COL GRID) */}
        <div className="mt-3.5 flex gap-2 overflow-x-auto pb-1 scrollbar-none lg:grid lg:grid-cols-8 lg:overflow-visible">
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
                className={`flex min-w-[122px] shrink-0 flex-col justify-between rounded-xl border px-3 py-2 text-left transition active:scale-95 lg:min-w-0 ${
                  isSelected
                    ? 'border-amber-400 bg-gradient-to-br from-amber-500/25 to-yellow-500/10 text-white shadow-[0_0_15px_rgba(250,204,21,0.2)]'
                    : 'border-white/10 bg-[#0A0A0D]/95 text-slate-400 hover:border-white/25'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-1">
                  <span className={`rounded p-1 ${isSelected ? 'bg-amber-400 text-black' : 'bg-white/5 text-amber-400'}`}>
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="truncate text-[8px] font-black tracking-wider text-amber-300/90">{cat.badge}</span>
                </div>
                <p className="font-gaming mt-1.5 line-clamp-1 text-xs text-white">{cat.title}</p>
              </button>
            );
          })}
        </div>

        {/* COMPACT ENTRY TIERS + DEDICATED LIVE / ENDED STATUS SWITCH */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0A0A0D]/95 px-2.5 py-2">
          <div className="flex gap-1.5 overflow-x-auto scrollbar-none">
            {ENTRY_TIERS.map((tier) => (
              <button
                key={tier.id}
                onClick={() => setSelectedTier(tier.id)}
                className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-bold transition active:scale-95 ${
                  selectedTier === tier.id
                    ? 'bg-amber-400 text-black shadow'
                    : 'bg-[#111115] text-slate-300 hover:text-white'
                }`}
              >
                {tier.label}
              </button>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-1 rounded-lg border border-white/10 bg-[#111115] p-1 text-[10px] font-black">
            <button
              type="button"
              onClick={() => setMatchStatusTab('ACTIVE')}
              className={`rounded-md px-2.5 py-1 transition ${
                matchStatusTab === 'ACTIVE' ? 'bg-amber-400 text-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              🔥 LIVE
            </button>
            <button
              type="button"
              onClick={() => setMatchStatusTab('ENDED')}
              className={`rounded-md px-2.5 py-1 transition ${
                matchStatusTab === 'ENDED' ? 'bg-amber-400 text-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              🏁 ENDED
            </button>
          </div>
        </div>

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
                        <div
                          onClick={() => setDetailTournament(t)}
                          className="group relative mb-3 cursor-pointer overflow-hidden rounded-xl border border-white/10"
                        >
                          <img src={t.thumbnail} alt={t.title} className="h-44 w-full object-cover transition group-hover:scale-105" />
                          <span className="absolute bottom-2 right-2 rounded-lg bg-black/80 px-2.5 py-1 text-[10px] font-black text-amber-300 backdrop-blur">
                            🔍 TAP FOR FULL POSTER
                          </span>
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
                          <button
                            type="button"
                            onClick={() => setDetailTournament(t)}
                            className="text-[10px] font-black text-amber-400 hover:underline"
                          >
                            View Full List →
                          </button>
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
                                className={`flex w-24 shrink-0 flex-col items-center rounded-xl border p-2 text-center ${player.isCreator ? "border-red-500 bg-gradient-to-b from-red-600/25 to-amber-500/15 shadow-[0_0_12px_rgba(239,68,68,0.4)]" : "border-white/10 bg-[#111115] hover:border-amber-400/60"}`}
                              >
                                {player.dpPreview ? (
                                  <img src={player.dpPreview} alt={player.username} className="h-11 w-11 rounded-full border border-amber-400/50 object-cover" />
                                ) : (
                                  <div className="flex h-11 w-11 items-center justify-center rounded-full border border-amber-400/40 bg-amber-500/15 font-gaming text-sm text-amber-300">
                                    {(player.username || 'P')[0].toUpperCase()}
                                  </div>
                                )}
                                <p className="mt-1.5 w-full truncate text-[10px] font-bold text-white">@{player.username}</p>
                                {player.isCreator ? <span className="mt-1 rounded bg-red-600 px-1.5 py-0.5 text-[8px] font-black text-white">🎥 CREATOR</span> : <span className="mt-1 rounded bg-amber-500/15 px-1.5 py-0.5 text-[8px] font-bold text-amber-300">Profile</span>}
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

                      {isEnded && (
                        <div className="mt-3 space-y-2.5">
                          {isJoined && !t.resultSheet && (
                            <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-3 text-xs">
                              <div className="flex items-center gap-1.5 font-black text-amber-300">
                                <Clock className="h-4 w-4 animate-spin" />
                                <span>BOOYA REWARDS TEAM IS VERIFYING YOUR MATCH</span>
                              </div>
                              <p className="mt-1 text-[11px] leading-relaxed text-slate-200">
                                Please be patient. Your match is being verified and the official result list will be shown within <strong>30 minutes</strong>, after which your winning prize money will be credited to your UPI.
                              </p>
                            </div>
                          )}

                          {t.resultSheet && (
                            <button
                              type="button"
                              onClick={() => setViewingResultTournament(t)}
                              className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-500/15 py-2.5 text-xs font-black text-emerald-300 hover:bg-emerald-500/25"
                            >
                              <FileText className="h-4 w-4" />
                              <span>🏆 VIEW OFFICIAL MATCH RESULT</span>
                            </button>
                          )}

                          {isTeamOrAdmin() && (
                            <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-amber-400/50 bg-[#070709] py-2.5 text-[11px] font-black text-amber-300 hover:border-amber-400">
                              <Upload className="h-4 w-4" />
                              <span>{t.resultSheet ? 'UPDATE RESULT (IMAGE / PDF)' : '+ UPLOAD RESULT (IMAGE / PDF)'}</span>
                              <input
                                type="file"
                                accept="image/*,application/pdf"
                                onChange={(e) => handleUploadResultSheet(t.id, e)}
                                className="hidden"
                              />
                            </label>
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

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setDetailTournament(t)}
                          className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#070709] px-3.5 py-2.5 text-xs font-black text-amber-300 hover:border-amber-400/50"
                        >
                          <Eye className="h-4 w-4" />
                          <span>DETAILS</span>
                        </button>

                        {!isEnded ? (
                          <button
                            onClick={() => handleTriggerJoin(t)}
                            disabled={isJoined || isFull}
                            className={`flex-1 rounded-xl py-2.5 text-xs font-black transition ${
                              isJoined
                                ? 'border border-emerald-500/40 bg-emerald-500/20 text-emerald-300'
                                : isFull
                                ? 'border border-red-500/40 bg-red-500/20 text-red-300'
                                : 'bg-gradient-to-r from-amber-400 to-yellow-500 text-black'
                            }`}
                          >
                            {isJoined ? 'JOINED ✓' : isFull ? '🔒 ROOM FULL' : `JOIN (${t.entryFee}) ⚔️`}
                          </button>
                        ) : (
                          <div className="flex-1 rounded-xl border border-white/10 bg-[#070709] py-2.5 text-center text-[11px] font-bold text-slate-400">
                            Match Ended
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* TOURNAMENT FULL DETAILS MODAL */}
      {detailTournament && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
          <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-amber-400/50 bg-[#0B0D17] p-5 text-white shadow-2xl sm:p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <span className="text-[10px] font-black text-amber-400">{detailTournament.categoryLabel}</span>
                <h3 className="font-gaming text-xl text-white sm:text-2xl">{detailTournament.title}</h3>
              </div>
              <button onClick={() => setDetailTournament(null)} className="rounded-lg p-1.5 text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {detailTournament.thumbnail && (
                <div className="overflow-hidden rounded-xl border border-amber-400/30 bg-black">
                  <img
                    src={detailTournament.thumbnail}
                    alt={detailTournament.title}
                    className="max-h-96 w-full object-contain"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-white/10 bg-[#070709] p-3">
                  <p className="text-[10px] font-bold text-slate-400">ENTRY FEE</p>
                  <p className="font-gaming mt-0.5 text-lg text-emerald-400">{detailTournament.entryFee}</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#070709] p-3">
                  <p className="text-[10px] font-bold text-slate-400">MATCH TIMING</p>
                  <p className="mt-0.5 text-xs font-bold text-white">{detailTournament.startsIn}</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#070709] p-3">
                  <p className="text-[10px] font-bold text-slate-400">SLOTS FILLED</p>
                  <p className="font-gaming mt-0.5 text-lg text-amber-300">
                    {(detailTournament.joinedPlayers || []).length} / {detailTournament.maxSlots || 48}
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#070709] p-3">
                  <p className="text-[10px] font-bold text-slate-400">PRIZE POOL</p>
                  <p className="font-gaming mt-0.5 text-sm text-amber-300">{detailTournament.winningReward}</p>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#070709] p-4">
                <h4 className="font-gaming text-sm text-amber-300">
                  👥 JOINED PLAYERS LIST ({(detailTournament.joinedPlayers || []).length})
                </h4>

                {(detailTournament.joinedPlayers || []).length === 0 ? (
                  <p className="mt-3 text-center text-xs text-slate-500">Abhi kisi player ne join nahi kiya hai.</p>
                ) : (
                  <div className="mt-3 space-y-2">
                    {(detailTournament.joinedPlayers || []).map((p, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-[#111115] p-3 text-xs"
                      >
                        <div
                          onClick={() => {
                            setPayoutMsg('');
                            setSelectedPlayerProfile(p);
                          }}
                          className="flex cursor-pointer items-center gap-3"
                        >
                          <span className="font-mono text-xs font-black text-amber-400">#{idx + 1}</span>
                          <div>
                            <p className="font-bold text-white">@{p.username}</p>
                            <p className="text-[10px] text-slate-400">
                              FF IGN: {p.ffName || 'N/A'} • UID: {p.ffUid || 'N/A'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[10px] font-black text-emerald-300">
                            PAID ({p.paidAmount || detailTournament.entryFee}) ✓
                          </span>
                          {canManagePayouts() && (<button type="button" onClick={() => handleRemovePlayerFromTournament(detailTournament.id, p.username)}
                              className="flex items-center gap-1 rounded-lg bg-red-500/20 px-2.5 py-1 text-[10px] font-black text-red-400 hover:bg-red-500/35"
                            >
                              <UserMinus className="h-3.5 w-3.5" /> REMOVE
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TEAM & ADMIN PAYMENT + PLAYER AUDIT PANEL */}
      {isAuditPanelOpen && canManagePayouts() && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
          <div className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-emerald-400/50 bg-[#0B0D17] p-5 text-white shadow-2xl sm:p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-400" />
                <div>
                  <h3 className="font-gaming text-lg text-emerald-300 sm:text-xl">
                    🛡️ BOOYA TEAM PAYMENT & PLAYER AUDIT PANEL
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Search any Tournament, Player @username, or UID • Remove fake payments instantly
                  </p>
                </div>
              </div>
              <button onClick={() => setIsAuditPanelOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid gap-2.5 sm:grid-cols-12">
              <div className="flex gap-1.5 rounded-xl border border-white/10 bg-[#070709] p-1 sm:col-span-4">
                <button
                  type="button"
                  onClick={() => setAuditStatusFilter('ACTIVE')}
                  className={`flex-1 rounded-lg py-2 text-[11px] font-black ${
                    auditStatusFilter === 'ACTIVE' ? 'bg-amber-400 text-black' : 'text-slate-400'
                  }`}
                >
                  🔥 LIVE ({tournaments.filter((t) => (t.status || 'ACTIVE') === 'ACTIVE').length})
                </button>
                <button
                  type="button"
                  onClick={() => setAuditStatusFilter('ENDED')}
                  className={`flex-1 rounded-lg py-2 text-[11px] font-black ${
                    auditStatusFilter === 'ENDED' ? 'bg-amber-400 text-black' : 'text-slate-400'
                  }`}
                >
                  🏁 ENDED ({tournaments.filter((t) => (t.status || 'ACTIVE') === 'ENDED').length})
                </button>
              </div>

              <input
                type="text"
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                placeholder="🔍 Search Tournament title, @username, or FF UID..."
                className="rounded-xl border border-white/15 bg-[#070709] px-3.5 py-2.5 text-xs font-semibold text-white outline-none focus:border-emerald-400 sm:col-span-8"
              />
            </div>

            <div className="mt-4 space-y-4">
              {tournaments
                .filter((t) => (t.status || 'ACTIVE') === auditStatusFilter)
                .filter((t) => {
                  const q = auditSearch.trim().toLowerCase();
                  if (!q) return true;
                  const titleMatch = (t.title || '').toLowerCase().includes(q);
                  const playerMatch = (Array.isArray(t.joinedPlayers) ? t.joinedPlayers : []).some(
                    (p) =>
                      (p.username || '').toLowerCase().includes(q) ||
                      (p.ffUid || '').toLowerCase().includes(q)
                  );
                  return titleMatch || playerMatch;
                })
                .map((t) => {
                  const q = auditSearch.trim().toLowerCase();
                  const players = (Array.isArray(t.joinedPlayers) ? t.joinedPlayers : []).filter((p) => {
                    if (!q || (t.title || '').toLowerCase().includes(q)) return true;
                    return (
                      (p.username || '').toLowerCase().includes(q) ||
                      (p.ffUid || '').toLowerCase().includes(q)
                    );
                  });
                  const feeNum = parseInt(String(t.entryFee || '0').replace(/\D/g, ''), 10) || 0;
                  const totalCollected = feeNum * (Array.isArray(t.joinedPlayers) ? t.joinedPlayers.length : 0);

                  return (
                    <div key={t.id} className="rounded-2xl border border-white/15 bg-[#111115] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                        <div>
                          <h4 className="font-gaming text-base text-amber-300 sm:text-lg">{t.title}</h4>
                          <p className="text-[11px] text-slate-400">
                            📅 {t.startsIn} • Entry: <strong className="text-emerald-400">{t.entryFee}</strong> • Slots:{' '}
                            <strong className="text-white">{(t.joinedPlayers || []).length}/{t.maxSlots || 48}</strong>
                          </p>
                        </div>
                        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-right">
                          <p className="text-[9px] font-bold text-emerald-200">TOTAL COLLECTED</p>
                          <p className="font-gaming text-base text-emerald-400">₹{totalCollected}</p>
                        </div>
                      </div>

                      {players.length === 0 ? (
                        <p className="py-3 text-center text-xs text-slate-500">Is tournament mein abhi koi player nahi hai.</p>
                      ) : (
                        <div className="mt-3 space-y-2">
                          {players.map((p, idx) => (
                            <div
                              key={`${t.id}-${p.username}-${idx}`}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#070709] p-3 text-xs"
                            >
                              <div
                                onClick={() => {
                                  setPayoutMsg('');
                                  setSelectedPlayerProfile(p);
                                }}
                                className="cursor-pointer"
                              >
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-xs font-black text-amber-400">#{idx + 1}</span>
                                  <span className="font-bold text-white">@{p.username}</span>
                                  <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-black text-emerald-300">
                                    {p.paymentStatus === "APPROVED" ? `APPROVED • ${p.paidAmount || t.entryFee} ✓` : `⏳ PENDING (${p.paidAmount || t.entryFee})`}
                                  </span>
                                </div>
                                <p className="mt-0.5 text-[10px] text-slate-400">
                                  FF IGN: {p.ffName || 'N/A'} • UID: {p.ffUid || 'N/A'} • Mobile: {p.phone || 'N/A'}
                                </p>
                              </div>

                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPayoutMsg('');
                                    setSelectedPlayerProfile(p);
                                  }}
                                  className="rounded-lg border border-amber-400/40 bg-amber-400/15 px-2.5 py-1 text-[10px] font-black text-amber-300"
                                >
                                  PROFILE / PAY
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRemovePlayerFromTournament(t.id, p.username)}
                                  className="flex items-center gap-1 rounded-lg bg-red-600/90 px-2.5 py-1 text-[10px] font-black text-white hover:bg-red-500"
                                >
                                  <UserMinus className="h-3.5 w-3.5" /> REMOVE
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* OFFICIAL MATCH RESULT VIEWER MODAL */}
      {viewingResultTournament && viewingResultTournament.resultSheet && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md">
          <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-emerald-400/50 bg-[#0B0D17] p-5 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-gaming text-lg text-emerald-300">
                🏆 OFFICIAL RESULT: {viewingResultTournament.title}
              </h3>
              <button onClick={() => setViewingResultTournament(null)} className="rounded-lg p-1.5 text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4">
              {viewingResultTournament.resultSheet.startsWith('data:application/pdf') ? (
                <iframe
                  src={viewingResultTournament.resultSheet}
                  title="Match Result PDF"
                  className="h-[70vh] w-full rounded-xl border border-white/15 bg-white"
                />
              ) : (
                <img
                  src={viewingResultTournament.resultSheet}
                  alt="Match Result Sheet"
                  className="mx-auto max-h-[75vh] w-auto rounded-xl border border-white/15 object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}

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
              
                            {Number(currentUser?.bonusBalance || 0) >= (parseInt(String(payingTournament.entryFee).replace(/\D/g, ''), 10) || 0) && (
                <button
                  type="button"
                  onClick={async () => {
                    const feeVal = parseInt(String(payingTournament.entryFee).replace(/\D/g, ''), 10) || 0;
                    const newBonus = Math.max(0, Number(currentUser.bonusBalance || 0) - feeVal);
                    await fetch(`${SUPABASE_URL}/rest/v1/users?username=eq.${encodeURIComponent(currentUser.username)}`, {
                      method: 'PATCH',
                      headers: sbHeaders,
                      body: JSON.stringify({ bonusBalance: newBonus }),
                    });
                    const updatedU = { ...currentUser, bonusBalance: newBonus };
                    localStorage.setItem('booyarewards_user', JSON.stringify(updatedU));
                    finalizeJoin(payingTournament.id);
                  }}
                  className="w-full rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 py-3 font-black text-black shadow"
                >
                  🎁 JOIN USING ₹{currentUser.bonusBalance} BONUS BALANCE (FREE) ✓
                </button>
              )}
              <a
                href={`upi://pay?pa=${ADMIN_UPI_ID}&pn=BOOYAREWARDS&am=${String(payingTournament.entryFee).replace('₹', '')}&cu=INR`}
                className="block w-full rounded-xl bg-amber-400 py-3 text-center font-black text-black"
              >
                1️⃣ PEHLE YAHAN SE {payingTournament.entryFee} PAY KAREIN 💳
              </a>
              <button
                onClick={() => finalizeJoin(payingTournament.id)}
                className="w-full rounded-xl border border-emerald-500/40 bg-emerald-500/20 py-3 font-bold text-emerald-300"
              >
                ⚠️ PAYMENT HONE KE BAAD HI YAHA CLICK KAREIN
              </button>
            </div>
          </div>
        </div>
      )}

      <CreateTournamentModal isOpen={isCreatorOpen} onClose={() => setIsCreatorOpen(false)} onCreated={(newT) => setTournaments((prev) => [newT, ...prev])} />
    </div>
  );
}
