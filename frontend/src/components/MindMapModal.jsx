import { useEffect, useState } from 'react';
import {
  X,
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  Download,
  Lock,
  Award,
  Trophy,
} from 'lucide-react';

const guideSteps = [
  {
    num: '01',
    title: 'SELECT TOURNAMENT',
    desc: 'Choose your preferred game and active tournament. Read the match rules, schedule, and scoring format carefully.',
  },
  {
    num: '02',
    title: 'REGISTRATION',
    desc: 'Complete the quick tournament registration process and confirm your in-game player ID or team slot.',
  },
  {
    num: '03',
    title: 'JOIN TOURNAMENT LOBBY',
    desc: 'View tournament details, participant list, and custom room credentials (Room ID & Password) before match start.',
  },
  {
    num: '04',
    title: 'PLAY & COMPETE FAIRLY',
    desc: 'Enter the custom lobby on time, follow fair-play guidelines, and compete for top placement and elimination points.',
  },
  {
    num: '05',
    title: 'RESULT VERIFICATION',
    desc: 'Match scores and standings are verified automatically and reviewed by officials to ensure 100% fair results.',
  },
  {
    num: '06',
    title: 'CLAIM YOUR REWARDS',
    desc: 'Winners receive prizes directly in their BOOYAREWARDS wallet for fast, secure, and transparent withdrawal.',
    badge: 'INSTANT WALLET CREDIT → EASY WITHDRAWAL',
  },
];

const whyJoinCards = [
  {
    title: '100% FAIR & ANTI-CHEAT PLAY',
    points: [
      'Strict anti-hack monitoring and rule enforcement.',
      'Manual and system-backed match result verification.',
      'Equal opportunity for solo players and squads.',
    ],
  },
  {
    title: 'FAST & SECURE REWARDS',
    points: [
      'Clear prize pool displayed before every match.',
      'Quick wallet credit after result confirmation.',
      'Safe, transparent, and hassle-free payout system.',
    ],
  },
  {
    title: 'DAILY ESPORTS ACTION',
    points: [
      'Multiple tournaments hosted every single day.',
      'Flexible formats: Solo, Duo, and Squad lobbies.',
      'Practice and compete like professional athletes.',
    ],
  },
  {
    title: 'SIMPLE & RELIABLE PLATFORM',
    points: [
      'Easy 1-minute registration and instant room alerts.',
      'Live leaderboard and full match history tracking.',
      'Dedicated player support for smooth gameplay.',
    ],
  },
];

const sampleReceiptWinners = [
  { rank: '1st Winner', player: 'SHADOW_FF', uid: '194827361', amount: '₹1,000', ref: 'UPI***8492', status: 'PAID' },
  { rank: '2nd Winner', player: 'VIPER_X', uid: '284719204', amount: '₹600', ref: 'UPI***3104', status: 'PAID' },
  { rank: '3rd Winner', player: 'REAPER_99', uid: '481920311', amount: '₹300', ref: 'UPI***9921', status: 'PAID' },
];

export default function MindMapModal({ isOpen, onClose, defaultTab = 'page1' }) {
  const [activeTab, setActiveTab] = useState(defaultTab);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(defaultTab);
    }
  }, [isOpen, defaultTab]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
      <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#F59E0B]/40 bg-[#0D0E14] shadow-[0_0_60px_rgba(245,158,11,0.22)]">
        {/* Top Royal Header */}
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0D0E14]/95 px-6 py-4 backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <Trophy className="h-5 w-5 text-[#FF6B00]" />
            <div>
              <h2 className="font-display text-2xl font-bold tracking-wide text-white">
                BOOYA<span className="text-[#FF6B00]">REWARDS</span> PLAYER GUIDE
              </h2>
              <p className="text-[11px] text-slate-400">
                Official Competitive Esports & Tournament Platform Guide
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/booyarewards-guide.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-3 py-1.5 text-xs font-bold text-[#F59E0B] transition hover:bg-[#F59E0B]/25"
            >
              <Download className="h-3.5 w-3.5" />
              OPEN PDF
            </a>

            <button
              onClick={onClose}
              className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-400 transition hover:border-[#FF6B00]/50 hover:text-white"
              aria-label="Close guide"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-white/10 bg-[#12131C] px-6 py-3">
          <button
            onClick={() => setActiveTab('page1')}
            className={`rounded-md px-3.5 py-2 text-xs font-bold tracking-wider transition ${
              activeTab === 'page1'
                ? 'bg-gradient-to-r from-[#FF6B00] to-[#F59E0B] text-black'
                : 'border border-white/10 bg-white/5 text-slate-300 hover:text-white'
            }`}
          >
            PAGE 1: HOW IT WORKS
          </button>
          <button
            onClick={() => setActiveTab('page2')}
            className={`rounded-md px-3.5 py-2 text-xs font-bold tracking-wider transition ${
              activeTab === 'page2'
                ? 'bg-gradient-to-r from-[#FF6B00] to-[#F59E0B] text-black'
                : 'border border-white/10 bg-white/5 text-slate-300 hover:text-white'
            }`}
          >
            PAGE 2: WHY JOIN US
          </button>
          <button
            onClick={() => setActiveTab('upi')}
            className={`rounded-md px-3.5 py-2 text-xs font-bold tracking-wider transition ${
              activeTab === 'upi'
                ? 'bg-gradient-to-r from-[#FF6B00] to-[#F59E0B] text-black'
                : 'border border-white/10 bg-white/5 text-slate-300 hover:text-white'
            }`}
          >
            WHY UPI ID / QR?
          </button>
          <button
            onClick={() => setActiveTab('proof')}
            className={`rounded-md px-3.5 py-2 text-xs font-bold tracking-wider transition ${
              activeTab === 'proof'
                ? 'bg-gradient-to-r from-[#FF6B00] to-[#F59E0B] text-black'
                : 'border border-white/10 bg-white/5 text-slate-300 hover:text-white'
            }`}
          >
            PAYOUT PROOF SAMPLE
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          {/* TAB 1: EXACT PDF PAGE 1 FLOW */}
          {activeTab === 'page1' && (
            <div>
              <div className="mb-5 rounded-xl border border-[#F59E0B]/30 bg-[#121521] p-4 text-center">
                <h3 className="font-display text-2xl font-bold tracking-wider text-white">
                  HOW BOOYAREWARDS WORKS
                </h3>
                <p className="text-xs font-semibold text-[#F59E0B]">
                  Step-by-Step Tournament Journey → From Signup to Rewards
                </p>
              </div>

              <div className="space-y-2">
                {guideSteps.map((step, idx) => (
                  <div key={step.num}>
                    <div className="flex overflow-hidden rounded-xl border border-white/15 bg-[#14151F]">
                      <div className="flex w-16 shrink-0 items-center justify-center bg-[#0B1020] font-display text-2xl font-bold text-[#FF6B00]">
                        {step.num}
                      </div>
                      <div className="p-4">
                        <h4 className="font-display text-lg font-bold tracking-wide text-white">
                          {step.title}
                        </h4>
                        <p className="mt-1 text-xs leading-relaxed text-slate-300">{step.desc}</p>
                        {step.badge && (
                          <span className="mt-2.5 inline-block rounded border border-[#F59E0B]/50 bg-[#F59E0B]/15 px-3 py-1 text-[10px] font-bold tracking-wider text-[#F59E0B]">
                            {step.badge}
                          </span>
                        )}
                      </div>
                    </div>
                    {idx < guideSteps.length - 1 && (
                      <div className="flex justify-center py-1">
                        <ArrowDown className="h-4 w-4 text-[#F59E0B]" />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                <span className="text-[11px] text-slate-400">Page 1 of 2 • Player Guide</span>
                <button
                  onClick={() => setActiveTab('page2')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F59E0B] hover:underline"
                >
                  Continue to Page 2: Why Join Us
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: EXACT PDF PAGE 2 FLOW */}
          {activeTab === 'page2' && (
            <div className="space-y-5">
              <div className="rounded-xl border border-[#F59E0B]/30 bg-[#121521] p-4 text-center">
                <h3 className="font-display text-2xl font-bold tracking-wider text-white">
                  WHY CHOOSE BOOYAREWARDS?
                </h3>
                <p className="text-xs font-semibold text-[#F59E0B]">
                  Built for Gamers Who Want Fair Matches, Real Rewards & Growth
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-[#F59E0B]/40 bg-[#0B1020] p-4 text-center">
                  <p className="font-display text-lg font-bold text-[#FF6B00]">1. CREATE ACCOUNT</p>
                  <p className="mt-1 text-xs text-slate-300">Quick & Free Signup</p>
                </div>
                <div className="rounded-xl border border-[#F59E0B]/40 bg-[#0B1020] p-4 text-center">
                  <p className="font-display text-lg font-bold text-[#FF6B00]">2. SHOW YOUR SKILL</p>
                  <p className="mt-1 text-xs text-slate-300">Daily Fair Tournaments</p>
                </div>
                <div className="rounded-xl border border-[#F59E0B]/40 bg-[#0B1020] p-4 text-center">
                  <p className="font-display text-lg font-bold text-[#FF6B00]">3. WIN & WITHDRAW</p>
                  <p className="mt-1 text-xs text-slate-300">Verified Rewards</p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {whyJoinCards.map((card) => (
                  <div
                    key={card.title}
                    className="rounded-xl border border-white/10 border-t-2 border-t-[#FF6B00] bg-[#14151F] p-5"
                  >
                    <h4 className="font-display text-lg font-bold text-white">{card.title}</h4>
                    <ul className="mt-3 space-y-2 text-xs text-slate-300">
                      {card.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2">
                          <span className="text-[#FF6B00]">→</span>
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-[#F59E0B]/40 bg-[#0B1020] p-4 text-center">
                <p className="font-display text-lg font-bold text-[#F59E0B]">
                  READY TO START YOUR ESPORTS JOURNEY?
                </p>
                <p className="mt-1 text-xs text-slate-300">
                  Sign up on BOOYAREWARDS today → Join your first lobby → Turn your gaming skills into real rewards.
                </p>
              </div>
            </div>
          )}

          {/* TAB 3: WHY UPI EXPLAINER */}
          {activeTab === 'upi' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-5">
                <div className="flex items-center gap-2.5 text-sky-400">
                  <Lock className="h-5 w-5" />
                  <h3 className="font-display text-xl font-bold text-white">
                    AAPKA UPI DATA 100% SAFE HAI — GHABRAYEIN NAHI!
                  </h3>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-200">
                  Signup ke Step 3 mein UPI ID ya QR code sirf jeetne par prize bhejne ke liye liya jata hai.
                </p>
              </div>

              <div className="grid gap-3 text-xs text-slate-300">
                <div className="flex items-start gap-3 rounded-lg border border-white/10 bg-[#14151F] p-4">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <div>
                    <p className="font-semibold text-white">1. Sirf Prize Receive Karne Ke Liye</p>
                    <p className="mt-1 text-slate-400">
                      BOOYAREWARDS kabhi aapka UPI PIN, OTP, ya Bank Password nahi maangta.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-lg border border-white/10 bg-[#14151F] p-4">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <div>
                    <p className="font-semibold text-white">2. Zero Fraud & Verified UID Link</p>
                    <p className="mt-1 text-slate-400">
                      Aapki Gaming UID se UPI linked hone par prize sirf asli winner ko milta hai.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-lg border border-white/10 bg-[#14151F] p-4">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <div>
                    <p className="font-semibold text-white">3. Profile Se Kabhi Bhi Update Karein</p>
                    <p className="mt-1 text-slate-400">
                      Aap baad mein apne Profile section se UPI ID aur QR code update kar sakte hain.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: PAYOUT PROOF SAMPLE */}
          {activeTab === 'proof' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                <div>
                  <span className="text-[10px] font-bold tracking-widest text-emerald-400">
                    SAMPLE POST-TOURNAMENT LEDGER RECEIPT
                  </span>
                  <h3 className="font-display text-xl font-bold text-white">
                    BERMUDA SURVIVAL CLASH (#BR-1042)
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  SETTLED & VERIFIED
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-lg border border-white/10 bg-[#14151F] p-3">
                  <p className="text-[10px] text-slate-400">TOTAL COLLECTED</p>
                  <p className="font-display text-xl font-bold text-white">₹2,400</p>
                  <p className="text-[10px] text-slate-500">48 Players × ₹50</p>
                </div>
                <div className="rounded-lg border border-white/10 bg-[#14151F] p-3">
                  <p className="text-[10px] text-slate-400">DISTRIBUTED PRIZE</p>
                  <p className="font-display text-xl font-bold text-[#F59E0B]">₹1,900</p>
                  <p className="text-[10px] text-slate-500">Top 3 Winners</p>
                </div>
                <div className="rounded-lg border border-white/10 bg-[#14151F] p-3">
                  <p className="text-[10px] text-slate-400">PLATFORM FEE</p>
                  <p className="font-display text-xl font-bold text-slate-300">₹500</p>
                  <p className="text-[10px] text-slate-500">Server & Hosting</p>
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-white/10 bg-[#14151F]">
                <div className="border-b border-white/10 px-4 py-2.5 text-xs font-bold tracking-wider text-slate-300">
                  WHO GOT PAID? (EXACT PROOF)
                </div>
                <div className="divide-y divide-white/10">
                  {sampleReceiptWinners.map((w) => (
                    <div
                      key={w.rank}
                      className="flex items-center justify-between px-4 py-3 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <Award className="h-4 w-4 text-[#F59E0B]" />
                        <div>
                          <p className="font-bold text-white">
                            {w.rank}: {w.player}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            FF UID: {w.uid} • Ref: {w.ref}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-display text-base font-bold text-[#F59E0B]">{w.amount}</p>
                        <span className="text-[10px] font-bold text-emerald-400">● {w.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
