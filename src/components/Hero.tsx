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
            onClick={() => navigate('quietlumenarchive')}
            className="px-8 py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium"
          >
            Quiet Lumen Archive
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietlumenstory')}
            className="px-8 py-3.5 bg-[#BF5AF2] text-white rounded-full text-sm font-medium"
          >
            Quiet Lumen Story
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietlumenharbor')}
            className="px-8 py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium"
          >
            Quiet Lumen Harbor
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietlumenatlas')}
            className="px-8 py-3.5 bg-[#64D2FF] text-black rounded-full text-sm font-medium"
          >
            Quiet Lumen Atlas
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietlumencarousel')}
            className="px-8 py-3.5 bg-[#64D2FF] text-black rounded-full text-sm font-medium"
          >
            Quiet Lumen Carousel
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietlumenpile')}
            className="px-8 py-3.5 bg-[#64D2FF] text-black rounded-full text-sm font-medium"
          >
            Quiet Lumen Pile
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietsilklattice')}
            className="px-8 py-3.5 bg-[#64D2FF] text-black rounded-full text-sm font-medium"
          >
            Quiet Silk Lattice
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietaurorapath')}
            className="px-8 py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium"
          >
            Quiet Aurora Path
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietlumenwave')}
            className="px-8 py-3.5 bg-[#64D2FF] text-black rounded-full text-sm font-medium"
          >
            Quiet Lumen Wave
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietlumenspiral')}
            className="px-8 py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium"
          >
            Quiet Lumen Spiral
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietlumencollection')}
            className="px-8 py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium"
          >
            Quiet Lumen Collection
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietlumenspectrum')}
            className="px-8 py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium"
          >
            Quiet Lumen Spectrum
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietlumenaurora')}
            className="px-8 py-3.5 bg-[#64D2FF] text-black rounded-full text-sm font-medium"
          >
            Quiet Lumen Aurora
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietappleprism')}
            className="px-8 py-3.5 bg-[#BF5AF2] text-white rounded-full text-sm font-medium"
          >
            Quiet Apple Prism
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietlumendock')}
            className="px-8 py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium"
          >
            Quiet Lumen Dock
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietapplecanopy')}
            className="px-8 py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium"
          >
            Quiet Apple Canopy
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietapplemeadow')}
            className="px-8 py-3.5 bg-[#34C759] text-black rounded-full text-sm font-medium"
          >
            Quiet Apple Meadow
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietapplestudio')}
            className="px-8 py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium"
          >
            Quiet Apple Studio
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietlumenvortex')}
            className="px-8 py-3.5 bg-[#BF5AF2] text-white rounded-full text-sm font-medium"
          >
            Quiet Lumen Vortex
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietappleorbit')}
            className="px-8 py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium"
          >
            Quiet Apple Orbit
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietappleripple')}
            className="px-8 py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium"
          >
            Quiet Apple Ripple
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietapplefolio')}
            className="px-8 py-3.5 bg-[#BF5AF2] text-white rounded-full text-sm font-medium"
          >
            Quiet Apple Folio
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quiethorizonsilk')}
            className="px-8 py-3.5 bg-[#64D2FF] text-black rounded-full text-sm font-medium"
          >
            Quiet horizon silk
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietcrystalorbit')}
            className="px-8 py-3.5 bg-[#64D2FF] text-black rounded-full text-sm font-medium"
          >
            Quiet crystal orbit
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietgalaxydesk')}
            className="px-8 py-3.5 bg-[#BF5AF2] text-white rounded-full text-sm font-medium"
          >
            Quiet galaxy desk
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietwhisperdesk')}
            className="px-8 py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium"
          >
            Quiet whisper desk
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietpulse')}
            className="px-8 py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium"
          >
            Quiet pulse
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietlumenhorizon')}
            className="px-8 py-3.5 bg-[#FF9F0A] text-black rounded-full text-sm font-medium"
          >
            Quiet lumen horizon
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietdawnpath')}
            className="px-8 py-3.5 bg-[#BF5AF2] text-white rounded-full text-sm font-medium"
          >
            Quiet dawn path
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietnebula')}
            className="px-8 py-3.5 bg-[#64D2FF] text-black rounded-full text-sm font-medium"
          >
            Quiet nebula
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietconstellation')}
            className="px-8 py-3.5 bg-[#FF9F0A] text-black rounded-full text-sm font-medium"
          >
            Quiet constellation
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietember')}
            className="px-8 py-3.5 bg-[#A8C0FF] text-black rounded-full text-sm font-medium"
          >
            Quiet ember
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietmosaic')}
            className="px-8 py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium"
          >
            Quiet mosaic
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietbundle')}
            className="px-8 py-3.5 bg-[#FFD60A] text-black rounded-full text-sm font-medium"
          >
            Quiet bundle
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietsolstice')}
            className="px-8 py-3.5 bg-white/10 text-white rounded-full text-sm font-medium"
          >
            Quiet solstice
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quickdrop')}
            className="px-8 py-3.5 glass text-white rounded-full text-sm font-medium"
          >
            Quick drop
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('echoharbor')}
            className="px-8 py-3.5 glass text-white rounded-full text-sm font-medium"
          >
            Echo harbor
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('prismcascade')}
            className="px-8 py-3.5 glass text-white rounded-full text-sm font-medium"
          >
            Prism cascade
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('frostecho')}
            className="px-8 py-3.5 glass text-white rounded-full text-sm font-medium"
          >
            Frost echo
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('lumenlibrary')}
            className="px-8 py-3.5 glass text-white rounded-full text-sm font-medium"
          >
            Lumen library
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('vault')}
            className="px-8 py-3.5 glass text-white rounded-full text-sm font-medium"
          >
            Open vault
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
            onClick={() => navigate('zendrop')}
            className="px-8 py-3.5 glass text-white rounded-full text-sm font-medium"
          >
            Zen drop
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quillletter')}
            className="px-8 py-3.5 glass text-white rounded-full text-sm font-medium"
          >
            Quill letter
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('auroradrop')}
            className="px-8 py-3.5 glass text-white rounded-full text-sm font-medium"
          >
            Aurora drop
          </motion.button>
        </div>
      </motion.div>
    </section>
  );
}
