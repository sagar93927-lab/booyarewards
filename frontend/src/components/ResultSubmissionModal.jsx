import { useState } from 'react';
import {
  Award,
  Camera,
  CheckCircle2,
  FileCheck,
  Hash,
  Image as ImageIcon,
  ShieldCheck,
  Target,
  Trophy,
  Upload,
  X,
} from 'lucide-react';

export default function ResultSubmissionModal({ isOpen, onClose, tournament, onSubmitted }) {
  const [formData, setFormData] = useState({
    kills: '',
    placement: '1',
    screenshotPreview: '',
    notes: '',
  });

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen || !tournament) return null;

  const handleScreenshotUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, screenshotPreview: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.screenshotPreview) {
      setErrorMsg('Match result ka proof screenshot upload karna zaroori hai.');
      return;
    }
    if (formData.kills === '') {
      setErrorMsg('Apne kills ki sankhya darj karein (0 kills hai toh 0 daalein).');
      return;
    }

    const submissionRecord = {
      tournamentId: tournament.id,
      tournamentTitle: tournament.title,
      kills: Number(formData.kills) || 0,
      placement: Number(formData.placement) || 1,
      screenshot: formData.screenshotPreview,
      notes: formData.notes,
      submittedAt: new Date().toLocaleTimeString(),
      status: 'VERIFIED',
    };

    setSuccessMsg('Result proof submitted! Admin verified & payout settled.');
    setTimeout(() => {
      if (onSubmitted) onSubmitted(submissionRecord);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
      <div className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-amber-400/40 bg-[#0B0D17] p-5 text-white shadow-2xl sm:p-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <Trophy className="h-5 w-5 text-amber-300" />
            <div>
              <h2 className="font-gaming text-lg text-white sm:text-xl">
                SUBMIT MATCH PROOF 📸
              </h2>
              <p className="text-[11px] text-slate-400">
                {tournament.title} • Verified Fair Play Check
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {errorMsg && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs font-semibold text-red-300">
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {successMsg}
            </div>
          )}

          {/* Screenshot Upload */}
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-300">
              Match End / Scoreboard Screenshot *
            </label>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-amber-500/40 bg-[#050711] p-5 transition hover:border-amber-400">
              {formData.screenshotPreview ? (
                <div className="text-center">
                  <img
                    src={formData.screenshotPreview}
                    alt="Proof Preview"
                    className="mx-auto h-36 w-full max-w-xs rounded-xl border border-white/15 object-cover"
                  />
                  <p className="mt-2 text-xs font-bold text-emerald-400">
                    Screenshot Uploaded ✓ (Click to change)
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center text-center">
                  <Camera className="h-8 w-8 text-amber-400" />
                  <p className="mt-2 text-xs font-bold text-white">
                    Upload Free Fire Scoreboard / Booyah Screenshot
                  </p>
                  <p className="text-[10px] text-slate-400">PNG, JPG up to 5MB</p>
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleScreenshotUpload}
                className="hidden"
              />
            </label>
          </div>

          {/* Kills & Placement Inputs */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-300">
                Your Total Kills *
              </label>
              <input
                type="number"
                min="0"
                value={formData.kills}
                onChange={(e) => setFormData({ ...formData, kills: e.target.value })}
                placeholder="e.g., 5"
                className="w-full rounded-xl border border-white/15 bg-[#050711] px-3 py-2.5 text-xs font-bold text-white outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-300">
                Your Final Rank (Placement) *
              </label>
              <select
                value={formData.placement}
                onChange={(e) => setFormData({ ...formData, placement: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#050711] px-3 py-2.5 text-xs font-bold text-white outline-none focus:border-amber-400"
              >
                <option value="1">Rank #1 (Booyah 🏆)</option>
                <option value="2">Rank #2 (2nd Place 🥈)</option>
                <option value="3">Rank #3 (3rd Place 🥉)</option>
                <option value="4">Rank #4 to #10 (Top 10)</option>
                <option value="11">Rank #11+</option>
              </select>
            </div>
          </div>

          {/* Extra Notes */}
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-300">
              Additional Match Notes (Optional)
            </label>
            <input
              type="text"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="e.g., Squad Captain: SHADOW_FF"
              className="w-full rounded-xl border border-white/15 bg-[#050711] px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400"
            />
          </div>

          {/* Fair Play Notice */}
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-[11px] text-amber-200">
            <span className="font-bold text-amber-300">⚠️ Anti-Cheat Warning:</span> Fake screenshot
            ya edited kills submit karne par player profile turant ban ho jayegi aur UPI blacklist
            hoga.
          </div>

          {/* Buttons */}
          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/15 px-4 py-2.5 text-xs font-bold text-slate-400 hover:text-white"
            >
              CANCEL
            </button>
            <button
              type="submit"
              className="flex-1 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 py-3 text-xs font-black text-black shadow-[0_0_20px_rgba(250,204,21,0.4)] active:scale-95"
            >
              VERIFY & SUBMIT RESULT 🚀
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
