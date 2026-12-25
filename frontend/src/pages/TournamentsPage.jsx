import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Flame,
  Gamepad2,
  PlusCircle,
  Shield,
  ShieldAlert,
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
  last_zone: {
    id: 'last_zone',
    title: 'Last Zone Survival',
    badge: '🛡️ ZERO KILL / HEAL BATTLE',
    icon: Shield,
  },
  per_kill: {
    id: 'per_kill',
    title: 'Per Kill Mode',
    badge: '🎯 KILL & EARN',
    icon: Target,
  },
  hybrid: {
    id: 'hybrid',
    title: 'Survival + Per Kill',
    badge: '🔥 HYBRID ARENA',
    icon: Flame,
  },
  special: {
    id: 'special',
    title: 'Special Challenge Modes',
    badge: '🥊 CUSTOM RULES',
    icon: Swords,
  },
  maha_tandav: {
    id: 'maha_tandav',
    title: '6v6 Maha Tandav',
    badge: '⚡ DOUBLE CASH PRIZE',
    icon: Zap,
  },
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
const API_BASE = 'https://booyarewards-api' + '.onrender.com';

export default function TournamentsPage() {
  const navigate = useNavigate();

  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [matchStatusTab, setMatchStatusTab] = useState('ACTIVE');
  const [selectedCategory, setSelectedCategory] = useState('last_zone');
  const [selectedTier, setSelectedTier] = useState('All');
  const [isCreatorOpen, setIsCreatorOpen] = useState(false);
  const [accessAlert, setAccessAlert] = useState('');
  const [payingTournament, setPayingTournament] = useState(null);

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

  const isSuperAdminOrTeam = () => {
    if (!currentUser) return false;
    const adminUsernames = ['admin', 'sagar', 'sagar_ff', 'sagar kumar', 'booyateam'];
    const adminEmails = ['sagar93927@gmail.com', 'admin@booyarewards.in'];
    return (
      adminUsernames.includes(currentUser.username?.toLowerCase()) ||
      adminEmails.includes(currentUser.email?.toLowerCase())
    );
  };

  const fetchTournaments = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/tournaments`);
      const data = await res.json();
      if (res.ok && Array.isArray(data.tournaments)) {
        setTournaments(data.tournaments);
      }
    } catch (err) {
      console.error('Failed to load tournaments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTournaments();
  }, []);

  const handleOpenCreator = () => {
    if (!currentUser) {
      navigate('/auth');
      return;
    }
    if (isSuperAdminOrTeam()) {
      setAccessAlert('');
      setIsCreatorOpen(true);
    } else {
      setAccessAlert('Host feature sirf BOOYAREWARDS Allotted Team aur Developer ke liye unlock hai!');
      setTimeout(() => setAccessAlert(''), 5000);
    }
  };

  const handleDeleteTournament = async (tId) => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/tournaments/${tId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setTournaments((prev) => prev.filter((item) => item.id !== tId));
      }
    } catch (err) {
      console.error('Delete tournament failed:', err);
    }
  };

  const handleTriggerJoin = (t) => {
    if (!currentUser) {
      navigate('/auth');
      return;
    }
    const alreadyJoined = (t.joinedPlayers || []).some(
      (p) => p.username === currentUser.username
    );
    if (alreadyJoined) return;

    const isFree = t.entryFee === 'FREE' || t.entryFee === '₹0' || !t.entryFee;
    if (isFree) {
      finalizeJoin(t.id);
    } else {
      setPayingTournament(t);
    }
  };

  const finalizeJoin = async (tId) => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/tournaments/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tournamentId: tId,
          username: currentUser.username,
          email: currentUser.email,
        }),
      });
      const data = await res.json();
      if (res.ok && data.joinedPlayers) {
        setTournaments((prev) =>
          prev.map((item) =>
            item.id === tId ? { ...item, joinedPlayers: data.joinedPlayers } : item
          )
        );
      }
    } catch (err) {
      console.error('Join failed:', err);
    } finally {
      setPayingTournament(null);
    }
  };

  const handleEndTournament = async (tId) => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/tournaments/${tId}/end`, {
        method: 'POST',
      });
      if (res.ok) {
        setTournaments((prev) =>
          prev.map((item) => (item.id === tId ? { ...item, status: 'ENDED' } : item))
        );
      }
    } catch (err) {
      console.error('End match error:', err);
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
        setSelectedPlayerProfile((prev) => ({
          ...prev,
          wins: data.user?.wins ?? prev.wins,
        }));
      }
    } catch {
      setPayoutMsg('Payout update failed.');
    }
  };

  const handleTournamentCreated = (newT) => {
    setTournaments((prev) => [newT, ...prev]);
  };

  const getRoomUnlockStatus = (matchTimestamp) => {
    if (!matchTimestamp) return { isUnlocked: false, timeLeftText: 'In 15 Min' };
    const now = Date.now();
    const diffMs = matchTimestamp - now;
    const diffMins = Math.floor(diffMs / (1000 * 60));

    if (diffMins <= 15 && diffMs > -7200000) {
      return { isUnlocked: true, timeLeftText: 'UNLOCKED NOW 🔓' };
    }
    if (diffMins <= 0) {
      return { isUnlocked: true, timeLeftText: 'MATCH LIVE 🔥' };
    }
    return {
      isUnlocked: false,
      timeLeftText: `Unlocks in ${diffMins - 15}m (15m before match)`,
    };
  };

  const filteredMatches = tournaments.filter((t) => {
    const statusMatch = (t.status || 'ACTIVE') === matchStatusTab;
    if (!statusMatch) return false;

    if (matchStatusTab === 'ACTIVE') {
      const matchCat = (t.categoryKey || 'last_zone') === selectedCategory;
      if (!matchCat) return false;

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
        {/* Header */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#111115] p-4 shadow-lg sm:p-6">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-0.5 text-[10px] font-black text-amber-300">
              <Trophy className="h-3.5 w-3.5" />
              OFFICIAL BATTLEGROUND ARENA ⚔️
            </div>
            <h1 className="font-gaming mt-1 text-2xl text-white sm:text-3xl">
              FREE FIRE TOURNAMENTS
            </h1>
            <p className="text-[11px] text-slate-400">
              Live & Finished Matches • Tap any joined player to view Profile
            </p>
          </div>

          <button
            onClick={handleOpenCreator}
            className="flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 px-4 py-3 text-xs font-black text-black shadow-[0_0_20px_rgba(250,204,21,0.4)] active:scale-95 sm:px-5"
          >
            <PlusCircle className="h-4 w-4" />
            <span className="hidden sm:inline">+ HOST TOURNAMENT</span>
            <span className="sm:hidden">+ HOST</span>
          </button>
        </div>

        {accessAlert && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/15 p-3 text-xs font-semibold text-amber-200">
            <ShieldAlert className="h-5 w-5 shrink-0 text-amber-400" />
            <span>{accessAlert}</span>
          </div>
        )}

        {/* LIVE vs FINISHED / ENDED TOGGLE */}
        <div className="mt-4 flex gap-2 rounded-xl border border-white/10 bg-[#0A0A0D] p-1.5">
          <button
            onClick={() => setMatchStatusTab('ACTIVE')}
            className={`flex-1 rounded-lg py-2.5 text-xs font-black transition ${
              matchStatusTab === 'ACTIVE'
                ? 'bg-amber-400 text-black shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            🔥 LIVE & UPCOMING MATCHES
          </button>
          <button
            onClick={() => setMatchStatusTab('ENDED')}
            className={`flex-1 rounded-lg py-2.5 text-xs font-black transition ${
              matchStatusTab === 'ENDED'
                ? 'bg-amber-400 text-black shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            🏁 FINISHED / ENDED MATCHES
          </button>
        </div>

        {/* Categories & Tiers */}
        {matchStatusTab === 'ACTIVE' && (
          <>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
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
                        ? 'border-amber-400 bg-gradient-to-br from-amber-500/20 to-yellow-500/10 text-white shadow-[0_0_20px_rgba(250,204,21,0.25)]'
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

            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-bold text-slate-300">SELECT ENTRY FEE TIER:</span>
                <span className="text-[11px] text-amber-300">₹5, ₹10, ₹15, ₹20, ₹25 Tiers</span>
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                {ENTRY_TIERS.map((tier) => (
                  <button
                    key={tier.id}
                    onClick={() => setSelectedTier(tier.id)}
                    className={`shrink-0 rounded-xl px-4 py-2 text-xs font-bold transition active:scale-95 ${
                      selectedTier === tier.id
                        ? 'border border-amber-400 bg-amber-400 text-black shadow-[0_0_15px_rgba(255,209,102,0.35)]'
                        : 'border border-white/10 bg-[#0A0A0D] text-slate-300 hover:border-white/25'
                    }`}
                  >
                    {tier.label}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Matches Grid */}
        <div className="mt-6">
          <div className="mb-3 flex items-center justify-between text-xs">
            <span className="font-gaming text-base text-white">
              {matchStatusTab === 'ACTIVE' ? 'AVAILABLE MATCHES' : 'FINISHED MATCHES'} ({filteredMatches.length})
            </span>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-white/10 bg-[#0A0A0D] p-10 text-center text-xs text-slate-400">
              Loading matches from Cloud MongoDB...
            </div>
          ) : filteredMatches.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-[#0A0A0D] p-8 text-center sm:p-12">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-500/10 text-amber-400">
                <Gamepad2 className="h-6 w-6" />
              </div>
              <h3 className="font-gaming mt-3 text-lg text-white">
                {matchStatusTab === 'ACTIVE'
                  ? 'ABHI KOI MATCH SCHEDULE NAHI HAI ⏳'
                  : 'ABHI KOI FINISHED MATCH NAHI HAI 🏁'}
              </h3>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredMatches.map((t) => {
                const joinedList = t.joinedPlayers || [];
                const isJoined = currentUser
                  ? joinedList.some((p) => p.username === currentUser.username)
                  : false;
                const unlockInfo = getRoomUnlockStatus(t.matchTimestamp);
                const isEnded = (t.status || 'ACTIVE') === 'ENDED';

                const displayPrize = String(t.winningReward || '').includes('Pool (UPI Payout)')
                  ? 'AS PER POSTER DETAILS 🏆'
                  : t.winningReward || 'AS PER POSTER DETAILS 🏆';

                return (
                  <div
                    key={t.id}
                    className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111115] p-4 shadow-lg sm:p-5"
                  >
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
                            <span className="rounded bg-amber-500/20 px-2 py-0.5 text-amber-300 font-bold">
                              🏁 ENDED
                            </span>
                          ) : (
                            <span className="text-emerald-400 font-bold">● ACTIVE</span>
                          )}

                          {isSuperAdminOrTeam() && (
                            <button
                              type="button"
                              onClick={() => handleDeleteTournament(t.id)}
                              className="flex items-center gap-1 rounded bg-red-500/20 px-2 py-0.5 text-[10px] font-black text-red-400 hover:bg-red-500/35"
                              title="Delete Tournament"
                            >
                              <Trash2 className="h-3 w-3" /> DELETE
                            </button>
                          )}
                        </div>
                      </div>

                      <h3 className="font-gaming mt-2 text-lg text-white sm:text-xl">{t.title}</h3>
                      {t.startsIn && (
                        <p className="mt-0.5 text-[11px] text-slate-400">📅 {t.startsIn}</p>
                      )}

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

                      {/* JOINED PLAYERS LIST */}
                      <div className="mt-3 rounded-xl border border-white/10 bg-[#070709] p-2.5">
                        <div className="mb-2 flex items-center justify-between">
                          <span className="flex items-center gap-1 text-[10px] font-bold text-slate-300">
                            <Users className="h-3.5 w-3.5 text-amber-400" />
                            JOINED PLAYERS ({joinedList.length})
                          </span>
                          <span className="text-[9px] text-amber-400">Tap to view profile</span>
                        </div>

                        {joinedList.length === 0 ? (
                          <p className="py-2 text-center text-[11px] text-slate-500">
                            Abhi kisi ne join nahi kiya — Pehle player banein!
                          </p>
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
                                className="flex w-24 shrink-0 flex-col items-center rounded-xl border border-white/10 bg-[#111115] p-2 text-center transition hover:border-amber-400/60 active:scale-95"
                              >
                                {player.dpPreview ? (
                                  <img
                                    src={player.dpPreview}
                                    alt={player.username}
                                    className="h-11 w-11 rounded-full border border-amber-400/50 object-cover"
                                  />
                                ) : (
                                  <div className="flex h-11 w-11 items-center justify-center rounded-full border border-amber-400/40 bg-amber-500/15 font-gaming text-sm text-amber-300">
                                    {(player.username || 'P')[0].toUpperCase()}
                                  </div>
                                )}
                                <p className="mt-1.5 w-full truncate text-[10px] font-bold text-white">
                                  @{player.username}
                                </p>
                                <p className="w-full truncate text-[9px] text-slate-400">
                                  {player.ffName || 'Player'}
                                </p>
                                <span className="mt-1 rounded bg-amber-500/15 px-1.5 py-0.5 text-[8px] font-bold text-amber-300">
                                  Profile
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* 15-Min Auto Room Password Box */}
                      {isJoined && !isEnded && (
                        <div className="mt-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-amber-300">🔐 ROOM PASSWORD:</span>
                            <span
                              className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                                unlockInfo.isUnlocked
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-amber-500/20 text-amber-300'
                              }`}
                            >
                              {unlockInfo.timeLeftText}
                            </span>
                          </div>
                          {unlockInfo.isUnlocked ? (
                            <div className="mt-2 rounded-lg bg-[#070709] p-2 text-center font-mono text-sm font-bold text-amber-300">
                              {t.roomPassword}
                            </div>
                          ) : (
                            <p className="mt-1.5 text-[11px] text-slate-300">
                              Match se 15 minute pehle auto-unlock hoga.
                            </p>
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

                        {isSuperAdminOrTeam() && !isEnded && (
                          <button
                            onClick={() => handleEndTournament(t.id)}
                            className="shrink-0 rounded-lg border border-amber-400/40 bg-amber-400/15 px-2.5 py-1.5 text-[10px] font-black text-amber-300 hover:bg-amber-400/25"
                          >
                            END MATCH 🏁
                          </button>
                        )}
                      </div>

                      {!isEnded ? (
                        <button
                          onClick={() => handleTriggerJoin(t)}
                          disabled={isJoined}
                          className={`w-full rounded-xl py-2.5 text-xs font-black transition active:scale-95 ${
                            isJoined
                              ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                              : 'bg-gradient-to-r from-amber-400 to-yellow-500 text-black shadow-[0_0_15px_rgba(250,204,21,0.3)]'
                          }`}
                        >
                          {isJoined ? 'SLOT CONFIRMED ✓' : `JOIN ARENA (${t.entryFee}) ⚔️`}
                        </button>
                      ) : (
                        <div className="rounded-xl border border-white/10 bg-[#070709] py-2 text-center text-[11px] font-bold text-slate-400">
                          Match Finished • Tap players above for payouts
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

      {/* TOUCHABLE PLAYER PROFILE MODAL */}
      {selectedPlayerProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
          <div className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-amber-500/40 bg-[#0B0D17] p-5 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="font-gaming text-sm text-amber-300">PLAYER ESPORTS PROFILE</span>
              <button
                onClick={() => setSelectedPlayerProfile(null)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex flex-col items-center text-center">
              {selectedPlayerProfile.dpPreview ? (
                <img
                  src={selectedPlayerProfile.dpPreview}
                  alt={selectedPlayerProfile.username}
                  className="h-20 w-20 rounded-full border-2 border-amber-400 object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-amber-400 bg-amber-500/20 font-gaming text-2xl text-amber-300">
                  {(selectedPlayerProfile.username || 'P')[0].toUpperCase()}
                </div>
              )}

              <h3 className="font-gaming mt-2 text-lg text-white">
                {selectedPlayerProfile.fullName || selectedPlayerProfile.username}
              </h3>
              <p className="text-xs font-bold text-amber-400">@{selectedPlayerProfile.username}</p>

              {selectedPlayerProfile.bio && (
                <p className="mt-1.5 text-xs text-slate-300">{selectedPlayerProfile.bio}</p>
              )}

              {selectedPlayerProfile.instaLink && (
                <a
                  href={
                    selectedPlayerProfile.instaLink.startsWith('http')
                      ? selectedPlayerProfile.instaLink
                      : 'https://instagram.com' + '/' + selectedPlayerProfile.instaLink.replace('@', '')
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1.5 text-xs font-bold text-pink-400 hover:underline"
                >
                  📸 Instagram: {selectedPlayerProfile.instaLink}
                </a>
              )}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-[#070709] p-3 text-xs">
              <div>
                <p className="text-[10px] text-slate-400">FREE FIRE NAME</p>
                <p className="font-bold text-white">{selectedPlayerProfile.ffName || 'N/A'}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400">FREE FIRE UID</p>
                <p className="font-mono font-bold text-amber-300">{selectedPlayerProfile.ffUid || 'N/A'}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400">MATCHES PLAYED</p>
                <p className="font-bold text-white">{selectedPlayerProfile.matches || 0}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400">TOTAL WINS</p>
                <p className="font-bold text-amber-300">{selectedPlayerProfile.wins || 0} 🏆</p>
              </div>
            </div>

            {isSuperAdminOrTeam() && (
              <div className="mt-4 space-y-3 rounded-xl border border-amber-400/40 bg-amber-500/10 p-3.5 text-xs">
                <p className="font-gaming text-xs text-amber-300">
                  👑 BOOYA TEAM PAYOUT & VERIFICATION PANEL
                </p>

                <div className="space-y-1 rounded-lg bg-[#070709] p-2.5 text-[11px]">
                  <p>
                    <span className="text-slate-400">Mobile:</span>{' '}
                    <strong className="text-white">{selectedPlayerProfile.phone || 'Not provided'}</strong>
                  </p>
                  <p>
                    <span className="text-slate-400">Player UPI ID:</span>{' '}
                    <strong className="font-mono text-emerald-400">
                      {selectedPlayerProfile.upiId || 'No UPI ID'}
                    </strong>
                  </p>
                </div>

                {selectedPlayerProfile.qrPreview && (
                  <div className="flex flex-col items-center rounded-lg bg-white p-2">
                    <img
                      src={selectedPlayerProfile.qrPreview}
                      alt="Player UPI QR"
                      className="h-36 w-36 object-contain"
                    />
                    <span className="mt-1 text-[10px] font-bold text-black">Scan to Pay Winner</span>
                  </div>
                )}

                {selectedPlayerProfile.upiId && (
                  <a
                    href={`upi://pay?pa=${selectedPlayerProfile.upiId}&pn=${selectedPlayerProfile.username}&am=${payoutAmount}&cu=INR&tn=BOOYAREWARDS_Prize`}
                    className="block w-full rounded-xl bg-amber-400 py-2.5 text-center text-xs font-black text-black"
                  >
                    💸 PAY ₹{payoutAmount} VIA UPI APP NOW
                  </a>
                )}

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="number"
                    value={payoutAmount}
                    onChange={(e) => setPayoutAmount(e.target.value)}
                    placeholder="₹ Amount"
                    className="w-24 rounded-lg border border-white/15 bg-[#070709] px-2.5 py-2 text-xs font-bold text-white"
                  />
                  <button
                    type="button"
                    onClick={handleSendPrizePayout}
                    className="flex-1 rounded-lg bg-emerald-500 py-2 text-xs font-black text-black"
                  >
                    + CREDIT WALLET & WIN
                  </button>
                </div>

                {payoutMsg && (
                  <p className="text-center text-[11px] font-bold text-emerald-300">{payoutMsg}</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* DIRECT UPI PAYMENT MODAL */}
      {payingTournament && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-2xl border border-amber-400/50 bg-[#0B0D17] p-6 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-gaming text-lg text-amber-300">⚡ DIRECT UPI PAYMENT</h3>
              <button
                onClick={() => setPayingTournament(null)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs">
              <div className="space-y-2 rounded-xl border border-white/10 bg-[#070709] p-3.5">
                <div className="flex justify-between">
                  <span className="text-slate-400">Tournament:</span>
                  <strong className="text-white">{payingTournament.title}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Entry Fee Amount:</span>
                  <strong className="font-gaming text-sm text-emerald-400">
                    {payingTournament.entryFee}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Admin UPI ID:</span>
                  <strong className="font-mono text-amber-300">{ADMIN_UPI_ID}</strong>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <a
                  href={`upi://pay?pa=${ADMIN_UPI_ID}&pn=BOOYAREWARDS&am=${String(payingTournament.entryFee).replace('₹', '')}&cu=INR&tn=Entry_Fee_${payingTournament.id}`}
                  className="block w-full rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-400 py-3 text-center text-xs font-black text-black shadow-[0_0_20px_rgba(255,209,102,0.4)] active:scale-95"
                >
                  💳 PAY {payingTournament.entryFee} VIA UPI APP NOW
                </a>

                <button
                  type="button"
                  onClick={() => finalizeJoin(payingTournament.id)}
                  className="w-full rounded-xl border border-emerald-500/40 bg-emerald-500/20 py-3 text-xs font-bold text-emerald-300 hover:bg-emerald-500/30 active:scale-95"
                >
                  I HAVE PAID! CONFIRM MY SLOT ✓
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <CreateTournamentModal
        isOpen={isCreatorOpen}
        onClose={() => setIsCreatorOpen(false)}
        onCreated={handleTournamentCreated}
      />
    </div>
  );
}
