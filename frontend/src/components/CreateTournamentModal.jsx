import { useState } from 'react';
import {
  CheckCircle2,
  Sparkles,
  Users,
  X,
} from 'lucide-react';

const CATEGORIES = [
  { id: 'last_zone', label: '1. Last Zone Survival (Zero Kill / Only Survival)' },
  { id: 'per_kill', label: '2. Per Kill Mode (Kill & Earn)' },
  { id: 'hybrid', label: '3. Survival + Per Kill (Hybrid Mode)' },
  { id: 'special', label: '4. Special Challenge (Fist / Sniper / Headshot Only)' },
  { id: 'maha_tandav', label: '5. 6v6 Maha Tandav (Double Cash Prize)' },
];

export default function CreateTournamentModal({ isOpen, onClose, onCreated }) {
  const [formData, setFormData] = useState({
    title: '',
    game: 'Free Fire',
    category: 'last_zone',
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

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleThumbnailUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const img = new Image(); img.onload = () => { const canvas = document.createElement("canvas"); const maxW = 400; const scale = Math.min(1, maxW / img.width); canvas.width = img.width * scale; canvas.height = img.height * scale; canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height); setFormData((prev) => ({ ...prev, thumbnailPreview: canvas.toDataURL("image/jpeg", 0.50) })); }; img.src = reader.result;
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
    let modeText = 'Squad (4v4)';
    let rewardText = formData.customPrizeText.trim() || 'AS PER POSTER DETAILS 🏆';

    if (formData.category === 'per_kill') {
      categoryLabel = 'Per Kill Mode';
      modeText = 'Solo / Squad';
      if (!formData.customPrizeText.trim()) {
        rewardText = `₹${formData.perKillAmount} / Kill Direct Payout 🎯`;
      }
    } else if (formData.category === 'hybrid') {
      categoryLabel = 'Survival + Per Kill';
      modeText = 'Squad (4v4)';
      if (!formData.customPrizeText.trim()) {
        rewardText = `₹${formData.perKillAmount}/Kill + Booyah Bonus 💰`;
      }
    } else if (formData.category === 'special') {
      categoryLabel = `Special: ${formData.specialChallengeType}`;
      modeText = 'Custom Rules';
    } else if (formData.category === 'maha_tandav') {
      categoryLabel = '6v6 Maha Tandav';
      modeText = '6v6 Team';
    }

    const newTournament = {
      id: Math.floor(Date.now() / 1000),
      title: formData.title.toUpperCase(),
      game: formData.game,
      categoryKey: formData.category,
      categoryLabel: categoryLabel,
      specialType: formData.category === 'special' ? formData.specialChallengeType : '',
      mode: modeText,
      entryFee: `₹${formData.entryFee}`,
      winningReward: rewardText,
      startsIn: `${formData.matchDate} at ${formData.matchTime}`,
      matchTimestamp: new Date(`${formData.matchDate}T${formData.matchTime}`).getTime(),
      roomPassword: formData.roomPassword,
      thumbnail: formData.thumbnailPreview || '',
      maxSlots: Math.max(2, Number(formData.maxSlots) || 48),
      joinedPlayers: [],
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
    };

    try {
      const apiBase = 'https://booyarewards-api.onrender.com';
      const res = await fetch(`${apiBase}/api/v1/tournaments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTournament),
      });
      const data = await res.json();
      if (!res.ok) { setErrorMsg(data.detail ? JSON.stringify(data.detail) : 'Failed to save in Cloud MongoDB'); return; } const savedT = data.tournament || newTournament;

      setSuccessMsg('Tournament Created in Cloud MongoDB! Live in Arena.');
      setTimeout(() => {
        if (onCreated) onCreated(savedT);
        onClose();
      }, 900);
    } catch {
      setErrorMsg('Backend server se connect nahi ho pa raha! 20 second baad dobara try karein.');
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
              <p className="text-[11px] text-slate-400">Set Entry Fee (₹5 - ₹25), Max Slots & Auto 15-min Password</p>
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

          {/* 1. Category */}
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

          {/* 2. Title & Thumbnail */}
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
                <p className="text-xs font-bold text-amber-300">Poster Selected ✓</p>
              ) : (
                <p className="text-xs font-bold text-slate-300">Upload Tournament Poster (Recommended)</p>
              )}
              <input type="file" accept="image/*" onChange={handleThumbnailUpload} className="hidden" />
            </label>
            <input
              type="text"
              value={formData.customPrizeText}
              onChange={(e) => setFormData({ ...formData, customPrizeText: e.target.value })}
              placeholder="Prize Label (Optional - blank chhodne par 'AS PER POSTER DETAILS' dikhega)"
              className="w-full rounded-xl border border-white/15 bg-[#0B0D17] px-4 py-2 text-xs text-white outline-none focus:border-amber-400"
            />
          </div>

          {/* 3. Entry Fee Tier (₹5 - ₹25) */}
          <div className="space-y-3 rounded-xl border border-white/10 bg-[#060913] p-4">
            <label className="text-[11px] font-bold tracking-widest text-amber-300">
              3. CHOOSE ENTRY FEE TIER (₹5 - ₹25) *
            </label>
            <div className="grid grid-cols-5 gap-2">
              {['5', '10', '15', '20', '25'].map((fee) => (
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

          {/* 4. Schedule & Room Password */}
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

          {/* 5. Max Players / Room Slots Limit */}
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
                      : 'border border-white/10 bg-[#0B0D17] text-slate-300 hover:border-white/25'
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
                className="w-24 rounded-xl border border-white/15 bg-[#0B0D17] px-3 py-2 text-xs font-bold text-white outline-none focus:border-emerald-400"
              />
            </div>
            <p className="text-[11px] text-slate-400">
              Jaise hi <strong>{formData.maxSlots} players</strong> join honge, room automatically lock (<strong>ROOM FULL</strong>) ho jayega!
            </p>
          </div>

          {/* Submit */}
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
              className="flex-1 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 py-3.5 text-xs font-black text-black shadow-[0_0_25px_rgba(250,204,21,0.4)] active:scale-95"
            >
              PUBLISH TOURNAMENT LIVE 🚀
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
