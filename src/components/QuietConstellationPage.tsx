import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile } from '../lib/cloudShare';
import { useRouter } from './Router';

interface Star {
  id: string;
  file: File;
  note: string;
  x: number;
  y: number;
  embed?: string;
}

export default function QuietConstellationPage() {
  const { navigate } = useRouter();
  const [stars, setStars] = useState<Star[]>([]);
  const [title, setTitle] = useState('quiet constellation');
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#64D2FF');
  const [busy, setBusy] = useState(false);
  const [warns, setWarns] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const addFiles = (list: FileList | File[]) => {
    const next: Star[] = Array.from(list).map((file, i) => ({
      id: Date.now().toString(36) + i,
      file,
      note: '',
      x: 20 + Math.random() * 60,
      y: 20 + Math.random() * 60,
    }));
    setStars((s) => [...s, ...next]);
  };

  const publish = async () => {
    if (!stars.length) return;
    setBusy(true);
    const newWarns: string[] = [];
    const updated = await Promise.all(
      stars.map(async (star) => {
        if (star.embed) return star;
        const res = await publishLocalFile(star.file, {
          caption: star.note || caption || title,
          color: accent,
          cardTitle: `${title} — ${star.file.name}`,
          meta: { constellation: true, x: star.x, y: star.y },
        });
        if (res.ok && res.embed) {
          if (res.warn) newWarns.push(res.warn);
          return { ...star, embed: res.embed };
        }
        return star;
      })
    );
    setStars(updated);
    setWarns(newWarns);
    setBusy(false);
  };

  return (
    <div className="min-h-screen bg-[#050506] text-white pt-20 px-6 pb-20">
      <div className="max-w-3xl mx-auto">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="text-4xl md:text-5xl font-semibold tracking-tight text-center"
        >
          Quiet constellation.
        </motion.h1>
        <p className="text-neutral-400 text-center mt-2 mb-8 text-sm">
          Scatter local files as quiet stars. Soft springs. Per-star notes. Shared title. Soft size warnings only.
        </p>

        <div className="glass rounded-[2rem] p-6 mb-6">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="shared title"
            className="w-full bg-white/5 rounded-xl px-4 py-3 text-sm mb-3"
          />
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="shared caption"
            className="w-full bg-white/5 rounded-xl px-4 py-3 text-sm mb-3 h-20 resize-none"
          />
          <div className="flex items-center gap-3">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-8 h-8 rounded-full" />
            <span className="text-xs text-neutral-500">accent</span>
          </div>
        </div>

        <div
          className="relative glass rounded-[2rem] min-h-[320px] border-dashed border-2 border-white/10 cursor-pointer overflow-hidden"
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
          }}
        >
          <input ref={fileRef} type="file" multiple hidden onChange={(e) => e.target.files && addFiles(e.target.files)} />
          {stars.length === 0 && (
            <div className="absolute inset-0 grid place-items-center text-neutral-500 text-sm">drop files as stars</div>
          )}
          <AnimatePresence>
            {stars.map((star) => (
              <motion.div
                key={star.id}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ type: 'spring', stiffness: 140, damping: 16 }}
                style={{ left: `${star.x}%`, top: `${star.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white shadow-[0_0_12px_rgba(100,210,255,0.6)]"
                title={star.file.name}
              />
            ))}
          </AnimatePresence>
        </div>

        <div className="mt-6 space-y-3">
          {stars.map((star) => (
            <div key={star.id} className="glass rounded-2xl p-4 flex flex-col sm:flex-row gap-3 items-start">
              <div className="flex-1">
                <p className="text-sm font-medium">{star.file.name}</p>
                <p className="text-xs text-neutral-500">{(star.file.size / 1024 / 1024).toFixed(1)} MB</p>
                <input
                  value={star.note}
                  onChange={(e) => setStars((s) => s.map((x) => (x.id === star.id ? { ...x, note: e.target.value } : x)))}
                  placeholder="quiet note for this star"
                  className="mt-2 w-full bg-white/5 rounded-lg px-3 py-1.5 text-xs"
                />
              </div>
              {star.embed && (
                <a href={star.embed} className="text-[#64D2FF] text-xs break-all underline self-center">
                  {star.embed.slice(-12)}
                </a>
              )}
            </div>
          ))}
        </div>

        {stars.length > 0 && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={publish}
            disabled={busy}
            className="mt-6 w-full py-3.5 bg-[#64D2FF] text-black rounded-full text-sm font-medium"
          >
            {busy ? 'settling stars…' : 'publish constellation'}
          </motion.button>
        )}

        {warns.length > 0 && (
          <div className="mt-4 text-amber-400 text-xs space-y-1">
            {warns.map((w, i) => <p key={i}>{w}</p>)}
          </div>
        )}

        <button onClick={() => navigate('home')} className="mt-10 block mx-auto text-sm text-neutral-500">
          ← home
        </button>
      </div>
    </div>
  );
}
