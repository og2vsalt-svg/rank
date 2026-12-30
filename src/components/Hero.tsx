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
            onClick={() => navigate('lumenquietdrop')}
            className="px-8 py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium"
          >
            Lumen Quiet Drop
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('lumenatlas')}
            className="px-8 py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium"
          >
            Lumen Atlas
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('lumencanvas')}
            className="px-8 py-3.5 bg-[#5AC8FA]/80 text-black rounded-full text-sm font-medium"
          >
            Lumen Canvas
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('applelumenharbor')}
            className="px-8 py-3.5 bg-[#0A84FF]/90 text-white rounded-full text-sm font-medium"
          >
            Lumen Harbor
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietsolsticeloom')}
            className="px-8 py-3.5 bg-[#FF9F0A] text-black rounded-full text-sm font-medium"
          >
            Solstice Loom
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('appleglowfold')}
            className="px-8 py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium"
          >
            Glow Fold
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietnoteweave')}
            className="px-8 py-3.5 bg-[#AF52DE] text-white rounded-full text-sm font-medium"
          >
            Note Weave
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('lumenorchard')}
            className="px-8 py-3.5 bg-[#FF9500] text-black rounded-full text-sm font-medium"
          >
            Lumen Orchard
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('applelumendesk')}
            className="px-8 py-3.5 bg-[#0A84FF]/80 text-white rounded-full text-sm font-medium"
          >
            Apple Lumen Desk
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('aethertide')}
            className="px-8 py-3.5 bg-[#5AC8FA]/80 text-black rounded-full text-sm font-medium"
          >
            Aether Tide
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('aetherjournal')}
            className="px-8 py-3.5 bg-[#AF52DE]/90 text-white rounded-full text-sm font-medium"
          >
            Aether Journal
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('corevault')}
            className="px-8 py-3.5 bg-[#0A84FF]/70 text-white rounded-full text-sm font-medium"
          >
            Core Vault
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('applesilkribbon')}
            className="px-8 py-3.5 bg-[#AF52DE]/80 text-white rounded-full text-sm font-medium"
          >
            Silk Ribbon
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietsilkweave')}
            className="px-8 py-3.5 bg-[#AF52DE]/70 text-white rounded-full text-sm font-medium"
          >
            Silk Weave
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quiethorizon')}
            className="px-8 py-3.5 bg-[#5AC8FA]/60 text-black rounded-full text-sm font-medium"
          >
            Quiet Horizon
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('lumenfold')}
            className="px-8 py-3.5 bg-[#5AC8FA]/40 text-white rounded-full text-sm font-medium"
          >
            Lumen Fold
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietprismcascade')}
            className="px-8 py-3.5 bg-gradient-to-r from-[#5AC8FA] to-[#0A84FF] text-white rounded-full text-sm font-medium"
          >
            Prism Cascade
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
