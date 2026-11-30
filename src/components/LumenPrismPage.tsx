import { useState } from 'react';
import { motion } from 'framer-motion';
import Navbar from './Navbar';
import { useRouter } from './Router';

const accents = [
  { name: 'Apple Blue', hex: '#0A84FF' },
  { name: 'Soft Violet', hex: '#AF52DE' },
  { name: 'Warm Amber', hex: '#FF9F0A' },
  { name: 'Quiet Teal', hex: '#64D2FF' },
  { name: 'Rose', hex: '#FF375F' },
];

export default function LumenPrismPage() {
  const { navigate } = useRouter();
  const [title, setTitle] = useState('Quiet prism');
  const [caption, setCaption] = useState('A calm color study for sharing.');
  const [accent, setAccent] = useState(accents[0].hex);
  const [note, setNote] = useState('');

  const previewStyle = {
    background: `linear-gradient(145deg, ${accent}22, #0b0b0d 60%)`,
  };

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <div className="pt-28 pb-24 px-5 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 22 }}
          className="glass rounded-[32px] p-8 md:p-10"
        >
          <p className="text-[#0A84FF] text-sm tracking-wide mb-2">lumen prism</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white mb-3">Craft the color of a share.</h1>
          <p className="text-neutral-400 text-sm leading-relaxed mb-8">
            Pick an accent, write a short caption, and preview the Discord card before you drop a file. Soft springs, no hard limits.
          </p>

          <div className="space-y-5">
            <div>
              <label className="text-xs text-neutral-500 uppercase tracking-wider">Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full mt-1.5 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm outline-none focus:border-[#0A84FF]/40"
              />
            </div>

            <div>
              <label className="text-xs text-neutral-500 uppercase tracking-wider">Caption</label>
              <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                rows={2}
                className="w-full mt-1.5 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm outline-none focus:border-[#0A84FF]/40 resize-none"
              />
            </div>

            <div>
              <label className="text-xs text-neutral-500 uppercase tracking-wider mb-2 block">Accent</label>
              <div className="flex flex-wrap gap-2">
                {accents.map((a) => (
                  <motion.button
                    key={a.hex}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setAccent(a.hex)}
                    className={`px-3 py-1.5 rounded-full text-xs border ${accent === a.hex ? 'border-white/40 bg-white/10' : 'border-white/10'}`}
                    style={{ color: a.hex }}
                  >
                    {a.name}
                  </motion.button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs text-neutral-500 uppercase tracking-wider">Optional note</label>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="quiet remark"
                className="w-full mt-1.5 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm outline-none"
              />
            </div>
          </div>

          <motion.div
            layout
            className="mt-8 rounded-3xl overflow-hidden border border-white/10"
            style={previewStyle}
          >
            <div className="p-6">
              <p className="text-xs text-neutral-500 mb-1">preview</p>
              <h2 className="text-xl font-semibold text-white mb-1">{title}</h2>
              <p className="text-sm text-neutral-300">{caption}</p>
              {note && <p className="text-xs text-neutral-500 mt-3">{note}</p>}
            </div>
          </motion.div>

          <div className="mt-8 flex gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('direct')}
              className="flex-1 px-6 py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium"
            >
              Drop a file with this look
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('studio')}
              className="px-6 py-3.5 glass text-white rounded-full text-sm"
            >
              Studio
            </motion.button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
