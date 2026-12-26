import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Gamepad2,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Trophy,
  Upload,
  User,
  Wallet,
} from 'lucide-react';

const SB_URL = 'https://mpunhsycpsawxgznwnjh.supabase.co';
const SB_KEY = 'sb_publishable_xLAI-ML8s3YTs6VgI3tL9A_C6YOFHmc';
const SB_HEADERS = {
  apikey: SB_KEY,
  Authorization: `Bearer ${SB_KEY}`,
  'Content-Type': 'application/json',
  Prefer: 'return=representation',
};

export default function AuthPage() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [loginForm, setLoginForm] = useState({
    identifier: '',
    password: '',
  });

  const urlCoupon = new URLSearchParams(window.location.search).get('ref') || new URLSearchParams(window.location.search).get('code') || '';
  const [regForm, setRegForm] = useState({
    couponCode: urlCoupon,
    fullName: '',
    username: '',
    email: '',
    password: '',
    phone: '',
    ffUid: '',
    ffName: '',
    upiId: '',
    qrPreview: '',
  });

  const handleQrUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setRegForm((prev) => ({ ...prev, qrPreview: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const cleanIdent = loginForm.identifier.trim().replace(/^@+/, '');
    const cleanPass = loginForm.password.trim();

    if (!cleanIdent || !cleanPass) {
      setErrorMsg('Email/Username aur Password dono daalna zaroori hai.');
      return;
    }

    setLoading(true);
    try {
      const orFilter = encodeURIComponent(
        `(email.ilike.${cleanIdent},username.ilike.${cleanIdent},phone.eq.${cleanIdent})`
      );
      const res = await fetch(`${SB_URL}/rest/v1/users?select=*&or=${orFilter}`, {
        headers: SB_HEADERS,
      });
      const rows = await res.json();

      if (!res.ok || !Array.isArray(rows) || rows.length === 0) {
        setErrorMsg('Is Email / Username se koi account nahi mila! Naya account banayein.');
        setLoading(false);
        return;
      }

      const matchedUser = rows[0];
      if (String(matchedUser.password || '').trim() !== cleanPass) {
        setErrorMsg('Password galat hai! Sahi password daalein.');
        setLoading(false);
        return;
      }

      const safeUser = { ...matchedUser, isLoggedIn: true };
      delete safeUser.password;
      localStorage.setItem('booyarewards_user', JSON.stringify(safeUser));
      setSuccessMsg('Login successful! Entering Arena...');
      setTimeout(() => navigate('/tournaments'), 500);
    } catch {
      setErrorMsg('Internet connection check karein aur dobara Login dabayein.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const cleanEmail = regForm.email.trim().toLowerCase();
    const cleanUsername = regForm.username.trim().replace(/^@+/, '');

    if (!regForm.fullName.trim() || !cleanUsername || !cleanEmail) {
      setErrorMsg('Full Name, Username aur Email bharna zaroori hai.');
      return;
    }
    if (regForm.password.length < 6) {
      setErrorMsg('Password kam se kam 6 characters ka hona chahiye.');
      return;
    }
    if (!regForm.ffUid.trim() || !regForm.ffName.trim()) {
      setErrorMsg('Free Fire UID aur In-Game Name (IGN) zaroor daalein.');
      return;
    }

    setLoading(true);
    try {
      const checkFilter = encodeURIComponent(
        `(email.eq.${cleanEmail},username.ilike.${cleanUsername})`
      );
      const checkRes = await fetch(`${SB_URL}/rest/v1/users?select=email,username&or=${checkFilter}`, {
        headers: SB_HEADERS,
      });
      const existingRows = await checkRes.json();
      if (Array.isArray(existingRows) && existingRows.length > 0) {
        setErrorMsg('Ye Email ya Username pehle se registered hai!');
        setLoading(false);
        return;
      }

            const rawCode = (regForm.couponCode || '').trim().replace(/^@+/, '');
      let grantedBonus = 0;
      if (rawCode) {
        const validPromoCodes = ['BOOYA10', 'SAGAR10', 'FREE10', 'WELCOME10', 'BOOYAREWARDS'];
        if (validPromoCodes.includes(rawCode.toUpperCase())) {
          grantedBonus = 10;
        } else {
          const refRes = await fetch(`${SB_URL}/rest/v1/users?select=username&username=ilike.${encodeURIComponent(rawCode)}`, { headers: SB_HEADERS });
          const refRows = await refRes.json();
          if (Array.isArray(refRows) && refRows.length > 0) grantedBonus = 10;
        }
      }

      const newUserDoc = {
        email: cleanEmail,
        username: cleanUsername,
        fullName: regForm.fullName.trim(),
        password: regForm.password.trim(),
        phone: regForm.phone.trim(),
        ffUid: regForm.ffUid.trim(),
        ffName: regForm.ffName.trim(),
        bgmiUid: '',
        bgmiName: '',
        upiId: regForm.upiId.trim(),
        qrPreview: regForm.qrPreview || '',
        dpPreview: '',
        bio: 'Competitive Battle Royale Player on BOOYAREWARDS',
        instaLink: '',
        level: 1,
        xp: 100,
        matches: 0,
        wins: 0,
        walletBalance: '₹0',
        bonusBalance: grantedBonus,
        matchHistory: [],
        payoutHistory: [],
      };

      const res = await fetch(`${SB_URL}/rest/v1/users`, {
        method: 'POST',
        headers: SB_HEADERS,
        body: JSON.stringify(newUserDoc),
      });

      if (!res.ok) {
        const errT = await res.text();
        setErrorMsg(`Registration failed: ${errT}`);
        setLoading(false);
        return;
      }

      const safeUser = { ...newUserDoc, isLoggedIn: true };
      delete safeUser.password;
      localStorage.setItem('booyarewards_user', JSON.stringify(safeUser));
      setSuccessMsg('Account Cloud mein ban gaya! Redirecting...');
      setTimeout(() => navigate('/tournaments'), 600);
    } catch {
      setErrorMsg('Internet connection check karein aur dobara Register dabayein.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-arena-hud flex min-h-screen items-center justify-center px-4 py-10 text-white">
      <div className="w-full max-w-md rounded-2xl border border-amber-400/40 bg-[#0d0d12]/95 p-6 shadow-[0_0_40px_rgba(250,204,21,0.18)] backdrop-blur-xl sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <img
              src="/app-logo.png"
              alt="Logo"
              className="h-10 w-10 rounded-xl border border-amber-400/50 object-cover"
            />
            <div>
              <h1 className="font-gaming text-2xl tracking-wider text-white">
                BOOYA<span className="text-amber-400">REWARDS</span>
              </h1>
              <p className="text-[11px] text-slate-400">Official Player Access</p>
            </div>
          </div>

          <div className="flex rounded-xl border border-white/10 bg-[#070709] p-1 text-xs font-black">
            <button
              type="button"
              onClick={() => {
                setIsLogin(true);
                setErrorMsg('');
              }}
              className={`rounded-lg px-3.5 py-1.5 transition ${
                isLogin ? 'bg-amber-400 text-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              LOGIN
            </button>
            <button
              type="button"
              onClick={() => {
                setIsLogin(false);
                setErrorMsg('');
              }}
              className={`rounded-lg px-3.5 py-1.5 transition ${
                !isLogin ? 'bg-amber-400 text-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              SIGN UP
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="mt-4 rounded-xl border border-red-500/40 bg-red-500/15 p-3 text-xs font-semibold text-red-300">
            {errorMsg}
          </div>
        )}
        {successMsg && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 p-3 text-xs font-semibold text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {isLogin ? (
          <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4 text-xs">
            <div>
              <label className="mb-1.5 block font-bold text-slate-300">
                Username, Email, or Mobile Number
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={loginForm.identifier}
                  onChange={(e) => setLoginForm({ ...loginForm, identifier: e.target.value })}
                  placeholder="Enter Email or @username"
                  className="w-full rounded-xl border border-white/15 bg-[#070709] py-2.5 pl-10 pr-4 text-white outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block font-bold text-slate-300">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-white/15 bg-[#070709] py-2.5 pl-10 pr-10 text-white outline-none focus:border-amber-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 py-3.5 text-xs font-black text-black shadow-[0_0_20px_rgba(250,204,21,0.4)] transition hover:brightness-110 active:scale-95"
            >
              {loading ? 'CONNECTING TO ARENA...' : 'LOGIN TO ARENA ⚔️'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="mt-5 space-y-3 text-xs">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-bold text-slate-300">Full Name *</label>
                <input
                  type="text"
                  value={regForm.fullName}
                  onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                  placeholder="e.g. Yash Raj"
                  className="w-full rounded-xl border border-white/15 bg-[#070709] px-3 py-2 text-white outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-slate-300">Username *</label>
                <input
                  type="text"
                  value={regForm.username}
                  onChange={(e) => setRegForm({ ...regForm, username: e.target.value })}
                  placeholder="e.g. yash_ff"
                  className="w-full rounded-xl border border-white/15 bg-[#070709] px-3 py-2 text-white outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-bold text-slate-300">Email Address *</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="email"
                    value={regForm.email}
                    onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    placeholder="you@gmail.com"
                    className="w-full rounded-xl border border-white/15 bg-[#070709] py-2 pl-8 pr-3 text-white outline-none focus:border-amber-400"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block font-bold text-slate-300">Mobile / WhatsApp *</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="tel"
                    maxLength={10}
                    value={regForm.phone}
                    onChange={(e) =>
                      setRegForm({ ...regForm, phone: e.target.value.replace(/\D/g, '') })
                    }
                    placeholder="10-digit number"
                    className="w-full rounded-xl border border-white/15 bg-[#070709] py-2 pl-8 pr-3 text-white outline-none focus:border-amber-400"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block font-bold text-slate-300">Create Password (min 6 chars) *</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={regForm.password}
                  onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                  placeholder="Min 6 characters"
                  className="w-full rounded-xl border border-white/15 bg-[#070709] py-2 pl-9 pr-9 text-white outline-none focus:border-amber-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2 text-slate-400"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-bold text-amber-300">Free Fire IGN *</label>
                <div className="relative">
                  <Gamepad2 className="absolute left-3 top-2.5 h-3.5 w-3.5 text-amber-400" />
                  <input
                    type="text"
                    value={regForm.ffName}
                    onChange={(e) => setRegForm({ ...regForm, ffName: e.target.value })}
                    placeholder="In-Game Name"
                    className="w-full rounded-xl border border-amber-400/30 bg-[#070709] py-2 pl-8 pr-3 text-white outline-none focus:border-amber-400"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block font-bold text-amber-300">Free Fire UID *</label>
                <div className="relative">
                  <Trophy className="absolute left-3 top-2.5 h-3.5 w-3.5 text-amber-400" />
                  <input
                    type="text"
                    value={regForm.ffUid}
                    onChange={(e) => setRegForm({ ...regForm, ffUid: e.target.value })}
                    placeholder="e.g. 3921179519"
                    className="w-full rounded-xl border border-amber-400/30 bg-[#070709] py-2 pl-8 pr-3 font-mono text-white outline-none focus:border-amber-400"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block font-bold text-emerald-400">
                Payout UPI ID (Jeetne par prize lene ke liye)
              </label>
              <div className="relative">
                <Wallet className="absolute left-3 top-2.5 h-3.5 w-3.5 text-emerald-400" />
                <input
                  type="text"
                  value={regForm.upiId}
                  onChange={(e) => setRegForm({ ...regForm, upiId: e.target.value })}
                  placeholder="yourname@ybl or 9876543210@paytm"
                  className="w-full rounded-xl border border-emerald-500/30 bg-[#070709] py-2 pl-8 pr-3 font-mono text-emerald-300 outline-none focus:border-emerald-400"
                />
              </div>
            </div>

                        <div>
              <label className="mb-1 block font-bold text-amber-300">
                🎁 Referral / Coupon Code (Get ₹10 Instant Match Bonus!)
              </label>
              <input
                type="text"
                value={regForm.couponCode}
                onChange={(e) => setRegForm({ ...regForm, couponCode: e.target.value })}
                placeholder="Enter Coupon Code (e.g. BOOYA10 or @friend)"
                className="w-full rounded-xl border border-amber-400/40 bg-[#070709] px-3 py-2 font-mono text-amber-300 outline-none focus:border-amber-400"
              />
            </div>

            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-[#070709] p-2.5 text-[11px] font-bold text-slate-300 hover:border-amber-400">
              <Upload className="h-4 w-4 text-amber-400" />
              <span>{regForm.qrPreview ? 'UPI QR Code Uploaded ✓' : 'Upload UPI QR Code (Optional)'}</span>
              <input type="file" accept="image/*" onChange={handleQrUpload} className="hidden" />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 py-3.5 text-xs font-black text-black shadow-[0_0_20px_rgba(250,204,21,0.4)] transition hover:brightness-110 active:scale-95"
            >
              {loading ? 'CREATING ACCOUNT...' : 'CREATE FREE PLAYER ACCOUNT 🚀'}
            </button>
          </form>
        )}

        <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
          <span>100% Verified Cloud Sync • Instant UPI Prize Payouts</span>
        </div>
      </div>
    </div>
  );
}
