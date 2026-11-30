import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { publishLocalFile } from '../lib/cloudShare';

export default function LumenForgePage() {
  const { navigate } = useRouter();
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState('');
  const [cardTitle, setCardTitle] = useState('');
  const [color, setColor] = useState('#0A84FF');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ id: string; embed: string; warn?: string | null } | null>(null);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) {
      setFile(f);
      if (!cardTitle) setCardTitle(f.name.replace(/\.[^.]+$/, ''));
    }
  }, [cardTitle]);

  const share = async () => {
    if (!file) return;
    setBusy(true);
    setError('');
    setResult(null);
    const res = await publishLocalFile(file, {
      caption: caption.trim() || undefined,
      cardTitle: cardTitle.trim() || undefined,
      color,
    });
    setBusy(false);
    if (!res.ok || !res.id || !res.embed) {
      setError(res.error || 'could not publish');
      return;
    }
    setResult({ id: res.id, embed: res.embed, warn: res.warn });
  };

  const previewTitle = cardTitle || file?.name || 'Shared file';
  const previewDesc = caption || 'Drop. Share. Done. Soft warnings only.';

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 120, damping: 22 }}
        className="space-y-8"
      >
        <div className="text-center">
          <p className="text-xs tracking-widest text-[#0A84FF] uppercase">lumen forge</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white mt-1">Forge the card.</h1>
          <p className="text-neutral-400 mt-2 text-sm">Craft polished Discord embeds with live preview. Soft size notes only. No hard limits.</p>
        </div>

        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`glass rounded-[2rem] p-12 text-center border-2 border-dashed cursor-pointer transition-colors ${dragging ? 'border-[#0A84FF] bg-white/8' : 'border-white/12'}`}
        >
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                setFile(f);
                if (!cardTitle) setCardTitle(f.name.replace(/\.[^.]+$/, ''));
              }
            }}
          />
          <p className="text-neutral-300 text-sm">{file ? file.name : 'Drop a file or click to choose'}</p>
          {file && <p className="text-xs text-neutral-500 mt-2">{(file.size / 1024 / 1024).toFixed(1)} MB</p>}
        </div>

        {file && file.size > 40 * 1024 * 1024 && (
          <p className="text-amber-400/90 text-xs text-center">Large file — may feel slow while uploading. No hard limit.</p>
        )}

        <div className="grid gap-3">
          <input
            value={cardTitle}
            onChange={(e) => setCardTitle(e.target.value)}
            placeholder="Card title"
            className="w-full glass rounded-2xl px-4 py-3 text-sm text-white outline-none placeholder:text-neutral-600"
          />
          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Caption for the Discord card"
            className="w-full glass rounded-2xl px-4 py-3 text-sm text-white outline-none placeholder:text-neutral-600"
          />
          <div className="flex items-center gap-3">
            <label className="text-xs text-neutral-500">Accent</label>
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-10 h-10 rounded-full border-0 cursor-pointer"
            />
            <span className="text-xs text-neutral-500">{color}</span>
          </div>
        </div>

        <div className="glass rounded-3xl p-5 space-y-3">
          <p className="text-xs text-neutral-500 uppercase tracking-wider">Live Discord preview</p>
          <div className="bg-[#2b2d31] rounded-xl p-4 text-left" style={{ borderLeft: `4px solid ${color}` }}>
            <p className="text-white font-medium text-sm">{previewTitle}</p>
            <p className="text-[#b9bbbe] text-xs mt-1">{previewDesc}</p>
            <p className="text-[#72767d] text-[11px] mt-2">rankvault</p>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          disabled={!file || busy}
          onClick={share}
          className="w-full py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-40"
        >
          {busy ? 'Forging…' : 'Forge share link'}
        </motion.button>

        <AnimatePresence>
          {error && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-sm text-center">{error}</motion.p>
          )}
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-3xl p-5 space-y-3"
            >
              <p className="text-xs text-neutral-500">Share link (Discord embeds ready)</p>
              <p className="text-sm text-white break-all font-medium">{result.embed}</p>
              {result.warn && <p className="text-xs text-amber-400">{result.warn}</p>}
              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => navigator.clipboard.writeText(result.embed)}
                  className="flex-1 py-2.5 glass rounded-full text-xs"
                >Copy</button>
                <button
                  onClick={() => navigate('share', result.id)}
                  className="flex-1 py-2.5 bg-white/10 rounded-full text-xs"
                >Open</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
