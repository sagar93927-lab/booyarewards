import { useState, useEffect } from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  ImagePlus,
  KeyRound,
  MessageSquare,
  Send, Plus, Image as ImageIcon, ShieldAlert,
  Sparkles,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';

const SB_URL = 'https://mpunhsycpsawxgznwnjh.supabase.co';
const SB_KEY = 'sb_publishable_xLAI-ML8s3YTs6VgI3tL9A_C6YOFHmc';
const SB_HEADERS = {
  apikey: SB_KEY,
  Authorization: `Bearer ${SB_KEY}`,
  'Content-Type': 'application/json',
  Prefer: 'return=representation',
};

const FORMAT_LIST = [
  { id: 'per_kill', label: 'PER KILL EARN' },
  { id: 'last_zone', label: 'LAST ZONE SURVIVAL' },
  { id: 'esport_pressure', label: 'ESPORT PRESSURE' },
  { id: 'maha_tandav', label: '6V6 MAHA TANDAV' },
  { id: 'squad_4v4', label: '4V4 SQUAD' },
  { id: 'yt_esport', label: 'YT GAMERS ESPORT PRESSURE' },
  { id: 'special', label: 'SPECIAL FIGHT' },
];

const TIER_LIST = ['FREE', '5', '10', '15', '20', '25'];

function generateUniqueRoomPassword() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const digits = '23456789';
  let pass = 'BYR';
  for (let i = 0; i < 2; i++) pass += digits[Math.floor(Math.random() * digits.length)];
  for (let i = 0; i < 2; i++) pass += letters[Math.floor(Math.random() * letters.length)];
  pass += digits[Math.floor(Math.random() * digits.length)];
  return pass;
}

function answerUserQuestion(rawQ) {
  const q = rawQ.toLowerCase();

  if (q.includes('website') || q.includes('booya') || q.includes('platform') || q.includes('kya hai') || q.includes('bare me') || q.includes('about')) {
    return '🏆 BOOYA REWARDS India ka trusted Free Fire Esports Tournament Platform hai!\n• Yahan aap ₹5 se lekar ₹25 tak ke entry fee mein daily custom tournaments khel sakte hain.\n• Available Modes: Per Kill Earn, Last Zone Survival, Esport Pressure, 6v6 Maha Tandav, 4v4 Squad, YT Gamers Esport Pressure, aur Special Fight.\n• 100% Fair Play • Match se 15 min pehle Room Password unlock • Jeetne par seedha aapke UPI ID par instant cash payout! 💸';
  }

  if (q.includes('safe') || q.includes('trusted') || q.includes('real') || q.includes('fake') || q.includes('bharosa') || q.includes('scam')) {
    return '🛡️ 100% Safe & Trusted Platform:\n• BOOYA REWARDS par har match ka official result sheet aur winner proof Community & Arena mein publish hota hai.\n• Top ranks ke saath-saath Survival matches mein Top 12–13 tak entry fee refund bhi milta hai.\n• Koi bhi doubt ho toh DOUBT 💬 section se seedha team ko message kar sakte hain!';
  }

  if (q.includes('withdraw') || q.includes('nikale') || q.includes('payout') || q.includes('upi') || q.includes('kab milega')) {
    return '💸 Direct UPI Payout System:\n• Aapko alag se withdraw request lagane ki zaroorat nahi hai!\n• Apne Profile mein apna sahi UPI ID save rakhein — match end hone ke 30 minute ke andar result verify hote hi prize money seedha aapke UPI par bhej di jati hai.';
  }

  if (q.includes('join') || q.includes('kaise') || q.includes('khele') || q.includes('pay')) {
    return '🎮 Tournament Join Karne Ka Aasan Tareeka:\n1. Arena page par apna pasandida match chunein aur JOIN button dabayein.\n2. "1️⃣ PEHLE YAHAN SE PAY KAREIN" par click karke UPI se entry fee pay karein.\n3. Payment hone ke baad "⚠️ PAYMENT HONE KE BAAD HI YAHA CLICK KAREIN" dabayein.\n4. Match start hone se 15 minute pehle aapka Room Password automatically unlock ho jayega!';
  }

  if (q.includes('per kill') || q.includes('kill')) {
    return '🎯 PER KILL EARN Rules & Prize Distribution:\n• Har kill par direct cash milta hai (Revival System OFF rehta hai):\n  - ₹5 Entry → ₹4 / Kill\n  - ₹10 Entry → ₹8 / Kill\n  - ₹15 Entry → ₹12 / Kill\n  - ₹20 Entry → ₹16 / Kill\n  - ₹25 Entry → ₹20 / Kill\n• Har player ko unke individual kills ke paise unke UPI ID par milte hain!';
  }

  if (q.includes('survival') || q.includes('last zone')) {
    return '🛡️ LAST ZONE SURVIVAL Prize Distribution (48 Players Example):\n• ₹5 Entry: 1st ₹50 | 2nd ₹35 | 3rd ₹25 | 4th ₹20 | 5th ₹15 | 6th–12th ₹5 Refund\n• ₹10 Entry: 1st ₹100 | 2nd ₹70 | 3rd ₹50 | 4th ₹40 | 5th ₹30 | 6th–12th ₹10 Refund\n• ₹15 Entry: 1st ₹150 | 2nd ₹105 | 3rd ₹75 | 4th ₹50 | 5th ₹40 | 6th–13th ₹15 Refund\n• ₹20 Entry: 1st ₹200 | 2nd ₹140 | 3rd ₹100 | 4th ₹80 | 5th ₹60 | 6th–12th ₹20 Refund\n• ₹25 Entry: 1st ₹250 | 2nd ₹175 | 3rd ₹125 | 4th ₹100 | 5th ₹75 | 6th–12th ₹25 Refund';
  }

  if (q.includes('esport pressure')) {
    return '🔥 ESPORT PRESSURE (Pro Competitive Lobby):\n• Squad mein 3 Teams (12) ya 4 Teams (16), Duo mein 4 Teams (8), aur Solo mein 8/12/24/48 players ki tight lobbies hoti hain.\n• Example (4 Squads • ₹15 Entry): 1st Squad ₹120 | 2nd Squad ₹60 (Entry Refund)!';
  }

  if (q.includes('6v6') || q.includes('tandav')) {
    return '⚡ 6V6 MAHA TANDAV (12 Players Clash Squad):\n• Winning Team (6 Players) ko poora prize pool milta hai:\n  - ₹5 Entry → ₹45 Team Prize\n  - ₹10 Entry → ₹90 Team Prize\n  - ₹15 Entry → ₹135 Team Prize\n  - ₹20 Entry → ₹180 Team Prize\n  - ₹25 Entry → ₹225 Team Prize';
  }

  if (q.includes('4v4') || q.includes('squad')) {
    return '👥 4V4 SQUAD CLASH (8 Players):\n• Winning Squad (4 Players) ko direct prize milta hai:\n  - ₹5 Entry → ₹30 Squad Prize\n  - ₹10 Entry → ₹60 Squad Prize\n  - ₹15 Entry → ₹90 Squad Prize\n  - ₹20 Entry → ₹120 Squad Prize\n  - ₹25 Entry → ₹150 Squad Prize';
  }

  if (q.includes('yt') || q.includes('creator') || q.includes('youtuber')) {
    return '🎥 YT GAMERS ESPORT PRESSURE:\n• Ismein FFWS Point Table (Booyah 12 Pts + 1 Pt/Kill) se winner decide hota hai.\n• Saath hi Match MVP (Most Kills) aur YT Creator ko eliminate karne wale ko Creator Hunter Bounty Cash + Instagram/Community Spotlight milta hai!';
  }

  if (q.includes('special') || q.includes('fist') || q.includes('sniper') || q.includes('headshot')) {
    return '🥊 SPECIAL FIGHT MODES:\n• Fist Fight Only (Mukka Fight), Sniper / AWM Only, Headshot Only (One-Tap), aur No Gloo Wall challenges!\n• Rule todne par player turant disqualify hota hai.';
  }

  if (q.includes('password') || q.includes('room')) {
    return '🔐 Room ID & Password match start hone se 15 minute pehle Arena mein aapke joined match card par unlock ho jata hai.';
  }

  if (q.includes('hi') || q.includes('hello') || q.includes('hey') || q.includes('bhai')) {
    return '👋 Hello bhai! Batao main aapki kya madad karun? Aap mujhse BOOYA REWARDS website, live matches, join process, ya kisi bhi mode ke prize pool ke baare mein pooch sakte ho!';
  }

  return '🤖 Main aapki baat samajh gaya! Aap neeche diye gaye topics mein se kuch bhi pooch sakte hain:\n• "Website ke baare mein batao"\n• "Match kaise join karein?"\n• "Paisa kab aur kaise milta hai?"\n• "Per Kill / Survival / 6v6 / 4v4 / YT Esport prize kya hai?"';
}

export default function BooyaAiCommander() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('alerts');
  const [myRole, setMyRole] = useState(null);
  const [aiLogs, setAiLogs] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [thumbnails, setThumbnails] = useState([]);

  // Thumbnail Vault Form
  const [thumbCat, setThumbCat] = useState('per_kill');
  const [thumbTier, setThumbTier] = useState('10');
  const [thumbPreview, setThumbPreview] = useState('');
  const [vaultMsg, setVaultMsg] = useState('');

  // Auto-Create Form
  const [autoCat, setAutoCat] = useState('per_kill');
  const [autoTeam, setAutoTeam] = useState('Squad (4v4)');
  const [autoTier, setAutoTier] = useState('10');
  const [autoSlots, setAutoSlots] = useState(48);
  const [autoTime, setAutoTime] = useState('20:30');
  const [aiActionStatus, setAiActionStatus] = useState(''); const [autoRules, setAutoRules] = useState(() => { try { return JSON.parse(localStorage.getItem('booya_ai_daily_rules') || '[]'); } catch { return []; } }); const [ruleTime, setRuleTime] = useState('16:00'); const [ruleCat, setRuleCat] = useState('last_zone'); const [ruleTeam, setRuleTeam] = useState('Solo'); const [ruleTier, setRuleTier] = useState('5'); const [ruleSlots, setRuleSlots] = useState(48);

  // Public User Chat
  const [chatHistory, setChatHistory] = useState([
    {
      sender: 'ai',
      text: '🤖 Hello! Main BOOYA AI hoon. Tournament rules, joining steps, ya prize distribution ke baare mein kuch bhi poochein!',
    },
  ]);
  const [userPrompt, setUserPrompt] = useState(''); const [chatAttachment, setChatAttachment] = useState('');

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

  // Developer, Host Creators, and Payment/Payout Team can view Operations AI
  const isStaffCommander = () =>
    isMainDeveloper() || Boolean(myRole?.canHostTournaments) || Boolean(myRole?.canManagePayouts);

  const pushAiLog = async (logObj) => {
    const row = {
      id: Date.now() + Math.floor(Math.random() * 999),
      type: logObj.type || 'INFO',
      title: logObj.title,
      details: logObj.details || '',
      secretPassword: logObj.secretPassword || '',
      targetTournamentId: logObj.targetTournamentId || null,
      isActionRequired: Boolean(logObj.isActionRequired),
      createdAt: new Date().toLocaleString([], {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    try {
      await fetch(`${SB_URL}/rest/v1/ai_logs`, {
        method: 'POST',
        headers: SB_HEADERS,
        body: JSON.stringify(row),
      });
      setAiLogs((prev) => [row, ...prev]);
    } catch {}
  };

  const runAutonomousAudit = async (tList, existingLogs) => {
    const now = Date.now();
    const THIRTY_MINS = 30 * 60 * 1000;

    for (const t of tList) {
      if ((t.status || 'ACTIVE') !== 'ACTIVE') continue;
      const joined = Array.isArray(t.joinedPlayers) ? t.joinedPlayers : [];

      // 1. Auto-remove unapproved PENDING players after 30 minutes
      const expiredPlayers = joined.filter(
        (p) => p.paymentStatus === 'PENDING' && p.joinedAt && now - Number(p.joinedAt) > THIRTY_MINS
      );

      if (expiredPlayers.length > 0) {
        const remaining = joined.filter(
          (p) => !(p.paymentStatus === 'PENDING' && p.joinedAt && now - Number(p.joinedAt) > THIRTY_MINS)
        );
        await fetch(`${SB_URL}/rest/v1/tournaments?id=eq.${t.id}`, {
          method: 'PATCH',
          headers: SB_HEADERS,
          body: JSON.stringify({ joinedPlayers: remaining }),
        });

        for (const ep of expiredPlayers) {
          await pushAiLog({
            type: 'AUTO_REJECT',
            title: `🚫 Auto-Removed @${ep.username} (30-Min Unapproved Timeout)`,
            details: `Match: ${t.title} (${t.entryFee}) • 30 minute ke andar payment approve na hone par AI ne slot khali kar diya.`,
          });
        }
      }

      // 2. Ask permission to remove low-slot expired matches
      const minRequired = Math.max(2, Math.ceil((t.maxSlots || 48) * 0.5));
      if (t.matchTimestamp && now > Number(t.matchTimestamp) + 15 * 60 * 1000 && joined.length < minRequired) {
        const alreadyAsked = existingLogs.some(
          (l) => String(l.targetTournamentId) === String(t.id) && l.isActionRequired
        );
        if (!alreadyAsked) {
          await pushAiLog({
            type: 'LOW_SLOTS',
            title: `⚠️ Low Players Alert: ${t.title}`,
            details: `Match time nikal chuka hai aur sirf ${joined.length}/${t.maxSlots || 48} players join hue hain. Kya main is match ko hata doon?`,
            targetTournamentId: t.id,
            isActionRequired: true,
          });
        }
      }
    }
  };

  const loadCommanderData = async () => {
    try {
      const [tRes, lRes, thRes] = await Promise.all([
        fetch(`${SB_URL}/rest/v1/tournaments?select=*&order=id.desc`, { headers: SB_HEADERS }),
        fetch(`${SB_URL}/rest/v1/ai_logs?select=*&order=id.desc&limit=40`, { headers: SB_HEADERS }),
        fetch(`${SB_URL}/rest/v1/ai_thumbnails?select=*`, { headers: SB_HEADERS }),
      ]);

      const tData = tRes.ok ? await tRes.json() : [];
      const lData = lRes.ok ? await lRes.json() : [];
      const thData = thRes.ok ? await thRes.json() : [];

      if (Array.isArray(tData)) setTournaments(tData);
      if (Array.isArray(lData)) setAiLogs(lData);
      if (Array.isArray(thData)) setThumbnails(thData);

      let staff = isMainDeveloper();
      if (currentUser && !staff) {
        const rRes = await fetch(
          `${SB_URL}/rest/v1/team_roles?select=*&username=ilike.${encodeURIComponent(currentUser.username)}`,
          { headers: SB_HEADERS }
        );
        const rData = await rRes.json();
        if (Array.isArray(rData) && rData[0]) {
          setMyRole(rData[0]);
          if (rData[0].canHostTournaments || rData[0].canManagePayouts) staff = true;
        }
      }

      if (staff && Array.isArray(tData)) {
        await runAutonomousAudit(tData, Array.isArray(lData) ? lData : []);
    // 3. Daily Auto-Schedule Rule Engine (Creates matches automatically for today's scheduled times)
    const todayStr = new Date().toISOString().split('T')[0];
    for (const rule of autoRules) {
      const ruleTag = `[RULE-${rule.id}-${todayStr}]`;
      const alreadyCreatedToday = existingLogs.some((l) => (l.details || '').includes(ruleTag));
      if (!alreadyCreatedToday) {
        const catObj = FORMAT_LIST.find((c) => c.id === rule.category) || FORMAT_LIST[0];
        const savedThumb = (Array.isArray(thData) ? thData : []).find((th) => th.id === `${rule.category}_${rule.tier}`);
        const uniquePass = generateUniqueRoomPassword();
        const feeNum = rule.tier === 'FREE' ? 0 : Number(rule.tier) || 5;
        const prizeLabel =
          feeNum === 0
            ? 'FREE ENTRY • WINNER SHOUTOUT 🏆'
            : rule.category === 'per_kill'
            ? `₹${Math.round(feeNum * 0.8)} / Kill (Revival OFF) 🎯`
            : `₹${Math.round(feeNum * Number(rule.slots) * 0.75)} Total Prize Pool 🏆`;

        const autoMatch = {
          id: Date.now() + Math.floor(Math.random() * 500),
          title: `${catObj.label} (${rule.team.toUpperCase()}) • ${rule.displayTime}`,
          game: 'Free Fire',
          categoryKey: rule.category,
          categoryLabel: catObj.label,
          mode: rule.team,
          entryFee: rule.tier === 'FREE' ? 'FREE' : `₹${rule.tier}`,
          winningReward: prizeLabel,
          startsIn: `${todayStr} at ${rule.time}`,
          matchTimestamp: Number(new Date(`${todayStr}T${rule.time}`).getTime()) || Date.now() + 3600000,
          roomPassword: uniquePass,
          thumbnail: savedThumb?.imageData || '',
          maxSlots: Number(rule.slots) || 48,
          joinedPlayers: [],
          status: 'ACTIVE',
          createdAt: new Date().toISOString(),
        };

        const mRes = await fetch(`${SB_URL}/rest/v1/tournaments`, {
          method: 'POST',
          headers: SB_HEADERS,
          body: JSON.stringify(autoMatch),
        });
        if (mRes.ok) {
          setTournaments((prev) => [autoMatch, ...prev]);
          await pushAiLog({
            type: 'AUTO_SCHEDULED',
            title: `⏰ Daily Auto-Match Created (${rule.displayTime}): ${autoMatch.title}`,
            details: `${ruleTag} Entry: ${autoMatch.entryFee} • Slots: ${autoMatch.maxSlots} • Scheduled Time: ${rule.displayTime}`,
            secretPassword: uniquePass,
          });
        }
      }
    }
      }
    } catch {}
  };

  useEffect(() => {
    loadCommanderData();
    const timer = setInterval(loadCommanderData, 60000);
    return () => clearInterval(timer);
  }, []);

  const handleSaveThumbnailPreset = async (e) => {
    e.preventDefault();
    if (!thumbPreview) {
      setVaultMsg('Pehle thumbnail image upload karein!');
      return;
    }
    const keyId = `${thumbCat}_${thumbTier}`;
    const row = {
      id: keyId,
      category: thumbCat,
      tier: thumbTier,
      imageData: thumbPreview,
    };
    try {
      await fetch(`${SB_URL}/rest/v1/ai_thumbnails?id=eq.${keyId}`, {
        method: 'DELETE',
        headers: SB_HEADERS,
      });
      const res = await fetch(`${SB_URL}/rest/v1/ai_thumbnails`, {
        method: 'POST',
        headers: SB_HEADERS,
        body: JSON.stringify(row),
      });
      if (res.ok) {
        setThumbnails((prev) => [...prev.filter((x) => x.id !== keyId), row]);
        setThumbPreview('');
        setVaultMsg(`Saved AI Thumbnail for ${thumbCat.toUpperCase()} (₹${thumbTier}) ✓`);
        setTimeout(() => setVaultMsg(''), 3500);
      }
    } catch {}
  };

    const handleAddDailyRule = (e) => {
    e.preventDefault();
    const [hh, mm] = ruleTime.split(':');
    const hNum = Number(hh);
    const ampm = hNum >= 12 ? 'PM' : 'AM';
    const h12 = hNum % 12 === 0 ? 12 : hNum % 12;
    const displayTime = `${h12}:${mm} ${ampm}`;
    const newRule = {
      id: Date.now(),
      time: ruleTime,
      displayTime,
      category: ruleCat,
      team: ruleTeam,
      tier: ruleTier,
      slots: Number(ruleSlots) || 48,
    };
    const updated = [...autoRules, newRule];
    setAutoRules(updated);
    localStorage.setItem('booya_ai_daily_rules', JSON.stringify(updated));
    loadCommanderData();
  };

  const handleDeleteDailyRule = (rId) => {
    const updated = autoRules.filter((r) => r.id !== rId);
    setAutoRules(updated);
    localStorage.setItem('booya_ai_daily_rules', JSON.stringify(updated));
  };

  const handleAiAutoCreateMatch = async () => {
    setAiActionStatus('');
    const catObj = FORMAT_LIST.find((c) => c.id === autoCat) || FORMAT_LIST[0];
    const savedThumb = thumbnails.find((th) => th.id === `${autoCat}_${autoTier}`);
    const uniquePass = generateUniqueRoomPassword();
    const todayStr = new Date().toISOString().split('T')[0];

    const feeNum = autoTier === 'FREE' ? 0 : Number(autoTier) || 10;
    const prizeLabel =
      feeNum === 0
        ? 'FREE ENTRY • WINNER SHOUTOUT 🏆'
        : autoCat === 'per_kill'
        ? `₹${Math.round(feeNum * 0.8)} / Kill (Revival OFF) 🎯`
        : `₹${Math.round(feeNum * autoSlots * 0.75)} Total Prize Pool 🏆`;

    const newMatch = {
      id: Date.now(),
      title: `AI AUTO: ${catObj.label} (${autoTeam.toUpperCase()})`,
      game: 'Free Fire',
      categoryKey: autoCat,
      categoryLabel: catObj.label,
      mode: autoTeam,
      entryFee: autoTier === 'FREE' ? 'FREE' : `₹${autoTier}`,
      winningReward: prizeLabel,
      startsIn: `${todayStr} at ${autoTime}`,
      matchTimestamp: Number(new Date(`${todayStr}T${autoTime}`).getTime()) || Date.now() + 3600000,
      roomPassword: uniquePass,
      thumbnail: savedThumb?.imageData || '',
      maxSlots: Number(autoSlots) || 48,
      joinedPlayers: [],
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
    };

    try {
      const res = await fetch(`${SB_URL}/rest/v1/tournaments`, {
        method: 'POST',
        headers: SB_HEADERS,
        body: JSON.stringify(newMatch),
      });
      if (res.ok) {
        setTournaments((prev) => [newMatch, ...prev]);
        await pushAiLog({
          type: 'AUTO_HOSTED',
          title: `🤖 AI Hosted New Match: ${newMatch.title}`,
          details: `Entry: ${newMatch.entryFee} • Slots: ${newMatch.maxSlots} • Time: ${newMatch.startsIn}`,
          secretPassword: uniquePass,
        });
        setAiActionStatus(`Match Live! Unique Password: ${uniquePass} (Shared with Staff) ✓`);
      }
    } catch {}
  };

  const handleApproveDeleteLowSlotMatch = async (logItem) => {
    if (!logItem.targetTournamentId) return;
    try {
      await fetch(`${SB_URL}/rest/v1/tournaments?id=eq.${logItem.targetTournamentId}`, {
        method: 'DELETE',
        headers: SB_HEADERS,
      });
      await fetch(`${SB_URL}/rest/v1/ai_logs?id=eq.${logItem.id}`, {
        method: 'PATCH',
        headers: SB_HEADERS,
        body: JSON.stringify({
          isActionRequired: false,
          title: `✅ Deleted Low-Slot Match (Approved by @${currentUser?.username})`,
        }),
      });
      setTournaments((prev) => prev.filter((t) => String(t.id) !== String(logItem.targetTournamentId)));
      setAiLogs((prev) =>
        prev.map((l) =>
          l.id === logItem.id
            ? { ...l, isActionRequired: false, title: `✅ Deleted Low-Slot Match (Approved)` }
            : l
        )
      );
    } catch {}
  };

    const buildSmartReply = (rawQ) => {
    const q = rawQ.toLowerCase();
    const activeMatches = tournaments.filter((t) => (t.status || 'ACTIVE') === 'ACTIVE');

    if (q.includes('live') || q.includes('match') || q.includes('abhi') || q.includes('kitne')) {
      if (activeMatches.length === 0) {
        return '⏳ Abhi koi live match schedule nahi hai, par BOOYA AI aur Host Team jald hi naya match publish karne wale hain!';
      }
      const listTxt = activeMatches
        .slice(0, 5)
        .map((m) => `• ${m.title} (${m.mode}) — Entry: ${m.entryFee} | Slots: ${(m.joinedPlayers || []).length}/${m.maxSlots || 48}`)
        .join('\n');
      return `🔥 Abhi ${activeMatches.length} Live Matches chal rahe hain:\n${listTxt}\n\nArena page par jaakar apna slot book karein!`;
    }

    if (isStaffCommander() && (q.includes('profit') || q.includes('kamai') || q.includes('hisab'))) {
      let totalCol = 0;
      activeMatches.forEach((m) => {
        const fee = parseInt(String(m.entryFee || '0').replace(/\D/g, ''), 10) || 0;
        totalCol += fee * (Array.isArray(m.joinedPlayers) ? m.joinedPlayers.length : 0);
      });
      const profit = Math.round(totalCol * 0.25);
      return `📊 Live Staff Report:\n• Active Matches: ${activeMatches.length}\n• Total Collection: ₹${totalCol}\n• Prize Budget (75%): ₹${totalCol - profit}\n• Your Net Profit (25%): ₹${profit}`;
    }

    return answerUserQuestion(rawQ);
  };

  const handleUserAskAi = (e) => {
    e.preventDefault();
    if (!userPrompt.trim()) return;
    const reply = userPrompt.trim() ? buildSmartReply(userPrompt) : "📸 Screenshot mil gaya! BOOYA AI ne aapki image note kar li hai — agar payment ya match issue hai toh team jald verify karegi.";
    setChatHistory((prev) => [
      ...prev,
      { sender: 'user', text: userPrompt.trim(), image: chatAttachment },
      { sender: 'ai', text: reply },
    ]);
    setUserPrompt('');
  };

  const actionNeededCount = aiLogs.filter((l) => l.isActionRequired).length;

  return (
    <>
      {/* FLOATING AI BUTTON */}
      <button
        type="button"
        onClick={() => {
          setIsOpen(true);
          setActiveTab(isStaffCommander() ? 'alerts' : 'ask');
        }}
        className="fixed bottom-16 right-3.5 z-40 flex items-center gap-2 rounded-full border border-amber-400/70 bg-gradient-to-r from-[#0B0D17] via-[#171B2E] to-[#0B0D17] px-3.5 py-2.5 text-xs font-black text-amber-300 shadow-[0_0_25px_rgba(250,204,21,0.45)] transition hover:scale-105 md:bottom-6 md:right-6"
      >
        <Bot className="h-4 w-4 text-amber-400 animate-pulse" />
        <span>{isStaffCommander() ? 'BOOYA AI COMMANDER' : 'BOOYA AI HELP'}</span>
        {isStaffCommander() && actionNeededCount > 0 && (
          <span className="rounded-full bg-red-600 px-1.5 py-0.5 text-[9px] text-white animate-ping">
            {actionNeededCount}
          </span>
        )}
      </button>

      {/* AI MODAL */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3.5 backdrop-blur-md">
          <div className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-amber-400/50 bg-[#0B0D17] text-white shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 bg-[#111115] px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <Bot className="h-6 w-6 text-amber-400" />
                <div>
                  <h3 className="font-gaming text-lg text-amber-300">
                    {isStaffCommander() ? '🤖 BOOYA AI COMMANDER (OPERATIONS)' : '🤖 BOOYA AI PLAYER ASSISTANT'}
                  </h3>
                  <p className="text-[10px] text-slate-400">
                    {isStaffCommander()
                      ? '30m Auto-Filter • Low-Slot Alerts • Auto-Host with Unique Passwords • Payout Sheet'
                      : 'Ask Rules, Joining Guide & Prize Distribution (24x7 Instant Help)'}
                  </p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="rounded-lg p-1 text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Navigation Tabs */}
            <div className="flex gap-1.5 overflow-x-auto border-b border-white/10 bg-[#070709] px-4 py-2 text-[11px] font-black">
              {isStaffCommander() && (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveTab('alerts')}
                    className={`shrink-0 rounded-lg px-3 py-1.5 ${
                      activeTab === 'alerts' ? 'bg-amber-400 text-black' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    🔔 ALERTS & LOGS ({aiLogs.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('payouts')}
                    className={`shrink-0 rounded-lg px-3 py-1.5 ${
                      activeTab === 'payouts' ? 'bg-emerald-400 text-black' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    💸 PAYOUT & PROFIT SHEET
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('autohost')}
                    className={`shrink-0 rounded-lg px-3 py-1.5 ${
                      activeTab === 'autohost' ? 'bg-sky-400 text-black' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    ⚡ AUTO-HOST & THUMBNAILS
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setActiveTab('ask')}
                className={`shrink-0 rounded-lg px-3 py-1.5 ${
                  activeTab === 'ask' ? 'bg-amber-400 text-black' : 'text-slate-400 hover:text-white'
                }`}
              >
                💬 ASK BOOYA AI
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5">
              {/* TAB 1: STAFF ALERTS & AUTONOMOUS LOGS */}
              {activeTab === 'alerts' && isStaffCommander() && (
                <div className="space-y-3 text-xs">
                  {aiLogs.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-white/15 p-6 text-center text-slate-400">
                      AI Commander active hai! Jaise hi koi tournament auto-create hoga ya 30-min timeout/low-slot alert aayega, yahan dikhega.
                    </p>
                  ) : (
                    aiLogs.map((log) => (
                      <div
                        key={log.id}
                        className={`rounded-xl border p-3.5 ${
                          log.isActionRequired
                            ? 'border-amber-400 bg-amber-500/15'
                            : 'border-white/10 bg-[#111115]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-white">{log.title}</span>
                          <span className="text-[10px] text-slate-400">{log.createdAt}</span>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-300">{log.details}</p>

                        {log.secretPassword && (
                          <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 font-mono text-xs font-black text-emerald-300">
                            <KeyRound className="h-3.5 w-3.5" />
                            <span>UNIQUE ROOM PASSWORD: {log.secretPassword}</span>
                          </div>
                        )}

                        {log.isActionRequired && (
                          <div className="mt-2.5 flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleApproveDeleteLowSlotMatch(log)}
                              className="flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-[11px] font-black text-white hover:bg-red-500"
                            >
                              <Trash2 className="h-3.5 w-3.5" /> HAA, MATCH HATA DO
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* TAB 2: PAYOUT & PROFIT SHEET */}
              {activeTab === 'payouts' && isStaffCommander() && (
                <div className="space-y-3 text-xs">
                  <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3 text-[11px] text-emerald-200">
                    💡 Har match mein kitne approved players hain, total collection kitna hua, aur aapko **75% Prize Pool** baantne ke baad **25% Net Profit** kitna bachega — sab yahan live calculated hai:
                  </div>
                  {tournaments.map((t) => {
                    const players = Array.isArray(t.joinedPlayers) ? t.joinedPlayers : [];
                    const feeNum = parseInt(String(t.entryFee || '0').replace(/\D/g, ''), 10) || 0;
                    const totalCol = feeNum * players.length;
                    const prizeBudget = Math.round(totalCol * 0.75);
                    const netProfit = totalCol - prizeBudget;
                    return (
                      <div key={t.id} className="rounded-xl border border-white/10 bg-[#111115] p-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="font-gaming text-sm text-amber-300">{t.title}</p>
                            <p className="text-[10px] text-slate-400">
                              {t.categoryLabel} • {t.mode} • {players.length}/{t.maxSlots || 48} Players
                            </p>
                          </div>
                          <div className="flex gap-2 text-right">
                            <div className="rounded-lg bg-[#070709] px-2.5 py-1">
                              <p className="text-[9px] text-slate-400">PRIZE BUDGET</p>
                              <p className="font-gaming text-xs text-amber-300">₹{prizeBudget}</p>
                            </div>
                            <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1">
                              <p className="text-[9px] text-emerald-200">YOUR PROFIT</p>
                              <p className="font-gaming text-xs text-emerald-400">₹{netProfit}</p>
                            </div>
                          </div>
                        </div>
                        {players.length > 0 && (
                          <div className="mt-2.5 border-t border-white/10 pt-2">
                            <p className="mb-1 text-[10px] font-bold text-slate-400">
                              Joined Players & UPI IDs (Pay Winners Here):
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {players.map((p, i) => (
                                <span
                                  key={i}
                                  className="rounded-lg border border-white/10 bg-[#070709] px-2.5 py-1 text-[10px]"
                                >
                                  @{p.username} • UPI: <strong className="text-emerald-400">{p.upiId || 'N/A'}</strong>
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* TAB 3: AUTO-HOST & THUMBNAIL VAULT */}
              {activeTab === 'autohost' && isStaffCommander() && (
                <div className="space-y-4 text-xs">
                  {/* Save Thumbnails */}
                  <form onSubmit={handleSaveThumbnailPreset} className="space-y-2.5 rounded-xl border border-amber-400/30 bg-[#111115] p-3.5">
                    <p className="font-gaming text-sm text-amber-300">
                      🖼️ 1. PRE-LOAD THUMBNAIL POSTERS FOR AI (BY MODE & ₹ TIER)
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <select
                        value={thumbCat}
                        onChange={(e) => setThumbCat(e.target.value)}
                        className="rounded-xl border border-white/15 bg-[#070709] px-3 py-2 text-xs font-bold text-white"
                      >
                        {FORMAT_LIST.map((f) => (
                          <option key={f.id} value={f.id}>{f.label}</option>
                        ))}
                      </select>
                      <select
                        value={thumbTier}
                        onChange={(e) => setThumbTier(e.target.value)}
                        className="rounded-xl border border-white/15 bg-[#070709] px-3 py-2 text-xs font-bold text-white"
                      >
                        {TIER_LIST.map((tr) => (
                          <option key={tr} value={tr}>{tr === 'FREE' ? 'FREE Entry' : `₹${tr} Entry`}</option>
                        ))}
                      </select>
                    </div>
                    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-amber-400/50 bg-[#070709] p-2.5 font-bold text-amber-300">
                      <ImagePlus className="h-4 w-4" />
                      <span>{thumbPreview ? 'Poster Image Ready ✓' : 'Select Poster Thumbnail Image'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            const img = new Image();
                            img.onload = () => {
                              const c = document.createElement('canvas');
                              const s = Math.min(1, 600 / img.width);
                              c.width = Math.round(img.width * s);
                              c.height = Math.round(img.height * s);
                              c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
                              setThumbPreview(c.toDataURL('image/jpeg', 0.72));
                            };
                            img.src = reader.result;
                          };
                          reader.readAsDataURL(file);
                        }}
                        className="hidden"
                      />
                    </label>
                    <button type="submit" className="w-full rounded-xl bg-amber-400 py-2 font-black text-black">
                      SAVE THUMBNAIL TO AI VAULT ({thumbnails.length} Saved)
                    </button>
                    {vaultMsg && <p className="text-center font-bold text-emerald-400">{vaultMsg}</p>}
                  </form>

                                    {/* 3. DAILY AUTO-SCHEDULE RULES (4 PM / 6 PM / 8 PM) */}
                  <form onSubmit={handleAddDailyRule} className="space-y-2.5 rounded-xl border border-emerald-400/40 bg-[#111115] p-3.5">
                    <p className="font-gaming text-sm text-emerald-300">
                      ⏰ 3. SET DAILY AUTO-TOURNAMENT SCHEDULE (4 PM / 6 PM / 8 PM)
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Ek baar rule save kar dein — AI roz is time ka tournament apne aap saved thumbnail & unique password ke saath bana dega!
                    </p>
                    <div className="grid gap-2 sm:grid-cols-3">
                      <select value={ruleTime} onChange={(e) => setRuleTime(e.target.value)} className="rounded-xl border border-white/15 bg-[#070709] px-3 py-2 text-xs font-bold text-amber-300">
                        <option value="16:00">⏰ 4:00 PM Daily</option>
                        <option value="18:00">⏰ 6:00 PM Daily</option>
                        <option value="20:00">⏰ 8:00 PM Daily</option>
                        <option value="21:00">⏰ 9:00 PM Daily</option>
                        <option value="22:00">⏰ 10:00 PM Daily</option>
                      </select>
                      <select value={ruleCat} onChange={(e) => setRuleCat(e.target.value)} className="rounded-xl border border-white/15 bg-[#070709] px-3 py-2 text-xs font-bold text-white">
                        {FORMAT_LIST.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
                      </select>
                      <select value={ruleTeam} onChange={(e) => setRuleTeam(e.target.value)} className="rounded-xl border border-white/15 bg-[#070709] px-3 py-2 text-xs font-bold text-white">
                        <option value="Solo">Solo</option>
                        <option value="Duo">Duo</option>
                        <option value="Squad (4v4)">Squad (4v4)</option>
                        <option value="6v6 Team">6v6 Team</option>
                      </select>
                      <select value={ruleTier} onChange={(e) => setRuleTier(e.target.value)} className="rounded-xl border border-white/15 bg-[#070709] px-3 py-2 text-xs font-bold text-white">
                        {TIER_LIST.map((tr) => <option key={tr} value={tr}>{tr === 'FREE' ? 'FREE' : `₹${tr} Entry`}</option>)}
                      </select>
                      <select value={ruleSlots} onChange={(e) => setRuleSlots(Number(e.target.value))} className="rounded-xl border border-white/15 bg-[#070709] px-3 py-2 text-xs font-bold text-white">
                        <option value={8}>8 Players</option>
                        <option value="12">12 Players</option>
                        <option value="16">16 Players</option>
                        <option value="24">24 Players</option>
                        <option value="48">48 Players</option>
                      </select>
                      <button type="submit" className="rounded-xl bg-emerald-400 py-2 text-xs font-black text-black">
                        + SAVE DAILY RULE
                      </button>
                    </div>

                    {autoRules.length > 0 && (
                      <div className="mt-2 space-y-1.5 border-t border-white/10 pt-2">
                        {autoRules.map((r) => (
                          <div key={r.id} className="flex items-center justify-between rounded-lg bg-[#070709] px-3 py-1.5 text-[11px]">
                            <span>
                              <strong className="text-amber-300">{r.displayTime}</strong> • {r.category.toUpperCase()} ({r.team}) • ₹{r.tier} • {r.slots} Slots
                            </span>
                            <button type="button" onClick={() => handleDeleteDailyRule(r.id)} className="text-red-400 font-bold">✕ Remove</button>
                          </div>
                        ))}
                      </div>
                    )}
                  </form>

                  {/* Auto-Create Tournament */}
                  <div className="space-y-2.5 rounded-xl border border-sky-400/30 bg-[#111115] p-3.5">
                    <p className="font-gaming text-sm text-sky-300">
                      ⚡ 2. AI INSTANT AUTO-HOST (UNIQUE PASSWORD + SAVED POSTER)
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <select
                        value={autoCat}
                        onChange={(e) => setAutoCat(e.target.value)}
                        className="rounded-xl border border-white/15 bg-[#070709] px-3 py-2 text-xs font-bold text-white"
                      >
                        {FORMAT_LIST.map((f) => (
                          <option key={f.id} value={f.id}>{f.label}</option>
                        ))}
                      </select>
                      <select
                        value={autoTeam}
                        onChange={(e) => setAutoTeam(e.target.value)}
                        className="rounded-xl border border-white/15 bg-[#070709] px-3 py-2 text-xs font-bold text-white"
                      >
                        <option value="Solo">Solo</option>
                        <option value="Duo">Duo</option>
                        <option value="Squad (4v4)">Squad (4v4)</option>
                        <option value="6v6 Team">6v6 Team</option>
                      </select>
                      <select
                        value={autoTier}
                        onChange={(e) => setAutoTier(e.target.value)}
                        className="rounded-xl border border-white/15 bg-[#070709] px-3 py-2 text-xs font-bold text-white"
                      >
                        {TIER_LIST.map((tr) => (
                          <option key={tr} value={tr}>{tr === 'FREE' ? 'FREE' : `₹${tr} Entry`}</option>
                        ))}
                      </select>
                      <input
                        type="time"
                        value={autoTime}
                        onChange={(e) => setAutoTime(e.target.value)}
                        className="rounded-xl border border-white/15 bg-[#070709] px-3 py-2 text-xs font-bold text-white"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleAiAutoCreateMatch}
                      className="w-full rounded-xl bg-gradient-to-r from-sky-400 to-emerald-400 py-2.5 font-black text-black"
                    >
                      🤖 GENERATE & PUBLISH TOURNAMENT NOW
                    </button>
                    {aiActionStatus && (
                      <p className="rounded-lg bg-emerald-500/20 p-2 text-center font-bold text-emerald-300">
                        {aiActionStatus}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 4: PUBLIC AI HELP ASSISTANT (ZERO PROFIT LEAK) */}
              {activeTab === 'ask' && (
                <div className="flex h-[52vh] flex-col">
                  <div className="flex-1 space-y-2.5 overflow-y-auto pr-1 text-xs">
                    {chatHistory.map((m, i) => (
                      <div
                        key={i}
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed whitespace-pre-wrap ${
                          m.sender === 'user'
                            ? 'ml-auto bg-amber-400 font-semibold text-black'
                            : 'border border-white/10 bg-[#111115] text-slate-100'
                        }`}
                      >
                        {m.image && <img src={m.image} alt="Uploaded" className="mb-1.5 max-h-44 rounded-xl object-contain" />}{m.text}
                      </div>
                    ))}
                  </div>
                                                      <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                    {['Website ke baare mein batao', 'Match kaise join karein?', 'Paisa kaise milta hai?', 'Per Kill Prize', 'Survival Prize'].map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => {
                          const rep = buildSmartReply(chip);
                          setChatHistory((prev) => [...prev, { sender: 'user', text: chip }, { sender: 'ai', text: rep }]);
                        }}
                        className="shrink-0 rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 text-[10px] font-bold text-amber-300 hover:bg-amber-400 hover:text-black"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                  {chatAttachment && (
                    <div className="mt-2 flex items-center justify-between rounded-xl border border-amber-400/40 bg-[#111115] px-3 py-1.5 text-[11px] text-emerald-300">
                      <span>📎 Photo Attached ✓</span>
                      <button type="button" onClick={() => setChatAttachment('')} className="text-red-400">✕</button>
                    </div>
                  )}
                  <form onSubmit={handleUserAskAi} className="mt-2.5 flex items-center gap-2 border-t border-white/10 pt-2.5">
                    <label
                      title="Attach Photo / Screenshot"
                      className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-amber-400/40 bg-amber-400/15 text-amber-300 hover:bg-amber-400 hover:text-black"
                    >
                      <Plus className="h-4 w-4" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const r = new FileReader();
                          r.onloadend = () => setChatAttachment(r.result);
                          r.readAsDataURL(f);
                        }}
                        className="hidden"
                      />
                    </label>
                    <input
                      type="text"
                      value={userPrompt}
                      onChange={(e) => setUserPrompt(e.target.value)}
                      placeholder="Ask AI anything or attach photo with + ..."
                      className="flex-1 rounded-full border border-white/15 bg-[#070709] px-4 py-2 text-xs text-white outline-none focus:border-amber-400"
                    />
                    <button
                      type="submit"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-400 text-black"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
