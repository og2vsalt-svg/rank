import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

type Tile = {
  file: File;
  preview?: string;
  id: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  link?: string;
  error?: string;
  note: string;
};

export default function QuietMosaicDeskPage() {
  const { navigate } = useRouter();
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [sharedNote, setSharedNote] = useState('');
  const [accent, setAccent] = useState('#5AC8FA');
  const [busy, setBusy] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarn(total > 48_000_000 ? 'Large mosaic — may feel slower while mapping. No hard limits.' : null);
    const next: Tile[] = arr.map((file) => ({
      file,
      id: Math.random().toString(36).slice(2, 10),
      status: 'queued',
      note: '',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
    }));
    setTiles((p) => [...p, ...next]);
  }, []);

  const publish = async () => {
    if (!tiles.length || busy) return;
    setBusy(true);
    for (const tile of tiles) {
      if (tile.status === 'done') continue;
      setTiles((p) => p.map((t) => t.id === tile.id ? { ...t, status: 'uploading' } : t));
      try {
        const caption = [sharedNote.trim(), tile.note.trim()].filter(Boolean).join(' · ') || tile.file.name;
        const res = await publishLocalFile(tile.file, {
          caption,
          color: accent,
          cardTitle: tile.file.name,
          meta: { desk: 'quietmosaicdesk', sharedNote: sharedNote.trim() || null },
        });
        const link = res.ok && res.id ? shareUrls(res.id).app : undefined;
        setTiles((p) => p.map((t) =>
          t.id === tile.id
            ? { ...t, status: res.ok ? 'done' : 'error', link, error: res.error }
            : t
        ));
      } catch (e: any) {
        setTiles((p) => p.map((t) => t.id === tile.id ? { ...t, status: 'error', error: e.message } : t));
      }
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 22 }}
          className="glass rounded-[48px] p-8 md:p-12 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute -top-24 -left-24 w-72 h-72 bg-[#5AC8FA]/8 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -right-16 w-56 h-56 bg-[#5AC8FA]/6 rounded-full blur-3xl pointer-events-none" />

          <p className="text-[13px] font-medium tracking-wide mb-2" style={{ color: accent }}>Quiet Mosaic Desk</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3 text-white">Tiles settle softly.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8 max-w-2xl">
            Drop local files onto a quiet mosaic desk. They arrange as soft tiles you can reorder freely with gentle Apple-style springs on frosted glass. Shared mosaic note, per-tile notes, live image previews, cool teal accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Human-crafted animations. Different from the pure file vault.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('ring-2', 'ring-[#5AC8FA]/25'); }}
            onDragLeave={(e) => e.currentTarget.classList.remove('ring-2', 'ring-[#5AC8FA]/25')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('ring-2', 'ring-[#5AC8FA]/25');
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-3xl p-12 md:p-16 text-center mb-7 cursor-pointer hover:border-[#5AC8FA]/30 transition bg-black/20"
          >
            <p className="text-neutral-300 text-[15px]">Drop files to mosaic</p>
            <p className="text-neutral-500 text-sm mt-1">or click to choose</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>

          <textarea
            value={sharedNote}
            onChange={(e) => setSharedNote(e.target.value)}
            placeholder="Optional shared mosaic note"
            rows={2}
            className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 mb-5 focus:outline-none focus:border-[#5AC8FA]/40 transition resize-none"
          />

          <div className="flex items-center gap-3 mb-6">
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border-0" />
            <span className="text-[13px] text-neutral-500">Mosaic accent</span>
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-5">{warn}</p>}

          {tiles.length > 0 && (
            <Reorder.Group
              axis="y"
              values={tiles}
              onReorder={setTiles}
              className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6"
            >
              <AnimatePresence>
                {tiles.map((tile) => (
                  <Reorder.Item
                    key={tile.id}
                    value={tile}
                    className="glass rounded-2xl p-4 flex flex-col gap-3 border border-white/5 cursor-grab active:cursor-grabbing"
                    whileDrag={{ scale: 1.04, zIndex: 10, boxShadow: '0 20px 40px -12px rgba(0,0,0,0.6)' }}
                    transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                  >
                    <div className="flex items-start gap-3">
                      {tile.preview ? (
                        <img src={tile.preview} alt="" className="w-full aspect-square rounded-xl object-cover" />
                      ) : (
                        <div className="w-full aspect-square rounded-xl bg-white/5 grid place-items-center text-[11px] text-neutral-500">file</div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate text-white">{tile.file.name}</p>
                      <p className="text-xs text-neutral-500">{(tile.file.size / 1024 / 1024).toFixed(1)} MB · {tile.status}</p>
                      {tile.link && (
                        <button
                          onClick={() => navigate('share', tile.link!.split('/').pop() || '')}
                          className="text-xs text-cyan-400 truncate block mt-0.5 text-left"
                        >
                          {tile.link}
                        </button>
                      )}
                      {tile.error && <p className="text-xs text-red-400 mt-0.5">{tile.error}</p>}
                    </div>
                    <input
                      value={tile.note}
                      onChange={(e) => setTiles((p) => p.map((t) => t.id === tile.id ? { ...t, note: e.target.value } : t))}
                      placeholder="Note for this tile"
                      className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-white/20"
                    />
                    <button
                      onClick={() => setTiles((p) => p.filter((t) => t.id !== tile.id))}
                      className="text-xs text-neutral-500 hover:text-white self-end px-2"
                    >
                      remove
                    </button>
                  </Reorder.Item>
                ))}
              </AnimatePresence>
            </Reorder.Group>
          )}

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.008 }}
            onClick={publish}
            disabled={busy || !tiles.length}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {busy ? 'Settling mosaic…' : tiles.length ? `Publish ${tiles.length} tile${tiles.length === 1 ? '' : 's'}` : 'Drop a file first'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
