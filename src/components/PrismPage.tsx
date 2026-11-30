import { motion } from 'framer-motion';

const hues = [
  { name: 'Apple Blue', hex: '#0A84FF' },
  { name: 'Purple', hex: '#AF52DE' },
  { name: 'Green', hex: '#30D158' },
  { name: 'Orange', hex: '#FF9F0A' },
  { name: 'Pink', hex: '#FF375F' },
  { name: 'Teal', hex: '#64D2FF' },
];

export default function PrismPage() {
  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-4xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-10">
        <div>
          <p className="text-[#0A84FF] text-sm tracking-wide mb-2">prism</p>
          <h1 className="text-4xl font-semibold tracking-tight">Color studies.</h1>
          <p className="text-neutral-400 mt-3">A quiet visual desk. Separate from the file vault. Sleek Apple springs.</p>
        </div>
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-5">
          {hues.map((h, i) => (
            <motion.div
              key={h.hex}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, type: 'spring', stiffness: 120, damping: 18 }}
              className="glass rounded-3xl overflow-hidden aspect-square flex flex-col"
            >
              <div className="flex-1" style={{ background: h.hex }} />
              <div className="p-4">
                <p className="text-sm font-medium">{h.name}</p>
                <p className="text-xs text-neutral-500 mt-0.5">{h.hex}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
