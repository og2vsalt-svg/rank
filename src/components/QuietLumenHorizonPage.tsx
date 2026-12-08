import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { publishLocalFile } from '../lib/cloudShare';
import { useRouter } from './Router';

interface HorizonItem {
  id: string;
  file: File;
  note: string;
  embed?: string;
}

export default function QuietLumenHorizonPage() {
  const { navigate } = useRouter();
  const [items, setItems] = useState<HorizonItem[]>([]);
  const [title, setTitle] = useState('quiet lumen horizon');
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [warns, setWarns] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const addFiles = (list: FileList | File[]) => {
    const next: HorizonItem[] = Array.from(list).map((file, i) => ({
      id: Date.now().toString(36) + i,
      file,
      note: '',
    }));
    setItems((s) => [...s, ...next]);
  };

  const remove = (id: string) => setItems((s) => s.filter((x) => x.id !== id));

  const move = (id: string, dir: -1 | 1) => {
    setItems((s) => {
      const i = s.findIndex((x) => x.id === id);
      if (i < 0) return s;
      const j = i + dir;
      if (j < 0 || j >= s.length) return s;
      const next = [...s];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  };

  const publish = async () => {
    if (!items.length) return;
    setBusy(true);
    const newWarns: string[] = [];
    const updated = await Promise.all(
      items.map(async (item, idx) => {
        if (item.embed) return item;
        const res = await publishLocalFile(item.file, {
          caption: item.note || caption || title,
          color: accent,
          cardTitle: `${title} — ${idx + 1}. ${item.file.name}`,
          meta: { horizon: true, order: idx },
        });
        if (res.ok && res.embed) {
          if (res.warn) newWarns.push(res.warn);
          return { ...item, embed: res.embed };
        }
        return item;
      })
    );
    setItems(updated);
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
          Quiet lumen horizon.
        </motion.h1>
        <p className="text-neutral-400 text-center mt-2 mb-8 text-sm">
          Arrange local files along a quiet horizon. Reorder with soft springs. Per-file notes. Shared title and accent. Soft size warnings only.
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
          className="glass rounded-[2rem] p-6 mb-6 border-dashed border-2 border-white/10 cursor-pointer text-center"
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
          }}
        >
          <input ref={fileRef} type="file" multiple hidden onChange={(e) => e.target.files && addFiles(e.target.files)} />
          <p className="text-neutral-500 text-sm">drop files along the horizon</p>
        </div>

        <div className="space-y-3">
          <AnimatePresence>
            {items.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                className="glass rounded-2xl p-4 flex flex-col sm:flex-row gap-3 items-start"
              >
                <div className="flex items-center gap-2 text-neutral-500 text-xs w-full sm:w-auto">
                  <button onClick={() => move(item.id, -1)} className="px-2 py-1 rounded-lg bg-white/5">↑</button>
                  <button onClick={() => move(item.id, 1)} className="px-2 py-1 rounded-lg bg-white/5">↓</button>
                  <span className="ml-1">{idx + 1}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{item.file.name}</p>
                  <p className="text-xs text-neutral-500">{(item.file.size / 1024 / 1024).toFixed(1)} MB</p>
                  <input
                    value={item.note}
                    onChange={(e) => setItems((s) => s.map((x) => (x.id === item.id ? { ...x, note: e.target.value } : x)))}
                    placeholder="quiet note for this horizon step"
                    className="mt-2 w-full bg-white/5 rounded-lg px-3 py-1.5 text-xs"
                  />
                </div>
                {item.embed && (
                  <a href={item.embed} className="text-[#5AC8FA] text-xs break-all underline self-center">
                    {item.embed.slice(-12)}
                  </a>
                )}
                <button onClick={() => remove(item.id)} className="text-neutral-500 text-xs self-center">remove</button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {items.length > 0 && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={publish}
            disabled={busy}
            className="mt-6 w-full py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium"
          >
            {busy ? 'settling horizon…' : 'publish horizon'}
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
