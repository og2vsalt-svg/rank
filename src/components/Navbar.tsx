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
        <nav className="flex items-center gap-1 text-[13px] overflow-x-auto">
          <button
            onClick={() => navigate('lumenvelvetnexus')}
            className="px-3 py-1.5 rounded-full bg-[#BF5AF2]/20 text-[#BF5AF2] hover:bg-[#BF5AF2]/30 transition whitespace-nowrap font-medium"
          >
            Velvet Nexus
          </button>
          <button
            onClick={() => navigate('lumenapplenexus')}
            className="px-3 py-1.5 rounded-full bg-[#0A84FF]/20 text-[#0A84FF] hover:bg-[#0A84FF]/30 transition whitespace-nowrap font-medium"
          >
            Lumen Nexus
          </button>
          <button
            onClick={() => navigate('applevaultdesk')}
            className="px-3 py-1.5 rounded-full bg-[#0A84FF]/20 text-[#0A84FF] hover:bg-[#0A84FF]/30 transition whitespace-nowrap font-medium"
          >
            Vault Desk
          </button>
          <button
            onClick={() => navigate('auroraprismharbor')}
            className="px-3 py-1.5 rounded-full bg-[#BF5AF2]/20 text-[#BF5AF2] hover:bg-[#BF5AF2]/30 transition whitespace-nowrap"
          >
            Prism Harbor
          </button>
          <button
            onClick={() => navigate('echosilkharbor')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA]/20 text-[#5AC8FA] hover:bg-[#5AC8FA]/30 transition whitespace-nowrap"
          >
            Echo Silk
          </button>
          <button
            onClick={() => navigate('silklumencascade')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA]/20 text-[#5AC8FA] hover:bg-[#5AC8FA]/30 transition whitespace-nowrap"
          >
            Lumen Cascade
          </button>
          <button
            onClick={() => navigate('silknest')}
            className="px-3 py-1.5 rounded-full bg-[#FF9F0A]/20 text-[#FF9F0A] hover:bg-[#FF9F0A]/30 transition whitespace-nowrap"
          >
            Nest
          </button>
          <button
            onClick={() => navigate('nimbusharbor')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA]/20 text-[#5AC8FA] hover:bg-[#5AC8FA]/30 transition whitespace-nowrap"
          >
            Nimbus
          </button>
          <button
            onClick={() => navigate('lumendirect')}
            className="px-3 py-1.5 rounded-full bg-[#BF5AF2]/20 text-[#BF5AF2] hover:bg-[#BF5AF2]/30 transition whitespace-nowrap"
          >
            Direct
          </button>
          <button
            onClick={() => navigate('horizonsilknexus')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Horizon
          </button>
          <button
            onClick={() => navigate('silkcascade')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Cascade
          </button>
          <button
            onClick={() => navigate('lumensilk')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Silk
          </button>
          <button
            onClick={() => navigate('prismsequence')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Sequence
          </button>
          <button
            onClick={() => navigate('lumenthread')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Thread
          </button>
          <button
            onClick={() => navigate('prismecho')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Prism
          </button>
          <button
            onClick={() => navigate('velvetspectrum')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Spectrum
          </button>
          <button
            onClick={() => navigate('lumenforge')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Forge
          </button>
          <button
            onClick={() => navigate('silkdrop')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Drop
          </button>
          <button
            onClick={() => navigate('velvetdrop')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Velvet
          </button>
          <button
            onClick={() => navigate('nexusdesk')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Nexus
          </button>
          <button
            onClick={() => navigate('lumengallery')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Gallery
          </button>
          <button
            onClick={() => navigate('auroraharbor')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Aurora
          </button>
          <button
            onClick={() => navigate('quietharbor')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Harbor
          </button>
          <button
            onClick={() => navigate('echotimeline')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Echo
          </button>
          <button
            onClick={() => navigate('share')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Shares
          </button>
          <button
            onClick={() => navigate('pulsedesk')}
            className="px-3 py-1.5 rounded-full bg-[#0A84FF] text-white font-medium whitespace-nowrap"
          >
            Pulse
          </button>
        </nav>
      </div>
    </motion.header>
  );
}
