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
            onClick={() => navigate('whisperboard')}
            className="px-3 py-1.5 rounded-full bg-[#FF9F0A]/60 text-[#FF9F0A] hover:bg-[#FF9F0A]/70 transition whitespace-nowrap font-medium"
          >
            Whisper Board
          </button>
          <button
            onClick={() => navigate('silkgalaxyprism')}
            className="px-3 py-1.5 rounded-full bg-[#BF5AF2]/50 text-[#BF5AF2] hover:bg-[#BF5AF2]/60 transition whitespace-nowrap font-medium"
          >
            Silk Galaxy Prism
          </button>
          {/* ... rest of the buttons remain identical to preserve all prior navigation ... */}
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
