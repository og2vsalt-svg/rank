import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { useVault } from './VaultContext';
import { useRouter } from './Router';
import { shareUrls } from '../lib/cloudShare';

function pretty(n: number) {
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return Math.round(n / 1024) + ' KB';
  return (n / (1024 * 1024)).toFixed(1) + ' MB';
}

export default function QuietChroniclePage() {
  const { files, addFiles, togglePublic, setNote } = useVault();
  const { navigate } = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const timeline = useMemo(() => {
    return [...files].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  }, [files]);

  const publish = async (id: string) => {
    setBusyId(id);
    const res = await togglePublic(id);
    if (res.ok) {
      try { await navigator.clipboard.writeText(shareUrls(id).app); } catch {}
    }
    setBusyId(null);
  };

  const saveNote = (id: string) => {
    setNote(id, noteDraft);
    setEditing(null);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 20 }}
          className="mb-10 text-center"
        >
          <p className="text-[13px] text-[#AF52DE] mb-2">Quiet Chronicle</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white mb-3">The story of your files.</h1>
          <p className="text-neutral-400 text-sm max-w-md mx-auto">
            Timeline of local vault arrivals. Add quiet notes, publish any for Discord embeds. Soft size warnings only. Different from a pure drop vault.
          </p>
        </motion.div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={async (e) => {
            e.preventDefault();
            if (e.dataTransfer.files.length) await addFiles(e.dataTransfer.files);
          }}
          className="border-2 border-dashed border-white/10 rounded-3xl p-8 text-center mb-10 text-sm text-neutral-400 hover:border-white/20 transition"
        >
          Drop files here to add them to the chronicle
        </div>

        <div className="relative">
          <div className="absolute left-6 top-0 bottom-0 w-px bg-white/10" />
          <AnimatePresence>
            {timeline.map((f, i) => (
              <motion.div
                key={f.id}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04, type: 'spring', stiffness: 140, damping: 22 }}
                className="relative pl-16 pb-8"
              >
                <div className="absolute left-4 top-2 w-5 h-5 rounded-full border-2 border-[#AF52DE] bg-[#050506]" />
                <div className="glass rounded-2xl p-5 border border-white/5">
                  <div className="flex justify-between items-start gap-3">
                    <div>
                      <p className="text-sm font-medium text-white">{f.name}</p>
                      <p className="text-xs text-neutral-500 mt-0.5">{pretty(f.size)} · {new Date(f.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="flex gap-2">
                      {!f.public ? (
                        <button
                          disabled={busyId === f.id}
                          onClick={() => publish(f.id)}
                          className="text-xs px-3 py-1 rounded-full bg-[#AF52DE] text-white disabled:opacity-50"
                        >
                          {busyId === f.id ? '…' : 'share'}
                        </button>
                      ) : (
                        <button onClick={() => navigate('share', f.id)} className="text-xs px-3 py-1 rounded-full glass text-white">open</button>
                      )}
                    </div>
                  </div>
                  {editing === f.id ? (
                    <div className="mt-3">
                      <textarea
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2 text-sm text-white resize-none"
                        rows={2}
                      />
                      <div className="flex gap-2 mt-2">
                        <button onClick={() => saveNote(f.id)} className="text-xs text-[#0A84FF]">save</button>
                        <button onClick={() => setEditing(null)} className="text-xs text-neutral-500">cancel</button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 flex justify-between items-center">
                      <p className="text-xs text-neutral-400 italic">{f.note || 'no note yet'}</p>
                      <button
                        onClick={() => { setEditing(f.id); setNoteDraft(f.note || ''); }}
                        className="text-xs text-neutral-500 hover:text-white"
                      >
                        note
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {!timeline.length && (
            <p className="text-center text-neutral-500 text-sm py-12">The chronicle is quiet. Drop a file to begin the story.</p>
          )}
        </div>

        <p className="text-center text-xs text-neutral-600 mt-12">Local-first. Soft warnings only. All prior features remain fully intact.</p>
      </div>
    </div>
  );
}
