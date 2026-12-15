import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

export default function QuietVoicePage() {
  const { navigate } = useRouter();
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [caption, setCaption] = useState('');
  const [accent, setAccent] = useState('#0A84FF');
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done'>('idle');
  const [link, setLink] = useState<{ id: string; url: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [warn, setWarn] = useState<string | null>(null);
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
        stream.getTracks().forEach((t) => t.stop());
      };
      recorder.start();
      setRecording(true);
      setError(null);
    } catch (e: any) {
      setError('Microphone access needed for quiet voice notes.');
    }
  };

  const stop = () => {
    mediaRef.current?.stop();
    setRecording(false);
  };

  const share = async () => {
    if (!blob || status === 'uploading') return;
    setStatus('uploading');
    setError(null);
    setLink(null);
    try {
      const file = new File([blob], `voice-${Date.now()}.webm`, { type: 'audio/webm' });
      if (file.size > 40 * 1024 * 1024) setWarn('Long recording — may feel slow. No hard limits.');
      const res = await publishLocalFile(file, {
        caption: caption.trim() || 'Quiet voice note',
        color: accent,
        cardTitle: caption.trim() || 'Quiet Voice',
        meta: { desk: 'quietvoice', accent },
      });
      if (res.ok && res.id) {
        setLink({ id: res.id, url: shareUrls(res.id).app });
        setStatus('done');
      } else {
        throw new Error(res.error || 'share failed');
      }
    } catch (e: any) {
      setError(e.message || 'failed');
      setStatus('idle');
    }
  };

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 20 }}
          className="glass rounded-[40px] p-8 md:p-12 border border-white/5"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#0A84FF] mb-2">Quiet Voice</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3 text-white">Speak softly.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Record a voice note. Soft size warnings only. Share with polished Discord embeds. Apple-style springs on frosted glass.
          </p>

          <div className="flex justify-center mb-6">
            <motion.button
              whileTap={{ scale: 0.96 }}
              whileHover={{ scale: 1.02 }}
              onClick={recording ? stop : start}
              className={`w-24 h-24 rounded-full flex items-center justify-center text-white text-2xl shadow-2xl ${
                recording ? 'bg-red-500 animate-pulse' : 'bg-[#0A84FF]'
              }`}
            >
              {recording ? '■' : '●'}
            </motion.button>
          </div>

          {audioUrl && (
            <div className="mb-6">
              <audio controls src={audioUrl} className="w-full rounded-2xl" />
            </div>
          )}

          <div className="flex gap-3 mb-5">
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="w-12 h-12 rounded-2xl border border-white/10 bg-transparent cursor-pointer"
            />
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Quiet caption for the voice note"
              rows={2}
              className="flex-1 bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/40 transition resize-none"
            />
          </div>

          {warn && <p className="text-[13px] text-amber-300/80 mb-2 text-center">{warn}</p>}

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={share}
            disabled={!blob || status === 'uploading'}
            className="w-full rounded-2xl py-4 text-[15px] font-medium text-white disabled:opacity-40 transition shadow-xl"
            style={{ background: accent }}
          >
            {status === 'uploading' ? 'Sharing voice…' : status === 'done' ? 'Voice shared' : 'Share voice note'}
          </motion.button>

          <AnimatePresence>
            {link && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-6">
                <button
                  onClick={() => navigate('share', link.id)}
                  className="block w-full text-left text-sm text-[#0A84FF] hover:underline truncate"
                >
                  View share → {link.url}
                </button>
                <p className="text-xs text-neutral-500 text-center mt-2">Discord embeds ready</p>
              </motion.div>
            )}
            {error && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-sm text-red-400 text-center">{error}</motion.p>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
