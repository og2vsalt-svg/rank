import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile } from '../lib/cloudShare';
import { useRouter } from './Router';
import Navbar from './Navbar';

interface Light {
  id: string;
  file: File;
  note: string;
  order: number;
  embed?: string;
}

export default function QuietDawnPathPage() {
  const { navigate } = useRouter();
  const [lights, setLights] = useState<Light[]>([]);
  const [title, setTitle] = useState('quiet dawn path');
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#FF9F0A');
  const [busy, setBusy] = useState(false);
  const [warns, setWarns] = useState<string[]>([]);
  const [err, setErr] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const addFiles = (list: FileList | File[]) => {
    const next: Light[] = Array.from(list).map((file, i) => ({
      id: Date.now().toString(36) + i + Math.random().toString(36).slice(2, 5),
      file,
      note: '',
      order: lights.length + i,
    }));
    setLights((l) => [...l, ...next].slice(0, 16));
  };

  const reorder = (from: number, to: number) => {
    setLights((l) => {
      const next = [...l];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next.map((item, idx) => ({ ...item, order: idx }));
    });
  };

  const publish = async () => {
    if (!lights.length) {
      setErr('drop at least one local file');
      return;
    }
    setBusy(true);
    setErr('');
    const newWarns: string[] = [];
    const updated = await Promise.all(
      lights.map(async (light) => {
        if (light.embed) return light;
        const res = await publishLocalFile(light.file, {
          caption: light.note || caption || title,
          color: accent,
          cardTitle: `${title} — ${light.file.name}`,
          meta: { dawnPath: true, order: light.order },
        });
        if (res.ok && res.embed) {
          if (res.warn) newWarns.push(res.warn);
          return { ...light, embed: res.embed };
        }
        if (!res.ok) setErr(res.error || `failed on ${light.file.name}`);
        return light;
      })
    );
    setLights(updated);
    setWarns(newWarns);
    setBusy(false);
    const made = updated.filter((l) => l.embed).map((l) => l.embed!);
    if (made[0]) {
      try { await navigator.clipboard.writeText(made.join('\n')); } catch {}
    }
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-20 px-6 max-w-2xl mx-auto">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="text-4xl md:text-5xl font-semibold tracking-tight text-center"
        >
          Quiet dawn path.
        </motion.h1>
        <p className="text-neutral-400 text-center mt-2 mb-8 text-sm">
          Arrange local files as sequential dawn lights along a soft path. Reorder with quiet springs. Per-light notes. Shared title and warm accent. Soft size warnings only.
        </p>

        <div className="glass rounded-[2rem] p-6 mb-6">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="shared title"
            className="w-full bg-white/5 rounded-xl px-4 py-3 text-sm mb-3 outline-none focus:ring-1 focus:ring-white/20"
          />
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="shared caption"
            className="w-full bg-white/5 rounded-xl px-4 py-3 text-sm mb-3 h-20 resize-none outline-none focus:ring-1 focus:ring-white/20"
          />
          <div className="flex items-center gap-3">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-8 h-8 rounded-full border border-white/10" />
            <span className="text-xs text-neutral-500">dawn accent</span>
          </div>
        </div>

        <div
          className="glass rounded-[2rem] min-h-[200px] border-dashed border-2 border-white/10 cursor-pointer p-6"
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
          }}
        >
          <input ref={fileRef} type="file" multiple hidden onChange={(e) => e.target.files && addFiles(e.target.files)} />
          {lights.length === 0 && (
            <div className="grid place-items-center text-neutral-500 text-sm h-32">drop files as dawn lights</div>
          )}
          <AnimatePresence>
            {lights.map((light, idx) => (
              <motion.div
                key={light.id}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ type: 'spring', stiffness: 120, damping: 16 }}
                className="flex items-center gap-4 py-3 border-b border-white/5 last:border-0"
              >
                <div className="w-3 h-3 rounded-full" style={{ background: accent }} />
                <div className="flex-1">
                  <p className="text-sm font-medium">{light.file.name}</p>
                  <p className="text-xs text-neutral-500">{(light.file.size / 1024 / 1024).toFixed(1)} MB</p>
                  <input
                    value={light.note}
                    onChange={(e) => setLights((ls) => ls.map((x) => (x.id === light.id ? { ...x, note: e.target.value } : x)))}
                    placeholder="quiet note for this light"
                    className="mt-1 w-full bg-white/5 rounded-lg px-3 py-1 text-xs outline-none"
                  />
                </div>
                <div className="flex gap-1">
                  {idx > 0 && (
                    <button onClick={(e) => { e.stopPropagation(); reorder(idx, idx - 1); }} className="text-xs text-neutral-500 hover:text-white px-2">↑</button>
                  )}
                  {idx < lights.length - 1 && (
                    <button onClick={(e) => { e.stopPropagation(); reorder(idx, idx + 1); }} className="text-xs text-neutral-500 hover:text-white px-2">↓</button>
                  )}
                </div>
                {light.embed && (
                  <a href={light.embed} className="text-[#FF9F0A] text-xs break-all underline">
                    {light.embed.slice(-10)}
                  </a>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {lights.length > 0 && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={publish}
            disabled={busy}
            className="mt-6 w-full py-3.5 bg-[#FF9F0A] text-black rounded-full text-sm font-medium"
          >
            {busy ? 'kindling path…' : 'publish dawn path'}
          </motion.button>
        )}

        {err && <p className="mt-4 text-red-400 text-xs">{err}</p>}
        {warns.length > 0 && (
          <div className="mt-4 text-amber-400 text-xs space-y-1">
            {warns.map((w, i) => <p key={i}>{w}</p>)}
          </div>
        )}

        <button onClick={() => navigate('home')} className="mt-10 block mx-auto text-sm text-neutral-500 hover:text-white transition">
          ← home
        </button>
      </div>
    </div>
  );
}
