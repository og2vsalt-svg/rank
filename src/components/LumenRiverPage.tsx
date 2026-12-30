import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVault } from './VaultContext';
import { useRouter } from './Router';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls, listPublicShares, type CloudMeta } from '../lib/cloudShare';

export default function LumenRiverPage() {
  const { addFiles } = useVault();
  const { navigate } = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [links, setLinks] = useState<{name: string; url: string}[]>([]);
  const [warning, setWarning] = useState('');
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [recent, setRecent] = useState<CloudMeta[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listPublicShares(16).then((rows) => {
      setRecent(rows);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleFiles = (list: FileList | null) => {
    if (!list) return;
    const arr = Array.from(list);
    setFiles(arr);
    const total = arr.reduce((s, f) => s + f.size, 0);
    setWarning(total > 50 * 1024 * 1024 ? 'Chunky river batch. Sending may feel slow — never refused.' : '');
  };

  const process = async () => {
    if (!files.length) return;
    setBusy(true);
    setLinks([]);
    const newLinks: {name: string; url: string}[] = [];
    try {
      await addFiles(files, 'lumenriver');
      for (const f of files.slice(0, 6)) {
        const res = await publishLocalFile(f, { caption: caption || f.name, author: 'lumen river', color: accent });
        if (res.ok && res.id) {
          const u = shareUrls(res.id);
          newLinks.push({ name: f.name, url: u.embed });
        }
      }
      setLinks(newLinks);
      if (newLinks[0]) try { await navigator.clipboard.writeText(newLinks[0].url); } catch {}
      // refresh recent
      listPublicShares(16).then(setRecent).catch(() => {});
    } catch (e: any) {
      setWarning(e?.message || 'issue');
    }
    setBusy(false);
  };

  return (
    <div className="mesh min-h-screen overflow-hidden">
      <Navbar />
      <div className="pt-28 pb-20 px-5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl mx-auto text-center mb-10"
        >
          <p className="text-[#0a84ff] text-sm font-medium mb-3 tracking-wide">lumen river</p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white mb-4">flowing river of light.</h1>
          <p className="text-neutral-400 text-lg">Recent shares drift in a horizontal river. Drop local files into the living center. Soft size warnings only. Discord embeds on every link.</p>
        </motion.div>

        {/* Central drop zone */}
        <div className="max-w-xl mx-auto mb-12">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); handleFiles(e.dataTransfer.files); }}
            className="glass rounded-[2rem] p-8 text-center apple-card cursor-pointer relative overflow-hidden"
            onClick={() => fileRef.current?.click()}
          >
            <input ref={fileRef} type="file" multiple className="hidden" onChange={(e) => handleFiles(e.target.files)} />
            <motion.div
              animate={{ scale: files.length ? 1.05 : 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
              className="text-5xl mb-3 opacity-70"
            >
              🌊
            </motion.div>
            <p className="text-white font-medium">Drop into the river</p>
            <p className="text-sm text-neutral-500 mt-1">Files join the flow with staggered spring lifts</p>
            {files.length > 0 && <p className="mt-3 text-sm text-[#0a84ff]">{files.length} selected</p>}
          </div>

          <div className="mt-4 flex gap-3">
            <input
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="shared caption (optional)"
              className="flex-1 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm outline-none focus:border-[#0a84ff]/50"
            />
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-12 h-12 rounded-2xl border border-white/10 bg-transparent cursor-pointer"
              title="living accent"
            />
          </div>

          {warning && <p className="text-amber-300 text-sm mt-3 text-center">{warning}</p>}

          <div className="flex justify-center gap-3 mt-5">
            <button
              onClick={process}
              disabled={!files.length || busy}
              className="px-6 py-3 rounded-full bg-white text-black font-medium disabled:opacity-40 active:scale-95 transition"
            >
              {busy ? 'sending…' : 'release into river'}
            </button>
            <button onClick={() => navigate('vault')} className="px-6 py-3 rounded-full glass">vault</button>
          </div>

          <AnimatePresence>
            {links.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 space-y-3"
              >
                {links.map((l) => (
                  <div key={l.url} className="glass rounded-2xl p-4">
                    <p className="text-sm text-white truncate mb-1">{l.name}</p>
                    <code className="text-xs text-[#0a84ff] break-all">{l.url}</code>
                  </div>
                ))}
                <p className="text-xs text-neutral-500 text-center">first link copied — Discord-ready</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Flowing river of recent shares */}
        <div className="relative">
          <p className="text-center text-sm text-neutral-500 mb-4">recent shares in the river</p>
          <div className="overflow-x-auto pb-4 scrollbar-thin">
            <div className="flex gap-4 px-4 min-w-max">
              {loading ? (
                <div className="text-neutral-500 text-sm">loading river…</div>
              ) : recent.length === 0 ? (
                <div className="text-neutral-500 text-sm">river is quiet — drop the first file</div>
              ) : (
                recent.map((item, i) => (
                  <motion.a
                    key={item.id}
                    href={`/s/${item.id}`}
                    target="_blank"
                    rel="noreferrer"
                    initial={{ opacity: 0, y: 30, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      delay: i * 0.05,
                      type: 'spring',
                      stiffness: 260,
                      damping: 22,
                    }}
                    whileHover={{ y: -6, scale: 1.02 }}
                    className="glass rounded-2xl p-4 w-56 shrink-0 apple-card block"
                    style={{ borderColor: (item.color || accent) + '40' }}
                  >
                    <div
                      className="h-1.5 rounded-full mb-3"
                      style={{ background: item.color || accent }}
                    />
                    <p className="text-sm text-white font-medium truncate">{item.name || 'untitled'}</p>
                    <p className="text-xs text-neutral-500 mt-1 line-clamp-2">{item.caption || 'quiet share'}</p>
                    <p className="text-[10px] text-neutral-600 mt-2">{item.size ? `${(item.size / 1024).toFixed(0)} kb` : ''}</p>
                  </motion.a>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
