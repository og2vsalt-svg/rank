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
            onClick={() => navigate('corevault')}
            className="px-3 py-1.5 rounded-full bg-[#0A84FF] text-white hover:bg-[#0A84FF]/90 transition whitespace-nowrap font-medium"
          >
            Core Vault
          </button>
          <button
            onClick={() => navigate('lumenmosaicdesk')}
            className="px-3 py-1.5 rounded-full bg-[#0A84FF]/80 text-white hover:bg-[#0A84FF]/90 transition whitespace-nowrap font-medium"
          >
            Lumen Mosaic
          </button>
          <button
            onClick={() => navigate('lumengallery')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA]/70 text-white hover:bg-[#5AC8FA]/80 transition whitespace-nowrap font-medium"
          >
            Lumen Gallery
          </button>
          <button
            onClick={() => navigate('quietauroracascade')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA]/60 text-white hover:bg-[#5AC8FA]/70 transition whitespace-nowrap font-medium"
          >
            Aurora Cascade
          </button>
          <button
            onClick={() => navigate('lumenharbordesk')}
            className="px-3 py-1.5 rounded-full bg-[#0A84FF]/60 text-white hover:bg-[#0A84FF]/70 transition whitespace-nowrap font-medium"
          >
            Lumen Harbor
          </button>
          <button
            onClick={() => navigate('share')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Shares
          </button>
          <button
            onClick={() => navigate('notes')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Notes
          </button>
        </nav>
      </div>
    </motion.header>
  );
}
