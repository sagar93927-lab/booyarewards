import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Image as ImageIcon,
  MessageSquare,
  Mic,
  Pause,
  Pin,
  Play,
  Send,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';

const INITIAL_POSTS = [
  {
    id: 1,
    author: 'Sagar Kumar',
    username: 'sagar_ff',
    role: 'developer',
    badge: 'DEVELOPER ⚡',
    verified: true,
    time: 'Just now',
    isPinned: true,
    content:
      '🔥 WELCOME TO BOOYAREWARDS OFFICIAL COMMUNITY! Yahan daily custom rooms, 6v6 Maha Tandav, aur UPI payout receipts ke official notices sabse pehle aayenge. Stay tuned & drop your reactions!',
    image: '/ff.png',
    audio: '',
    reactions: { '🔥': 84, '⚡': 52, '❤️': 39, '🚀': 61 },
  },
  {
    id: 2,
    author: 'BOOYA OFFICIAL STAFF',
    username: 'booya_team',
    role: 'team',
    badge: 'BOOYA TEAM 🛡️',
    verified: true,
    time: '2 hours ago',
    isPinned: false,
    content:
      '📢 NOTICE: Aaj shaam 8:00 PM wale Bermuda Survival Clash ka Room Password match start hone se theek 15 minute pehle Arena page par auto-unlock hoga. Slots 90% full hain, jaldi join karein!',
    image: '',
    audio: '',
    reactions: { '🔥': 41, '⚡': 28, '👏': 19 },
  },
];

function AudioVoiceBubble({ audioSrc }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  return (
    <div className="mt-3 flex items-center gap-3 rounded-2xl border border-amber-400/30 bg-[#070709] p-3 shadow-inner">
      <button
        type="button"
        onClick={togglePlay}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 text-black shadow-md transition active:scale-95"
      >
        {isPlaying ? <Pause className="h-5 w-5 fill-black" /> : <Play className="ml-0.5 h-5 w-5 fill-black" />}
      </button>

      <div className="flex-1">
        <div className="flex items-center justify-between text-[11px] font-bold">
          <span className="flex items-center gap-1 text-amber-300">
            <Volume2 className="h-3.5 w-3.5" />
            OFFICIAL VOICE NOTE
          </span>
          <span className="text-[10px] text-slate-400">Audio Update</span>
        </div>

        <div className="mt-1.5 flex h-2.5 items-center gap-1 overflow-hidden">
          {[40, 70, 30, 90, 60, 100, 45, 80, 55, 95, 35, 75, 50, 85, 65].map((h, i) => (
            <span
              key={i}
              className={`w-1 rounded-full transition-all duration-300 ${
                isPlaying ? 'bg-amber-400 animate-pulse' : 'bg-slate-600'
              }`}
              style={{ height: `${h}%` }}
            />
          ))}
        </div>

        <audio
          ref={audioRef}
          src={audioSrc}
          onEnded={() => setIsPlaying(false)}
          className="hidden"
        />
      </div>
    </div>
  );
}

export default function CommunityPage() {
  const currentUser = (() => {
    try {
      const raw = localStorage.getItem('booyarewards_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  const allottedTeamList = (() => {
    try {
      return JSON.parse(localStorage.getItem('booyarewards_team_roster') || '[]');
    } catch {
      return [];
    }
  })();

  const isDeveloper = () => {
    if (!currentUser) return false;
    const devUsernames = ['admin', 'sagar', 'sagar_ff', 'sagar kumar'];
    const devEmails = ['sagar93927@gmail.com', 'admin@booyarewards.in'];
    return (
      devUsernames.includes(currentUser.username?.toLowerCase()) ||
      devEmails.includes(currentUser.email?.toLowerCase())
    );
  };

  const isTeamMember = () => {
    if (!currentUser) return false;
    if (isDeveloper()) return true;
    return allottedTeamList.some(
      (email) => email.toLowerCase() === currentUser.email?.toLowerCase()
    );
  };

  const canPost = isTeamMember();

  // Load and sync posts globally from localStorage
  const [posts, setPosts] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('booyarewards_community_posts') || 'null');
      if (saved && Array.isArray(saved)) return saved;
      localStorage.setItem('booyarewards_community_posts', JSON.stringify(INITIAL_POSTS));
      return INITIAL_POSTS;
    } catch {
      return INITIAL_POSTS;
    }
  });

  const [postText, setPostText] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordDuration, setRecordDuration] = useState(0);
  const [voiceAudioData, setVoiceAudioData] = useState('');
  const mediaRecorderRef = useRef(null);
  const timerIntervalRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, []);

  const startVoiceRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      const audioChunks = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunks.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          setVoiceAudioData(reader.result);
        };
        reader.readAsDataURL(audioBlob);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordDuration(0);

      timerIntervalRef.current = setInterval(() => {
        setRecordDuration((prev) => prev + 1);
      }, 1000);
    } catch {
      alert('Microphone access allow karein!');
    }
  };

  const stopVoiceRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleCreatePost = (e) => {
    e.preventDefault();
    if (!postText.trim() && !imagePreview && !voiceAudioData) return;

    const newPost = {
      id: Date.now(),
      author: currentUser?.fullName || 'Official Staff',
      username: currentUser?.username || 'booya_staff',
      role: isDeveloper() ? 'developer' : 'team',
      badge: isDeveloper() ? 'DEVELOPER ⚡' : 'BOOYA TEAM 🛡️',
      verified: true,
      time: 'Just now',
      isPinned: false,
      content: postText,
      image: imagePreview,
      audio: voiceAudioData,
      reactions: { '🔥': 1, '⚡': 1, '❤️': 1 },
    };

    const updated = [newPost, ...posts];
    setPosts(updated);
    localStorage.setItem('booyarewards_community_posts', JSON.stringify(updated));
    setPostText('');
    setImagePreview('');
    setVoiceAudioData('');
  };

  // INSTANT & PERMANENT DELETE HANDLER
  const handleDeletePost = (postId) => {
    if (window.confirm('Kya aap is official message ko delete karna chahte hain?')) {
      const updated = posts.filter((p) => p.id !== postId);
      setPosts(updated);
      localStorage.setItem('booyarewards_community_posts', JSON.stringify(updated));
    }
  };

  const handleReact = (postId, emoji) => {
    const updated = posts.map((p) => {
      if (p.id === postId) {
        const currentCount = p.reactions[emoji] || 0;
        return {
          ...p,
          reactions: { ...p.reactions, [emoji]: currentCount + 1 },
        };
      }
      return p;
    });
    setPosts(updated);
    localStorage.setItem('booyarewards_community_posts', JSON.stringify(updated));
  };

  return (
    <div className="bg-arena-hud min-h-screen pb-24 pt-4 text-white sm:py-8">
      <div className="mx-auto max-w-4xl px-3.5 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-amber-500/30 bg-[#111115] p-4 shadow-xl sm:p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-400/50 bg-gradient-to-br from-amber-500/25 to-yellow-500/10 shadow-[0_0_20px_rgba(250,204,21,0.35)]">
                <MessageSquare className="h-6 w-6 text-amber-300" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-gaming text-xl text-white sm:text-2xl">
                    BOOYAREWARDS BROADCAST 📢
                  </h1>
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sky-500 text-black font-black text-xs">
                    ✓
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Official Telegram-style announcements • Text, Posters & Voice Notes
                </p>
              </div>
            </div>

            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold text-emerald-400">
              ● 48K+ SUBSCRIBERS
            </span>
          </div>
        </div>

        {canPost && (
          <form
            onSubmit={handleCreatePost}
            className="mt-5 rounded-2xl border border-amber-500/30 bg-[#0a0e1c] p-4 shadow-lg sm:p-5"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
              <Sparkles className="h-4 w-4" />
              <span>POST OFFICIAL ANNOUNCEMENT</span>
            </div>

            <textarea
              rows="3"
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
              placeholder="Type official notice..."
              className="mt-3 w-full rounded-xl border border-white/10 bg-[#070709] p-3 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400"
            />

            {imagePreview && (
              <div className="relative mt-2 inline-block">
                <img src={imagePreview} alt="Attachment" className="h-32 rounded-xl border border-white/10 object-cover" />
                <button
                  type="button"
                  onClick={() => setImagePreview('')}
                  className="absolute right-1 top-1 rounded-full bg-black/80 px-2 py-0.5 text-xs text-white"
                >
                  ✕
                </button>
              </div>
            )}

            {voiceAudioData && (
              <div className="mt-3 flex items-center justify-between rounded-xl border border-amber-400/40 bg-[#070709] p-3 text-xs text-amber-300">
                <span>Voice Note Ready ✓</span>
                <button type="button" onClick={() => setVoiceAudioData('')} className="text-red-400">
                  Discard
                </button>
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
              <div className="flex items-center gap-2">
                <label className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-slate-300 hover:text-white">
                  <ImageIcon className="h-4 w-4 text-amber-400" />
                  <span>Attach Poster</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>

                {!isRecording ? (
                  <button
                    type="button"
                    onClick={startVoiceRecording}
                    className="flex items-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-500/10 px-3 py-2 text-xs font-bold text-amber-300"
                  >
                    <Mic className="h-4 w-4 text-amber-400" />
                    <span>Record Voice</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopVoiceRecording}
                    className="flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/20 px-3 py-2 text-xs font-bold text-red-300 animate-pulse"
                  >
                    <Square className="h-3.5 w-3.5 fill-red-400 text-red-400" />
                    <span>Stop ({recordDuration}s)</span>
                  </button>
                )}
              </div>

              <button
                type="submit"
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 px-5 py-2.5 text-xs font-black text-black active:scale-95"
              >
                <Send className="h-3.5 w-3.5" />
                <span>BROADCAST POST</span>
              </button>
            </div>
          </form>
        )}

        <div className="mt-6 space-y-4">
          {posts.map((post) => (
            <div key={post.id} className="rounded-2xl border border-white/10 bg-[#0a0e1c] p-4 sm:p-5 shadow-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl font-gaming text-sm font-black border-2 border-amber-400 bg-amber-400/20 text-amber-300">
                    {post.author.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-white text-sm">{post.author}</span>
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-sky-500 text-[10px] font-black text-black">✓</span>
                      <span className="rounded bg-amber-400 px-1.5 py-0.5 text-[9px] font-black text-black">{post.badge}</span>
                    </div>
                    <p className="text-[10px] text-slate-400">@{post.username} • {post.time}</p>
                  </div>
                </div>

                {/* INSTANT DELETE BUTTON */}
                {(isDeveloper() || currentUser?.username === post.username || isTeamMember()) && (
                  <button
                    onClick={() => handleDeletePost(post.id)}
                    className="rounded-lg p-1 text-slate-500 hover:text-red-400 transition"
                    title="Delete message"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              {post.content && (
                <p className="mt-3.5 text-xs leading-relaxed text-slate-200 sm:text-sm whitespace-pre-wrap">
                  {post.content}
                </p>
              )}

              {post.image && (
                <div className="mt-3 overflow-hidden rounded-xl border border-white/10">
                  <img src={post.image} alt="Attachment" className="max-h-80 w-full object-cover" />
                </div>
              )}

              {post.audio && <AudioVoiceBubble audioSrc={post.audio} />}

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
                {['🔥', '⚡', '❤️', '🚀', '👏'].map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => handleReact(post.id, emoji)}
                    className="flex items-center gap-1.5 rounded-full border border-white/10 bg-[#070709] px-3 py-1 text-xs font-bold text-slate-300"
                  >
                    <span>{emoji}</span>
                    <span className="text-[10px] text-amber-300 font-mono">{post.reactions[emoji] || 0}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
