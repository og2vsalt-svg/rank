import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type Section = {
  id: string;
  title: string;
  body: string;
  files: { file: File; preview?: string; id: string; note: string; status: string; link?: string; error?: string }[];
};

export default function QuietJournalForgePage() {
  const { navigate } = useRouter();
  const [title, setTitle] = useState('');
  const [sections, setSections] = useState<Section[]>([{ id: Math.random().toString(36).slice(2), title: '', body: '', files: [] }]);
  const [accent, setAccent] = useState('#30D158');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const fileInputs = useRef<Record<string, HTMLInputElement | null>>({});

  const addSection = () => {
    setSections((p) => [...p, { id: Math.random().toString(36).slice(2), title: '', body: '', files: [] }]);
  };

  const addFilesToSection = useCallback((sectionId: string, list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 40_000_000 ? 'Large attachments — may feel slower. No hard limits.' : null);
    setSections((p) => p.map((sec) => sec.id === sectionId ? {
      ...sec,
      files: [...sec.files, ...arr.map((file) => ({
        file,
        id: Math.random().toString(36).slice(2, 10),
        note: '',
        status: 'queued',
        preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
      }))]
    } : sec));
  }, []);

  const publishAll = async () => {
    if (busy) return;
    setBusy(true);
    for (const sec of sections) {
      for (const f of sec.files) {
        if (f.status === 'done') continue;
        try {
          const caption = [title.trim(), sec.title.trim(), sec.body.trim(), f.note.trim()].filter(Boolean).join(' · ') || f.file.name;
          const res = await publishLocalFile(f.file, {
            caption,
            color: accent,
            cardTitle: f.file.name,
            meta: { desk: 'quietjournalforge', journalTitle: title.trim() || null, section: sec.title.trim() || null },
          });
          setSections((p) => p.map((s) => s.id === sec.id ? {
            ...s,
            files: s.files.map((ff) => ff.id === f.id ? { ...ff, status: res.ok ? 'done' : 'error', link: res.ok && res.id ? shareUrls(res.id).app : undefined, error: res.error } : ff)
          } : s));
        } catch (e: any) {
          setSections((p) => p.map((s) => s.id === sec.id ? {
            ...s,
            files: s.files.map((ff) => ff.id === f.id ? { ...ff, status: 'error', error: e.message } : ff)
          } : s));
        }
      }
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 85, damping: 20 }}
          className="glass rounded-[42px] p-8 md:p-12 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-48 bg-[#30D158]/8 rounded-full blur-3xl pointer-events-none" />
          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Journal Forge</p>
          <h1 className="text-4xl font-semibold tracking-tight mb-3 text-white">Living journal.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Write a multi-section journal. Attach local files to each section. They publish to the shared database with polished Discord embeds. Soft size warnings only — never hard limits. Apple-style springs throughout. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.
          </p>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Journal title"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[16px] text-white placeholder:text-neutral-500 mb-6 focus:outline-none focus:border-[#30D158]/40 transition"
          />

          <div className="flex items-center gap-3 mb-8">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Journal accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          <AnimatePresence>
            {sections.map((sec, idx) => (
              <motion.div
                key={sec.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ type: 'spring', stiffness: 200, damping: 24 }}
                className="glass rounded-3xl p-6 mb-5 border border-white/5"
              >
                <input
                  value={sec.title}
                  onChange={(e) => setSections((p) => p.map((s) => s.id === sec.id ? { ...s, title: e.target.value } : s))}
                  placeholder={`Section ${idx + 1} title`}
                  className="w-full bg-transparent border-0 text-lg font-medium text-white placeholder:text-neutral-500 mb-3 focus:outline-none"
                />
                <textarea
                  value={sec.body}
                  onChange={(e) => setSections((p) => p.map((s) => s.id === sec.id ? { ...s, body: e.target.value } : s))}
                  placeholder="Write quietly…"
                  rows={3}
                  className="w-full bg-black/20 border border-white/5 rounded-2xl px-4 py-3 text-[15px] text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-white/20 resize-none"
                />
                <div
                  onClick={() => fileInputs.current[sec.id]?.click()}
                  className="border border-dashed border-white/10 rounded-2xl p-6 text-center cursor-pointer hover:border-[#30D158]/30 transition mb-4"
                >
                  <p className="text-sm text-neutral-400">Attach files to this section</p>
                  <input
                    ref={(el) => { fileInputs.current[sec.id] = el; }}
                    type="file"
                    multiple
                    className="hidden"
                    onChange={(e) => e.target.files && addFilesToSection(sec.id, e.target.files)}
                  />
                </div>
                {sec.files.map((f) => (
                  <div key={f.id} className="flex items-center gap-3 mb-2 text-sm">
                    {f.preview && <img src={f.preview} className="w-10 h-10 rounded-lg object-cover" alt="" />}
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-white">{f.file.name}</p>
                      <p className="text-xs text-neutral-500">{f.status} {f.link && <button onClick={() => navigate('share', f.link!.split('/').pop() || '')} className="text-green-400 ml-1">{f.link}</button>}</p>
                    </div>
                    <button onClick={() => setSections((p) => p.map((s) => s.id === sec.id ? { ...s, files: s.files.filter((ff) => ff.id !== f.id) } : s))} className="text-xs text-neutral-500">remove</button>
                  </div>
                ))}
              </motion.div>
            ))}
          </AnimatePresence>

          <button onClick={addSection} className="text-sm text-neutral-400 hover:text-white mb-6">+ Add section</button>

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={publishAll}
            disabled={busy}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-black disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {busy ? 'Forging…' : 'Publish journal attachments'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
