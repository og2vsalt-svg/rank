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
            onClick={() => navigate('quietmisthorizon')}
            className="px-8 py-3.5 bg-[#8E9AAF] text-white rounded-full text-sm font-medium"
          >
            Open Mist Horizon
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietsolacehorizon')}
            className="px-8 py-3.5 bg-[#AF52DE] text-white rounded-full text-sm font-medium"
          >
            Open Solace Horizon
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietseahorizon')}
            className="px-8 py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium"
          >
            Open Sea Horizon
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietazurehorizon')}
            className="px-8 py-3.5 bg-[#007AFF] text-white rounded-full text-sm font-medium"
          >
            Open Azure Horizon
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietvelvetlattice')}
            className="px-8 py-3.5 bg-[#6B4C7A] text-white rounded-full text-sm font-medium"
          >
            Open Velvet Lattice
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietmarbledrift')}
            className="px-8 py-3.5 bg-[#C4B5A0] text-black rounded-full text-sm font-medium"
          >
            Open Marble Drift
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietpearlhorizon')}
            className="px-8 py-3.5 bg-[#F0E6D3] text-black rounded-full text-sm font-medium"
          >
            Open Pearl Horizon
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietcrystalveil')}
            className="px-8 py-3.5 bg-[#7DD3FC] text-black rounded-full text-sm font-medium"
          >
            Open Crystal Veil
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietaurorahorizon')}
            className="px-8 py-3.5 bg-[#64D2FF] text-black rounded-full text-sm font-medium"
          >
            Open Aurora Horizon
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietobsidianhorizon')}
            className="px-8 py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium"
          >
            Open Obsidian Horizon
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietsilkhorizon')}
            className="px-8 py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium"
          >
            Open Silk Horizon
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietsilkprism')}
            className="px-8 py-3.5 bg-[#C084FC] text-black rounded-full text-sm font-medium"
          >
            Open Silk Prism
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietnightbloom')}
            className="px-8 py-3.5 bg-[#C084FC] text-black rounded-full text-sm font-medium"
          >
            Open Nightbloom
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietsilentharbor')}
            className="px-8 py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium"
          >
            Open Silent Harbor
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietglassorchard')}
            className="px-8 py-3.5 bg-[#A8E6CF] text-black rounded-full text-sm font-medium"
          >
            Open Glass Orchard
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietlumenpool')}
            className="px-8 py-3.5 bg-[#64D2FF] text-black rounded-full text-sm font-medium"
          >
            Open Lumen Pool
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietamberdrop')}
            className="px-8 py-3.5 bg-[#F59E0B] text-black rounded-full text-sm font-medium"
          >
            Open Amber Drop
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietlinenribbon')}
            className="px-8 py-3.5 bg-[#E8DCC8] text-black rounded-full text-sm font-medium"
          >
            Open Linen Ribbon
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietpaperfold')}
            className="px-8 py-3.5 bg-[#F5F0E6] text-black rounded-full text-sm font-medium"
          >
            Open Paper Fold
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietfrostedveil')}
            className="px-8 py-3.5 bg-[#C7C7CC] text-black rounded-full text-sm font-medium"
          >
            Open Frosted Veil
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietcrystalshard')}
            className="px-8 py-3.5 bg-[#7DD3FC] text-black rounded-full text-sm font-medium"
          >
            Open Crystal Shard
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietmistlantern')}
            className="px-8 py-3.5 bg-[#A5B4FC] text-black rounded-full text-sm font-medium"
          >
            Open Mist Lantern
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietsilentgrove')}
            className="px-8 py-3.5 bg-[#A7F3D0] text-black rounded-full text-sm font-medium"
          >
            Open Silent Grove
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietcascadeember')}
            className="px-8 py-3.5 bg-[#FFB38A] text-black rounded-full text-sm font-medium"
          >
            Open Cascade Ember
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quiethorizonprism')}
            className="px-8 py-3.5 bg-[#C7C7CC] text-black rounded-full text-sm font-medium"
          >
            Open Horizon Prism
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietorbitdesk')}
            className="px-8 py-3.5 bg-[#64D2FF] text-black rounded-full text-sm font-medium"
          >
            Open Orbit Desk
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietsolsticecanopy')}
            className="px-8 py-3.5 bg-[#FFD60A] text-black rounded-full text-sm font-medium"
          >
            Open Solstice Canopy
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quiettideprism')}
            className="px-8 py-3.5 bg-[#64D2FF] text-black rounded-full text-sm font-medium"
          >
            Open Tide Prism
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietemberhearth')}
            className="px-8 py-3.5 bg-[#FF9F0A] text-black rounded-full text-sm font-medium"
          >
            Open Ember Hearth
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietcascadestream')}
            className="px-8 py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium"
          >
            Open Cascade Stream
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietriverdesk')}
            className="px-8 py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium"
          >
            Open River Desk
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietgallerywall')}
            className="px-8 py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium"
          >
            Open Gallery Wall
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietcollectiondesk')}
            className="px-8 py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium"
          >
            Open Collection Desk
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietnebuladrift')}
            className="px-8 py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium"
          >
            Open Nebula Drift
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietharbordesk')}
            className="px-8 py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium"
          >
            Open Harbor Desk
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietmoonlightdesk')}
            className="px-8 py-3.5 bg-[#C7C7CC] text-black rounded-full text-sm font-medium"
          >
            Open Moonlight Desk
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietwhispernotes')}
            className="px-8 py-3.5 bg-[#AF52DE] text-white rounded-full text-sm font-medium"
          >
            Open Whisper Notes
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
