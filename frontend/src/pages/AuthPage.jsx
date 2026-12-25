import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Gamepad2,
  HelpCircle,
  Lock,
  Mail,
  QrCode,
  ShieldCheck,
  Trophy,
  Upload,
  User,
} from 'lucide-react';
import MindMapModal from '../components/MindMapModal';

export default function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('signup');
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [guideOpen, setGuideOpen] = useState(false);
  const [guideTab, setGuideTab] = useState('page1');

  const [loginData, setLoginData] = useState({
    identifier: '',
    password: '',
  });

  const [signupData, setSignupData] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    ffUid: '',
    ffName: '',
    bgmiUid: '',
    bgmiName: '',
    phone: '',
    upiId: '',
    qrPreview: '',
  });

  const handleQrUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setSignupData((prev) => ({ ...prev, qrPreview: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleNextStep = () => {
    setErrorMsg('');
    if (step === 1) {
      if (!signupData.fullName.trim() || !signupData.username.trim() || !signupData.email.trim()) {
        setErrorMsg('Please fill Full Name, Username, and Email.');
        return;
      }
      if (signupData.password.length < 6) {
        setErrorMsg('Password kam se kam 6 characters ka hona chahiye.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!signupData.phone.trim() || signupData.phone.replace(/\D/g, '').length < 10) {
        setErrorMsg('Valid 10-digit Mobile Number dalna zaroori hai.');
        return;
      }
      if (!signupData.ffUid.trim() || !signupData.ffName.trim()) {
        setErrorMsg('Free Fire UID aur FF In-Game Name zaroori hai.');
        return;
      }
      setStep(3);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!signupData.upiId.trim() && !signupData.qrPreview) {
      setErrorMsg('Prize payouts ke liye UPI ID daalein ya apna UPI QR Code upload karein.');
      return;
    }

    try {
      const response = await fetch('https://booyarewards-api.onrender.com/api/v1/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(signupData),
      });
      const data = await response.json();

      if (!response.ok) {
        setErrorMsg(data.detail || 'Signup failed. Dobara try karein.');
        return;
      }

      localStorage.setItem('booyarewards_user', JSON.stringify(data.user));
      setSuccessMsg('Account created in Cloud MongoDB! Redirecting to Dashboard...');
      setTimeout(() => navigate('/dashboard'), 1200);
    } catch (err) {
      setErrorMsg('Backend server se connect nahi ho pa raha! Server wake up ho raha hai—20 second baad dobara Login dabayein.');
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!loginData.identifier.trim() || !loginData.password.trim()) {
      setErrorMsg('Apna Username / Email aur Password daalein.');
      return;
    }

    try {
     const response = await fetch('https://booyarewards-api.onrender.com/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginData),
      });
      const data = await response.json();

      if (!response.ok) {
        setErrorMsg(data.detail || 'Username/Email ya Password galat hai.');
        return;
      }

      localStorage.setItem('booyarewards_user', JSON.stringify(data.user));
      setSuccessMsg('Login successful! Welcome back to BOOYAREWARDS.');
      setTimeout(() => navigate('/dashboard'), 900);
    } catch (err) {
      setErrorMsg('Backend server se connect nahi ho pa raha! Server wake up ho raha hai—20 second baad dobara Login dabayein.');
    }
  };


  const openGuide = (tab) => {
    setGuideTab(tab);
    setGuideOpen(true);
  };

  return (
    <div className="bg-esports-grid flex min-h-[85vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl rounded-2xl border border-[#F59E0B]/35 bg-[#101118]/95 p-6 shadow-[0_0_50px_rgba(245,158,11,0.12)] sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#FF6B00]/50 bg-[#FF6B00]/15">
              <Trophy className="h-5 w-5 text-[#FF6B00]" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold tracking-wider text-white">
                BOOYA<span className="text-[#FF6B00]">REWARDS</span>
              </h1>
              <p className="text-[11px] text-slate-400">Official Player Access</p>
            </div>
          </div>

          <div className="flex rounded-lg border border-white/10 bg-[#09090D] p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
              }}
              className={`rounded-md px-3.5 py-1.5 transition ${
                mode === 'login' ? 'bg-[#FF6B00] text-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              LOGIN
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setErrorMsg('');
              }}
              className={`rounded-md px-3.5 py-1.5 transition ${
                mode === 'signup' ? 'bg-[#FF6B00] text-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              SIGN UP
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs font-medium text-red-300">
            {errorMsg}
          </div>
        )}
        {successMsg && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {successMsg}
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Username or Email
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={loginData.identifier}
                  onChange={(e) => setLoginData({ ...loginData, identifier: e.target.value })}
                  placeholder="Enter your username or email"
                  className="w-full rounded-lg border border-white/15 bg-[#09090D] py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none focus:border-[#FF6B00]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={loginData.password}
                  onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                  placeholder="Enter your password"
                  className="w-full rounded-lg border border-white/15 bg-[#09090D] py-3 pl-10 pr-10 text-sm text-white placeholder-slate-500 outline-none focus:border-[#FF6B00]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="mt-2 w-full rounded-lg bg-gradient-to-r from-[#FF6B00] to-[#F59E0B] py-3.5 text-xs font-bold tracking-[0.15em] text-black shadow-[0_0_25px_rgba(255,107,0,0.35)] transition hover:brightness-110"
            >
              LOGIN TO ARENA
            </button>
          </form>
        )}

        {mode === 'signup' && (
          <form onSubmit={handleSignupSubmit}>
            <div className="mb-6 grid grid-cols-3 gap-2">
              {[
                { num: 1, label: '1. Identity' },
                { num: 2, label: '2. Game UID' },
                { num: 3, label: '3. UPI Payout' },
              ].map((item) => (
                <div
                  key={item.num}
                  className={`rounded-lg border px-3 py-2 text-center text-[11px] font-bold transition ${
                    step === item.num
                      ? 'border-[#FF6B00] bg-[#FF6B00]/15 text-[#FF6B00]'
                      : step > item.num
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                      : 'border-white/10 bg-[#09090D] text-slate-500'
                  }`}
                >
                  {step > item.num ? `âœ“ ${item.label}` : item.label}
                </div>
              ))}
            </div>

            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={signupData.fullName}
                    onChange={(e) => setSignupData({ ...signupData, fullName: e.target.value })}
                    placeholder="e.g., Sagar Kumar"
                    className="w-full rounded-lg border border-white/15 bg-[#09090D] px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-[#FF6B00]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    Unique Username
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={signupData.username}
                      onChange={(e) => setSignupData({ ...signupData, username: e.target.value })}
                      placeholder="e.g., SAGAR_FF"
                      className="w-full rounded-lg border border-white/15 bg-[#09090D] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none focus:border-[#FF6B00]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      value={signupData.email}
                      onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
                      placeholder="sagar@example.com"
                      className="w-full rounded-lg border border-white/15 bg-[#09090D] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none focus:border-[#FF6B00]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    Create Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={signupData.password}
                      onChange={(e) => setSignupData({ ...signupData, password: e.target.value })}
                      placeholder="Minimum 6 characters"
                      className="w-full rounded-lg border border-white/15 bg-[#09090D] py-2.5 pl-10 pr-10 text-sm text-white placeholder-slate-500 outline-none focus:border-[#FF6B00]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleNextStep}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#FF6B00] to-[#F59E0B] py-3 text-xs font-bold tracking-[0.14em] text-black transition hover:brightness-110"
                >
                  NEXT: GAME UID DETAILS
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 rounded-lg border border-[#FF6B00]/30 bg-[#FF6B00]/10 p-3 text-xs text-amber-100">
                  <Gamepad2 className="h-4 w-4 shrink-0 text-[#FF6B00]" />
                  <span>
                    Apni sahi Game UID daaleinâ€”isi se tournaments mein aapka slot verify hoga.
                  </span>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    Mobile / WhatsApp Number (Mandatory) *
                  </label>
                  <input
                    type="tel"
                    maxLength={10}
                    required
                    value={signupData.phone}
                    onChange={(e) =>
                      setSignupData({ ...signupData, phone: e.target.value.replace(/\D/g, '') })
                    }
                    placeholder="e.g. 9876543210"
                    className="w-full rounded-lg border border-white/15 bg-[#09090D] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-amber-400"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                      Free Fire UID *
                    </label>
                    <input
                      type="text"
                      value={signupData.ffUid}
                      onChange={(e) => setSignupData({ ...signupData, ffUid: e.target.value })}
                      placeholder="e.g., 194827361"
                      className="w-full rounded-lg border border-white/15 bg-[#09090D] px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-[#FF6B00]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                      Free Fire UID Name *
                    </label>
                    <input
                      type="text"
                      value={signupData.ffName}
                      onChange={(e) => setSignupData({ ...signupData, ffName: e.target.value })}
                      placeholder="e.g., SHADOW_FF"
                      className="w-full rounded-lg border border-white/15 bg-[#09090D] px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-[#FF6B00]"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                      BGMI UID (Optional)
                    </label>
                    <input
                      type="text"
                      value={signupData.bgmiUid}
                      onChange={(e) => setSignupData({ ...signupData, bgmiUid: e.target.value })}
                      placeholder="e.g., 5123456789"
                      className="w-full rounded-lg border border-white/15 bg-[#09090D] px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-[#F59E0B]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                      BGMI Name (Optional)
                    </label>
                    <input
                      type="text"
                      value={signupData.bgmiName}
                      onChange={(e) => setSignupData({ ...signupData, bgmiName: e.target.value })}
                      placeholder="In-game name"
                      className="w-full rounded-lg border border-white/15 bg-[#09090D] px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-[#F59E0B]"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-white/15 px-4 py-3 text-xs font-bold text-slate-300 hover:bg-white/5"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    BACK
                  </button>
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#FF6B00] to-[#F59E0B] py-3 text-xs font-bold tracking-[0.14em] text-black transition hover:brightness-110"
                  >
                    NEXT: PAYOUT SETUP
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    Your UPI ID (For Winning Prize Payouts)
                  </label>
                  <div className="relative">
                    <QrCode className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={signupData.upiId}
                      onChange={(e) => setSignupData({ ...signupData, upiId: e.target.value })}
                      placeholder="e.g., sagar@ybl or 9876543210@paytm"
                      className="w-full rounded-lg border border-white/15 bg-[#09090D] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none focus:border-[#F59E0B]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    Upload UPI QR Code (Optional)
                  </label>
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/20 bg-[#09090D] p-4 transition hover:border-[#F59E0B]/60">
                    {signupData.qrPreview ? (
                      <div className="text-center">
                        <img
                          src={signupData.qrPreview}
                          alt="UPI QR Preview"
                          className="mx-auto h-28 w-28 rounded-lg border border-white/15 object-cover"
                        />
                        <p className="mt-2 text-[11px] font-semibold text-emerald-400">
                          QR Uploaded âœ“ (Click to change)
                        </p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center text-center">
                        <Upload className="h-6 w-6 text-[#F59E0B]" />
                        <p className="mt-1.5 text-xs font-medium text-slate-300">
                          Click to upload PhonePe / GPay / Paytm QR screenshot
                        </p>
                        <p className="text-[10px] text-slate-500">PNG, JPG up to 5MB</p>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleQrUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-4 text-xs">
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                    <div>
                      <p className="font-semibold text-white">
                        Note: Ghabrayein nahi! Hum kabhi UPI PIN ya OTP nahi maangte.
                      </p>
                      <p className="mt-1 leading-relaxed text-slate-300">
                        Aapki UPI ID / QR sirf jeetne par prize money seedha aapke account mein
                        bhejne aur fraud rokne ke liye li jati hai.
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => openGuide('page1')}
                          className="inline-flex items-center gap-1 font-bold text-sky-400 underline decoration-sky-400/60 underline-offset-4 hover:text-sky-300"
                        >
                          <HelpCircle className="h-3.5 w-3.5" />
                          Why? Read Official Player Guide & Mind Map (PDF)
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-white/15 px-4 py-3 text-xs font-bold text-slate-300 hover:bg-white/5"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    BACK
                  </button>
                  <button
                    type="submit"
                    className="flex-1 rounded-lg bg-gradient-to-r from-[#FF6B00] via-[#F59E0B] to-[#FFD166] py-3 text-xs font-bold tracking-[0.14em] text-black shadow-[0_0_25px_rgba(245,158,11,0.35)] transition hover:brightness-110"
                  >
                    CREATE ACCOUNT & ENTER ARENA
                  </button>
                </div>
              </div>
            )}
          </form>
        )}
      </div>

      <MindMapModal
        isOpen={guideOpen}
        onClose={() => setGuideOpen(false)}
        defaultTab={guideTab}
      />
    </div>
  );
}
