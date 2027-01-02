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
            onClick={() => navigate('applequietgallery')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA] text-black hover:bg-[#5AC8FA]/90 transition whitespace-nowrap font-medium"
          >
            Gallery
          </button>
          <button
            onClick={() => navigate('lumenthread')}
            className="px-3 py-1.5 rounded-full bg-[#BF5AF2] text-white hover:bg-[#BF5AF2]/90 transition whitespace-nowrap font-medium"
          >
            Thread
          </button>
          <button
            onClick={() => navigate('lumenquietripple')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA] text-black hover:bg-[#5AC8FA]/90 transition whitespace-nowrap font-medium"
          >
            Ripple
          </button>
          <button
            onClick={() => navigate('applequietnexus')}
            className="px-3 py-1.5 rounded-full bg-[#BF5AF2] text-white hover:bg-[#BF5AF2]/90 transition whitespace-nowrap font-medium"
          >
            Nexus
          </button>
          <button
            onClick={() => navigate('applequietatelier')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA] text-black hover:bg-[#5AC8FA]/90 transition whitespace-nowrap font-medium"
          >
            Atelier
          </button>
          <button
            onClick={() => navigate('applesilkhorizon')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA] text-black hover:bg-[#5AC8FA]/90 transition whitespace-nowrap font-medium"
          >
            Silk Horizon
          </button>
          <button
            onClick={() => navigate('applequietdrift')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA] text-white hover:bg-[#5AC8FA]/90 transition whitespace-nowrap font-medium"
          >
            Drift
          </button>
          <button
            onClick={() => navigate('appleecho')}
            className="px-3 py-1.5 rounded-full bg-[#0A84FF] text-white hover:bg-[#0A84FF]/90 transition whitespace-nowrap font-medium"
          >
            Echo
          </button>
          <button
            onClick={() => navigate('lumenquietloom')}
            className="px-3 py-1.5 rounded-full bg-[#64D2FF] text-white hover:bg-[#64D2FF]/90 transition whitespace-nowrap font-medium"
          >
            Loom
          </button>
          <button
            onClick={() => navigate('lumenprism')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA] text-white hover:bg-[#5AC8FA]/90 transition whitespace-nowrap font-medium"
          >
            Prism
          </button>
          <button
            onClick={() => navigate('lumencascade')}
            className="px-3 py-1.5 rounded-full bg-[#30D158] text-white hover:bg-[#30D158]/90 transition whitespace-nowrap font-medium"
          >
            Cascade
          </button>
          <button
            onClick={() => navigate('applehorizonatlas')}
            className="px-3 py-1.5 rounded-full bg-[#BF5AF2] text-white hover:bg-[#BF5AF2]/90 transition whitespace-nowrap font-medium"
          >
            Atlas
          </button>
          <button
            onClick={() => navigate('lumenvelvet')}
            className="px-3 py-1.5 rounded-full bg-white/10 text-white hover:bg-white/15 transition whitespace-nowrap"
          >
            Velvet
          </button>
          <button
            onClick={() => navigate('rankquietdrop')}
            className="px-3 py-1.5 rounded-full bg-white/10 text-white hover:bg-white/15 transition whitespace-nowrap"
          >
            Quiet Drop
          </button>
          <button
            onClick={() => navigate('applequietharbor')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Harbor
          </button>
          <button
            onClick={() => navigate('lumensilk')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Silk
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
