import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, listPublicShares, shareUrls, type CloudMeta } from '../lib/cloudShare';
import { useRouter } from './Router';

type Echo = {
  id: string;
  note: string;
  file?: File;
  thumb?: string;
  published?: { id: string; url: string; warn?: string | null };
};

export default function AppleEchoPage() {
  const { navigate } = useRouter();
  const [echoes, setEchoes] = useState<Echo[]>([]);
  const [note, setNote] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [publishing, setPublishing] = useState(false);
  const [recent, setRecent] = useState<CloudMeta[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listPublicShares(6).then(setRecent);
  }, []);

  const addEcho = useCallback(async (file?: File) => {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    let thumb: string | undefined;
    if (file?.type.startsWith('image/')) {
      try { thumb = URL.createObjectURL(file); } catch {}
    }
    const echoNote = note.trim() || (file ? file.name : 'quiet echo');
    const echo: Echo = { id, note: echoNote, file, thumb };
    setEchoes((e) => [echo, ...e]);
    setNote('');
    if (file) {
      setPublishing(true);
      try {
        const pub = await publishLocalFile(file, {
          caption: echoNote,
          cardTitle: file.name,
          color: accent,
          meta: { desk: 'appleecho' },
        });
        if (pub.ok && pub.id) {
          setEchoes((e) =>
            e.map((x) =>
              x.id === id
                ? { ...x, published: { id: pub.id!, url: shareUrls(pub.id!).embed, warn: pub.warn } }
                : x,
            ),
          );
          listPublicShares(6).then(setRecent);
        }
      } catch {}
      setPublishing(false);
    }
  }, [note, accent]);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files?.[0];
      if (file) addEcho(file);
    },
    [addEcho],
  );

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 85, damping: 17 }}
          className="text-center mb-10"
        >
          <p className="text-[13px] tracking-wide mb-2" style={{ color: accent }}>
            Apple echo
          </p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Leave a quiet mark.</h1>
          <p className="text-neutral-400 max-w-xl mx-auto leading-relaxed">
            Drop a local file or write a note. It settles with soft Apple spring motion into a permanent Discord-ready link. Soft size warnings only.
          </p>
        </motion.div>

        <div className="flex flex-col sm:flex-row items-center gap-3 max-w-xl mx-auto mb-8">
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="a short note…"
            className="flex-1 w-full bg-black/30 border border-white/10 rounded-full px-5 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/40"
            onKeyDown={(e) => e.key === 'Enter' && addEcho()}
          />
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-10 h-10 rounded-full border border-white/10 bg-transparent cursor-pointer"
            />
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={() => addEcho()}
              className="px-5 py-3 rounded-full text-white text-sm font-medium"
              style={{ background: accent }}
            >
              echo
            </motion.button>
          </div>
        </div>

        <motion.div
          onDrop={onDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => inputRef.current?.click()}
          className="border-2 border-dashed border-white/10 rounded-3xl p-12 text-center mb-10 bg-black/20 backdrop-blur-xl cursor-pointer hover:border-[#0A84FF]/30 transition"
        >
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && addEcho(e.target.files[0])}
          />
          <p className="text-neutral-300 text-sm">{publishing ? 'settling…' : 'drop a file or click to attach'}</p>
          <p className="text-xs text-neutral-500 mt-1">large files may feel slow in the browser — nothing is blocked</p>
        </motion.div>

        <div className="grid sm:grid-cols-2 gap-5 mb-12">
          <AnimatePresence>
            {echoes.map((echo, i) => (
              <motion.div
                key={echo.id}
                layout
                initial={{ opacity: 0, scale: 0.92, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ type: 'spring', stiffness: 130, damping: 18, delay: i * 0.03 }}
                className="glass rounded-2xl p-5 border border-white/5"
              >
                {echo.thumb && <img src={echo.thumb} alt="" className="w-full h-40 object-cover rounded-xl mb-4" />}
                <p className="text-sm mb-2 text-white">{echo.note}</p>
                {echo.file && <p className="text-xs text-neutral-500 truncate">{echo.file.name}</p>}
                {echo.published?.warn && <p className="text-xs text-amber-400 mt-1">{echo.published.warn}</p>}
                {echo.published && (
                  <button
                    onClick={() => navigator.clipboard.writeText(echo.published!.url)}
                    className="mt-3 text-xs px-3 py-1.5 rounded-full bg-[#0A84FF]/20 text-[#0A84FF] hover:bg-[#0A84FF]/30 transition"
                  >
                    copy link
                  </button>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {recent.length > 0 && (
          <div>
            <p className="text-xs text-neutral-500 tracking-wide mb-4 text-center">Recent echoes</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {recent.map((s) => (
                <button
                  key={s.id}
                  onClick={() => navigate('share', s.id)}
                  className="glass rounded-2xl p-4 text-left border border-white/5 hover:border-white/15 transition"
                >
                  <p className="text-sm text-white truncate">{s.name || 'untitled'}</p>
                  <p className="text-[11px] text-neutral-500 mt-1">{s.caption || 'no note'}</p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
