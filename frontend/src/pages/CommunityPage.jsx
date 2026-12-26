import { useState, useEffect } from 'react';
import {
  Crown,
  FileText,
  Flame,
  Heart,
  Image as ImageIcon,
  Paperclip,
  Plus,
  Send,
  ShieldCheck,
  Trash2,
  Trophy,
  Video,
  X,
  Zap,
} from 'lucide-react';

const SB_URL = 'https://mpunhsycpsawxgznwnjh.supabase.co';
const SB_KEY = 'sb_publishable_xLAI-ML8s3YTs6VgI3tL9A_C6YOFHmc';
const SB_HEADERS = {
  apikey: SB_KEY,
  Authorization: `Bearer ${SB_KEY}`,
  'Content-Type': 'application/json',
  Prefer: 'return=representation',
};

export default function CommunityPage() {
  const currentUser = (() => {
    try {
      const raw = localStorage.getItem('booyarewards_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  const [myTeamRole, setMyTeamRole] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [postText, setPostText] = useState('');
  const [attachment, setAttachment] = useState(null);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [posting, setPosting] = useState(false);
  const [errMsg, setErrMsg] = useState('');

  const isMainDeveloper = () => {
    if (!currentUser) return false;
    const devUsernames = ['admin', 'sagar', 'sagar_ff', 'sagar kumar', 'ₜᵍʳgtk_모✓'];
    const devEmails = ['sagar93927@gmail.com', 'admin@booyarewards.in'];
    return (
      devUsernames.includes(currentUser.username?.toLowerCase()) ||
      devEmails.includes(currentUser.email?.toLowerCase())
    );
  };

  const canPostCommunity = () => isMainDeveloper() || Boolean(myTeamRole?.canManageCommunity);

  const fetchCommunityData = async () => {
    try {
      const [roleRes, postRes] = await Promise.all([
        fetch(`${SB_URL}/rest/v1/team_roles?select=*`, { headers: SB_HEADERS }),
        fetch(`${SB_URL}/rest/v1/community_posts?select=*&order=id.desc`, { headers: SB_HEADERS }),
      ]);

      if (roleRes.ok && currentUser) {
        const roles = await roleRes.json();
        if (Array.isArray(roles)) {
          const mine = roles.find(
            (m) => m.username?.toLowerCase() === currentUser.username?.toLowerCase()
          );
          setMyTeamRole(mine || null);
        }
      }

      if (postRes.ok) {
        const rows = await postRes.json();
        if (Array.isArray(rows)) setPosts(rows);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCommunityData();
  }, []);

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
          const maxW = 900;
          const scale = Math.min(1, maxW / img.width);
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          setAttachment({
            data: canvas.toDataURL('image/jpeg', 0.8),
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

  const handlePublishPost = async (e) => {
    e.preventDefault();
    if (!canPostCommunity()) return;
    if (!postText.trim() && !attachment) return;

    setPosting(true);
    setErrMsg('');

    const badgeLabel = isMainDeveloper()
      ? 'DEVELOPER ⚡'
      : `BOOYA TEAM • ${(myTeamRole?.roleTitle || 'COMMUNITY MANAGER').toUpperCase()}`;

    const newPost = {
      id: Date.now(),
      authorName: currentUser.fullName || currentUser.username,
      authorUsername: currentUser.username,
      authorDp: currentUser.dpPreview || '',
      authorBadge: badgeLabel,
      text: postText.trim(),
      mediaData: attachment?.data || '',
      mediaType: attachment?.type || '',
      mediaName: attachment?.name || '',
      reactions: { fire: 1, bolt: 0, heart: 0, trophy: 0 },
      createdAt: new Date().toLocaleString([], {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    try {
      const res = await fetch(`${SB_URL}/rest/v1/community_posts`, {
        method: 'POST',
        headers: SB_HEADERS,
        body: JSON.stringify(newPost),
      });
      if (!res.ok) {
        setErrMsg('Post publish nahi ho paya.');
      } else {
        setPosts((prev) => [newPost, ...prev]);
        setPostText('');
        setAttachment(null);
      }
    } catch {
      setErrMsg('Network error.');
    } finally {
      setPosting(false);
    }
  };

  const handleDeletePost = async (postId) => {
    if (!canPostCommunity()) return;
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    try {
      await fetch(`${SB_URL}/rest/v1/community_posts?id=eq.${postId}`, {
        method: 'DELETE',
        headers: SB_HEADERS,
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleReaction = async (post, key) => {
    const updatedReactions = {
      ...(post.reactions || { fire: 0, bolt: 0, heart: 0, trophy: 0 }),
      [key]: ((post.reactions || {})[key] || 0) + 1,
    };
    setPosts((prev) =>
      prev.map((p) => (p.id === post.id ? { ...p, reactions: updatedReactions } : p))
    );
    try {
      await fetch(`${SB_URL}/rest/v1/community_posts?id=eq.${post.id}`, {
        method: 'PATCH',
        headers: SB_HEADERS,
        body: JSON.stringify({ reactions: updatedReactions }),
      });
    } catch {
      // silent
    }
  };

  return (
    <div className="bg-arena-hud min-h-screen pb-28 pt-4 text-white sm:py-8">
      <div className="mx-auto max-w-4xl px-3.5 sm:px-6 lg:px-8 space-y-5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#111115] p-4 shadow-lg sm:p-6">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-0.5 text-[10px] font-black text-amber-300">
              <Crown className="h-3.5 w-3.5" /> OFFICIAL ANNOUNCEMENTS & UPDATES
            </div>
            <h1 className="font-gaming mt-1 text-2xl text-white sm:text-3xl">BOOYA COMMUNITY FEED</h1>
            <p className="text-[11px] text-slate-400">
              Live Tournament Notices, Room Updates & Winner Highlights
            </p>
          </div>
          {canPostCommunity() && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-[10px] font-black text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" /> COMMUNITY PUBLISHER ACCESS
            </span>
          )}
        </div>

        {/* WHATSAPP / INSTA STYLE COMPOSER BAR (For Developer & Allotted Community Manager) */}
        {canPostCommunity() && (
          <div className="rounded-2xl border border-amber-400/40 bg-[#111115] p-4 shadow-xl">
            <p className="mb-2.5 text-[11px] font-black text-amber-300">
              📢 PUBLISH OFFICIAL COMMUNITY POST (Photo, Video, PDF File, or Announcement)
            </p>

            {attachment && (
              <div className="mb-3 flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs">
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
              <p className="mb-2 rounded-lg bg-red-500/15 px-3 py-1.5 text-xs font-bold text-red-300">
                {errMsg}
              </p>
            )}

            <form onSubmit={handlePublishPost} className="relative flex items-center gap-2">
              {showAttachMenu && (
                <div className="absolute bottom-14 left-0 z-20 flex flex-col gap-1.5 rounded-2xl border border-amber-400/40 bg-[#0B0D17] p-2.5 text-xs shadow-2xl">
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 font-bold text-amber-300 hover:bg-white/10">
                    <ImageIcon className="h-4 w-4" />
                    <span>Photo / Poster</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFilePick(e, 'image')}
                      className="hidden"
                    />
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 font-bold text-sky-300 hover:bg-white/10">
                    <Video className="h-4 w-4" />
                    <span>Highlight Video</span>
                    <input
                      type="file"
                      accept="video/*"
                      onChange={(e) => handleFilePick(e, 'video')}
                      className="hidden"
                    />
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 font-bold text-emerald-300 hover:bg-white/10">
                    <Paperclip className="h-4 w-4" />
                    <span>Result PDF / Document</span>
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
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-amber-400/50 bg-amber-400/15 text-amber-300 hover:bg-amber-400 hover:text-black"
              >
                <Plus className="h-5 w-5" />
              </button>

              <input
                type="text"
                value={postText}
                onChange={(e) => setPostText(e.target.value)}
                placeholder="Write official community announcement or attach media via + ..."
                className="flex-1 rounded-full border border-white/15 bg-[#070709] px-4 py-3 text-xs text-white outline-none focus:border-amber-400"
              />

              <button
                type="submit"
                disabled={posting}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-400 text-black shadow hover:bg-amber-300 active:scale-95"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}

        {/* Posts Feed */}
        {loading ? (
          <div className="rounded-2xl border border-white/10 bg-[#111115] p-8 text-center text-xs text-slate-400">
            Loading community announcements...
          </div>
        ) : posts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-[#111115] p-10 text-center text-xs text-slate-400">
            Abhi koi community announcement post nahi hua hai.
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <div
                key={post.id}
                className="rounded-2xl border border-white/10 bg-[#111115] p-4 shadow-xl sm:p-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    {post.authorDp ? (
                      <img
                        src={post.authorDp}
                        alt={post.authorName}
                        className="h-11 w-11 rounded-full border-2 border-amber-400 object-cover"
                      />
                    ) : (
                      <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-amber-400 bg-amber-500/20 font-gaming text-sm text-amber-300">
                        {(post.authorName || 'B')[0].toUpperCase()}
                      </div>
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-black text-white">{post.authorName}</span>
                        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-sky-500 text-[9px] font-black text-black">
                          ✓
                        </span>
                        <span className="rounded bg-amber-400 px-2 py-0.5 text-[9px] font-black text-black">
                          {post.authorBadge}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        @{post.authorUsername} • {post.createdAt}
                      </p>
                    </div>
                  </div>

                  {canPostCommunity() && (
                    <button
                      type="button"
                      onClick={() => handleDeletePost(post.id)}
                      className="rounded-lg bg-red-500/15 p-2 text-red-400 hover:bg-red-500/30"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {post.text && (
                  <p className="mt-3.5 whitespace-pre-wrap text-xs leading-relaxed text-slate-100 sm:text-sm">
                    {post.text}
                  </p>
                )}

                {post.mediaData && post.mediaType === 'image' && (
                  <div className="mt-3.5 overflow-hidden rounded-xl border border-white/10">
                    <img
                      src={post.mediaData}
                      alt="Community Banner"
                      className="max-h-[460px] w-full object-cover"
                    />
                  </div>
                )}

                {post.mediaData && post.mediaType === 'video' && (
                  <div className="mt-3.5 overflow-hidden rounded-xl border border-white/10 bg-black">
                    <video src={post.mediaData} controls className="max-h-[460px] w-full" />
                  </div>
                )}

                {post.mediaData && post.mediaType === 'file' && (
                  <a
                    href={post.mediaData}
                    download={post.mediaName || 'BOOYA_Document'}
                    className="mt-3.5 flex items-center gap-2.5 rounded-xl border border-amber-400/40 bg-amber-500/10 p-3 text-xs font-bold text-amber-300 hover:bg-amber-500/20"
                  >
                    <FileText className="h-5 w-5 shrink-0" />
                    <span className="truncate">{post.mediaName || 'Download Attached Document'}</span>
                  </a>
                )}

                <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3">
                  {[
                    { key: 'fire', icon: Flame, color: 'text-amber-400' },
                    { key: 'bolt', icon: Zap, color: 'text-yellow-300' },
                    { key: 'heart', icon: Heart, color: 'text-rose-400' },
                    { key: 'trophy', icon: Trophy, color: 'text-emerald-400' },
                  ].map((r) => {
                    const Icon = r.icon;
                    const count = (post.reactions || {})[r.key] || 0;
                    return (
                      <button
                        key={r.key}
                        type="button"
                        onClick={() => handleReaction(post, r.key)}
                        className="flex items-center gap-1.5 rounded-full border border-white/10 bg-[#070709] px-3 py-1 text-xs font-bold text-slate-300 hover:border-amber-400/50"
                      >
                        <Icon className={`h-3.5 w-3.5 ${r.color}`} />
                        <span>{count}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
