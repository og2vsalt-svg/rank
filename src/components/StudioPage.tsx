import { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from './Router';

export default function StudioPage() {
  const { navigate } = useRouter();
  const [title, setTitle] = useState('My file');
  const [desc, setDesc] = useState('Shared quietly with rankvault');
  const [color, setColor] = useState('#0A84FF');

  return (
    <div className="min-h-screen mesh pt-28 pb-16 px-6">
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <p className="text-xs tracking-widest text-[#0A84FF] uppercase mb-2">embed studio</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white">Preview how it looks</h1>
          <p className="text-neutral-400 mt-3 text-sm">Craft the Discord card before you share.</p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <label className="block text-xs text-neutral-500">Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full glass rounded-2xl px-4 py-3 text-sm text-white outline-none" />
            <label className="block text-xs text-neutral-500">Description</label>
            <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={3} className="w-full glass rounded-2xl px-4 py-3 text-sm text-white outline-none resize-none" />
            <label className="block text-xs text-neutral-500">Accent</label>
            <div className="flex gap-2">
              {['#0A84FF', '#AF52DE', '#FF9F0A', '#30D158', '#FF375F'].map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-8 h-8 rounded-full border-2 ${color === c ? 'border-white' : 'border-transparent'}`}
                  style={{ background: c }}
                />
              ))}
            </div>
          </div>

          <motion.div
            layout
            className="glass rounded-3xl p-5 space-y-3"
            style={{ borderLeft: `4px solid ${color}` }}
          >
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-white/10" />
              <div>
                <p className="text-xs text-neutral-500">rankvault</p>
                <p className="text-sm font-medium text-white">{title || 'Untitled'}</p>
              </div>
            </div>
            <p className="text-sm text-neutral-300 leading-relaxed">{desc || 'No description'}</p>
            <div className="h-32 rounded-2xl bg-gradient-to-br from-white/5 to-transparent flex items-center justify-center text-xs text-neutral-600">
              preview image
            </div>
            <p className="text-[10px] text-neutral-600">rank.vercel.app</p>
          </motion.div>
        </div>

        <div className="mt-10 text-center">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('direct')}
            className="px-8 py-3 bg-[#0A84FF] text-white rounded-full text-sm font-medium"
          >
            Use on a real share
          </motion.button>
        </div>
      </div>
    </div>
  );
}
