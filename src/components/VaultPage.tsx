import { useState, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { useVault } from './VaultContext';
import { useRouter } from './Router';

export default function VaultPage() {
  const { navigate } = useRouter();
  const { addFiles, files, togglePublic } = useVault();
  const [dragging, setDragging] = useState(false);
  const [warning, setWarning] = useState('');
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const onDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = Array.from(e.dataTransfer.files);
    if (!dropped.length) return;
    const large = dropped.filter(f => f.size > 40 * 1024 * 1024);
    setWarning(large.length ? `${large.length} large file(s) — may feel slow. No hard cap.` : '');
    setBusy(true);
    const res = await addFiles(dropped);
    setBusy(false);
    if (!res.ok) setWarning(res.error || 'could not add');
  }, [addFiles]);

  const onChoose = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files;
    if (!list?.length) return;
    const arr = Array.from(list);
    const large = arr.filter(f => f.size > 40 * 1024 * 1024);
    setWarning(large.length ? `${large.length} large file(s) — may feel slow. No hard cap.` : '');
    setBusy(true);
    await addFiles(arr);
    setBusy(false);
  };

  const publish = async (id: string) => {
    setBusy(true);
    const res = await togglePublic(id);
    setBusy(false);
    if (res.ok) navigate('share', id);
    else setWarning(res.error || 'publish failed');
  };

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-2xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Vault</h1>
          <p className="text-neutral-400 mt-1 text-sm">Your private files. Soft size warnings only. Publish when ready.</p>
        </div>

        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`glass rounded-[2rem] p-12 text-center border-2 border-dashed cursor-pointer transition ${dragging ? 'border-[#0A84FF] bg-white/5' : 'border-white/10'}`}
        >
          <input ref={inputRef} type="file" multiple className="hidden" onChange={onChoose} />
          <p className="text-neutral-300 text-sm">{busy ? 'Adding…' : 'Drag files here or click to choose'}</p>
        </div>

        {warning && <p className="text-amber-400 text-sm text-center">{warning}</p>}

        {files.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs text-neutral-500 uppercase tracking-wider">Recent in vault</p>
            {files.slice(0, 8).map((f) => (
              <div key={f.id} className="glass rounded-2xl px-4 py-3 flex items-center justify-between text-sm">
                <div className="truncate flex-1">
                  <span className="text-white">{f.name}</span>
                  <span className="text-neutral-500 ml-2 text-xs">{(f.size / 1024 / 1024).toFixed(1)} MB</span>
                </div>
                <button
                  onClick={() => publish(f.id)}
                  disabled={busy || f.public}
                  className="ml-3 text-xs px-3 py-1.5 rounded-full bg-[#0A84FF]/20 text-[#0A84FF] disabled:opacity-40"
                >
                  {f.public ? 'live' : 'publish'}
                </button>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
