import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';
import Navbar from './Navbar';

interface Cloud {
  id: string;
  file: File;
  note: string;
  x: number;
  y: number;
  scale: number;
  hue: number;
  embed?: string;
}

export default function QuietNebulaPage() {
  const { navigate } = useRouter();
  const [clouds, setClouds] = useState<Cloud[]>([]);
  const [title, setTitle] = useState('quiet nebula');
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#BF5AF2');
  const [busy, setBusy] = useState(false);
  const [warns, setWarns] = useState<string[]>([]);
  const [err, setErr] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const addFiles = (list: FileList | File[]) => {
    const next: Cloud[] = Array.from(list).map((file, i) => ({
      id: Date.now().toString(36) + i + Math.random().toString(36).slice(2, 5),
      file,
      note: '',
      x: 15 + Math.random() * 70,
      y: 15 + Math.random() * 55,
      scale: 0.65 + Math.random() * 0.7,
      hue: Math.floor(Math.random() * 50) - 25,
    }));
    setClouds((c) => [...c, ...next].slice(0, 24));
  };

  const publish = async () => {
    if (!clouds.length) {
      setErr('drop at least one local file');
      return;
    }
    setBusy(true);
    setErr('');
    const newWarns: string[] = [];
    const updated = await Promise.all(
      clouds.map(async (cloud) => {
        if (cloud.embed) return cloud;
        const res = await publishLocalFile(cloud.file, {
          caption: cloud.note || caption || title,
          color: accent,
          cardTitle: `${title} — ${cloud.file.name}`,
          meta: { nebula: true, x: cloud.x, y: cloud.y, scale: cloud.scale },
        });
        if (res.ok && res.embed) {
          if (res.warn) newWarns.push(res.warn);
          return { ...cloud, embed: res.embed };
        }
        if (!res.ok) setErr(res.error || `failed on ${cloud.file.name}`);
        return cloud;
      })
    );
    setClouds(updated);
    setWarns(newWarns);
    setBusy(false);
    const made = updated.filter((c) => c.embed).map((c) => c.embed!);
    if (made[0]) {
      try { await navigator.clipboard.writeText(made.join('\n')); } catch {}
    }
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-20 px-6 max-w-3xl mx-auto">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="text-4xl md:text-5xl font-semibold tracking-tight text-center"
        >
          Quiet nebula.
        </motion.h1>
        <p className="text-neutral-400 text-center mt-2 mb-8 text-sm">
          Drop local files as soft glowing clouds. They drift with quiet springs. Per-cloud notes. Shared title and accent. Soft size warnings only.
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
            <span className="text-xs text-neutral-500">nebula accent</span>
          </div>
        </div>

        <div
          className="relative glass rounded-[2rem] min-h-[380px] border-dashed border-2 border-white/10 cursor-pointer overflow-hidden"
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
          }}
        >
          <input ref={fileRef} type="file" multiple hidden onChange={(e) => e.target.files && addFiles(e.target.files)} />
          {clouds.length === 0 && (
            <div className="absolute inset-0 grid place-items-center text-neutral-500 text-sm">drop files as nebula clouds</div>
          )}
          <AnimatePresence>
            {clouds.map((cloud) => (
              <motion.div
                key={cloud.id}
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: 0.85, scale: cloud.scale }}
                exit={{ opacity: 0 }}
                transition={{ type: 'spring', stiffness: 120, damping: 14 }}
                style={{
                  left: `${cloud.x}%`,
                  top: `${cloud.y}%`,
                  background: `radial-gradient(circle, ${accent}88 0%, transparent 70%)`,
                  filter: `hue-rotate(${cloud.hue}deg)`,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full blur-md pointer-events-none"
                title={cloud.file.name}
              />
            ))}
          </AnimatePresence>
        </div>

        <div className="mt-6 space-y-3">
          {clouds.map((cloud) => (
            <div key={cloud.id} className="glass rounded-2xl p-4 flex flex-col sm:flex-row gap-3 items-start">
              <div className="flex-1">
                <p className="text-sm font-medium">{cloud.file.name}</p>
                <p className="text-xs text-neutral-500">{(cloud.file.size / 1024 / 1024).toFixed(1)} MB</p>
                <input
                  value={cloud.note}
                  onChange={(e) => setClouds((c) => c.map((x) => (x.id === cloud.id ? { ...x, note: e.target.value } : x)))}
                  placeholder="quiet note for this cloud"
                  className="mt-2 w-full bg-white/5 rounded-lg px-3 py-1.5 text-xs outline-none"
                />
              </div>
              {cloud.embed && (
                <a href={cloud.embed} className="text-[#BF5AF2] text-xs break-all underline self-center">
                  {cloud.embed.slice(-12)}
                </a>
              )}
            </div>
          ))}
        </div>

        {clouds.length > 0 && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={publish}
            disabled={busy}
            className="mt-6 w-full py-3.5 bg-[#BF5AF2] text-white rounded-full text-sm font-medium"
          >
            {busy ? 'settling nebula…' : 'publish nebula'}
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
