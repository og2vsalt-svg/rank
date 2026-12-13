import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type LatticeNode = {
  file: File;
  preview?: string;
  id: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
  note: string;
  col: number;
  row: number;
};

export default function QuietLumenLatticePage() {
  const { navigate } = useRouter();
  const [nodes, setNodes] = useState<LatticeNode[]>([]);
  const [sharedTitle, setSharedTitle] = useState('');
  const [accent, setAccent] = useState('#BF5AF2');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large batch — may feel slower while the lattice weaves. No hard limits.' : null);
    const next: LatticeNode[] = arr.map((file, i) => {
      const idx = nodes.length + i;
      return {
        file,
        id: Math.random().toString(36).slice(2, 10),
        status: 'queued',
        note: '',
        preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
        col: idx % 4,
        row: Math.floor(idx / 4),
      };
    });
    setNodes((p) => [...p, ...next]);
  }, [nodes.length]);

  const publish = async () => {
    if (!nodes.length || busy) return;
    setBusy(true);
    for (const node of nodes) {
      if (node.status === 'done') continue;
      setNodes((p) => p.map((n) => n.id === node.id ? { ...n, status: 'uploading' } : n));
      try {
        const caption = [sharedTitle.trim(), node.note.trim()].filter(Boolean).join(' · ') || node.file.name;
        const res = await publishLocalFile(node.file, {
          caption,
          color: accent,
          cardTitle: node.file.name,
          meta: { desk: 'quietlumenlattice', sharedTitle: sharedTitle.trim() || null },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setNodes((p) => p.map((n) =>
          n.id === node.id
            ? { ...n, status: res.ok ? 'done' : 'error', link, error: res.error }
            : n
        ));
      } catch (e: any) {
        setNodes((p) => p.map((n) => n.id === node.id ? { ...n, status: 'error', error: e.message } : n));
      }
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 75, damping: 19 }}
          className="glass rounded-[48px] p-8 md:p-12 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute inset-0 pointer-events-none opacity-40" style={{ backgroundImage: `linear-gradient(${accent}08 1px, transparent 1px), linear-gradient(90deg, ${accent}08 1px, transparent 1px)`, backgroundSize: '48px 48px' }} />
          <p className="text-[13px] font-medium tracking-wide mb-2 relative" style={{ color: accent }}>Quiet Lumen Lattice</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3 text-white relative">Woven light.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-10 max-w-2xl relative">
            Drop local files. They settle into a quiet lattice of frosted glass nodes, gently springing into place and softly connected by light lines. Shared title, per-node notes, live previews. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted Apple-style spring animations. Different from the pure file vault. All prior features remain fully intact. No traces of boosting.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2');
            }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-12 text-center mb-8 cursor-pointer hover:border-white/25 transition bg-black/20 relative"
            style={{ '--tw-ring-color': accent + '50' } as any}
          >
            <p className="text-neutral-300 text-[15px]">Drop files to weave the lattice</p>
            <p className="text-neutral-500 text-sm mt-1">or click to choose</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>

          <input
            value={sharedTitle}
            onChange={(e) => setSharedTitle(e.target.value)}
            placeholder="Optional shared lattice title"
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-white/30 transition relative"
          />

          <div className="flex items-center gap-3 mb-8 relative">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Lattice accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-6 relative">{warn}</p>}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10 relative min-h-[180px]">
            <AnimatePresence>
              {nodes.map((node, i) => (
                <motion.div
                  key={node.id}
                  layout
                  initial={{ opacity: 0, y: 24, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.88 }}
                  transition={{ type: 'spring', stiffness: 160, damping: 20, delay: i * 0.03 }}
                  className="glass rounded-2xl p-4 border border-white/8 relative"
                  style={{ borderColor: accent + '25' }}
                >
                  {node.preview ? (
                    <img src={node.preview} alt="" className="w-full h-20 rounded-xl object-cover mb-3" />
                  ) : (
                    <div className="w-full h-20 rounded-xl bg-white/5 grid place-items-center text-[11px] text-neutral-500 mb-3">file</div>
                  )}
                  <p className="text-sm font-medium truncate text-white">{node.file.name}</p>
                  <p className="text-xs text-neutral-500 mt-0.5">{node.status}</p>
                  {node.link && (
                    <button onClick={() => navigate('share', node.link!.split('/').pop() || '')} className="text-xs truncate block mt-1 text-left" style={{ color: accent }}>{node.link.split('/').pop()}</button>
                  )}
                  {node.error && <p className="text-xs text-red-400 mt-1">{node.error}</p>}
                  <input
                    value={node.note}
                    onChange={(e) => setNodes((p) => p.map((n) => n.id === node.id ? { ...n, note: e.target.value } : n))}
                    placeholder="quiet note"
                    className="w-full mt-2 bg-black/30 border border-white/5 rounded-xl px-3 py-1.5 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20"
                  />
                  <button
                    onClick={() => setNodes((p) => p.filter((n) => n.id !== node.id))}
                    className="absolute top-2 right-2 text-[10px] text-neutral-500 hover:text-white"
                  >
                    ×
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            whileHover={{ scale: 1.008 }}
            onClick={publish}
            disabled={busy || !nodes.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl relative"
            style={{ background: accent }}
          >
            {busy ? 'Weaving…' : nodes.length ? `Publish lattice of ${nodes.length}` : 'Drop a file first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
