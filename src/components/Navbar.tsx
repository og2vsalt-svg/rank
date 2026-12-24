import { useRouter } from './Router';
import { motion } from 'framer-motion';

export default function Navbar() {
  const { navigate } = useRouter();

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 120, damping: 20 }}
      className="fixed top-0 inset-x-0 z-50 glass border-b border-white/5"
    >
      <div className="max-w-5xl mx-auto px-5 h-16 flex items-center justify-between">
        <button
          onClick={() => navigate('')}
          className="text-sm font-semibold tracking-tight text-white"
        >
          rank<span className="text-[#0A84FF]">vault</span>
        </button>
        <nav className="flex items-center gap-1 text-[13px]">
          <button
            onClick={() => navigate('lumendrop')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition"
          >
            Lumen
          </button>
          <button
            onClick={() => navigate('prismforge')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition"
          >
            Prism
          </button>
          <button
            onClick={() => navigate('share')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition"
          >
            Shares
          </button>
          <button
            onClick={() => navigate('prismharbor')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition"
          >
            Harbor
          </button>
          <button
            onClick={() => navigate('horizonloom')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition"
          >
            Loom
          </button>
          <button
            onClick={() => navigate('pulsedesk')}
            className="px-3 py-1.5 rounded-full bg-[#0A84FF] text-white font-medium"
          >
            Pulse
          </button>
          <button
            onClick={() => navigate('quietstudio')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition"
          >
            Studio
          </button>
        </nav>
      </div>
    </motion.header>
  );
}
