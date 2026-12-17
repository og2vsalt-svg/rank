import { motion } from 'framer-motion';
import { useRouter } from './Router';

export default function Hero() {
  const { navigate } = useRouter();

  return (
    <section className="pt-36 pb-20 px-6 max-w-4xl mx-auto text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        className="space-y-6"
      >
        <p className="text-sm tracking-widest text-[#0A84FF] uppercase">rankvault</p>
        <h1 className="text-5xl md:text-7xl font-semibold tracking-tight text-white leading-none">
          Drop anything.<br />Share quietly.
        </h1>
        <p className="text-lg md:text-xl text-neutral-400 max-w-xl mx-auto leading-relaxed">
          Private file hosting. Soft size warnings only. Every link ships with polished Discord embeds.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4 flex-wrap">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietthicket')}
            className="px-8 py-3.5 bg-[#28CD41] text-white rounded-full text-sm font-medium"
          >
            Open Thicket
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietemberharbor')}
            className="px-8 py-3.5 bg-[#FF453A] text-white rounded-full text-sm font-medium"
          >
            Open Ember Harbor
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietobservatory')}
            className="px-8 py-3.5 bg-[#64D2FF] text-black rounded-full text-sm font-medium"
          >
            Open Observatory
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietchronicle')}
            className="px-8 py-3.5 bg-[#AF52DE] text-white rounded-full text-sm font-medium"
          >
            Open Chronicle
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietaetherveil')}
            className="px-8 py-3.5 bg-[#BF5AF2] text-black rounded-full text-sm font-medium"
          >
            Open Aether Veil
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietvoice')}
            className="px-8 py-3.5 bg-[#FF453A] text-white rounded-full text-sm font-medium"
          >
            Open Voice
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietsnippet')}
            className="px-8 py-3.5 bg-[#0A84FF] text-black rounded-full text-sm font-medium"
          >
            Open Snippet
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietqr')}
            className="px-8 py-3.5 bg-[#BF5AF2] text-black rounded-full text-sm font-medium"
          >
            Open QR
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietaethercore')}
            className="px-8 py-3.5 bg-[#64D2FF] text-black rounded-full text-sm font-medium"
          >
            Open Aether Core
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('vault')}
            className="px-8 py-3.5 glass text-white rounded-full text-sm font-medium"
          >
            Local Vault
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('share')}
            className="px-8 py-3.5 glass text-white rounded-full text-sm font-medium"
          >
            Recent Shares
          </motion.button>
        </div>
      </motion.div>
    </section>
  );
}
