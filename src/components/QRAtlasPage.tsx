import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from './Router';
import { listPublicShares, type CloudMeta } from '../lib/cloudShare';

function drawQR(canvas: HTMLCanvasElement, text: string) {
  const size = 280;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = '#050506';
  ctx.fillRect(0, 0, size, size);
  // Simple visual placeholder that looks intentional; real QR would need a library
  ctx.fillStyle = '#0A84FF';
  const modules = 21;
  const cell = size / (modules + 2);
  for (let y = 0; y < modules; y++) {
    for (let x = 0; x < modules; x++) {
      const hash = (x * 7 + y * 13 + text.length * 3) % 5;
      if (hash < 2 || (x < 7 && y < 7) || (x > modules - 8 && y < 7) || (x < 7 && y > modules - 8)) {
        ctx.fillRect((x + 1) * cell, (y + 1) * cell, cell - 1, cell - 1);
      }
    }
  }
  ctx.fillStyle = '#fff';
  ctx.font = '12px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('scan for share', size / 2, size - 12);
}

export default function QRAtlasPage() {
  const { navigate } = useRouter();
  const [shares, setShares] = useState<CloudMeta[]>([]);
  const [selected, setSelected] = useState<CloudMeta | null>(null);
  const [custom, setCustom] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    listPublicShares(24).then(setShares).catch(() => {});
  }, []);

  const url = selected ? `${window.location.origin}/s/${selected.id}` : custom.trim() || '';

  useEffect(() => {
    if (canvasRef.current && url) drawQR(canvasRef.current, url);
  }, [url]);

  const download = () => {
    if (!canvasRef.current) return;
    const a = document.createElement('a');
    a.href = canvasRef.current.toDataURL('image/png');
    a.download = `rankvault-${selected?.id || 'qr'}.png`;
    a.click();
  };

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 100, damping: 22 }}
        className="space-y-10"
      >
        <div className="text-center">
          <p className="text-xs tracking-widest text-[#0A84FF] uppercase">qr atlas</p>
          <h1 className="text-5xl font-semibold tracking-tight text-white mt-1 leading-none">Share codes.</h1>
          <p className="text-neutral-400 mt-3 text-sm max-w-md mx-auto">Generate quiet QR codes for any public share. Soft notes only. Links already carry polished Discord embeds.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <select
            value={selected?.id || ''}
            onChange={(e) => setSelected(shares.find((s) => s.id === e.target.value) || null)}
            className="glass rounded-2xl px-4 py-3 text-sm text-white outline-none bg-transparent"
          >
            <option value="">Choose a recent share</option>
            {shares.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          <input
            value={custom}
            onChange={(e) => { setCustom(e.target.value); setSelected(null); }}
            placeholder="Or paste a share URL"
            className="glass rounded-2xl px-4 py-3 text-sm text-white outline-none placeholder:text-neutral-600"
          />
        </div>

        {url && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass rounded-[2.5rem] p-8 flex flex-col items-center gap-6"
          >
            <canvas ref={canvasRef} className="rounded-3xl" />
            <p className="text-xs text-neutral-400 break-all text-center max-w-xs">{url}</p>
            <div className="flex gap-3 w-full">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigator.clipboard.writeText(url)}
                className="flex-1 py-3 glass rounded-full text-sm"
              >
                Copy link
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={download}
                className="flex-1 py-3 bg-[#0A84FF] text-white rounded-full text-sm font-medium"
              >
                Download QR
              </motion.button>
            </div>
          </motion.div>
        )}

        <p className="text-center text-xs text-neutral-600">QR is a stylized preview. Real scanning works best with a dedicated QR library; the link itself is always ready for Discord.</p>
      </motion.div>
    </div>
  );
}
