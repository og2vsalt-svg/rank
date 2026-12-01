import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { listPublicShares, fetchShare, shareUrls, type CloudMeta } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function SharePage() {
  const { shareId, navigate } = useRouter();
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [share, setShare] = useState<CloudMeta | null>(null);
  const [shareLoading, setShareLoading] = useState(false);
  const [passInput, setPassInput] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [passError, setPassError] = useState(false);

  useEffect(() => {
    listPublicShares(36).then(setShares).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!shareId) {
      setShare(null);
      setUnlocked(false);
      setPassInput('');
      setPassError(false);
      return;
    }
    setShareLoading(true);
    fetchShare(shareId).then((s) => {
      setShare(s);
      if (s && !s.lockPass) setUnlocked(true);
      else setUnlocked(false);
    }).finally(() => setShareLoading(false));
  }, [shareId]);

  const tryUnlock = () => {
    if (share?.lockPass && passInput === share.lockPass) {
      setUnlocked(true);
      setPassError(false);
    } else {
      setPassError(true);
    }
  };

  if (shareId) {
    if (shareLoading) {
      return (
        <div className="mesh min-h-screen grid place-items-center">
          <Navbar />
          <p className="text-neutral-500">opening share…</p>
        </div>
      );
    }
    if (!share) {
      return (
        <div className="mesh min-h-screen">
          <Navbar />
          <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto text-center">
            <div className="glass rounded-[42px] p-10">
              <p className="text-neutral-400">Share not found or expired.</p>
              <button onClick={() => navigate('share')} className="mt-4 text-sm text-[#0A84FF]">Back to recent</button>
            </div>
          </div>
        </div>
      );
    }
    if (share.lockPass && !unlocked) {
      return (
        <div className="mesh min-h-screen">
          <Navbar />
          <div className="pt-28 pb-24 px-5 max-w-md mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-[42px] p-10 text-center border border-white/5"
            >
              <p className="text-[13px] text-[#0A84FF] mb-2">Locked share</p>
              <h1 className="text-2xl font-semibold tracking-tight mb-4 text-white">{share.name || 'Private file'}</h1>
              <input
                type="password"
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && tryUnlock()}
                placeholder="Enter password"
                className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-[#0A84FF]/40"
              />
              {passError && <p className="text-sm text-red-400 mb-4">Incorrect password</p>}
              <button onClick={tryUnlock} className="w-full rounded-2xl py-3 bg-[#0A84FF] text-white font-medium">Unlock</button>
              <button onClick={() => navigate('share')} className="block mx-auto mt-4 text-sm text-neutral-500">Back</button>
            </motion.div>
          </div>
        </div>
      );
    }
    const isImage = share.type?.startsWith('image/');
    const fileUrl = share.fileUrl || share.url;
    return (
      <div className="mesh min-h-screen">
        <Navbar />
        <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 100, damping: 20 }}
            className="glass rounded-[42px] p-8 md:p-10 border border-white/5"
          >
            <p className="text-[13px] text-[#0A84FF] mb-2">Shared file</p>
            <h1 className="text-3xl font-semibold tracking-tight mb-2 text-white">{share.name || 'Untitled'}</h1>
            {share.caption && <p className="text-neutral-400 text-sm mb-4">{share.caption}</p>}
            <p className="text-xs text-neutral-500 mb-6">{(share.size / 1024 / 1024).toFixed(1)} MB · {share.author ? `by ${share.author}` : 'public'}</p>
            {isImage && fileUrl && (
              <img src={fileUrl} alt={share.name || ''} className="w-full rounded-3xl mb-6 max-h-96 object-contain bg-black/20" />
            )}
            <div className="flex gap-3 justify-center">
              <a
                href={fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 bg-[#0A84FF] text-white rounded-full text-sm font-medium"
              >
                Open / Download
              </a>
              <button
                onClick={() => navigator.clipboard.writeText(shareUrls(share.id).app)}
                className="px-6 py-3 glass rounded-full text-sm text-white"
              >
                Copy link
              </button>
            </div>
            <p className="text-xs text-neutral-500 text-center mt-4">Discord embeds ready on this link</p>
            <button onClick={() => navigate('share')} className="block mx-auto mt-6 text-sm text-neutral-500 hover:text-white">
              Back to recent
            </button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="mb-10 text-center"
        >
          <p className="text-[13px] text-[#0A84FF] tracking-wide mb-2">Recent shares</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white">Quiet arrivals.</h1>
          <p className="text-neutral-400 mt-2">All public shares with polished Discord embeds. Soft notes only.</p>
        </motion.div>

        {loading ? (
          <div className="text-center text-neutral-500 py-20">opening…</div>
        ) : shares.length === 0 ? (
          <div className="glass rounded-3xl p-12 text-center text-neutral-400">
            No shares yet. Drop a file in any desk.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence>
              {shares.map((s) => (
                <motion.button
                  key={s.id}
                  layout
                  initial={{ opacity: 0, y: 16, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 180, damping: 22 }}
                  onClick={() => navigate('share', s.id)}
                  className="glass rounded-3xl p-5 text-left border border-white/5 hover:border-white/15 transition"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className="w-10 h-10 rounded-2xl grid place-items-center text-xs font-medium text-white"
                      style={{ background: s.color || '#0A84FF' }}
                    >
                      {(s.name || 'F').slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate text-white">{s.name || 'Untitled'}</p>
                      <p className="text-xs text-neutral-500">{(s.size / 1024 / 1024).toFixed(1)} MB</p>
                    </div>
                  </div>
                  {s.caption && <p className="text-xs text-neutral-400 line-clamp-2">{s.caption}</p>}
                  <p className="text-[11px] text-neutral-600 mt-2">Discord-ready · {s.id.slice(0, 8)}</p>
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
