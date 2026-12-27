import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';

type Entry = {
  id: string;
  title: string;
  body: string;
  updated: number;
  shared?: string;
};

const KEY = 'rankvault-silk-journal';

export default function SilkJournalPage() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) setEntries(JSON.parse(saved));
    } catch {}
  }, []);

  const write = useCallback((next: Entry[]) => {
    setEntries(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  }, []);

  const commit = () => {
    const t = title.trim() || 'Untitled';
    const now = Date.now();
    if (activeId) {
      write(entries.map(e => e.id === activeId ? { ...e, title: t, body, updated: now } : e));
    } else {
      const id = Math.random().toString(36).slice(2, 10);
      write([{ id, title: t, body, updated: now }, ...entries]);
      setActiveId(id);
    }
    setMsg('Kept locally');
    setTimeout(() => setMsg(null), 1200);
  };

  const open = (e: Entry) => {
    setActiveId(e.id);
    setTitle(e.title);
    setBody(e.body);
  };

  const fresh = () => {
    setActiveId(null);
    setTitle('');
    setBody('');
  };

  const drop = (id: string) => {
    write(entries.filter(e => e.id !== id));
    if (activeId === id) fresh();
  };

  const share = async (entry: Entry) => {
    if (busy) return;
    setBusy(true);
    try {
      const md = `# ${entry.title}\n\n${entry.body}\n\n_silk journal_`;
      const file = new File([md], `${entry.title.replace(/\W+/g, '-').slice(0, 48) || 'entry'}.md`, { type: 'text/markdown' });
      const res = await publishLocalFile(file, {
        caption: entry.title,
        color: '#AF52DE',
        cardTitle: entry.title,
        meta: { desk: 'silkjournal', entry: entry.id },
      });
      if (res.ok && res.id) {
        const url = shareUrls(res.id).app;
        write(entries.map(e => e.id === entry.id ? { ...e, shared: url } : e));
        setMsg('Shared · Discord embed ready');
      } else {
        setMsg(res.error || 'Share paused');
      }
    } catch (err: any) {
      setMsg(err.message || 'Could not share');
    }
    setBusy(false);
    setTimeout(() => setMsg(null), 2000);
  };

  const current = entries.find(e => e.id === activeId);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 88, damping: 20 }}
          className="glass rounded-[40px] p-6 md:p-10 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-[#AF52DE]/8 rounded-full blur-3xl pointer-events-none" />
          <div className="flex items-start justify-between gap-4 mb-8">
            <div>
              <p className="text-[13px] font-medium tracking-wide text-[#AF52DE] mb-1">SilkJournal</p>
              <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-white">Quiet pages.</h1>
              <p className="text-neutral-400 text-[15px] mt-2 max-w-md leading-relaxed">
                A private notebook that lives in your browser. Write freely. Publish any entry as a polished, Discord-ready share when you want it seen. Soft notes only. No hard limits.
              </p>
            </div>
            <button onClick={fresh} className="shrink-0 text-sm px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 text-white transition">
              New page
            </button>
          </div>

          <div className="grid md:grid-cols-[220px_1fr] gap-8">
            <div className="space-y-1.5 max-h-[480px] overflow-y-auto">
              <AnimatePresence mode="popLayout">
                {entries.map(e => (
                  <motion.div
                    key={e.id}
                    layout
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    className={`group rounded-2xl px-3 py-2.5 cursor-pointer transition ${
                      e.id === activeId ? 'bg-white/10' : 'hover:bg-white/5'
                    }`}
                    onClick={() => open(e)}
                  >
                    <div className="text-sm text-white truncate">{e.title}</div>
                    <div className="text-[11px] text-neutral-500 flex items-center gap-2">
                      {new Date(e.updated).toLocaleDateString()}
                      {e.shared && <span className="text-[#AF52DE]">· shared</span>}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              {entries.length === 0 && <p className="text-sm text-neutral-500 px-2 py-6">Empty. Begin a page.</p>}
            </div>

            <div className="space-y-4">
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Page title"
                className="w-full bg-transparent text-2xl font-medium text-white placeholder:text-neutral-600 outline-none"
              />
              <textarea
                value={body}
                onChange={e => setBody(e.target.value)}
                placeholder="Write the page…"
                rows={16}
                className="w-full bg-black/25 rounded-3xl p-5 text-[15.5px] leading-relaxed text-neutral-200 placeholder:text-neutral-600 outline-none resize-none"
              />
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={commit}
                  className="px-5 py-2.5 rounded-full bg-[#AF52DE] text-white text-sm font-medium"
                >
                  Keep
                </motion.button>
                {current && (
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={() => share(current)}
                    disabled={busy}
                    className="px-5 py-2.5 rounded-full bg-white/10 text-white text-sm disabled:opacity-40"
                  >
                    {busy ? 'Sharing…' : 'Share page'}
                  </motion.button>
                )}
                {current?.shared && (
                  <button
                    onClick={() => navigator.clipboard.writeText(current.shared!)}
                    className="text-sm text-[#64D2FF]"
                  >
                    Copy link
                  </button>
                )}
                {current && (
                  <button onClick={() => drop(current.id)} className="ml-auto text-sm text-neutral-500 hover:text-red-400">
                    Remove
                  </button>
                )}
              </div>
              {msg && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-neutral-400">
                  {msg}
                </motion.p>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
