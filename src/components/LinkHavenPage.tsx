import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile } from '../lib/cloudShare';

export default function LinkHavenPage() {
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ link?: string; error?: string } | null>(null);

  const isValid = url.trim().startsWith('http');

  const publish = useCallback(async () => {
    if (!isValid || busy) return;
    setBusy(true);
    setResult(null);
    try {
      const note = `External link\n${url.trim()}\n\n${caption.trim() || 'Shared quietly via rankvault'}`;
      const blob = new Blob([note], { type: 'text/plain' });
      const file = new File([blob], 'link.txt', { type: 'text/plain' });
      const res = await publishLocalFile(file, {
        caption: caption.trim() || 'a quiet external link',
        color: accent,
        cardTitle: title.trim() || 'Link Haven',
        meta: { desk: 'linkhaven', externalUrl: url.trim(), kind: 'external-link' },
      });
      setResult({ link: res.embed || (res.id ? `/s/${res.id}` : undefined), error: res.error });
    } catch (e: any) {
      setResult({ error: e.message || 'Could not publish' });
    }
    setBusy(false);
  }, [url, title, caption, accent, isValid, busy]);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="glass rounded-[36px] p-8 md:p-12 relative overflow-hidden"
        >
          <div
            className="absolute inset-0 opacity-25 pointer-events-none"
            style={{ background: `radial-gradient(ellipse at 30% 20%, ${accent}30, transparent 60%)` }}
          />
          <p className="text-[13px] font-medium tracking-wide mb-2 relative" style={{ color: accent }}>Link Haven</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 relative">Share any URL quietly.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8 relative">
            Paste an external link. Shape a title, caption, and accent. It settles into the database as a polished share with a professional Discord embed on every link. Soft notes only. Apple-style springs on frosted glass. Prior desks remain intact.
          </p>

          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://…"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-white/30 transition relative"
          />

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Embed title (optional)"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-white/30 transition relative"
          />

          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Quiet caption"
            rows={3}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-white/30 transition relative resize-none"
          />

          <div className="flex items-center gap-3 mb-6 relative">
            <label className="text-sm text-neutral-400">Accent</label>
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-10 h-10 rounded-full border border-white/10 cursor-pointer bg-transparent"
            />
            <span className="text-sm text-neutral-500">{accent}</span>
          </div>

          {/* Live Discord-style preview */}
          <div className="mb-8 relative border border-white/10 rounded-2xl p-4 bg-black/40">
            <p className="text-xs text-neutral-500 mb-2">Discord embed preview</p>
            <div className="border-l-4 pl-3" style={{ borderColor: accent }}>
              <p className="font-medium text-white text-sm">{title.trim() || 'Link Haven'}</p>
              <p className="text-neutral-400 text-xs mt-1 line-clamp-2">{caption.trim() || 'Shared quietly via rankvault'}</p>
              <p className="text-[#0A84FF] text-xs mt-2 truncate">{url.trim() || 'https://…'}</p>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={publish}
            disabled={!isValid || busy}
            className="w-full py-3.5 rounded-full text-sm font-medium text-white disabled:opacity-40 transition relative"
            style={{ background: accent }}
          >
            {busy ? 'settling…' : 'Publish link'}
          </motion.button>

          {result?.error && (
            <p className="mt-4 text-sm text-red-400 relative">{result.error}</p>
          )}
          {result?.link && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 relative"
            >
              <p className="text-sm text-neutral-400 mb-2">Share link (Discord-ready)</p>
              <a
                href={result.link}
                target="_blank"
                rel="noreferrer"
                className="block text-[#0A84FF] text-sm break-all hover:underline"
              >
                {result.link}
              </a>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
