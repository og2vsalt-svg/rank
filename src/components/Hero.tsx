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
            onClick={() => navigate('quietvelvetcanopy')}
            className="px-8 py-3.5 bg-[#6B3A4A] text-white rounded-full text-sm font-medium"
          >
            Open Velvet Canopy
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietmoonlitdock')}
            className="px-8 py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium"
          >
            Open Moonlit Dock
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietobsidiancascade')}
            className="px-8 py-3.5 bg-[#FF9F0A] text-black rounded-full text-sm font-medium"
          >
            Open Obsidian Cascade
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietaurorasilk')}
            className="px-8 py-3.5 bg-[#BF5AF2] text-white rounded-full text-sm font-medium"
          >
            Open Aurora Silk
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietprismharbor')}
            className="px-8 py-3.5 bg-[#BF5AF2] text-white rounded-full text-sm font-medium"
          >
            Open Prism Harbor
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietvelvetmist')}
            className="px-8 py-3.5 bg-[#6B3A4A] text-white rounded-full text-sm font-medium"
          >
            Open Velvet Mist
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietlinenweave')}
            className="px-8 py-3.5 bg-[#C7A27C] text-black rounded-full text-sm font-medium"
          >
            Open Linen Weave
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietembergrove')}
            className="px-8 py-3.5 bg-[#FF9F0A] text-black rounded-full text-sm font-medium"
          >
            Open Ember Grove
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietprismatlas')}
            className="px-8 py-3.5 bg-[#BF5AF2] text-white rounded-full text-sm font-medium"
          >
            Open Prism Atlas
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietlattice')}
            className="px-8 py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium"
          >
            Open Quiet Lattice
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietfrostedmosaic')}
            className="px-8 py-3.5 bg-[#BF5AF2] text-white rounded-full text-sm font-medium"
          >
            Open Frosted Mosaic
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietnebulaarchive')}
            className="px-8 py-3.5 bg-[#BF5AF2] text-white rounded-full text-sm font-medium"
          >
            Open Nebula Archive
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietauroradrift')}
            className="px-8 py-3.5 bg-[#64D2FF] text-black rounded-full text-sm font-medium"
          >
            Open Aurora Drift
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietaethergarden')}
            className="px-8 py-3.5 bg-[#34C759] text-black rounded-full text-sm font-medium"
          >
            Open Aether Garden
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietlumenprism')}
            className="px-8 py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium"
          >
            Open Lumen Prism
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietstarlightcanopy')}
            className="px-8 py-3.5 bg-[#AF52DE] text-white rounded-full text-sm font-medium"
          >
            Open Starlight Canopy
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietsilkgallery')}
            className="px-8 py-3.5 bg-[#FF9F0A] text-black rounded-full text-sm font-medium"
          >
            Open Silk Gallery
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietfrostedledger')}
            className="px-8 py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium"
          >
            Open Frosted Ledger
          </motion.button>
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
