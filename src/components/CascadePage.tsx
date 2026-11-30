import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVault } from './VaultContext';
import { useRouter } from './Router';

export default function CascadePage() {
  const { navigate } = useRouter();
  const { addFiles, files, togglePublic } = useVault();
  const [dragging, setDragging] = useState(false);
  const [warning, setWarning] = useState('');
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const onDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = Array.from(e.dataTransfer.files);
    if (!dropped.length) return;
    const large = dropped.filter(f => f.size > 40 * 1024 * 1024);
    setWarning(large.length ? `${large.length} large file(s) — may feel slow. No hard cap.` : '');
    setBusy(true);
    const res = await addFiles(dropped, 'cascade');
    setBusy(false);
    if (res.ok && res.ids) setSelected(res.ids);
    if (!res.ok) setWarning(res.error || 'could not add');
  }, [addFiles]);

  const onChoose = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files;
    if (!list?.length) return;
    const arr = Array.from(list);
    const large = arr.filter(f => f.size > 40 * 1024 * 1024);
    setWarning(large.length ? `${large.length} large file(s) — may feel slow. No hard cap.` : '');
    setBusy(true);
    const res = await addFiles(arr, 'cascade');
    setBusy(false);
    if (res.ok && res.ids) setSelected(res.ids);
  };

  const publishSelected = async () => {
    setBusy(true);
    for (const id of selected) {
      await togglePublic(id);
    }
    setBusy(false);
    setSelected([]);
    navigate('share');
  };

  const cascadeFiles = files.filter(f => f.folder === 'cascade').slice(0, 12);

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-3xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 100, damping: 20 }} className="space-y-8">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">Cascade</h1>
          <p className="text-neutral-400 mt-2 text-sm">Batch drop multiple local files. Soft warnings only. Publish all for polished Discord embeds.</p>
        </div>

        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`glass rounded-[2.5rem] p-16 text-center border-2 border-dashed cursor-pointer transition-all duration-500 ${dragging ? 'border-[#0A84FF] bg-white/8 scale-[1.01]' : 'border-white/10'}`}
        >
          <input ref={inputRef} type="file" multiple className="hidden" onChange={onChoose} />
          <motion.div animate={{ scale: dragging ? 1.05 : 1 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }}>
            <p className="text-neutral-200 text-base">{busy ? 'Cascading…' : 'Drop a cascade of files'}</p>
            <p className="text-neutral-500 text-xs mt-2">or click to choose many</p>
          </motion.div>
        </div>

        {warning && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-amber-400 text-sm text-center">{warning}</motion.p>
        )}

        <AnimatePresence>
          {selected.length > 0 && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
              <button
                onClick={publishSelected}
                disabled={busy}
                className="w-full py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-50"
              >
                {busy ? 'Publishing…' : `Publish ${selected.length} with embeds`}
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {cascadeFiles.length > 0 && (
          <div className="space-y-3">
            <p className="text-xs text-neutral-500 uppercase tracking-wider">In cascade</p>
            <div className="grid gap-2">
              {cascadeFiles.map((f, i) => (
                <motion.div
                  key={f.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04, type: 'spring', stiffness: 140, damping: 18 }}
                  className="glass rounded-2xl px-4 py-3 flex items-center justify-between text-sm"
                >
                  <div className="truncate flex-1">
                    <span className="text-white">{f.name}</span>
                    <span className="text-neutral-500 ml-2 text-xs">{(f.size / 1024 / 1024).toFixed(1)} MB</span>
                  </div>
                  <span className={`text-xs ${f.public ? 'text-[#0A84FF]' : 'text-neutral-500'}`}>{f.public ? 'live' : 'private'}</span>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
