import { useRouter } from './Router';
import { motion } from 'framer-motion';

export default function Navbar() {
  const { navigate } = useRouter();

  return (
    <motion.header
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 120, damping: 22 }}
      className="fixed top-0 inset-x-0 z-50 glass border-b border-white/5"
    >
      <div className="max-w-5xl mx-auto px-5 h-16 flex items-center justify-between">
        <button
          onClick={() => navigate('home')}
          className="text-sm font-semibold tracking-tight text-white"
        >
          rank<span className="text-[#0A84FF]">vault</span>
        </button>
        <nav className="flex items-center gap-1 text-[13px] overflow-x-auto">
          <button
            onClick={() => navigate('applequietharbor')}
            className="px-3 py-1.5 rounded-full bg-[#0A84FF] text-white hover:bg-[#0A84FF]/90 transition whitespace-nowrap font-medium"
          >
            Quiet Harbor
          </button>
          <button
            onClick={() => navigate('lumenaetherweave')}
            className="px-3 py-1.5 rounded-full bg-[#BF5AF2] text-white hover:bg-[#BF5AF2]/90 transition whitespace-nowrap font-medium"
          >
            Aether Weave
          </button>
          <button
            onClick={() => navigate('lumenzephyr')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA] text-black hover:bg-[#5AC8FA]/90 transition whitespace-nowrap font-medium"
          >
            Zephyr
          </button>
          <button
            onClick={() => navigate('lumenglimmer')}
            className="px-3 py-1.5 rounded-full bg-[#FF9F0A] text-black hover:bg-[#FF9F0A]/90 transition whitespace-nowrap font-medium"
          >
            Glimmer
          </button>
          <button
            onClick={() => navigate('lumenmosaic')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA] text-black hover:bg-[#5AC8FA]/90 transition whitespace-nowrap font-medium"
          >
            Mosaic
          </button>
          <button
            onClick={() => navigate('lumentimeline')}
            className="px-3 py-1.5 rounded-full bg-[#BF5AF2] text-white hover:bg-[#BF5AF2]/90 transition whitespace-nowrap font-medium"
          >
            Timeline
          </button>
          <button
            onClick={() => navigate('lumenaurora')}
            className="px-3 py-1.5 rounded-full bg-gradient-to-r from-[#0A84FF] to-[#BF5AF2] text-white hover:opacity-90 transition whitespace-nowrap font-medium"
          >
            Aurora
          </button>
          <button
            onClick={() => navigate('lumendrift')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA] text-black hover:bg-[#5AC8FA]/90 transition whitespace-nowrap font-medium"
          >
            Drift
          </button>
          <button
            onClick={() => navigate('lumenspiral')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA] text-black hover:bg-[#5AC8FA]/90 transition whitespace-nowrap font-medium"
          >
            Spiral
          </button>
          <button
            onClick={() => navigate('lumenorbit')}
            className="px-3 py-1.5 rounded-full bg-[#BF5AF2] text-white hover:bg-[#BF5AF2]/90 transition whitespace-nowrap font-medium"
          >
            Orbit
          </button>
          <button
            onClick={() => navigate('lumenquill')}
            className="px-3 py-1.5 rounded-full bg-[#BF5AF2]/80 text-white hover:bg-[#BF5AF2]/70 transition whitespace-nowrap font-medium"
          >
            Quill
          </button>
          <button
            onClick={() => navigate('lumencascade')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA] text-black hover:bg-[#5AC8FA]/90 transition whitespace-nowrap font-medium"
          >
            Cascade
          </button>
          <button
            onClick={() => navigate('lumenfold')}
            className="px-3 py-1.5 rounded-full bg-[#BF5AF2] text-white hover:bg-[#BF5AF2]/90 transition whitespace-nowrap font-medium"
          >
            Fold
          </button>
          <button
            onClick={() => navigate('lumenquietzenith')}
            className="px-3 py-1.5 rounded-full bg-[#BF5AF2]/90 text-white hover:bg-[#BF5AF2]/80 transition whitespace-nowrap font-medium"
          >
            Zenith
          </button>
          <button
            onClick={() => navigate('lumenvesper')}
            className="px-3 py-1.5 rounded-full bg-[#FF9F0A] text-black hover:bg-[#FF9F0A]/90 transition whitespace-nowrap font-medium"
          >
            Vesper
          </button>
          <button
            onClick={() => navigate('lumencentralvault')}
            className="px-3 py-1.5 rounded-full bg-[#0A84FF] text-white hover:bg-[#0A84FF]/90 transition whitespace-nowrap font-medium"
          >
            Central Vault
          </button>
          <button
            onClick={() => navigate('share')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Shares
          </button>
        </nav>
      </div>
    </motion.header>
  );
}
