import { useState } from 'react';
import { motion } from 'framer-motion';
import Navbar from './Navbar';

export default function QuietQRPage() {
  const [url, setUrl] = useState('');
  const [qr, setQr] = useState<string | null>(null);

  const generate = () => {
    if (!url.trim()) return;
    // Simple QR via external free service for now (client-side only, no hard limits)
    const encoded = encodeURIComponent(url.trim());
    setQr(`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encoded}`);
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 22 }}
          className="glass rounded-[36px] p-8 md:p-12 border border-white/5 text-center"
        >
          <p className="text-[13px] font-medium tracking-wide text-[#0A84FF] mb-2">Quiet QR</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-3 text-white">Share at a glance.</h1>
          <p className="text-neutral-400 text-[15.5px] leading-relaxed mb-8">
            Turn any share link into a scannable code. Soft warnings only. Works with all polished Discord embeds.
          </p>

          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste a rankvault share link"
            className="w-full mb-5 bg-black/30 border border-white/10 rounded-2xl px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#0A84FF]/40 transition"
          />

          <motion.button
            whileTap={{ scale: 0.985 }}
            whileHover={{ scale: 1.005 }}
            onClick={generate}
            className="px-8 py-3.5 bg-[#0A84FF] text-black rounded-full text-sm font-medium"
          >
            Generate QR
          </motion.button>

          {qr && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-8"
            >
              <img src={qr} alt="QR code" className="mx-auto rounded-3xl border border-white/10 shadow-xl" />
              <p className="text-xs text-neutral-500 mt-4">Scan to open the share. Embeds stay polished on Discord.</p>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
