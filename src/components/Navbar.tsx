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
            onClick={() => navigate('lumensilk')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition"
          >
            Silk
          </button>
          <button
            onClick={() => navigate('prismsequence')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition"
          >
            Sequence
          </button>
          <button
            onClick={() => navigate('lumenthread')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition"
          >
            Thread
          </button>
          <button
            onClick={() => navigate('prismecho')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition"
          >
            Prism
          </button>
          <button
            onClick={() => navigate('velvetspectrum')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition"
          >
            Spectrum
          </button>
          <button
            onClick={() => navigate('lumenforge')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition"
          >
            Forge
          </button>
          <button
            onClick={() => navigate('silkdrop')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition"
          >
            Drop
          </button>
          <button
            onClick={() => navigate('velvetdrop')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition"
          >
            Velvet
          </button>
          <button
            onClick={() => navigate('nexusdesk')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition"
          >
            Nexus
          </button>
          <button
            onClick={() => navigate('lumengallery')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition"
          >
            Gallery
          </button>
          <button
            onClick={() => navigate('auroraharbor')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition"
          >
            Aurora
          </button>
          <button
            onClick={() => navigate('quietharbor')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition"
          >
            Harbor
          </button>
          <button
            onClick={() => navigate('echotimeline')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition"
          >
            Echo
          </button>
          <button
            onClick={() => navigate('share')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition"
          >
            Shares
          </button>
          <button
            onClick={() => navigate('pulsedesk')}
            className="px-3 py-1.5 rounded-full bg-[#0A84FF] text-white font-medium"
          >
            Pulse
          </button>
        </nav>
      </div>
    </motion.header>
  );
}
