import { motion } from 'framer-motion';

const samples = [
  { title: 'Soft light', color: '#0A84FF' },
  { title: 'Frosted glass', color: '#AF52DE' },
  { title: 'Quiet mesh', color: '#30D158' },
];

export default function GalleryPage() {
  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-4xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
        <h1 className="text-3xl font-semibold tracking-tight">Gallery</h1>
        <p className="text-neutral-400">Visual cards. Different from the file vault.</p>
        <div className="grid md:grid-cols-3 gap-4">
          {samples.map((s, i) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, type: 'spring', stiffness: 120, damping: 18 }}
              className="glass rounded-3xl p-6 aspect-[4/5] flex flex-col justify-end"
              style={{ background: `linear-gradient(180deg, transparent, ${s.color}22)` }}
            >
              <p className="text-sm font-medium">{s.title}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
