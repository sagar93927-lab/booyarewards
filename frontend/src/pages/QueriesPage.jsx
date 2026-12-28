import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Ban,
  CheckCheck,
  FileText,
  Image as ImageIcon,
  MessageCircle,
  Paperclip,
  Plus,
  Send,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Video,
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

export default function QueriesPage() {
  const navigate = useNavigate();
  const chatEndRef = useRef(null);

  const currentUser = (() => {
    try {
      const raw = localStorage.getItem('booyarewards_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  const initialDm = new URLSearchParams(window.location.search).get('dm');

  const [myTeamRole, setMyTeamRole] = useState(null);
  const [messages, setMessages] = useState([]);
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedThreadUser, setSelectedThreadUser] = useState(initialDm || null);

  const [textInput, setTextInput] = useState('');
  const [attachment, setAttachment] = useState(null);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [sending, setSending] = useState(false);
  const [errMsg, setErrMsg] = useState('');

  useEffect(() => {
    if (!currentUser) {
      navigate('/auth');
    }
  }, [currentUser, navigate]);

  const isMainDeveloper = () => {
    if (!currentUser) return false;
    const devUsernames = ['admin', 'sagar', 'sagar_ff', 'sagar kumar', 'ₜᵍʳgtk_모✓'];
    const devEmails = ['sagar93927@gmail.com', 'admin@booyarewards.in'];
    return (
      devUsernames.includes(currentUser.username?.toLowerCase()) ||
      devEmails.includes(currentUser.email?.toLowerCase())
    );
  };

  const isQuerySolver = () => isMainDeveloper() || Boolean(myTeamRole?.canSolveQueries);

  const fetchAllDmData = async () => {
    if (!currentUser) return;
    try {
      const [roleRes, blockRes] = await Promise.all([
        fetch(`${SB_URL}/rest/v1/team_roles?select=*`, { headers: SB_HEADERS }),
        fetch(`${SB_URL}/rest/v1/blocked_query_users?select=*`, { headers: SB_HEADERS }),
      ]);

      let solverAccess = isMainDeveloper();
      if (roleRes.ok) {
        const roles = await roleRes.json();
        if (Array.isArray(roles)) {
          const mine = roles.find(
            (m) => m.username?.toLowerCase() === currentUser.username?.toLowerCase()
          );
          setMyTeamRole(mine || null);
          if (mine?.canSolveQueries) solverAccess = true;
        }
      }

      if (blockRes.ok) {
        const bRows = await blockRes.json();
        if (Array.isArray(bRows)) setBlockedUsers(bRows);
      }

      const queryUrl = solverAccess
        ? `${SB_URL}/rest/v1/queries_dm?select=*&order=id.asc`
        : `${SB_URL}/rest/v1/queries_dm?select=*&username=eq.${encodeURIComponent(
            currentUser.username
          )}&order=id.asc`;

      const msgRes = await fetch(queryUrl, { headers: SB_HEADERS });
      if (msgRes.ok) {
        const rows = await msgRes.json();
        if (Array.isArray(rows)) {
          setMessages(rows);
          if (!solverAccess && rows.some((r) => r.senderRole === 'solver' && !r.isReadByUser)) {
            fetch(
              `${SB_URL}/rest/v1/queries_dm?username=eq.${encodeURIComponent(
                currentUser.username
              )}&senderRole=eq.solver`,
              {
                method: 'PATCH',
                headers: SB_HEADERS,
                body: JSON.stringify({ isReadByUser: true }),
              }
            ).catch(() => {});
          }
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllDmData();
    const interval = setInterval(fetchAllDmData, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, selectedThreadUser]);

    useEffect(() => {
    if (isQuerySolver() && selectedThreadUser) {
      const hasUnread = messages.some(
        (m) => m.username === selectedThreadUser && m.senderRole === 'user' && !m.isReadBySolver
      );
      if (hasUnread) {
        setMessages((prev) =>
          prev.map((m) =>
            m.username === selectedThreadUser && m.senderRole === 'user'
              ? { ...m, isReadBySolver: true }
              : m
          )
        );
        fetch(
          `${SB_URL}/rest/v1/queries_dm?username=eq.${encodeURIComponent(selectedThreadUser)}&senderRole=eq.user`,
          {
            method: 'PATCH',
            headers: SB_HEADERS,
            body: JSON.stringify({ isReadBySolver: true }),
          }
        ).catch(() => {});
      }
    }
  }, [selectedThreadUser, messages.length]);

  if (!currentUser) return null;

  const isUserBlocked = (uname) =>
    blockedUsers.some((b) => b.username?.toLowerCase() === String(uname || '').toLowerCase());

  const amIBlocked = !isQuerySolver() && isUserBlocked(currentUser.username);

  const handleFilePick = (e, kind) => {
    const file = e.target.files?.[0];
    setShowAttachMenu(false);
    if (!file) return;
    setErrMsg('');

    if (file.size > 8 * 1024 * 1024) {
      setErrMsg('File size 8MB se chhoti honi chahiye.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (kind === 'image' && file.type.startsWith('image/')) {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxW = 800;
          const scale = Math.min(1, maxW / img.width);
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          setAttachment({
            data: canvas.toDataURL('image/jpeg', 0.78),
            type: 'image',
            name: file.name,
          });
        };
        img.src = reader.result;
      } else {
        setAttachment({
          data: reader.result,
          type: file.type.startsWith('video/') ? 'video' : 'file',
          name: file.name,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleToggleSolvedThread = async (targetUsername, nextSolved) => {
    if (!isQuerySolver()) return;
    setMessages((prev) =>
      prev.map((m) => (m.username === targetUsername ? { ...m, isSolved: nextSolved } : m))
    );
    try {
      await fetch(
        `${SB_URL}/rest/v1/queries_dm?username=eq.${encodeURIComponent(targetUsername)}`,
        {
          method: 'PATCH',
          headers: SB_HEADERS,
          body: JSON.stringify({ isSolved: nextSolved }),
        }
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteSingleMessage = async (msgId) => {
    if (!isQuerySolver()) return;
    setMessages((prev) => prev.filter((m) => m.id !== msgId));
    try {
      await fetch(`${SB_URL}/rest/v1/queries_dm?id=eq.${msgId}`, {
        method: 'DELETE',
        headers: SB_HEADERS,
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteFullChat = async (targetUsername) => {
    if (!isQuerySolver()) return;
    setMessages((prev) => prev.filter((m) => m.username !== targetUsername));
    setSelectedThreadUser(null);
    try {
      await fetch(
        `${SB_URL}/rest/v1/queries_dm?username=eq.${encodeURIComponent(targetUsername)}`,
        {
          method: 'DELETE',
          headers: SB_HEADERS,
        }
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleBlockUser = async (targetUsername) => {
    if (!isQuerySolver()) return;
    const currentlyBlocked = isUserBlocked(targetUsername);
    try {
      if (currentlyBlocked) {
        await fetch(
          `${SB_URL}/rest/v1/blocked_query_users?username=eq.${encodeURIComponent(targetUsername)}`,
          { method: 'DELETE', headers: SB_HEADERS }
        );
        setBlockedUsers((prev) =>
          prev.filter((b) => b.username?.toLowerCase() !== targetUsername.toLowerCase())
        );
      } else {
        const blockRow = {
          username: targetUsername,
          blockedBy: currentUser.username,
          blockedAt: new Date().toLocaleDateString(),
        };
        await fetch(`${SB_URL}/rest/v1/blocked_query_users`, {
          method: 'POST',
          headers: SB_HEADERS,
          body: JSON.stringify(blockRow),
        });
        setBlockedUsers((prev) => [...prev, blockRow]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const threadsMap = new Map();
  if (isQuerySolver()) {
    messages.forEach((m) => {
      const key = m.username;
      const existing = threadsMap.get(key);
      threadsMap.set(key, {
        username: m.username,
        fullName: m.fullName || m.username,
        userEmail: m.userEmail || '',
        dpPreview: m.dpPreview || existing?.dpPreview || '',
        lastText: m.text || (m.mediaType ? `📎 Sent a ${m.mediaType}` : ''),
        lastTime: m.createdAt || '',
        isSolved: Boolean(m.isSolved),
        unreadFromUser: m.senderRole === 'user' && !m.isReadBySolver,
      });
    });
  }
  const threadList = Array.from(threadsMap.values()).reverse();

  const activeThreadUsername = isQuerySolver() ? selectedThreadUser : currentUser.username;
  const activeMessages = messages.filter((m) => m.username === activeThreadUsername);
  const isActiveThreadSolved =
    activeMessages.length > 0 && activeMessages.every((m) => Boolean(m.isSolved));

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (amIBlocked) return;
    if (!textInput.trim() && !attachment) return;
    if (isQuerySolver() && !activeThreadUsername) return;

    setSending(true);
    setErrMsg('');

    const targetThread = isQuerySolver()
      ? threadsMap.get(activeThreadUsername) || {
          username: activeThreadUsername,
          fullName: activeThreadUsername,
          userEmail: '',
          dpPreview: '',
        }
      : {
          username: currentUser.username,
          fullName: currentUser.fullName || currentUser.username,
          userEmail: currentUser.email || '',
          dpPreview: currentUser.dpPreview || '',
        };

    const newMsg = {
      id: Date.now(),
      userEmail: targetThread?.userEmail || currentUser.email || '',
      username: targetThread?.username || currentUser.username,
      fullName: targetThread?.fullName || currentUser.fullName || currentUser.username,
      dpPreview: targetThread?.dpPreview || '',
      senderRole: isQuerySolver() ? 'solver' : 'user',
      senderName: isMainDeveloper()
        ? `Founder (@${currentUser.username})`
        : isQuerySolver()
        ? `Query Solver (@${currentUser.username})`
        : currentUser.username,
      text: textInput.trim(),
      mediaData: attachment?.data || '',
      mediaType: attachment?.type || '',
      mediaName: attachment?.name || '',
      isSolved: false,
      isReadByUser: false,
      isReadBySolver: false,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    try {
      const res = await fetch(`${SB_URL}/rest/v1/queries_dm`, {
        method: 'POST',
        headers: SB_HEADERS,
        body: JSON.stringify(newMsg),
      });
      if (!res.ok) {
        setErrMsg('Message send nahi ho paya.');
      } else {
        setMessages((prev) => [...prev, newMsg]);
        setTextInput('');
        setAttachment(null);
      }
    } catch {
      setErrMsg('Network error.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-arena-hud min-h-screen pb-24 pt-4 text-white sm:py-6">
      <div className="mx-auto max-w-6xl px-3.5 sm:px-6 lg:px-8">
        <div className="mb-4 flex items-center justify-between rounded-2xl border border-white/10 bg-[#111115] p-4 shadow-lg">
          <div className="flex items-center gap-2.5">
            <MessageCircle className="h-6 w-6 text-amber-400" />
            <div>
              <h1 className="font-gaming text-xl text-white sm:text-2xl">
                {isQuerySolver() ? '💬 PLAYER QUERIES DM INBOX' : '💬 ASK DOUBT & SUPPORT DM'}
              </h1>
              <p className="text-[11px] text-slate-400">
                {isQuerySolver()
                  ? 'Mark Solved (Green Tick), Delete Solved Chats, or Block Spammers'
                  : 'Apna Doubt (Text, Photo, Video, ya File) bhejein • Sirf BOOYA Support Team ko dikhega'}
              </p>
            </div>
          </div>
          <span className="hidden items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-[10px] font-black text-emerald-300 sm:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5" /> PRIVATE SUPPORT DM
          </span>
        </div>

        <div className="grid h-[75vh] overflow-hidden rounded-2xl border border-white/15 bg-[#0B0D17] shadow-2xl md:grid-cols-12">
          {isQuerySolver() && (
            <div
              className={`border-r border-white/10 bg-[#080910] md:col-span-4 ${
                selectedThreadUser ? 'hidden md:block' : 'block'
              } overflow-y-auto`}
            >
              <div className="border-b border-white/10 p-3.5">
                <p className="font-gaming text-xs text-amber-300">
                  INCOMING USER QUERIES ({threadList.length})
                </p>
              </div>

              {loading ? (
                <p className="p-6 text-center text-xs text-slate-400">Loading DMs...</p>
              ) : threadList.length === 0 ? (
                <p className="p-6 text-center text-xs text-slate-500">
                  Abhi kisi player ka query nahi aaya hai.
                </p>
              ) : (
                <div className="divide-y divide-white/5">
                  {threadList.map((t) => {
                    const blocked = isUserBlocked(t.username);
                    return (
                      <button
                        key={t.username}
                        type="button"
                        onClick={() => setSelectedThreadUser(t.username)}
                        className={`flex w-full items-center gap-3 p-3.5 text-left transition hover:bg-white/5 ${
                          selectedThreadUser === t.username ? 'bg-amber-500/15' : ''
                        }`}
                      >
                        {t.dpPreview ? (
                          <img
                            src={t.dpPreview}
                            alt={t.username}
                            className="h-11 w-11 shrink-0 rounded-full border border-amber-400/50 object-cover"
                          />
                        ) : (
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-500/20 font-gaming text-sm text-amber-300">
                            {(t.username || 'U')[0].toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <p className="truncate text-xs font-black text-white">@{t.username}</p>
                            <span className="text-[9px] text-slate-400">{t.lastTime}</span>
                          </div>
                          <p className="mt-0.5 truncate text-[11px] text-slate-400">{t.lastText}</p>
                          <div className="mt-1 flex items-center gap-1.5">
                            {t.isSolved && (
                              <span className="inline-flex items-center gap-0.5 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-black text-emerald-300">
                                <CheckCheck className="h-3 w-3" /> SOLVED ✓
                              </span>
                            )}
                            {blocked && (
                              <span className="rounded bg-red-500/20 px-1.5 py-0.5 text-[9px] font-black text-red-400">
                                🚫 BLOCKED
                              </span>
                            )}
                          </div>
                        </div>
                        {t.unreadFromUser && !blocked && (
                          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-400 animate-pulse" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <div
            className={`flex flex-col ${
              isQuerySolver()
                ? selectedThreadUser
                  ? 'col-span-12 md:col-span-8'
                  : 'hidden md:col-span-8 md:flex'
                : 'col-span-12'
            }`}
          >
            {isQuerySolver() && !selectedThreadUser ? (
              <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
                <MessageCircle className="h-12 w-12 text-amber-400/60" />
                <h3 className="font-gaming mt-3 text-lg text-white">SELECT A PLAYER DM</h3>
                <p className="mt-1 text-xs text-slate-400">
                  Left side se kisi bhi player par click karke unka doubt dekhein aur reply bhejein.
                </p>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#111115] px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    {isQuerySolver() && (
                      <button
                        type="button"
                        onClick={() => setSelectedThreadUser(null)}
                        className="rounded-lg bg-white/10 p-1.5 text-white md:hidden"
                      >
                        <ArrowLeft className="h-4 w-4" />
                      </button>
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-gaming text-sm text-amber-300">
                          {isQuerySolver()
                            ? `@${activeThreadUsername}`
                            : 'BOOYAREWARDS OFFICIAL SUPPORT TEAM'}
                        </p>
                        {isActiveThreadSolved && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/50 bg-emerald-500/20 px-2 py-0.5 text-[10px] font-black text-emerald-300">
                            <CheckCheck className="h-3.5 w-3.5" /> QUERY SOLVED ✓
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-400">● Private Support DM</p>
                    </div>
                  </div>

                  {isQuerySolver() && activeThreadUsername && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleSolvedThread(activeThreadUsername, !isActiveThreadSolved)
                        }
                        className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[10px] font-black transition ${
                          isActiveThreadSolved
                            ? 'border border-emerald-400 bg-emerald-500 text-black'
                            : 'border border-emerald-400/50 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                        }`}
                      >
                        <CheckCheck className="h-3.5 w-3.5" />
                        <span>{isActiveThreadSolved ? 'SOLVED ✓' : 'MARK SOLVED'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleBlockUser(activeThreadUsername)}
                        className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[10px] font-black transition ${
                          isUserBlocked(activeThreadUsername)
                            ? 'bg-amber-400 text-black'
                            : 'border border-red-400/40 bg-red-500/15 text-red-300 hover:bg-red-500/25'
                        }`}
                      >
                        <Ban className="h-3.5 w-3.5" />
                        <span>
                          {isUserBlocked(activeThreadUsername) ? 'UNBLOCK' : 'BLOCK SPAMMER'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteFullChat(activeThreadUsername)}
                        className="flex items-center gap-1 rounded-lg bg-red-600/90 px-2.5 py-1.5 text-[10px] font-black text-white hover:bg-red-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>DELETE CHAT</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto p-4">
                  {activeMessages.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-white/15 bg-white/5 p-6 text-center text-xs text-slate-400">
                      Neeche typing bar ya <strong>+</strong> icon se message (Photo, Video, ya File) bhejein!
                    </div>
                  ) : (
                    activeMessages.map((m) => {
                      const isMine = isQuerySolver()
                        ? m.senderRole === 'solver'
                        : m.senderRole === 'user';

                      return (
                        <div
                          key={m.id}
                          className={`group flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                        >
                          <div className="mb-1 flex items-center gap-1.5 text-[9px] font-bold text-slate-400">
                            <span>
                              {m.senderRole === 'solver'
                                ? `🛡️ Sent by ${m.senderName}`
                                : `@${m.username}`}{' '}
                              • {m.createdAt}
                            </span>
                            {m.isSolved && (
                              <CheckCheck className="h-3.5 w-3.5 text-emerald-400" />
                            )}
                            {isQuerySolver() && (
                              <button
                                type="button"
                                onClick={() => handleDeleteSingleMessage(m.id)}
                                title="Delete message"
                                className="rounded p-0.5 text-red-400 opacity-75 hover:bg-white/10 hover:opacity-100"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            )}
                          </div>

                          <div
                            className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-xs shadow ${
                              isMine
                                ? 'bg-gradient-to-r from-amber-400 to-yellow-500 font-semibold text-black'
                                : 'border border-white/10 bg-[#161822] text-white'
                            }`}
                          >
                            {m.mediaData && m.mediaType === 'image' && (
                              <img
                                src={m.mediaData}
                                alt="Attachment"
                                className="mb-2 max-h-60 rounded-xl object-contain"
                              />
                            )}
                            {m.mediaData && m.mediaType === 'video' && (
                              <video
                                src={m.mediaData}
                                controls
                                className="mb-2 max-h-60 rounded-xl"
                              />
                            )}
                            {m.mediaData && m.mediaType === 'file' && (
                              <a
                                href={m.mediaData}
                                download={m.mediaName || 'attachment'}
                                className={`mb-2 flex items-center gap-2 rounded-xl p-2 font-bold underline ${
                                  isMine ? 'bg-black/15 text-black' : 'bg-white/10 text-amber-300'
                                }`}
                              >
                                <FileText className="h-4 w-4 shrink-0" />
                                <span className="truncate">{m.mediaName || 'Download File'}</span>
                              </a>
                            )}
                            {m.text && <p className="whitespace-pre-wrap leading-relaxed">{m.text}</p>}
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={chatEndRef} />
                </div>

                {attachment && (
                  <div className="flex items-center justify-between border-t border-white/10 bg-[#111115] px-4 py-2 text-xs">
                    <span className="truncate font-bold text-emerald-300">
                      📎 Attached ({attachment.type}): {attachment.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => setAttachment(null)}
                      className="rounded p-1 text-red-400 hover:bg-white/10"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}

                {errMsg && (
                  <p className="bg-red-500/15 px-4 py-1.5 text-[11px] font-bold text-red-300">
                    {errMsg}
                  </p>
                )}

                {amIBlocked ? (
                  <div className="flex items-center justify-center gap-2 border-t border-red-500/30 bg-red-500/15 p-3.5 text-xs font-bold text-red-300">
                    <ShieldAlert className="h-4 w-4 shrink-0" />
                    <span>
                      You have been blocked from sending support doubts due to spamming.
                    </span>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSendMessage}
                    className="relative flex items-center gap-2 border-t border-white/10 bg-[#111115] p-3"
                  >
                    {showAttachMenu && (
                      <div className="absolute bottom-16 left-3 z-20 flex flex-col gap-1.5 rounded-2xl border border-amber-400/40 bg-[#0B0D17] p-2.5 text-xs shadow-2xl">
                        <label className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 font-bold text-amber-300 hover:bg-white/10">
                          <ImageIcon className="h-4 w-4" />
                          <span>Photo / Screenshot</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleFilePick(e, 'image')}
                            className="hidden"
                          />
                        </label>
                        <label className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 font-bold text-sky-300 hover:bg-white/10">
                          <Video className="h-4 w-4" />
                          <span>Video Clip</span>
                          <input
                            type="file"
                            accept="video/*"
                            onChange={(e) => handleFilePick(e, 'video')}
                            className="hidden"
                          />
                        </label>
                        <label className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 font-bold text-emerald-300 hover:bg-white/10">
                          <Paperclip className="h-4 w-4" />
                          <span>Document / PDF File</span>
                          <input
                            type="file"
                            accept=".pdf,.doc,.docx,.txt,application/pdf"
                            onChange={(e) => handleFilePick(e, 'file')}
                            className="hidden"
                          />
                        </label>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => setShowAttachMenu(!showAttachMenu)}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-amber-400/40 bg-amber-400/15 text-amber-300 hover:bg-amber-400 hover:text-black"
                    >
                      <Plus className="h-5 w-5" />
                    </button>

                    <input
                      type="text"
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                      placeholder={
                        isQuerySolver()
                          ? 'Type your direct message or reply...'
                          : 'Type your doubt or attach photo/video/file...'
                      }
                      className="flex-1 rounded-full border border-white/15 bg-[#070709] px-4 py-2.5 text-xs text-white outline-none focus:border-amber-400"
                    />

                    <button
                      type="submit"
                      disabled={sending}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-400 text-black shadow hover:bg-amber-300 active:scale-95"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
