import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function HorizonPairPage() {
  const { navigate } = useRouter();
  const [left, setLeft] = useState<File | null>(null);
  const [right, setRight] = useState<File | null>(null);
  const [leftPreview, setLeftPreview] = useState<string | null>(null);
  const [rightPreview, setRightPreview] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ left?: { id: string; link: string; warn?: string }; right?: { id: string; link: string; warn?: string } } | null>(null);
  const [error, setError] = useState('');
  const leftRef = useRef<HTMLInputElement>(null);
  const rightRef = useRef<HTMLInputElement>(null);

  const choose = useCallback((side: 'left' | 'right', f: File) => {
    if (side === 'left') {
      setLeft(f);
      setLeftPreview(f.type.startsWith('image/') ? URL.createObjectURL(f) : null);
    } else {
      setRight(f);
      setRightPreview(f.type.startsWith('image/') ? URL.createObjectURL(f) : null);
    }
    setResults(null);
    setError('');
  }, []);

  const publish = async () => {
    if (!left || !right || busy) return;
    setBusy(true);
    setError('');
    try {
      const leftRes = await publishLocalFile(left, {
        caption: note.trim() || `pair left: ${left.name}`,
        color: accent,
        cardTitle: left.name,
        meta: { desk: 'horizonpair', role: 'left' },
      });
      const rightRes = await publishLocalFile(right, {
        caption: note.trim() || `pair right: ${right.name}`,
        color: accent,
        cardTitle: right.name,
        meta: { desk: 'horizonpair', role: 'right' },
      });
      if (leftRes.ok && leftRes.id && rightRes.ok && rightRes.id) {
        setResults({
          left: { id: leftRes.id, link: shareUrls(leftRes.id).embed, warn: leftRes.warn || undefined },
          right: { id: rightRes.id, link: shareUrls(rightRes.id).embed, warn: rightRes.warn || undefined },
        });
        const combined = `${shareUrls(leftRes.id).embed}\n${shareUrls(rightRes.id).embed}`;
        try { await navigator.clipboard.writeText(combined); } catch {}
      } else {
        setError(leftRes.error || rightRes.error || 'could not publish both');
      }
    } catch (e: any) {
      setError(e?.message || 'publish failed');
    }
    setBusy(false);
  };

  const sizeWarn = (f: File | null) => f && f.size > 40 * 1024 * 1024;

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 18 }}
          className="glass rounded-[36px] p-8 md:p-12"
        >
          <p className="text-[#0A84FF] text-sm tracking-wide mb-2">horizon pair</p>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-white mb-3">Two files, quietly compared.</h1>
          <p className="text-neutral-400 text-sm leading-relaxed mb-10">Drop a left and a right. Publish both as polished shares with Discord embeds. Soft size warnings only. No hard limits.</p>

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {/* Left */}
            <div
              onClick={() => leftRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); if (e.dataTransfer.files[0]) choose('left', e.dataTransfer.files[0]); }}
              className="border-2 border-dashed border-white/10 rounded-3xl p-8 text-center cursor-pointer hover:border-[#0A84FF]/40 transition bg-black/20"
            >
              <input ref={leftRef} type="file" className="hidden" onChange={(e) => e.target.files?.[0] && choose('left', e.target.files[0])} />
              {left ? (
                <div>
                  {leftPreview && <img src={leftPreview} alt="" className="mx-auto mb-3 w-full max-h-48 object-contain rounded-2xl" />}
                  <p className="text-white text-sm font-medium">{left.name}</p>
                  <p className="text-xs text-neutral-500 mt-1">{(left.size / 1024 / 1024).toFixed(1)} MB</p>
                  {sizeWarn(left) && <p className="text-xs text-amber-300/80 mt-2">large — may feel slow</p>}
                </div>
              ) : (
                <p className="text-neutral-300 text-sm">Left file</p>
              )}
            </div>

            {/* Right */}
            <div
              onClick={() => rightRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); if (e.dataTransfer.files[0]) choose('right', e.dataTransfer.files[0]); }}
              className="border-2 border-dashed border-white/10 rounded-3xl p-8 text-center cursor-pointer hover:border-[#0A84FF]/40 transition bg-black/20"
            >
              <input ref={rightRef} type="file" className="hidden" onChange={(e) => e.target.files?.[0] && choose('right', e.target.files[0])} />
              {right ? (
                <div>
                  {rightPreview && <img src={rightPreview} alt="" className="mx-auto mb-3 w-full max-h-48 object-contain rounded-2xl" />}
                  <p className="text-white text-sm font-medium">{right.name}</p>
                  <p className="text-xs text-neutral-500 mt-1">{(right.size / 1024 / 1024).toFixed(1)} MB</p>
                  {sizeWarn(right) && <p className="text-xs text-amber-300/80 mt-2">large — may feel slow</p>}
                </div>
              ) : (
                <p className="text-neutral-300 text-sm">Right file</p>
              )}
            </div>
          </div>

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional shared note for both embeds"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#0A84FF]/40 resize-none"
          />

          <div className="flex items-center gap-3 mb-8">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-8 h-8 rounded-full cursor-pointer border-0" />
            <span className="text-xs text-neutral-500">Shared accent</span>
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={publish}
            disabled={!left || !right || busy}
            className="w-full rounded-2xl py-3.5 text-sm font-medium text-white disabled:opacity-40"
            style={{ background: accent }}
          >
            {busy ? 'publishing pair…' : 'publish both & copy links'}
          </motion.button>

          <AnimatePresence>
            {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-red-400 mt-4 text-center">{error}</motion.p>}
            {results && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-8 glass rounded-2xl p-6 space-y-4">
                <p className="text-xs text-neutral-500">discord embeds ready — both links copied</p>
                {results.left && (
                  <div>
                    <p className="text-sm text-[#0A84FF] break-all">{results.left.link}</p>
                    {results.left.warn && <p className="text-xs text-amber-300/70 mt-1">{results.left.warn}</p>}
                  </div>
                )}
                {results.right && (
                  <div>
                    <p className="text-sm text-[#0A84FF] break-all">{results.right.link}</p>
                    {results.right.warn && <p className="text-xs text-amber-300/70 mt-1">{results.right.warn}</p>}
                  </div>
                )}
                <div className="flex gap-3 pt-2">
                  {results.left && <button onClick={() => navigate('share', results.left!.id)} className="text-xs text-white underline">view left</button>}
                  {results.right && <button onClick={() => navigate('share', results.right!.id)} className="text-xs text-white underline">view right</button>}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
