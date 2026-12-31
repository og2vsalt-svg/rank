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
            onClick={() => navigate('lumenvvesper')}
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
            onClick={() => navigate('lumenatrium')}
            className="px-3 py-1.5 rounded-full bg-[#BF5AF2] text-white hover:bg-[#BF5AF2]/90 transition whitespace-nowrap font-medium"
          >
            Atrium
          </button>
          <button
            onClick={() => navigate('lumenprismdesk')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA] text-black hover:bg-[#5AC8FA]/90 transition whitespace-nowrap font-medium"
          >
            Prism Desk
          </button>
          <button
            onClick={() => navigate('lumenechoccollection')}
            className="px-3 py-1.5 rounded-full bg-[#BF5AF2]/80 text-white hover:bg-[#BF5AF2]/70 transition whitespace-nowrap font-medium"
          >
            Echo Collection
          </button>
          <button
            onClick={() => navigate('lumenquietdrop')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA] text-black hover:bg-[#5AC8FA]/90 transition whitespace-nowrap font-medium"
          >
            Quiet Drop
          </button>
          <button
            onClick={() => navigate('lumenquietharbor')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA]/80 text-black hover:bg-[#5AC8FA]/70 transition whitespace-nowrap font-medium"
          >
            Quiet Harbor
          </button>
          <button
            onClick={() => navigate('lumensolstice')}
            className="px-3 py-1.5 rounded-full bg-[#FF9F0A] text-black hover:bg-[#FF9F0A]/90 transition whitespace-nowrap font-medium"
          >
            Solstice
          </button>
          <button
            onClick={() => navigate('notestream')}
            className="px-3 py-1.5 rounded-full bg-[#AF52DE] text-white hover:bg-[#AF52DE]/90 transition whitespace-nowrap font-medium"
          >
            Note Stream
          </button>
          <button
            onClick={() => navigate('lumennnotebook')}
            className="px-3 py-1.5 rounded-full bg-[#FF9F0A] text-black hover:bg-[#FF9F0A]/90 transition whitespace-nowrap font-medium"
          >
            Notebook
          </button>
          <button
            onClick={() => navigate('lumensilkribbon')}
            className="px-3 py-1.5 rounded-full bg-[#FF375F] text-white hover:bg-[#FF375F]/90 transition whitespace-nowrap font-medium"
          >
            Silk Ribbon
          </button>
          <button
            onClick={() => navigate('lumenorbit')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA] text-black hover:bg-[#5AC8FA]/90 transition whitespace-nowrap font-medium"
          >
            Orbit
          </button>
          <button
            onClick={() => navigate('lumenzenith')}
            className="px-3 py-1.5 rounded-full bg-[#BF5AF2] text-white hover:bg-[#BF5AF2]/90 transition whitespace-nowrap font-medium"
          >
            Zenith
          </button>
          <button
            onClick={() => navigate('lumenhearth')}
            className="px-3 py-1.5 rounded-full bg-[#FF453A] text-white hover:bg-[#FF453A]/90 transition whitespace-nowrap font-medium"
          >
            Hearth
          </button>
          <button
            onClick={() => navigate('lumenlantern')}
            className="px-3 py-1.5 rounded-full bg-[#FF9F0A] text-black hover:bg-[#FF9F0A]/90 transition whitespace-nowrap font-medium"
          >
            Lantern
          </button>
          <button
            onClick={() => navigate('lumenquill')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA] text-black hover:bg-[#5AC8FA]/90 transition whitespace-nowrap font-medium"
          >
            Quill
          </button>
          <button
            onClick={() => navigate('lumencurrent')}
            className="px-3 py-1.5 rounded-full bg-[#FF9F0A] text-black hover:bg-[#FF9F0A]/90 transition whitespace-nowrap font-medium"
          >
            Current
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
