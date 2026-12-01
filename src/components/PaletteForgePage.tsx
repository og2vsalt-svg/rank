import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

const PRESETS = [
  ['#0A84FF', '#AF52DE', '#FF9F0A', '#30D158', '#FF375F'],
  ['#1C1C1E', '#2C2C2E', '#3A3A3C', '#48484A', '#636366'],
  ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'],
];

export default function PaletteForgePage() {
  const { navigate } = useRouter();
  const [colors, setColors] = useState<string[]>(PRESETS[0]);
  const [name, setName] = useState('quiet palette');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ id: string; link: string; warn?: string } | null>(null);
  const [error, setError] = useState('');

  const updateColor = (i: number, hex: string) => {
    const next = [...colors];
    next[i] = hex;
    setColors(next);
  };

  const publish = async () => {
    if (busy) return;
    setBusy(true);
    setError('');
    const payload = {
      name: name.trim() || 'palette',
      colors,
      created: new Date().toISOString(),
      desk: 'paletteforge',
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const file = new File([blob], (name.trim() || 'palette') + '.json', { type: 'application/json' });
    const res = await publishLocalFile(file, {
      caption: name.trim() || 'Color palette',
      color: colors[0] || '#0A84FF',
      cardTitle: (name.trim() || 'palette') + '.json',
      meta: { desk: 'paletteforge', colors },
    });
    setBusy(false);
    if (res.ok && res.id) {
      const link = shareUrls(res.id).embed;
      setResult({ id: res.id, link, warn: res.warn || undefined });
      try { await navigator.clipboard.writeText(link); } catch {}
    } else {
      setError(res.error || 'could not publish');
    }
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 85, damping: 19 }}
          className="glass rounded-[36px] p-8 md:p-10"
        >
          <p className="text-[#0A84FF] text-sm tracking-wide mb-2">palette forge</p>
          <h1 className="text-3xl font-semibold tracking-tight text-white mb-3">Colors that travel.</h1>
          <p className="text-neutral-400 text-sm leading-relaxed mb-8">Shape a small palette. Publish it as a clean JSON file with a Discord embed. Soft notes only. No hard limits.</p>

          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Palette name"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 mb-6 focus:outline-none focus:border-[#0A84FF]/40"
          />

          <div className="flex gap-3 mb-6 flex-wrap">
            {colors.map((c, i) => (
              <label key={i} className="relative">
                <div className="w-14 h-14 rounded-2xl border border-white/10" style={{ background: c }} />
                <input
                  type="color"
                  value={c}
                  onChange={(e) => updateColor(i, e.target.value)}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </label>
            ))}
          </div>

          <div className="flex gap-2 mb-8">
            {PRESETS.map((p, idx) => (
              <button
                key={idx}
                onClick={() => setColors([...p])}
                className="text-xs px-3 py-1.5 rounded-full bg-white/5 text-neutral-400 hover:text-white"
              >
                preset {idx + 1}
              </button>
            ))}
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={publish}
            disabled={busy}
            className="w-full rounded-2xl py-3.5 text-sm font-medium text-white disabled:opacity-40"
            style={{ background: colors[0] || '#0A84FF' }}
          >
            {busy ? 'forging…' : 'publish palette & copy link'}
          </motion.button>

          <AnimatePresence>
            {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-red-400 mt-4 text-center">{error}</motion.p>}
            {result && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-6 glass rounded-2xl p-5">
                <p className="text-xs text-neutral-500 mb-2">discord embed ready — link copied</p>
                <p className="text-sm text-[#0A84FF] break-all mb-3">{result.link}</p>
                {result.warn && <p className="text-xs text-amber-300/70 mb-3">{result.warn}</p>}
                <button onClick={() => navigate('share', result.id)} className="text-xs text-white underline">view share</button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
