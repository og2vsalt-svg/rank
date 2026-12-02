import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from './Router';
import { publishLocalFile } from '../lib/cloudShare';

export default function VoiceDeskPage() {
  const { navigate } = useRouter();
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [caption, setCaption] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ id: string; embed: string; warn?: string | null } | null>(null);
  const [error, setError] = useState('');
  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRef.current = recorder;
      chunksRef.current = [];
      recorder.ondataavailable = (e) => { if (e.data.size) chunksRef.current.push(e.data); };
      recorder.onstop = () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setBlob(audioBlob);
        setAudioUrl(URL.createObjectURL(audioBlob));
        stream.getTracks().forEach(t => t.stop());
      };
      recorder.start();
      setRecording(true);
      setError('');
      setResult(null);
    } catch {
      setError('Microphone access needed');
    }
  };

  const stop = () => {
    mediaRef.current?.stop();
    setRecording(false);
  };

  const publish = async () => {
    if (!blob) return;
    setBusy(true);
    setError('');
    const file = new File([blob], `voice-${Date.now()}.webm`, { type: 'audio/webm' });
    const res = await publishLocalFile(file, { caption: caption.trim() || undefined, color: '#0A84FF' });
    setBusy(false);
    if (!res.ok || !res.id || !res.embed) {
      setError(res.error || 'could not publish');
      return;
    }
    setResult({ id: res.id, embed: res.embed, warn: res.warn });
  };

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-xl mx-auto mesh">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 120, damping: 22 }}
        className="space-y-8"
      >
        <div className="text-center">
          <p className="text-xs tracking-widest text-[#0A84FF] uppercase">voice desk</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white mt-1">Speak. Share.</h1>
          <p className="text-neutral-400 mt-2 text-sm">Record a quiet voice note. Soft size notes only. Discord-ready embeds.</p>
        </div>

        <div className="glass rounded-[2rem] p-10 text-center border border-white/10">
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={recording ? stop : start}
            className={`w-24 h-24 rounded-full grid place-items-center text-white text-2xl font-medium transition ${recording ? 'bg-red-500 animate-pulse' : 'bg-[#0A84FF]'}`}
          >
            {recording ? '■' : '●'}
          </motion.button>
          <p className="text-sm text-neutral-400 mt-4">{recording ? 'Recording…' : audioUrl ? 'Ready' : 'Tap to record'}</p>
          {audioUrl && <audio src={audioUrl} controls className="mt-4 w-full" />}
        </div>

        <input
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Optional caption"
          className="w-full glass rounded-2xl px-4 py-3 text-sm text-white outline-none placeholder:text-neutral-600"
        />

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          disabled={!blob || busy}
          onClick={publish}
          className="w-full py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium disabled:opacity-40"
        >
          {busy ? 'Publishing…' : 'Publish voice note'}
        </motion.button>

        <AnimatePresence>
          {error && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-sm text-center">{error}</motion.p>
          )}
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-3xl p-5 space-y-3"
            >
              <p className="text-xs text-neutral-500">Share link (Discord embeds ready)</p>
              <p className="text-sm text-white break-all font-medium">{result.embed}</p>
              {result.warn && <p className="text-xs text-amber-400">{result.warn}</p>}
              <div className="flex gap-2 pt-1">
                <button onClick={() => navigator.clipboard.writeText(result.embed)} className="flex-1 py-2.5 glass rounded-full text-xs">Copy</button>
                <button onClick={() => navigate('share', result.id)} className="flex-1 py-2.5 bg-white/10 rounded-full text-xs">Open</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
