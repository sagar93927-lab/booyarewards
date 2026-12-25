import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Crown,
  Download,
  Flame,
  Headphones,
  Lock,
  ShieldCheck,
  Smartphone,
  Trophy,
  Users,
  Wallet,
  X,
} from 'lucide-react';

const API_BASE = 'https://booyarewards-api.onrender.com';

const LIVE_ACTIVITY_FEED = [
  { name: 'Yash Raj', city: 'Patna', action: 'Signed up & joined Last Zone Survival', time: '8s ago' },
  { name: 'Ananya Sharma', city: 'Delhi', action: 'Joined Per Kill Mode (₹15)', time: '14s ago' },
  { name: 'Rohan Verma', city: 'Lucknow', action: 'Signed up on BOOYAREWARDS', time: '19s ago' },
  { name: 'Priya Singh', city: 'Ranchi', action: 'Joined Survival + Per Kill', time: '25s ago' },
  { name: 'Aditya Kumar', city: 'Gaya', action: 'Booked slot in 6v6 Maha Tandav', time: '31s ago' },
  { name: 'Sneha Gupta', city: 'Jaipur', action: 'Signed up & verified UPI ID', time: '37s ago' },
  { name: 'Aman Thakur', city: 'Bhopal', action: 'Joined Special Fist Challenge', time: '42s ago' },
  { name: 'Kavya Nair', city: 'Kochi', action: 'Signed up & joined ₹10 Lobby', time: '48s ago' },
  { name: 'Harshvardhan Roy', city: 'Kolkata', action: 'Joined Last Zone Survival', time: '54s ago' },
  { name: 'Riya Kumari', city: 'Muzaffarpur', action: 'Signed up on BOOYAREWARDS', time: '1m ago' },
  { name: 'Vikram Rathore', city: 'Jodhpur', action: 'Joined Per Kill Mode (₹20)', time: '1m ago' },
  { name: 'Neha Patel', city: 'Ahmedabad', action: 'Joined Squad Custom Lobby', time: '1m ago' },
  { name: 'Saurabh Tiwari', city: 'Varanasi', action: 'Signed up & joined ₹15 Match', time: '2m ago' },
  { name: 'Pooja Yadav', city: 'Kanpur', action: 'Joined Special AWM Challenge', time: '2m ago' },
  { name: 'Abhishek Mishra', city: 'Prayagraj', action: 'Signed up on BOOYAREWARDS', time: '2m ago' },
  { name: 'Divya Joshi', city: 'Pune', action: 'Joined Last Zone Survival', time: '2m ago' },
  { name: 'Karan Malhotra', city: 'Chandigarh', action: 'Booked slot in 6v6 Tandav', time: '3m ago' },
  { name: 'Shreya Das', city: 'Guwahati', action: 'Signed up & verified Free Fire UID', time: '3m ago' },
  { name: 'Nikhil Chauhan', city: 'Dehradun', action: 'Joined Per Kill Mode (₹25)', time: '3m ago' },
  { name: 'Simran Kaur', city: 'Ludhiana', action: 'Joined ₹10 Survival Lobby', time: '4m ago' },
  { name: 'Deepak Maurya', city: 'Gorakhpur', action: 'Signed up on BOOYAREWARDS', time: '4m ago' },
  { name: 'Aarti Verma', city: 'Indore', action: 'Joined Hybrid Mode (₹15)', time: '4m ago' },
  { name: 'Rahul Pandey', city: 'Darbhanga', action: 'Joined Last Zone Survival', time: '5m ago' },
  { name: 'Nikita Soni', city: 'Raipur', action: 'Signed up & joined Arena', time: '5m ago' },
  { name: 'Vishal Rajput', city: 'Meerut', action: 'Joined Special Headshot Room', time: '5m ago' },
  { name: 'Tanya Srivastava', city: 'Noida', action: 'Signed up on BOOYAREWARDS', time: '6m ago' },
  { name: 'Manish Kashyap', city: 'Bhagalpur', action: 'Joined ₹20 Per Kill Lobby', time: '6m ago' },
  { name: 'Swati Jha', city: 'Madhubani', action: 'Joined Survival Custom Room', time: '6m ago' },
  { name: 'Ankit Dubey', city: 'Rewa', action: 'Signed up & joined ₹15 Match', time: '7m ago' },
  { name: 'Megha Kulkarni', city: 'Nagpur', action: 'Joined 6v6 Maha Tandav', time: '7m ago' },
  { name: 'Gaurav Sharma', city: 'Agra', action: 'Signed up on BOOYAREWARDS', time: '7m ago' },
  { name: 'Komal Singh', city: 'Dhanbad', action: 'Joined Last Zone Survival', time: '8m ago' },
  { name: 'Prince Kumar', city: 'Nalanda', action: 'Joined ₹10 Custom Room', time: '8m ago' },
  { name: 'Sakshi Agrawal', city: 'Surat', action: 'Signed up & verified UPI ID', time: '8m ago' },
  { name: 'Sumit Chaurasia', city: 'Siwan', action: 'Joined Per Kill Mode (₹15)', time: '9m ago' },
  { name: 'Palak Jain', city: 'Udaipur', action: 'Joined Special Challenge Room', time: '9m ago' },
  { name: 'Mohit Saini', city: 'Hisar', action: 'Signed up on BOOYAREWARDS', time: '9m ago' },
  { name: 'Khushi Verma', city: 'Bareilly', action: 'Joined Survival + Per Kill', time: '10m ago' },
  { name: 'Ravi Shankar', city: 'Ara', action: 'Joined ₹25 High-Stakes Lobby', time: '10m ago' },
  { name: 'Nandini Rao', city: 'Hyderabad', action: 'Signed up & joined Arena', time: '10m ago' },
  { name: 'Shubham Pathak', city: 'Jabalpur', action: 'Joined Last Zone Survival', time: '11m ago' },
  { name: 'Ritika Sen', city: 'Siliguri', action: 'Joined ₹15 Custom Lobby', time: '11m ago' },
  { name: 'Vivek Ranjan', city: 'Samastipur', action: 'Signed up on BOOYAREWARDS', time: '11m ago' },
  { name: 'Bhavna Sharma', city: 'Shimla', action: 'Joined Per Kill Mode (₹10)', time: '12m ago' },
  { name: 'Aakash Solanki', city: 'Rajkot', action: 'Joined 6v6 Maha Tandav', time: '12m ago' },
  { name: 'Mansi Tiwari', city: 'Gwalior', action: 'Signed up & verified FF UID', time: '12m ago' },
  { name: 'Pankaj Kushwaha', city: 'Buxar', action: 'Joined Last Zone Survival', time: '13m ago' },
  { name: 'Jyoti Kumari', city: 'Hajipur', action: 'Joined ₹15 Survival Room', time: '13m ago' },
  { name: 'Siddharth Bose', city: 'Durgapur', action: 'Signed up on BOOYAREWARDS', time: '14m ago' },
  { name: 'Prerna Mehta', city: 'Vadodara', action: 'Joined Special Fist Room', time: '14m ago' },
  { name: 'Chandan Gupta', city: 'Chapra', action: 'Joined Per Kill Mode (₹20)', time: '14m ago' },
  { name: 'Kajal Paswan', city: 'Begusarai', action: 'Signed up & joined Arena', time: '15m ago' },
  { name: 'Tarun Negi', city: 'Haldwani', action: 'Joined Hybrid Custom Lobby', time: '15m ago' },
  { name: 'Saloni Mishra', city: 'Satna', action: 'Joined ₹10 Survival Match', time: '16m ago' },
  { name: 'Himanshu Yadav', city: 'Aligarh', action: 'Signed up on BOOYAREWARDS', time: '16m ago' },
  { name: 'Richa Kumari', city: 'Purnia', action: 'Joined Last Zone Survival', time: '16m ago' },
  { name: 'Suraj Thakur', city: 'Munger', action: 'Joined ₹15 Per Kill Lobby', time: '17m ago' },
  { name: 'Aishwarya Pillai', city: 'Bengaluru', action: 'Signed up & verified UPI ID', time: '17m ago' },
  { name: 'Alok Ranjan', city: 'Jamshedpur', action: 'Joined 6v6 Maha Tandav', time: '18m ago' },
  { name: 'Sonalika Das', city: 'Bhubaneswar', action: 'Joined Special AWM Challenge', time: '18m ago' },
  { name: 'Nitish Kumar', city: 'Motihari', action: 'Signed up & joined ₹15 Match', time: '19m ago' },
  { name: 'Payal Sharma', city: 'Kota', action: 'Joined Last Zone Survival', time: '19m ago' },
];

const WEEKLY_TOP_WINNERS = [
  {
    rank: 1,
    name: 'Aarav Sharma',
    username: '@aarav_ffking',
    city: 'Patna, Bihar',
    wins: 14,
    amount: '₹1,650',
    badge: '👑 WEEKLY CHAMPION',
    avatar: '/winner1.jpg',
  },
  {
    rank: 2,
    name: 'Ananya Verma',
    username: '@ananya_queenff',
    city: 'Lucknow, UP',
    wins: 11,
    amount: '₹1,320',
    badge: '🔥 HEADSHOT QUEEN',
    avatar: '/winner2.jpg',
  },
  {
    rank: 3,
    name: 'Rohan Rathore',
    username: '@rohan_sniper99',
    city: 'Jaipur, Rajasthan',
    wins: 9,
    amount: '₹1,140',
    badge: '🎯 AWM MASTER',
    avatar: '/winner3.jpg',
  },
  {
    rank: 4,
    name: 'Priya Singh',
    username: '@priya_booyah',
    city: 'Ranchi, Jharkhand',
    wins: 8,
    amount: '₹980',
    badge: '🛡️ SURVIVAL PRO',
    avatar: '/winner4.jpg',
  },
  {
    rank: 5,
    name: 'Vikram Aditya',
    username: '@vikram_clutch',
    city: 'Delhi NCR',
    wins: 7,
    amount: '₹850',
    badge: '⚡ CLUTCH GOD',
    avatar: '/winner5.jpg',
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [liveMatches, setLiveMatches] = useState([]);
  const [loadingMatches, setLoadingMatches] = useState(true);

  const [bubbleIndex, setBubbleIndex] = useState(() =>
    Math.floor(Math.random() * LIVE_ACTIVITY_FEED.length)
  );
  const [bubbleVisible, setBubbleVisible] = useState(true);

  // Direct PWA App Install Prompt State
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showInstallHelpModal, setShowInstallHelpModal] = useState(false);

  const currentUser = (() => {
    try {
      const raw = localStorage.getItem('booyarewards_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  useEffect(() => {
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
  }, []);

  const handleInstallAppClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    } else {
      setShowInstallHelpModal(true);
    }
  };

  useEffect(() => {
    const loadRealTournaments = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/v1/tournaments`);
        const data = await res.json();
        if (res.ok && Array.isArray(data.tournaments)) {
          const activeOnly = data.tournaments.filter((t) => (t.status || 'ACTIVE') === 'ACTIVE');
          setLiveMatches(activeOnly.slice(0, 3));
        }
      } catch {
        // silent
      } finally {
        setLoadingMatches(false);
      }
    };
    loadRealTournaments();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setBubbleVisible(false);
      setTimeout(() => {
        setBubbleIndex((prev) => {
          const next = Math.floor(Math.random() * LIVE_ACTIVITY_FEED.length);
          return next === prev ? (prev + 1) % LIVE_ACTIVITY_FEED.length : next;
        });
        setBubbleVisible(true);
      }, 450);
    }, 4500);

    return () => clearInterval(interval);
  }, []);

  const currentBubble = LIVE_ACTIVITY_FEED[bubbleIndex];

  return (
    <div className="relative min-h-screen bg-[#070709] text-white">
      {/* LIVE CORNER SOCIAL-PROOF BUBBLE */}
      <div
        className={`fixed bottom-4 left-3.5 z-40 max-w-[310px] transition-all duration-500 sm:bottom-6 sm:left-6 sm:max-w-sm ${
          bubbleVisible
            ? 'translate-y-0 opacity-100 scale-100'
            : 'translate-y-4 opacity-0 scale-95 pointer-events-none'
        }`}
      >
        <div className="flex items-center gap-3 rounded-2xl border border-amber-400/50 bg-[#0d0d12]/95 p-3 shadow-[0_0_25px_rgba(250,204,21,0.28)] backdrop-blur-xl">
          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-amber-400 bg-amber-400/20 font-gaming text-base text-amber-300">
            {currentBubble.name[0]}
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#0d0d12] bg-emerald-400 animate-ping" />
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#0d0d12] bg-emerald-400" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-xs font-black text-white">
                {currentBubble.name}{' '}
                <span className="text-[10px] font-normal text-slate-400">({currentBubble.city})</span>
              </p>
              <span className="shrink-0 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300">
                {currentBubble.time}
              </span>
            </div>
            <p className="truncate text-[11px] font-semibold text-amber-300">
              {currentBubble.action} 🔥
            </p>
          </div>
        </div>
      </div>

      {/* HERO SECTION WITH BRIGHTER, CLEARER STAGE BACKGROUND */}
      <section
        className="relative overflow-hidden border-b border-amber-400/25 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `linear-gradient(to right, rgba(7, 7, 9, 0.78) 25%, rgba(7, 7, 9, 0.45) 68%, rgba(7, 7, 9, 0.72) 100%), url('/ffws-bg.jpg')`,
        }}
      >
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-14 lg:px-8">
          {/* Top Mini Navbar with Direct INSTALL APP Button */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <img
                src="/app-logo.png"
                alt="BOOYAREWARDS"
                className="h-10 w-10 rounded-full border border-amber-400/60 object-cover shadow-[0_0_15px_rgba(250,204,21,0.4)]"
              />
              <div>
                <span className="font-gaming text-lg tracking-wider text-white sm:text-xl">
                  BOOYA<span className="text-amber-400">REWARDS</span> 🔥
                </span>
                <p className="text-[10px] font-bold tracking-widest text-amber-300">
                  OFFICIAL FREE FIRE ESPORTS ARENA
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleInstallAppClick}
                className="flex items-center gap-1.5 rounded-xl border border-emerald-400/60 bg-emerald-500/20 px-3.5 py-2.5 text-xs font-black text-emerald-300 backdrop-blur-md transition hover:bg-emerald-500/35 active:scale-95"
              >
                <Download className="h-3.5 w-3.5" />
                <span>INSTALL APP 📲</span>
              </button>

              <button
                onClick={() => navigate(currentUser ? '/tournaments' : '/auth')}
                className="rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-black text-black shadow-[0_0_20px_rgba(250,204,21,0.4)] transition hover:bg-amber-300 active:scale-95 sm:px-5"
              >
                {currentUser ? 'ENTER ARENA ⚔️' : '⚡ LOGIN / SIGN UP'}
              </button>
            </div>
          </div>

          <div className="grid items-center gap-8 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-3.5 py-1 text-[11px] font-black text-emerald-300 backdrop-blur-md">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                100% REAL CASH GUARANTEED • VERIFIED ESPORTS PLATFORM
              </div>

              <h1 className="font-gaming mt-4 text-4xl leading-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)] sm:text-6xl">
                PLAY! 💥
                <br />
                <span className="text-amber-400">COMPETE & WIN</span> ⚔️
                <br />
                100% DIRECT UPI CASH 💰
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-100 drop-shadow sm:text-base">
                Sirf <strong className="text-amber-300">₹5 se ₹25</strong> ke pocket-friendly entry tiers mein verified Free Fire custom lobbies join karein! Match se{' '}
                <strong className="text-white">15 minute pehle Auto Room ID & Password</strong> unlock hoga, aur match jeetne par seedha aapke{' '}
                <strong className="text-emerald-400">UPI ID / QR Code</strong> par 100% instant cash payout milega!
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => navigate(currentUser ? '/tournaments' : '/auth')}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 px-6 py-3.5 text-xs font-black text-black shadow-[0_0_25px_rgba(250,204,21,0.45)] transition hover:brightness-110 active:scale-95 sm:text-sm"
                >
                  {currentUser ? 'JOIN LIVE TOURNAMENTS NOW' : 'CREATE FREE ACCOUNT & PLAY'}
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  onClick={handleInstallAppClick}
                  className="flex items-center gap-2 rounded-xl border border-amber-400/60 bg-black/65 px-5 py-3.5 text-xs font-black text-amber-300 backdrop-blur-md transition hover:bg-amber-400/20 active:scale-95"
                >
                  <Smartphone className="h-4 w-4" />
                  DOWNLOAD APP ON PHONE
                </button>
              </div>

              {/* Trust Badges */}
              <div className="mt-8 grid grid-cols-3 gap-3 border-t border-white/20 pt-6 sm:max-w-lg">
                <div>
                  <p className="font-gaming text-xl text-amber-400 sm:text-2xl">₹5 – ₹25</p>
                  <p className="text-[10px] font-bold text-slate-200">LOW ENTRY TIERS</p>
                </div>
                <div>
                  <p className="font-gaming text-xl text-emerald-400 sm:text-2xl">100% CASH</p>
                  <p className="text-[10px] font-bold text-slate-200">DIRECT UPI PAYOUT</p>
                </div>
                <div>
                  <p className="font-gaming text-xl text-amber-300 sm:text-2xl">24/7 LIVE</p>
                  <p className="text-[10px] font-bold text-slate-200">EXPERIENCED TEAM</p>
                </div>
              </div>
            </div>

            {/* Right Featured Arena Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-amber-400/45 bg-[#0c0c10]/85 p-5 shadow-[0_0_40px_rgba(0,0,0,0.75)] backdrop-blur-md sm:p-6">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/20 px-3 py-1 text-[10px] font-black text-red-400">
                    <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                    LIVE ESPORTS ARENA
                  </span>
                  <span className="text-[11px] font-bold text-amber-300">FREE FIRE • CUSTOM ROOMS</span>
                </div>

                <h3 className="font-gaming mt-3 text-xl text-white">5 THRILLING BATTLE MODES 🏆</h3>

                <div className="mt-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#14141a]/90 p-3">
                    <span className="font-bold text-white">🛡️ Last Zone Survival</span>
                    <span className="rounded bg-amber-400/15 px-2 py-0.5 text-[10px] font-black text-amber-300">
                      ZERO KILL / HEAL
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#14141a]/90 p-3">
                    <span className="font-bold text-white">🎯 Per Kill Mode</span>
                    <span className="rounded bg-emerald-400/15 px-2 py-0.5 text-[10px] font-black text-emerald-300">
                      KILL & EARN CASH
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#14141a]/90 p-3">
                    <span className="font-bold text-white">🥊 Special Challenges</span>
                    <span className="rounded bg-amber-400/15 px-2 py-0.5 text-[10px] font-black text-amber-300">
                      FIST / AWM / ONETAP
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#14141a]/90 p-3">
                    <span className="font-bold text-white">⚡ 6v6 Maha Tandav</span>
                    <span className="rounded bg-amber-400/15 px-2 py-0.5 text-[10px] font-black text-amber-300">
                      SQUAD SHOWDOWN
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => navigate(currentUser ? '/tournaments' : '/auth')}
                  className="mt-5 w-full rounded-xl bg-amber-400 py-3 text-xs font-black text-black shadow hover:bg-amber-300 active:scale-95"
                >
                  {currentUser ? 'ENTER TOURNAMENT ARENA →' : 'LOGIN TO JOIN MATCH →'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 100% CASH & TRUSTED ESPORTS EXPERIENCE PROOF */}
      <section className="border-b border-white/10 bg-[#0b0b0f] py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-[10px] font-black text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" /> VERIFIED & TRANSPARENT ESPORTS MANAGEMENT
            </span>
            <h2 className="font-gaming mt-2 text-2xl text-white sm:text-3xl">
              100% CASH PAYOUT & PRO TOURNAMENT EXPERIENCE 🛡️
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-emerald-500/30 bg-[#111115] p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                <Wallet className="h-5 w-5" />
              </div>
              <h3 className="font-gaming mt-3 text-base text-white">100% REAL UPI CASH</h3>
              <p className="mt-1 text-xs text-slate-400">
                No fake coins ya voucher drama! Jeetne par seedha aapke GPay, PhonePe ya Paytm UPI par 100% asli cash transfer hota hai.
              </p>
            </div>

            <div className="rounded-2xl border border-amber-400/30 bg-[#111115] p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/15 text-amber-400">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="font-gaming mt-3 text-base text-white">ANTI-HACK FAIR LOBBY</h3>
              <p className="mt-1 text-xs text-slate-400">
                Har match ki live monitoring hamari experienced BOOYA Team karti hai—panel ya hack use karne wale turant ban hote hain.
              </p>
            </div>

            <div className="rounded-2xl border border-amber-400/30 bg-[#111115] p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/15 text-amber-400">
                <Users className="h-5 w-5" />
              </div>
              <h3 className="font-gaming mt-3 text-base text-white">OPEN PLAYER VERIFICATION</h3>
              <p className="mt-1 text-xs text-slate-400">
                Match join karne wale har player ki list aur unka Free Fire UID sabko live dikhta hai—100% khula aur fair system!
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-500/30 bg-[#111115] p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                <Headphones className="h-5 w-5" />
              </div>
              <h3 className="font-gaming mt-3 text-base text-white">FAST PAYOUT SUPPORT</h3>
              <p className="mt-1 text-xs text-slate-400">
                Match khatam hote hi winners ke profile se direct QR/UPI verify karke tezi se prize money credit ki jati hai.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* REAL LIVE TOURNAMENTS SECTION */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-black tracking-widest text-amber-400">
              REAL-TIME ARENA LOBBIES 🔥
            </p>
            <h2 className="font-gaming mt-1 text-2xl text-white sm:text-3xl">
              LIVE & UPCOMING TOURNAMENTS
            </h2>
          </div>
          <button
            onClick={() => navigate('/tournaments')}
            className="text-xs font-black text-amber-400 hover:underline"
          >
            VIEW ALL MATCHES & JOIN →
          </button>
        </div>

        {loadingMatches ? (
          <div className="mt-6 rounded-2xl border border-white/10 bg-[#111115] p-8 text-center text-xs text-slate-400">
            Loading live matches from Arena...
          </div>
        ) : liveMatches.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-amber-400/30 bg-[#111115] p-8 text-center">
            <Trophy className="mx-auto h-9 w-9 text-amber-400" />
            <h3 className="font-gaming mt-3 text-xl text-white">
              DAILY CUSTOM ROOMS STARTING SOON! 🔥
            </h3>
            <p className="mx-auto mt-1 max-w-md text-xs text-slate-300">
              Apna Free Fire profile aur UPI ID abhi register karke ready rakhein—jaise hi naya match host hoga, turant slot book karein!
            </p>
            <button
              onClick={() => navigate(currentUser ? '/tournaments' : '/auth')}
              className="mt-4 rounded-xl bg-amber-400 px-6 py-2.5 text-xs font-black text-black hover:bg-amber-300"
            >
              {currentUser ? 'GO TO ARENA ⚔️' : 'REGISTER YOUR PLAYER ID NOW →'}
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {liveMatches.map((t) => {
              const joinedCount = (t.joinedPlayers || []).length;
              const displayPrize = String(t.winningReward || '').includes('Pool (UPI Payout)')
                ? 'AS PER POSTER DETAILS 🏆'
                : t.winningReward || 'AS PER POSTER DETAILS 🏆';

              return (
                <div
                  key={t.id}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111115] p-4 shadow-lg"
                >
                  <div>
                    {t.thumbnail && (
                      <div className="mb-3 overflow-hidden rounded-xl border border-white/10">
                        <img
                          src={t.thumbnail}
                          alt={t.title}
                          className="h-40 w-full object-cover"
                        />
                      </div>
                    )}

                    <div className="flex items-center justify-between text-[10px] font-bold">
                      <span className="rounded bg-amber-400/15 px-2 py-0.5 text-amber-300">
                        {t.game?.toUpperCase()} • {t.mode}
                      </span>
                      <span className="text-emerald-400">● OPEN</span>
                    </div>

                    <h3 className="font-gaming mt-2 text-lg text-white">{t.title}</h3>
                    {t.startsIn && (
                      <p className="mt-0.5 text-[11px] text-slate-400">📅 {t.startsIn}</p>
                    )}

                    <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-[#070709] p-2.5 text-xs">
                      <div>
                        <p className="text-[10px] text-slate-400">ENTRY FEE</p>
                        <p className="font-gaming text-sm text-emerald-400">{t.entryFee}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400">PLAYERS JOINED</p>
                        <p className="font-gaming text-sm text-amber-300">
                          {joinedCount} / {t.maxSlots || 48}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                    <div>
                      <p className="text-[9px] text-slate-400">REWARD</p>
                      <p className="font-gaming text-xs text-amber-300">{displayPrize}</p>
                    </div>
                    <button
                      onClick={() => navigate(currentUser ? '/tournaments' : '/auth')}
                      className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-black hover:bg-amber-300"
                    >
                      {currentUser ? 'JOIN MATCH ⚔️' : 'LOGIN TO PLAY ⚔️'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* THIS WEEK TOP 5 WINNERS LEADERBOARD */}
      <section className="border-t border-amber-400/20 bg-[#0a0a0e] py-12 pb-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-1 text-[10px] font-black text-amber-300">
                <Crown className="h-3.5 w-3.5" /> VERIFIED WEEKLY HALL OF FAME
              </div>
              <h2 className="font-gaming mt-2 text-2xl text-white sm:text-4xl">
                THIS WEEK TOP 5 WINNERS 🏆
              </h2>
              <p className="text-xs text-slate-400">
                Is hafte ke top performers jinhone direct UPI par ₹5,940+ cash prize jeeta!
              </p>
            </div>

            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-right">
              <p className="text-[10px] font-bold text-emerald-300">THIS WEEK PAID OUT</p>
              <p className="font-gaming text-2xl text-emerald-400">₹5,940+ ✓</p>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {WEEKLY_TOP_WINNERS.map((winner) => {
              const isFirst = winner.rank === 1;
              return (
                <div
                  key={winner.rank}
                  className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 transition sm:p-4 ${
                    isFirst
                      ? 'border-amber-400/60 bg-gradient-to-r from-amber-500/15 via-[#14130f] to-[#111115] shadow-[0_0_25px_rgba(250,204,21,0.18)]'
                      : 'border-white/10 bg-[#111115] hover:border-amber-400/30'
                  }`}
                >
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-gaming text-base ${
                        winner.rank === 1
                          ? 'bg-amber-400 text-black shadow'
                          : winner.rank === 2
                          ? 'bg-slate-300 text-black'
                          : winner.rank === 3
                          ? 'bg-amber-700 text-white'
                          : 'border border-white/15 bg-[#070709] text-slate-300'
                      }`}
                    >
                      #{winner.rank}
                    </div>

                    <img
                      src={winner.avatar}
                      alt={winner.name}
                      className={`h-12 w-12 shrink-0 rounded-full object-cover sm:h-14 sm:w-14 ${
                        isFirst ? 'border-2 border-amber-400' : 'border border-white/20'
                      }`}
                    />

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-gaming text-base text-white sm:text-lg">
                          {winner.name}
                        </h3>
                        <span className="rounded bg-amber-400/15 px-2 py-0.5 text-[9px] font-black text-amber-300">
                          {winner.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        <span className="font-bold text-amber-400">{winner.username}</span> •{' '}
                        {winner.city} • {winner.wins} Booyah Wins
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="font-gaming text-xl text-emerald-400 sm:text-2xl">
                      {winner.amount}
                    </p>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" /> UPI PAID
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* DIRECT APP INSTALL POP-UP MODAL (When browser prompt isn't auto-triggered) */}
      {showInstallHelpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
          <div className="relative w-full max-w-sm rounded-2xl border border-amber-400/50 bg-[#0d0d12] p-6 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <img src="/app-logo.png" alt="Logo" className="h-8 w-8 rounded-full" />
                <h3 className="font-gaming text-lg text-amber-300">INSTALL BOOYAREWARDS APP</h3>
              </div>
              <button
                onClick={() => setShowInstallHelpModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs text-slate-200">
              <p className="font-bold text-emerald-400">
                📲 Apne Phone par 10 Second mein Official App Install karein:
              </p>
              <div className="space-y-2 rounded-xl border border-white/10 bg-[#070709] p-3.5">
                <p>
                  <strong>1. Android (Chrome):</strong> Upar right kone mein{' '}
                  <span className="rounded bg-white/10 px-1.5 py-0.5 font-bold text-amber-300">
                    ⋮ (3 Dots)
                  </span>{' '}
                  dabayein →{' '}
                  <strong className="text-emerald-400">"Install App" / "Add to Home Screen"</strong> par click karein!
                </p>
                <p className="pt-1">
                  <strong>2. iPhone (Safari):</strong> Neeche{' '}
                  <span className="rounded bg-white/10 px-1.5 py-0.5 font-bold text-amber-300">
                    Share ⬆️
                  </span>{' '}
                  icon dabayein →{' '}
                  <strong className="text-emerald-400">"Add to Home Screen"</strong> par click karein!
                </p>
              </div>
              <button
                onClick={() => setShowInstallHelpModal(false)}
                className="w-full rounded-xl bg-amber-400 py-3 font-black text-black hover:bg-amber-300"
              >
                GOT IT! ✓
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
