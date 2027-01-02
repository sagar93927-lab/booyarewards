import { useState } from 'react';
import { CheckCircle2, Sparkles, Trophy, Users, X } from 'lucide-react';

const CATEGORIES = [
  { id: 'per_kill', label: 'PER KILL EARN', badge: '🎯 KILL & EARN' },
  { id: 'last_zone', label: 'LAST ZONE SURVIVAL', badge: '🛡️ ZERO KILL / HEAL' },
  { id: 'esport_pressure', label: 'ESPORT PRESSURE', badge: '🔥 PRO LOBBY' },
  { id: 'maha_tandav', label: '6V6 MAHA TANDAV', badge: '⚡ CLASH 6V6' },
  { id: 'squad_4v4', label: '4V4 SQUAD', badge: '👥 CLASH 4V4' },
  { id: 'yt_esport', label: 'YT GAMERS ESPORT PRESSURE', badge: '🏆 CREATOR CUP' },
  { id: 'special', label: 'SPECIAL FIGHT', badge: '🥊 CUSTOM RULES' },
];

const SUPABASE_URL = 'https://mpunhsycpsawxgznwnjh.supabase.co';
const SUPABASE_KEY = 'sb_publishable_xLAI-ML8s3YTs6VgI3tL9A_C6YOFHmc';

function getSmartPreset(category, teamMode, feeStr, slotsNum) {
  const fee = feeStr === 'FREE' ? 0 : Number(feeStr) || 0;
  const slots = Number(slotsNum) || 48;
  const collection = fee * slots;
  const profit = Math.round(collection * 0.25);

  if (fee === 0) {
    return {
      prizeSummary: 'FREE ENTRY • WINNER SHOUTOUT & RANK #1 BADGE 🏆',
      breakdown: ['Free Entry Friendly Match — No entry fee collected'],
      profitText: '₹0 (Free Promotion Match)',
    };
  }

  if (category === 'per_kill') {
    const rate = Math.round(fee * 0.8);
    const maxKills = Math.max(1, slots - 1);
    const maxPayout = rate * maxKills;
    return {
      prizeSummary: `₹${rate} / Kill (Revival OFF • Individual UPI Payout) 🎯`,
      breakdown: [
        `Per Kill Rate: ₹${rate} / Kill (Max ${maxKills} Kills = ₹${maxPayout})`,
        `Rule: Revival System & Vending Machine OFF • Individual Player Payout`,
      ],
      profitText: `₹${collection - maxPayout}+ Guaranteed Profit (from ₹${collection})`,
    };
  }

  if (category === 'maha_tandav') {
    const winPrize = Math.round(collection * 0.75);
    const perPlayer = (winPrize / 6).toFixed(2).replace(/\.00$/, '');
    return {
      prizeSummary: `Winning Team (6v6 Booyah): ₹${winPrize} (₹${perPlayer}/player) ⚡`,
      breakdown: [
        `6v6 Clash Squad (12 Players • ₹${fee * 6}/Team | Total: ₹${collection})`,
        `🏆 Winning Team (Booyah): ₹${winPrize} (₹${perPlayer} per player) | Losing Team: ₹0`,
      ],
      profitText: `₹${profit} Guaranteed Profit (25%)`,
    };
  }

  if (category === 'squad_4v4') {
    const winPrize = Math.round(collection * 0.75);
    const perPlayer = (winPrize / 4).toFixed(2).replace(/\.00$/, '');
    return {
      prizeSummary: `Winning Squad (4v4 Booyah): ₹${winPrize} (₹${perPlayer}/player) 👥`,
      breakdown: [
        `4v4 Clash Squad (8 Players • ₹${fee * 4}/Squad | Total: ₹${collection})`,
        `🏆 Winning Squad (Booyah): ₹${winPrize} (₹${perPlayer} per player) | Losing Squad: ₹0`,
      ],
      profitText: `₹${profit} Guaranteed Profit (25%)`,
    };
  }

  // Esport Pressure specific small lobbies
  if (category === 'esport_pressure') {
    if (teamMode === 'Squad (4v4)' && slots === 12) {
      const p1 = Math.round(collection * 0.75);
      return {
        prizeSummary: `3 Squads Fight • 1st Squad (Booyah): ₹${p1} 🏆`,
        breakdown: [`3 Squads (12 Players • ₹${fee * 4}/Squad): 🏆 1st Squad: ₹${p1}`],
        profitText: `₹${profit} Profit (25%)`,
      };
    }
    if (teamMode === 'Squad (4v4)' && slots === 16) {
      const p1 = fee * 8;
      const p2 = fee * 4;
      return {
        prizeSummary: `4 Squads Fight • 1st: ₹${p1} | 2nd: ₹${p2} (Refund) 🏆`,
        breakdown: [
          `4 Squads (16 Players • ₹${fee * 4}/Squad): 🏆 1st Squad: ₹${p1} | 🥈 2nd Squad: ₹${p2} (Entry Refund)`,
        ],
        profitText: `₹${profit} Profit (25%)`,
      };
    }
    if (teamMode === 'Duo' && slots === 8) {
      const p1 = fee * 4;
      const p2 = fee * 2;
      return {
        prizeSummary: `4 Duos Fight • 1st Team: ₹${p1} | 2nd Team: ₹${p2} (Refund) 🏆`,
        breakdown: [
          `4 Duo Teams (8 Players • ₹${fee * 2}/Team): 🏆 1st Team: ₹${p1} | 🥈 2nd Team: ₹${p2} (Entry Refund)`,
        ],
        profitText: `₹${profit} Profit (25%)`,
      };
    }
    if (teamMode === 'Solo' && slots === 8) {
      const p1 = fee * 4;
      const p2 = fee * 2;
      return {
        prizeSummary: `8 Solo • 1st: ₹${p1} | 2nd: ₹${p2} 🏆`,
        breakdown: [`8 Solo Players (Total ₹${collection}): 🏆 1st: ₹${p1} | 🥈 2nd: ₹${p2}`],
        profitText: `₹${profit} Profit (25%)`,
      };
    }
  }

  // Standard 12 / 24 / 48 Survival & Esport Breakdown
  if (slots === 12) {
    if (teamMode === 'Duo') {
      const p1 = fee * 4;
      const p2 = fee * 3;
      const p3 = fee * 2;
      return {
        prizeSummary: `1st Team: ₹${p1} | 2nd: ₹${p2} | 3rd: ₹${p3} (Refund) 🏆`,
        breakdown: [`6 Duo Teams (12 Players): 🏆 1st: ₹${p1} | 🥈 2nd: ₹${p2} | 💸 3rd: ₹${p3} (Refund)`],
        profitText: `₹${profit} Profit (25%)`,
      };
    }
    if (teamMode === 'Squad (4v4)') {
      const p1 = Math.round(collection * 0.75);
      return {
        prizeSummary: `1st Squad (Booyah): ₹${p1} (Winner Takes All) 🏆`,
        breakdown: [`3 Squads (12 Players): 🏆 1st Squad (Booyah): ₹${p1}`],
        profitText: `₹${profit} Profit (25%)`,
      };
    }
    const p1 = fee * 4;
    const p2 = Math.round(fee * 2.5);
    const p3 = Math.round(fee * 1.5);
    const p4 = fee;
    return {
      prizeSummary: `1st: ₹${p1} | 2nd: ₹${p2} | 3rd: ₹${p3} | 4th: ₹${p4} 🏆`,
      breakdown: [`12 Solo Players: 🏆 1st: ₹${p1} | 🥈 2nd: ₹${p2} | 🥉 3rd: ₹${p3} | 💸 4th: ₹${p4} (Refund)`],
      profitText: `₹${profit} Profit (25%)`,
    };
  }

  if (slots === 24) {
    if (teamMode === 'Duo') {
      const p1 = fee * 8;
      const p2 = fee * 5;
      const p3 = fee * 3;
      const p4 = fee * 2;
      return {
        prizeSummary: `1st Team: ₹${p1} | 2nd: ₹${p2} | 3rd: ₹${p3} | 4th: ₹${p4} 🏆`,
        breakdown: [`12 Duo Teams (24 Players): 🏆 1st: ₹${p1} | 🥈 2nd: ₹${p2} | 🥉 3rd: ₹${p3} | 💸 4th: ₹${p4} (Refund)`],
        profitText: `₹${profit} Profit (25%)`,
      };
    }
    if (teamMode === 'Squad (4v4)') {
      const p1 = fee * 12;
      const p2 = fee * 6;
      return {
        prizeSummary: `1st Squad: ₹${p1} | 2nd Squad: ₹${p2} 🏆`,
        breakdown: [`6 Squads (24 Players): 🏆 1st Squad: ₹${p1} | 🥈 2nd Squad: ₹${p2}`],
        profitText: `₹${profit} Profit (25%)`,
      };
    }
    const p1 = fee * 8;
    const p2 = fee * 5;
    const p3 = fee * 3;
    return {
      prizeSummary: `1st: ₹${p1} | 2nd: ₹${p2} | 3rd: ₹${p3} | 4th–5th: ₹${fee} Refund 🏆`,
      breakdown: [`24 Solo Players: 🏆 1st: ₹${p1} | 🥈 2nd: ₹${p2} | 🥉 3rd: ₹${p3} | 💸 4th–5th: ₹${fee} ea`],
      profitText: `₹${profit} Profit (25%)`,
    };
  }

  // Default 48 Players
  if (teamMode === 'Duo') {
    const p1 = fee * 11;
    const p2 = fee * 7;
    const p3 = fee * 5;
    const p4 = fee * 3;
    return {
      prizeSummary: `1st Team: ₹${p1} | 2nd: ₹${p2} | 3rd: ₹${p3} | 4th: ₹${p4} | 5th–9th Refund 🏆`,
      breakdown: [`24 Duo Teams (48 Players): 🏆 1st: ₹${p1} | 🥈 2nd: ₹${p2} | 🥉 3rd: ₹${p3} | 🏅 4th: ₹${p4} | 💸 5th–9th: ₹${fee * 2} Refund`],
      profitText: `₹${profit} Profit (25%)`,
    };
  }
  if (teamMode === 'Squad (4v4)') {
    const p1 = fee * 16;
    const p2 = fee * 10;
    const p3 = fee * 6;
    const p4 = fee * 4;
    return {
      prizeSummary: `1st Squad: ₹${p1} | 2nd: ₹${p2} | 3rd: ₹${p3} | 4th: ₹${p4} (Refund) 🏆`,
      breakdown: [`12 Squads (48 Players): 🏆 1st: ₹${p1} | 🥈 2nd: ₹${p2} | 🥉 3rd: ₹${p3} | 💸 4th: ₹${p4} (Refund)`],
      profitText: `₹${profit} Profit (25%)`,
    };
  }

  const p1 = fee * 10;
  const p2 = fee * 7;
  const p3 = fee * 5;
  const p4 = fee * 4;
  const p5 = fee * 3;
  return {
    prizeSummary: `1st (Booyah): ₹${p1} (10x) | 2nd: ₹${p2} | 3rd: ₹${p3} | 6th–12th Refund 🏆`,
    breakdown: [`48 Solo Players: 🏆 1st: ₹${p1} | 🥈 2nd: ₹${p2} | 🥉 3rd: ₹${p3} | 🏅 4th: ₹${p4} | 🎖️ 5th: ₹${p5} | 💸 6th–12th: ₹${fee} Refund`],
    profitText: `₹${profit} Profit (25%)`,
  };
}

export default function CreateTournamentModal({ isOpen, onClose, onCreated }) {
  const [formData, setFormData] = useState({
    title: '',
    game: 'Free Fire',
    teamMode: 'Squad (4v4)',
    category: 'per_kill',
    specialChallengeType: 'Fist Fight Only (Mukka Fight)',
    entryFee: '10',
    customPrizeText: '',
    matchDate: '',
    matchTime: '20:00',
    roomPassword: '',
    thumbnailPreview: '',
    maxSlots: 48,
  });

  const [publishing, setPublishing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleCategoryChange = (catId) => {
    let nextTeamMode = formData.teamMode;
    let nextSlots = formData.maxSlots;

    if (catId === 'maha_tandav') {
      nextTeamMode = '6v6 Team';
      nextSlots = 12;
    } else if (catId === 'squad_4v4') {
      nextTeamMode = 'Squad (4v4)';
      nextSlots = 8;
    } else if (catId === 'esport_pressure') {
      if (nextTeamMode === 'Squad (4v4)') nextSlots = 12;
      else if (nextTeamMode === 'Duo') nextSlots = 8;
      else nextSlots = 12;
    } else {
      if (nextTeamMode === '6v6 Team') nextTeamMode = 'Squad (4v4)';
      if (![12, 24, 48].includes(Number(nextSlots))) nextSlots = 48;
    }

    setFormData({
      ...formData,
      category: catId,
      teamMode: nextTeamMode,
      maxSlots: nextSlots,
      customPrizeText: '',
    });
  };

  const handleTeamModeChange = (tm) => {
    let nextSlots = formData.maxSlots;
    if (formData.category === 'esport_pressure') {
      if (tm === 'Squad (4v4)') nextSlots = 12;
      else if (tm === 'Duo') nextSlots = 8;
      else nextSlots = 12;
    }
    setFormData({ ...formData, teamMode: tm, maxSlots: nextSlots, customPrizeText: '' });
  };

  const getAllowedSlotOptions = () => {
    if (formData.category === 'maha_tandav') return [{ slots: 12, label: '2 Teams (12 Players)' }];
    if (formData.category === 'squad_4v4') return [{ slots: 8, label: '2 Squads (8 Players)' }];
    if (formData.category === 'esport_pressure') {
      if (formData.teamMode === 'Squad (4v4)') {
        return [
          { slots: 12, label: '3 Teams (12)' },
          { slots: 16, label: '4 Teams (16)' },
        ];
      }
      if (formData.teamMode === 'Duo') {
        return [{ slots: 8, label: '4 Teams (8)' }];
      }
      return [
        { slots: 8, label: '8 Players' },
        { slots: 12, label: '12 Players' },
        { slots: 24, label: '24 Players' },
        { slots: 48, label: '48 Players' },
      ];
    }
    return [
      { slots: 12, label: '12 Players' },
      { slots: 24, label: '24 Players' },
      { slots: 48, label: '48 Players' },
    ];
  };

  const smartPreset = getSmartPreset(
    formData.category,
    formData.teamMode,
    formData.entryFee,
    formData.maxSlots
  );

  const handleThumbnailUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxW = 650;
        const scale = Math.min(1, maxW / img.width);
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        setFormData((prev) => ({
          ...prev,
          thumbnailPreview: canvas.toDataURL('image/jpeg', 0.72),
        }));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.title.trim()) {
      setErrorMsg('Tournament ka Title daalna zaroori hai.');
      return;
    }
    if (!formData.matchDate) {
      setErrorMsg('Match ki Date select karein.');
      return;
    }
    if (!formData.roomPassword.trim()) {
      setErrorMsg('Room Password zaroor daalein.');
      return;
    }

    const selectedCatObj = CATEGORIES.find((c) => c.id === formData.category) || CATEGORIES[0];
    const categoryLabel =
      formData.category === 'special'
        ? `SPECIAL FIGHT: ${formData.specialChallengeType}`
        : selectedCatObj.label;

    const finalReward = formData.customPrizeText.trim() || smartPreset.prizeSummary;

    const newTournament = {
      id: Date.now(),
      title: formData.title.toUpperCase(),
      game: formData.game,
      categoryKey: formData.category,
      categoryLabel: categoryLabel,
      specialType: formData.category === 'special' ? formData.specialChallengeType : '',
      mode: formData.teamMode,
      entryFee: formData.entryFee === 'FREE' ? 'FREE' : `₹${formData.entryFee}`,
      winningReward: finalReward,
      startsIn: `${formData.matchDate} at ${formData.matchTime}`,
      matchTimestamp: Number(new Date(`${formData.matchDate}T${formData.matchTime}`).getTime()) || 0,
      roomPassword: formData.roomPassword,
      thumbnail: formData.thumbnailPreview || '',
      maxSlots: Math.max(2, Number(formData.maxSlots) || 48),
      joinedPlayers: [],
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
    };

    setPublishing(true);
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/tournaments`, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
          'Content-Type': 'application/json',
          Prefer: 'return=representation',
        },
        body: JSON.stringify(newTournament),
      });

      if (!res.ok) {
        const errText = await res.text();
        setErrorMsg(`Supabase Error: ${errText}`);
        setPublishing(false);
        return;
      }

      const rows = await res.json();
      const savedT = Array.isArray(rows) && rows[0] ? rows[0] : newTournament;

      setSuccessMsg('Tournament Live in Supabase Cloud! ✓');
      setTimeout(() => {
        if (onCreated) onCreated(savedT);
        onClose();
      }, 500);
    } catch (err) {
      setErrorMsg(`Network Error: ${err?.message || 'Save failed'}`);
    } finally {
      setPublishing(false);
    }
  };

  const slotOptions = getAllowedSlotOptions();
  const isFixedTeamCategory = formData.category === 'maha_tandav' || formData.category === 'squad_4v4';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-amber-500/40 bg-[#0B0D17] p-5 text-white shadow-2xl sm:p-6">
        <div className="flex items-center justify-between border-b border-amber-500/20 pb-3.5">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="font-landing text-lg font-black sm:text-xl">SMART TOURNAMENT CREATOR</h2>
              <p className="text-[11px] text-slate-400">
                Category select karein • Exact Slots, Rules & Prize Chart auto-load honge
              </p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {errorMsg && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs font-semibold text-red-300">
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs font-semibold text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {successMsg}
            </div>
          )}

          {/* STEP 1: CATEGORY */}
          <div className="space-y-2.5 rounded-xl border border-amber-500/30 bg-[#070A14] p-3.5">
            <label className="text-[11px] font-bold tracking-widest text-amber-300">
              1. SELECT TOURNAMENT CATEGORY *
            </label>
            <div className="grid gap-2 sm:grid-cols-2">
              {CATEGORIES.map((cat) => (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`rounded-xl border p-2.5 text-left text-xs font-bold transition ${
                    formData.category === cat.id
                      ? 'border-amber-400 bg-amber-500/20 text-white shadow'
                      : 'border-white/10 bg-[#111115] text-slate-400 hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {formData.category === 'special' && (
              <div className="mt-2 rounded-lg bg-black/40 p-2.5">
                <label className="mb-1 block text-[11px] font-bold text-amber-300">Special Fight Rule:</label>
                <select
                  value={formData.specialChallengeType}
                  onChange={(e) => setFormData({ ...formData, specialChallengeType: e.target.value })}
                  className="w-full rounded-lg border border-white/15 bg-[#0B0D17] px-3 py-2 text-xs font-bold text-white outline-none"
                >
                  <option value="Fist Fight Only (Mukka Fight)">🥊 Fist Fight Only (Mukka Fight)</option>
                  <option value="Sniper / AWM Only">🎯 Sniper / AWM Only</option>
                  <option value="Headshot Only (One-Tap)">⚡ Headshot Only (One-Tap)</option>
                  <option value="No Gloo Wall / Unlimited Ammo">💥 No Gloo Wall / Unlimited Ammo</option>
                </select>
              </div>
            )}
          </div>

          {/* STEP 2: CATEGORY-SPECIFIC TEAM TYPE & LOBBY SLOTS */}
          <div className="space-y-3 rounded-xl border border-sky-500/30 bg-[#060913] p-3.5">
            {!isFixedTeamCategory ? (
              <div>
                <label className="mb-1.5 block text-[11px] font-bold tracking-widest text-sky-300">
                  2. SELECT TEAM TYPE FOR {CATEGORIES.find((c) => c.id === formData.category)?.label} *
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['Solo', 'Duo', 'Squad (4v4)'].map((tm) => (
                    <button
                      type="button"
                      key={tm}
                      onClick={() => handleTeamModeChange(tm)}
                      className={`rounded-xl py-2.5 text-xs font-black transition ${
                        formData.teamMode === tm
                          ? 'border border-sky-400 bg-sky-400 text-black shadow'
                          : 'border border-white/10 bg-[#0B0D17] text-slate-300 hover:text-white'
                      }`}
                    >
                      {tm === 'Solo' ? '👤 SOLO' : tm === 'Duo' ? '👥 DUO' : '🛡️ SQUAD'}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-lg border border-sky-400/30 bg-sky-500/10 px-3 py-2 text-xs font-bold text-sky-200">
                Locked Mode: <strong>{formData.teamMode}</strong> ({formData.maxSlots} Players)
              </div>
            )}

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold tracking-widest text-emerald-300">
                <Users className="h-3.5 w-3.5" />
                3. SELECT LOBBY SIZE / TEAMS *
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {slotOptions.map((opt) => (
                  <button
                    type="button"
                    key={opt.slots}
                    onClick={() => setFormData({ ...formData, maxSlots: opt.slots })}
                    className={`rounded-xl px-3.5 py-2 text-xs font-black transition ${
                      Number(formData.maxSlots) === opt.slots
                        ? 'border border-emerald-400 bg-emerald-400 text-black shadow'
                        : 'border border-white/10 bg-[#0B0D17] text-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* STEP 3: ENTRY FEE & LIVE AUTO-CALCULATED PRIZE PREVIEW */}
          <div className="space-y-3 rounded-xl border border-white/10 bg-[#060913] p-3.5">
            <label className="text-[11px] font-bold tracking-widest text-amber-300">
              4. CHOOSE ENTRY FEE TIER (FREE / ₹5 - ₹25) *
            </label>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {['FREE', '5', '10', '15', '20', '25'].map((fee) => (
                <button
                  type="button"
                  key={fee}
                  onClick={() => setFormData({ ...formData, entryFee: fee })}
                  className={`rounded-xl py-2.5 text-xs font-black transition ${
                    formData.entryFee === fee
                      ? 'border border-amber-400 bg-amber-400 text-black shadow'
                      : 'border border-white/10 bg-[#0B0D17] text-slate-300'
                  }`}
                >
                  {fee === 'FREE' ? 'FREE' : `₹${fee}`}
                </button>
              ))}
            </div>

            {/* Auto-Calculated Smart Prize & Profit Box */}
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1 font-black text-emerald-300">
                  <Trophy className="h-3.5 w-3.5" /> AUTO VERIFIED PRIZE BREAKDOWN
                </span>
                <span className="rounded bg-black/50 px-2 py-0.5 text-[10px] font-black text-amber-300">
                  {smartPreset.profitText}
                </span>
              </div>
              <div className="mt-1.5 space-y-1 text-[11px] text-slate-200">
                {smartPreset.breakdown.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
            </div>

            <input
              type="text"
              value={formData.customPrizeText}
              onChange={(e) => setFormData({ ...formData, customPrizeText: e.target.value })}
              placeholder={`Prize Text (Auto: ${smartPreset.prizeSummary})`}
              className="w-full rounded-xl border border-white/15 bg-[#0B0D17] px-3.5 py-2 text-xs text-white outline-none focus:border-amber-400"
            />
          </div>

          {/* STEP 4: TITLE, POSTER, SCHEDULE & PASSWORD */}
          <div className="space-y-3 rounded-xl border border-amber-500/30 bg-[#060913] p-3.5">
            <label className="text-[11px] font-bold tracking-widest text-amber-400">
              5. TITLE, POSTER, SCHEDULE & ROOM PASSWORD *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g., ESPORT PRESSURE 4 SQUADS CLASH 🔥"
              className="w-full rounded-xl border border-white/15 bg-[#0B0D17] px-4 py-2.5 text-xs font-semibold text-white outline-none focus:border-amber-400"
            />
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-amber-500/30 bg-[#0B0D17] p-2.5 transition hover:border-amber-400">
              {formData.thumbnailPreview ? (
                <p className="text-xs font-bold text-emerald-400">Poster Ready ✓</p>
              ) : (
                <p className="text-xs font-bold text-slate-300">Upload Tournament Poster (Optional)</p>
              )}
              <input type="file" accept="image/*" onChange={handleThumbnailUpload} className="hidden" />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="date"
                value={formData.matchDate}
                onChange={(e) => setFormData({ ...formData, matchDate: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#0B0D17] px-3 py-2 text-xs font-bold text-white outline-none"
              />
              <input
                type="time"
                value={formData.matchTime}
                onChange={(e) => setFormData({ ...formData, matchTime: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#0B0D17] px-3 py-2 text-xs font-bold text-white outline-none"
              />
            </div>
            <input
              type="text"
              value={formData.roomPassword}
              onChange={(e) => setFormData({ ...formData, roomPassword: e.target.value })}
              placeholder="Room Password (e.g. 7788)"
              className="w-full rounded-xl border border-white/15 bg-[#0B0D17] px-4 py-2.5 text-sm font-bold text-amber-300 outline-none"
            />
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/15 px-5 py-3 text-xs font-bold text-slate-400"
            >
              CANCEL
            </button>
            <button
              type="submit"
              disabled={publishing}
              className="flex-1 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 py-3.5 text-xs font-black text-black shadow-[0_0_25px_rgba(250,204,21,0.4)] active:scale-95"
            >
              {publishing ? 'PUBLISHING LIVE...' : 'PUBLISH TOURNAMENT LIVE 🚀'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
