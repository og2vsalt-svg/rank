import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { listPublicShares, type CloudMeta } from '../lib/cloudShare';

export default function LumenPlayerPage() {
  const { navigate } = useRouter();
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [current, setCurrent] = useState<CloudMeta | null>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const mediaRef = useRef<HTMLVideoElement | HTMLAudioElement | null>(null);

  useEffect(() => {
    listPublicShares(48).then((all) => {
      const media = all.filter((s) => s.type.startsWith('audio/') || s.type.startsWith('video/') || /\.(mp3|wav|ogg|m4a|mp4|webm|mov)$/i.test(s.name));
      setShares(media);
      if (media.length) setCurrent(media[0]);
    }).catch(() => {});
  }, []);

  const isVideo = current?.type.startsWith('video/') || /\.(mp4|webm|mov)$/i.test(current?.name || '');

  useEffect(() => {
    const el = mediaRef.current;
    if (!el) return;
    const onTime = () => setProgress(el.currentTime / (el.duration || 1));
    const onEnd = () => setPlaying(false);
    el.addEventListener('timeupdate', onTime);
    el.addEventListener('ended', onEnd);
    return () => {
      el.removeEventListener('timeupdate', onTime);
      el.removeEventListener('ended', onEnd);
    };
  }, [current]);

  const toggle = () => {
    const el = mediaRef.current;
    if (!el) return;
    if (playing) el.pause();
    else el.play().catch(() => {});
    setPlaying(!playing);
  };

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = mediaRef.current;
    if (!el) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    el.currentTime = ratio * (el.duration || 0);
  };

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-3xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 100, damping: 22 }}
        className="space-y-10"
      >
        <div className="text-center">
          <p className="text-xs tracking-widest text-[#0A84FF] uppercase">lumen player</p>
          <h1 className="text-5xl font-semibold tracking-tight text-white mt-1 leading-none">Quiet media haven.</h1>
          <p className="text-neutral-400 mt-3 text-sm max-w-md mx-auto">Play public audio and video shares with soft springs. No hard limits. Every link already carries polished Discord embeds.</p>
        </div>

        {current && (
          <motion.div
            layout
            className="glass rounded-[2.5rem] p-8 space-y-6"
          >
            {isVideo ? (
              <video
                ref={mediaRef as any}
                src={current.fileUrl || current.url}
                className="w-full rounded-3xl bg-black/40 aspect-video object-contain"
                playsInline
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
              />
            ) : (
              <audio
                ref={mediaRef as any}
                src={current.fileUrl || current.url}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
              />
            )}
            <div>
              <p className="text-lg font-medium text-white truncate">{current.name}</p>
              <p className="text-xs text-neutral-500 mt-1">{current.caption || 'shared quietly'}</p>
            </div>
            <div
              onClick={seek}
              className="h-1.5 bg-white/10 rounded-full cursor-pointer overflow-hidden"
            >
              <motion.div
                className="h-full bg-[#0A84FF] rounded-full"
                style={{ width: `${progress * 100}%` }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              />
            </div>
            <div className="flex items-center justify-center gap-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={toggle}
                className="w-14 h-14 rounded-full bg-[#0A84FF] text-white flex items-center justify-center text-xl"
              >
                {playing ? '⏸' : '▶'}
              </motion.button>
            </div>
          </motion.div>
        )}

        {shares.length > 0 && (
          <div>
            <p className="text-xs tracking-widest text-neutral-500 uppercase mb-4">Available media</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {shares.map((s) => (
                <motion.button
                  key={s.id}
                  whileHover={{ y: -2 }}
                  onClick={() => { setCurrent(s); setPlaying(false); }}
                  className={`glass rounded-2xl p-4 text-left ${current?.id === s.id ? 'ring-1 ring-[#0A84FF]' : ''}`}
                >
                  <p className="text-sm text-white truncate">{s.name}</p>
                  <p className="text-xs text-neutral-500 mt-1">{(s.size / 1024 / 1024).toFixed(1)} MB</p>
                </motion.button>
              ))}
            </div>
          </div>
        )}

        {!shares.length && (
          <p className="text-center text-neutral-500 text-sm">No public media shares yet. Drop some in Quiet Core or the vault.</p>
        )}
      </motion.div>
    </div>
  );
}
