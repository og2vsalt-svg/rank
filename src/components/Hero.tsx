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
            onClick={() => navigate('silkhorizondesk')}
            className="px-8 py-3.5 bg-gradient-to-r from-[#5AC8FA] to-[#0A84FF] text-black rounded-full text-sm font-medium"
          >
            Silk Horizon Desk
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('echohaven')}
            className="px-8 py-3.5 bg-gradient-to-r from-[#5AC8FA] to-[#0A84FF] text-white rounded-full text-sm font-medium"
          >
            Echo Haven
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('prismlumen')}
            className="px-8 py-3.5 bg-gradient-to-r from-[#BF5AF2] to-[#5AC8FA] text-white rounded-full text-sm font-medium"
          >
            Prism Lumen
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('lumensilk')}
            className="px-8 py-3.5 bg-gradient-to-r from-[#5AC8FA] to-[#64D2FF] text-black rounded-full text-sm font-medium"
          >
            Lumen Silk
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('lumengarden')}
            className="px-8 py-3.5 bg-gradient-to-r from-[#5AC8FA] to-[#64D2FF] text-black rounded-full text-sm font-medium"
          >
            Lumen Garden
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('auroracascade')}
            className="px-8 py-3.5 bg-gradient-to-r from-[#64D2FF] to-[#5AC8FA] text-black rounded-full text-sm font-medium"
          >
            Aurora Cascade
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('horizonvelvet')}
            className="px-8 py-3.5 bg-gradient-to-r from-[#BF5AF2] to-[#AF52DE] text-white rounded-full text-sm font-medium"
          >
            Horizon Velvet
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('prismsequence')}
            className="px-8 py-3.5 bg-gradient-to-r from-[#BF5AF2] to-[#5AC8FA] text-white rounded-full text-sm font-medium"
          >
            Prism Sequence
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('lumenthread')}
            className="px-8 py-3.5 bg-[#5E5CE6] text-white rounded-full text-sm font-medium"
          >
            Lumen Thread
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('prismsilk')}
            className="px-8 py-3.5 bg-gradient-to-r from-[#BF5AF2] to-[#5AC8FA] text-white rounded-full text-sm font-medium"
          >
            Prism Silk
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('aethersilknexus')}
            className="px-8 py-3.5 bg-[#5AC8FA] text-black rounded-full text-sm font-medium"
          >
            Aether Silk Nexus
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('whisperharbor')}
            className="px-8 py-3.5 bg-[#64D2FF] text-black rounded-full text-sm font-medium"
          >
            Whisper Harbor
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('horizonsilk')}
            className="px-8 py-3.5 bg-[#64D2FF] text-black rounded-full text-sm font-medium"
          >
            Horizon Silk
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('auroranexus')}
            className="px-8 py-3.5 bg-[#64D2FF] text-black rounded-full text-sm font-medium"
          >
            Aurora Nexus
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('prismloom')}
            className="px-8 py-3.5 bg-[#FF375F] text-white rounded-full text-sm font-medium"
          >
            Prism Loom
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('lumennotes')}
            className="px-8 py-3.5 bg-[#5E5CE6] text-white rounded-full text-sm font-medium"
          >
            Lumen Notes
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('lumenquiet')}
            className="px-8 py-3.5 bg-[#5E5CE6] text-white rounded-full text-sm font-medium"
          >
            Lumen Quiet
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('silkdrop')}
            className="px-8 py-3.5 bg-[#C4B5FD] text-black rounded-full text-sm font-medium"
          >
            Silk Drop
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('velvetdrop')}
            className="px-8 py-3.5 bg-[#BF5AF2] text-white rounded-full text-sm font-medium"
          >
            Velvet Drop
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('lumengallery')}
            className="px-8 py-3.5 bg-[#FF9500] text-black rounded-full text-sm font-medium"
          >
            Lumen Gallery
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('quietharbor')}
            className="px-8 py-3.5 bg-[#0A84FF] text-white rounded-full text-sm font-medium"
          >
            Quiet Harbor
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('echotimeline')}
            className="px-8 py-3.5 bg-[#AF52DE] text-white rounded-full text-sm font-medium"
          >
            Echo Timeline
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('lumendrop')}
            className="px-8 py-3.5 glass text-white rounded-full text-sm font-medium"
          >
            Lumen Drop
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('share')}
            className="px-8 py-3.5 glass text-white rounded-full text-sm font-medium"
          >
            View Shares
          </motion.button>
        </div>
      </motion.div>
    </section>
  );
}
