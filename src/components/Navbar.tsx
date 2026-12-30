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
            onClick={() => navigate('lumenquietdrop')}
            className="px-3 py-1.5 rounded-full bg-[#0A84FF] text-white hover:bg-[#0A84FF]/90 transition whitespace-nowrap font-medium"
          >
            Quiet Drop
          </button>
          <button
            onClick={() => navigate('lumenquietharbor')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA] text-black hover:bg-[#5AC8FA]/90 transition whitespace-nowrap font-medium"
          >
            Quiet Harbor
          </button>
          <button
            onClick={() => navigate('lumencascade')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA] text-black hover:bg-[#5AC8FA]/90 transition whitespace-nowrap font-medium"
          >
            Cascade
          </button>
          <button
            onClick={() => navigate('lumennnebula')}
            className="px-3 py-1.5 rounded-full bg-[#AF52DE] text-white hover:bg-[#AF52DE]/90 transition whitespace-nowrap font-medium"
          >
            Nebula
          </button>
          <button
            onClick={() => navigate('lumenaurora')}
            className="px-3 py-1.5 rounded-full bg-[#FF9F0A] text-black hover:bg-[#FF9F0A]/90 transition whitespace-nowrap font-medium"
          >
            Aurora
          </button>
          <button
            onClick={() => navigate('lumenmosaic')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA] text-black hover:bg-[#5AC8FA]/90 transition whitespace-nowrap font-medium"
          >
            Mosaic
          </button>
          <button
            onClick={() => navigate('lumentimeline')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA] text-black hover:bg-[#5AC8FA]/90 transition whitespace-nowrap font-medium"
          >
            Timeline
          </button>
          <button
            onClick={() => navigate('lumenlibrary')}
            className="px-3 py-1.5 rounded-full bg-[#0A84FF] text-white hover:bg-[#0A84FF]/90 transition whitespace-nowrap font-medium"
          >
            Library
          </button>
          <button
            onClick={() => navigate('lumenatlas')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA] text-black hover:bg-[#5AC8FA]/90 transition whitespace-nowrap font-medium"
          >
            Atlas
          </button>
          <button
            onClick={() => navigate('lumenprism')}
            className="px-3 py-1.5 rounded-full bg-[#AF52DE] text-white hover:bg-[#AF52DE]/90 transition whitespace-nowrap font-medium"
          >
            Prism
          </button>
          <button
            onClick={() => navigate('lumenpostcard')}
            className="px-3 py-1.5 rounded-full bg-[#FF9F0A] text-black hover:bg-[#FF9F0A]/90 transition whitespace-nowrap font-medium"
          >
            Postcard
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
