import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

const PRESETS = [
  ['#0A84FF', '#5AC8FA', '#BF5AF2', '#FF375F', '#FFD60A'],
  ['#30D158', '#64D2FF', '#FF9F0A', '#BF5AF2', '#FF375F'],
  ['#1C1C1E', '#2C2C2E', '#3A3A3C', '#636366', '#8E8E93'],
];

export default function LumenPalettePage() {
  const { navigate } = useRouter();
  const [colors, setColors] = useState<string[]>(PRESETS[0]);
  const [name, setName] = useState('quiet palette');
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done' | 'error'>('idle');
  const [link, setLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const setColor = useCallback((i: number, v: string) => {
    setColors((prev) => {
      const next = [...prev];
      next[i] = v;
      return next;
    });
  }, []);

  const publish = async () => {
    if (status === 'uploading') return;
    setStatus('uploading');
    setError(null);
    try {
      const payload = {
        name: name.trim() || 'quiet palette',
        colors,
        created: new Date().toISOString(),
        desk: 'lumenpalette',
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const file = new File([blob], `${name.trim() || 'palette'}.json`, { type: 'application/json' });
      const res = await publishLocalFile(file, {
        caption: name.trim() || 'Lumen palette',
        color: colors[0] || '#0A84FF',
        cardTitle: name.trim() || 'palette.json',
        meta: { desk: 'lumenpalette', swatches: colors.length },
      });
      if (res.ok && res.id) {
        setLink(shareUrls(res.id).app);
        setStatus('done');
      } else {
        setError(res.error || 'publish failed');
        setStatus('error');
      }
    } catch (e: any) {
      setError(e.message || 'failed');
      setStatus('error');
    }
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-lg mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 32, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 80, damping: 24 }}
          className="glass rounded-[40px] p-10 border border-white/5 backdrop-blur-2xl"
        >
          <p className="text-[13px] font-medium tracking-[0.2em] text-[#0A84FF] mb-3 uppercase">Lumen Palette</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-4 text-white leading-tight">Shape quiet color.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            A different desk. Craft a small palette, then seal it as a polished JSON share. Soft notes only. Discord embeds on every link. Apple-style springs.
          </p>

          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Palette name"
            className="w-full bg-black/20 border border-white/10 rounded-2xl px-5 py-3 text-[15px] text-white placeholder:text-neutral-500 mb-6 focus:outline-none focus:border-[#0A84FF]/40 transition"
          />

          <div className="grid grid-cols-5 gap-3 mb-8">
            {colors.map((c, i) => (
              <motion.label
                key={i}
                whileHover={{ scale: 1.08 }}
                className="relative aspect-square rounded-2xl overflow-hidden border border-white/10 cursor-pointer"
                style={{ background: c }}
              >
                <input
                  type="color"
                  value={c}
                  onChange={(e) => setColor(i, e.target.value)}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </motion.label>
            ))}
          </div>

          <div className="flex gap-2 mb-8">
            {PRESETS.map((p, i) => (
              <button
                key={i}
                onClick={() => setColors(p)}
                className="text-xs text-neutral-400 hover:text-white px-3 py-1 rounded-full border border-white/10"
              >
                preset {i + 1}
              </button>
            ))}
          </div>

          <motion.button
            whileTap={{ scale: 0.97 }}
            whileHover={{ scale: 1.01 }}
            onClick={publish}
            disabled={status === 'uploading'}
            className="w-full rounded-2xl py-4.5 text-[15.5px] font-medium text-white disabled:opacity-40 transition shadow-2xl bg-gradient-to-b from-[#0A84FF] to-[#5AC8FA]"
          >
            {status === 'uploading' ? 'Sealing…' : status === 'done' ? 'Sealed' : 'Seal palette'}
          </motion.button>

          <AnimatePresence>
            {link && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 100 }}
                className="mt-7 text-center"
              >
                <button
                  onClick={() => navigate('share', link.split('/').pop() || '')}
                  className="text-sm text-[#0A84FF] underline-offset-4 hover:underline"
                >
                  {link}
                </button>
                <p className="text-xs text-neutral-500 mt-2">Discord embeds ready</p>
              </motion.div>
            )}
            {error && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-5 text-sm text-red-400 text-center">{error}</motion.p>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
