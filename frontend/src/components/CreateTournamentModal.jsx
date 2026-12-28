import { useState } from 'react';
import { CheckCircle2, Sparkles, Users, X } from 'lucide-react';

const CATEGORIES = [
  { id: 'PER KILL EARN', label: 'PER KILL EARN', badge: 'KILL & EARN', defaultFee: '10', defaultPrize: '₹8 / Kill' },
  { id: 'LAST ZONE SURVIVAL', label: 'LAST ZONE SURVIVAL', badge: 'ZERO KILL / HEAL', defaultFee: '15', defaultPrize: '₹150' },
  { id: 'ESPORT PRESSURE', label: 'ESPORT PRESSURE', badge: 'PRO LOBBY', defaultFee: '20', defaultPrize: '₹200' },
  { id: '6V6 MAHA TANDAV', label: '6V6 MAHA TANDAV', badge: 'CLASH 6V6', defaultFee: '15', defaultPrize: '₹135' },
  { id: '4V4 SQUAD', label: '4V4 SQUAD', badge: 'CLASH 4V4', defaultFee: '10', defaultPrize: '₹60' },
  { id: 'YT GAMERS ESPORT PRESSURE', label: 'YT GAMERS ESPORT PRESSURE', badge: 'CREATOR CUP', defaultFee: '25', defaultPrize: '₹250' },
  { id: 'SPECIAL FIGHT', label: 'SPECIAL FIGHT', badge: 'CUSTOM RULES', defaultFee: '10', defaultPrize: '₹90' },
];

const SUPABASE_URL = 'https://mpunhsycpsawxgznwnjh.supabase.co';
const SUPABASE_KEY = 'sb_publishable_xLAI-ML8s3YTs6VgI3tL9A_C6YOFHmc';

export default function CreateTournamentModal({ isOpen, onClose, onCreated }) {
  const [formData, setFormData] = useState({
    title: '',
    game: 'Free Fire',
    teamMode: 'Squad (4v4)',
    category: 'PER KILL EARN',
    specialChallengeType: 'Fist Fight Only (Mukka Fight)',
    entryFee: '15',
    customPrizeText: '',
    perKillAmount: '10',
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

    let categoryLabel = 'Last Zone Survival';
    let modeText = formData.teamMode || 'Squad (4v4)';
    let rewardText = formData.customPrizeText.trim() || 'AS PER POSTER DETAILS 🏆';

    if (formData.category === 'per_kill') {
      categoryLabel = 'Per Kill Mode';
      
      if (!formData.customPrizeText.trim()) {
        rewardText = `₹${formData.perKillAmount} / Kill Direct Payout 🎯`;
      }
    } else if (formData.category === 'hybrid') {
      categoryLabel = 'Survival + Per Kill';
      
      if (!formData.customPrizeText.trim()) {
        rewardText = `₹${formData.perKillAmount}/Kill + Booyah Bonus 💰`;
      }
    } else if (formData.category === 'special') {
      categoryLabel = `Special: ${formData.specialChallengeType}`;
      
    } else if (formData.category === 'maha_tandav') {
      categoryLabel = '6v6 Maha Tandav';
      modeText = formData.teamMode || '6v6 Team';
    }

    const newTournament = {
      id: Date.now(),
      title: formData.title.toUpperCase(),
      game: formData.game,
      categoryKey: formData.category,
      categoryLabel: categoryLabel,
      specialType: formData.category === 'special' ? formData.specialChallengeType : '',
      mode: modeText,
      entryFee: formData.entryFee === 'FREE' ? 'FREE' : `₹${formData.entryFee}`,
      winningReward: rewardText,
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-amber-500/40 bg-[#0B0D17] p-6 text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-amber-500/20 pb-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="font-landing text-lg font-black sm:text-xl">TOURNAMENT CREATOR STUDIO</h2>
              <p className="text-[11px] text-slate-400">Instant Supabase Cloud Sync • Set Entry Fee & Max Slots</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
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

          <div className="space-y-2.5 rounded-xl border border-amber-500/30 bg-[#070A14] p-4">
            <label className="text-[11px] font-bold tracking-widest text-amber-300">
              1. SELECT FORMAT / CATEGORY *
            </label>
            <div className="grid gap-2 sm:grid-cols-2">
              {CATEGORIES.map((cat) => (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() =>
                    setFormData({
                      ...formData,
                      category: cat.id,
                      maxSlots: cat.id === 'maha_tandav' ? 12 : formData.maxSlots,
                    })
                  }
                  className={`rounded-xl border p-3 text-left text-xs font-bold transition ${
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
                <label className="mb-1 block text-[11px] font-bold text-amber-300">Special Rule:</label>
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

                    <div className="space-y-2.5 rounded-xl border border-sky-500/30 bg-[#060913] p-4">
            <label className="text-[11px] font-bold tracking-widest text-sky-300">
              1B. SELECT TEAM TYPE (SOLO / DUO / SQUAD) *
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['Solo', 'Duo', 'Squad (4v4)'].map((tm) => (
                <button
                  type="button"
                  key={tm}
                  onClick={() => setFormData({ ...formData, teamMode: tm })}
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

          <div className="space-y-3 rounded-xl border border-white/10 bg-[#060913] p-4">
            <label className="text-[11px] font-bold tracking-widest text-amber-400">
              2. TITLE & POSTER BANNER
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g., LAST ZONE SURVIVAL BERMUDA 🔥"
              className="w-full rounded-xl border border-white/15 bg-[#0B0D17] px-4 py-2.5 text-xs font-semibold text-white outline-none focus:border-amber-400"
            />
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-amber-500/30 bg-[#0B0D17] p-3 transition hover:border-amber-400">
              {formData.thumbnailPreview ? (
                <p className="text-xs font-bold text-emerald-400">Poster Ready ✓</p>
              ) : (
                <p className="text-xs font-bold text-slate-300">Upload Tournament Poster (Optional)</p>
              )}
              <input type="file" accept="image/*" onChange={handleThumbnailUpload} className="hidden" />
            </label>
            <input
              type="text"
              value={formData.customPrizeText}
              onChange={(e) => setFormData({ ...formData, customPrizeText: e.target.value })}
              placeholder="Prize Label (Optional)"
              className="w-full rounded-xl border border-white/15 bg-[#0B0D17] px-4 py-2 text-xs text-white outline-none focus:border-amber-400"
            />
          </div>

          <div className="space-y-3 rounded-xl border border-white/10 bg-[#060913] p-4">
            <label className="text-[11px] font-bold tracking-widest text-amber-300">
              3. CHOOSE ENTRY FEE TIER (₹5 - ₹25) *
            </label>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">{['FREE', '5', '10', '15', '20', '25'].map((fee) => (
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
                  ₹{fee}
                </button>
              ))}
            </div>

            {(formData.category === 'per_kill' || formData.category === 'hybrid') && (
              <div>
                <label className="mb-1 block text-xs font-bold text-amber-300">Per Kill Payout (₹):</label>
                <input
                  type="number"
                  value={formData.perKillAmount}
                  onChange={(e) => setFormData({ ...formData, perKillAmount: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-[#0B0D17] px-3 py-2 text-xs font-bold text-white outline-none"
                />
              </div>
            )}
          </div>

          <div className="space-y-3 rounded-xl border border-amber-500/30 bg-[#060913] p-4">
            <label className="text-[11px] font-bold tracking-widest text-amber-400">
              4. SCHEDULE & 15-MIN ROOM PASSWORD *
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

          <div className="space-y-3 rounded-xl border border-emerald-500/30 bg-[#060913] p-4">
            <label className="flex items-center gap-1.5 text-[11px] font-bold tracking-widest text-emerald-300">
              <Users className="h-3.5 w-3.5" />
              5. MAX PLAYERS / ROOM SLOTS LIMIT *
            </label>
            <div className="flex flex-wrap items-center gap-2">
              {[12, 24, 32, 48].map((slotCount) => (
                <button
                  type="button"
                  key={slotCount}
                  onClick={() => setFormData({ ...formData, maxSlots: slotCount })}
                  className={`rounded-xl px-3.5 py-2 text-xs font-black transition ${
                    Number(formData.maxSlots) === slotCount
                      ? 'border border-emerald-400 bg-emerald-400 text-black shadow'
                      : 'border border-white/10 bg-[#0B0D17] text-slate-300'
                  }`}
                >
                  {slotCount} Players
                </button>
              ))}
              <input
                type="number"
                min="2"
                max="100"
                value={formData.maxSlots}
                onChange={(e) => setFormData({ ...formData, maxSlots: Number(e.target.value) || 48 })}
                placeholder="Custom"
                className="w-24 rounded-xl border border-white/15 bg-[#0B0D17] px-3 py-2 text-xs font-bold text-white outline-none"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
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
