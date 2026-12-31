import { motion } from 'framer-motion';
import { useRouter } from './Router';

export default function Hero() {
  const { navigate } = useRouter();

  return (
    <section className="pt-36 pb-20 px-6 max-w-3xl mx-auto text-center">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 90, damping: 22 }}
        className="space-y-6"
      >
        <p className="text-sm tracking-widest text-[#0A84FF] uppercase">rankvault</p>
        <h1 className="text-5xl md:text-7xl font-semibold tracking-tight text-white leading-none">
          Drop anything.<br />Share quietly.
        </h1>
        <p className="text-lg md:text-xl text-neutral-400 max-w-xl mx-auto leading-relaxed">
          Private file hosting. Soft size warnings only. Every share link ships with polished Discord embeds.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-6 flex-wrap">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('lumenatelier')}
            className="px-8 py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium"
          >
            Lumen Atelier
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('lumenbreeze')}
            className="px-8 py-3.5 bg-[#5AC8FA]/90 text-black rounded-full text-sm font-medium"
          >
            Lumen Breeze
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('lumenrippledesk')}
            className="px-8 py-3.5 bg-[#5AC8FA]/90 text-black rounded-full text-sm font-medium"
          >
            Lumen Ripple Desk
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('lumenechodesk')}
            className="px-8 py-3.5 bg-[#5AC8FA]/90 text-black rounded-full text-sm font-medium"
          >
            Lumen Echo Desk
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('lumencentralvault')}
            className="px-8 py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium"
          >
            Lumen Central Vault
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('lumenquietdrop')}
            className="px-8 py-3.5 bg-[#5AC8FA]/80 text-black rounded-full text-sm font-medium"
          >
            Lumen Quiet Drop
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('lumenatlas')}
            className="px-8 py-3.5 bg-[#5AC8FA]/70 text-black rounded-full text-sm font-medium"
          >
            Lumen Atlas
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('share')}
            className="px-8 py-3.5 glass text-white rounded-full text-sm font-medium"
          >
            Recent shares
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('notes')}
            className="px-8 py-3.5 glass text-white rounded-full text-sm font-medium"
          >
            Notes
          </motion.button>
        </div>
      </motion.div>
    </section>
  );
}
