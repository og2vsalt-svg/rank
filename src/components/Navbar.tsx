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
            onClick={() => navigate('lumennnebula')}
            className="px-3 py-1.5 rounded-full bg-[#AF52DE] text-white hover:bg-[#AF52DE]/90 transition whitespace-nowrap font-medium"
          >
            Lumen Nebula
          </button>
          <button
            onClick={() => navigate('lumenaurora')}
            className="px-3 py-1.5 rounded-full bg-[#FF9F0A] text-black hover:bg-[#FF9F0A]/90 transition whitespace-nowrap font-medium"
          >
            Lumen Aurora
          </button>
          <button
            onClick={() => navigate('lumenmosaic')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA] text-black hover:bg-[#5AC8FA]/90 transition whitespace-nowrap font-medium"
          >
            Lumen Mosaic
          </button>
          <button
            onClick={() => navigate('lumentimeline')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA] text-black hover:bg-[#5AC8FA]/90 transition whitespace-nowrap font-medium"
          >
            Lumen Timeline
          </button>
          <button
            onClick={() => navigate('lumenlibrary')}
            className="px-3 py-1.5 rounded-full bg-[#0A84FF] text-white hover:bg-[#0A84FF]/90 transition whitespace-nowrap font-medium"
          >
            Lumen Library
          </button>
          <button
            onClick={() => navigate('lumenatlas')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA] text-black hover:bg-[#5AC8FA]/90 transition whitespace-nowrap font-medium"
          >
            Lumen Atlas
          </button>
          <button
            onClick={() => navigate('lumenprism')}
            className="px-3 py-1.5 rounded-full bg-[#AF52DE] text-white hover:bg-[#AF52DE]/90 transition whitespace-nowrap font-medium"
          >
            Lumen Prism
          </button>
          <button
            onClick={() => navigate('lumenexplorer')}
            className="px-3 py-1.5 rounded-full bg-[#0A84FF] text-white hover:bg-[#0A84FF]/90 transition whitespace-nowrap font-medium"
          >
            Lumen Explorer
          </button>
          <button
            onClick={() => navigate('lumenzenith')}
            className="px-3 py-1.5 rounded-full bg-[#FF2D55] text-white hover:bg-[#FF2D55]/90 transition whitespace-nowrap font-medium"
          >
            Lumen Zenith
          </button>
          <button
            onClick={() => navigate('lumenstream')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA] text-black hover:bg-[#5AC8FA]/90 transition whitespace-nowrap font-medium"
          >
            Lumen Stream
          </button>
          <button
            onClick={() => navigate('lumencanvas')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA]/80 text-black hover:bg-[#5AC8FA]/90 transition whitespace-nowrap font-medium"
          >
            Lumen Canvas
          </button>
          <button
            onClick={() => navigate('applelumenharbor')}
            className="px-3 py-1.5 rounded-full bg-[#0A84FF] text-white hover:bg-[#0A84FF]/90 transition whitespace-nowrap font-medium"
          >
            Lumen Harbor
          </button>
          <button
            onClick={() => navigate('quietsolsticeloom')}
            className="px-3 py-1.5 rounded-full bg-[#FF9F0A] text-black hover:bg-[#FF9F0A]/90 transition whitespace-nowrap font-medium"
          >
            Solstice Loom
          </button>
          <button
            onClick={() => navigate('appleglowfold')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA] text-black hover:bg-[#5AC8FA]/90 transition whitespace-nowrap font-medium"
          >
            Glow Fold
          </button>
          <button
            onClick={() => navigate('quietnoteweave')}
            className="px-3 py-1.5 rounded-full bg-[#AF52DE] text-white hover:bg-[#AF52DE]/90 transition whitespace-nowrap font-medium"
          >
            Note Weave
          </button>
          <button
            onClick={() => navigate('lumenorchard')}
            className="px-3 py-1.5 rounded-full bg-[#FF9500] text-black hover:bg-[#FF9500]/90 transition whitespace-nowrap font-medium"
          >
            Lumen Orchard
          </button>
          <button
            onClick={() => navigate('applelumendesk')}
            className="px-3 py-1.5 rounded-full bg-[#0A84FF] text-white hover:bg-[#0A84FF]/90 transition whitespace-nowrap font-medium"
          >
            Apple Lumen Desk
          </button>
          <button
            onClick={() => navigate('corevault')}
            className="px-3 py-1.5 rounded-full bg-[#0A84FF]/80 text-white hover:bg-[#0A84FF]/90 transition whitespace-nowrap font-medium"
          >
            Core Vault
          </button>
          <button
            onClick={() => navigate('applesilkribbon')}
            className="px-3 py-1.5 rounded-full bg-[#AF52DE]/90 text-white hover:bg-[#AF52DE] transition whitespace-nowrap font-medium"
          >
            Silk Ribbon
          </button>
          <button
            onClick={() => navigate('quietsilkweave')}
            className="px-3 py-1.5 rounded-full bg-[#AF52DE]/70 text-white hover:bg-[#AF52DE]/90 transition whitespace-nowrap font-medium"
          >
            Silk Weave
          </button>
          <button
            onClick={() => navigate('lumenshelf')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA]/80 text-black hover:bg-[#5AC8FA]/90 transition whitespace-nowrap font-medium"
          >
            Lumen Shelf
          </button>
          <button
            onClick={() => navigate('quiethorizon')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA]/60 text-white hover:bg-[#5AC8FA]/90 transition whitespace-nowrap font-medium"
          >
            Quiet Horizon
          </button>
          <button
            onClick={() => navigate('lumenfold')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA]/40 text-white hover:bg-[#5AC8FA]/60 transition whitespace-nowrap font-medium"
          >
            Lumen Fold
          </button>
          <button
            onClick={() => navigate('lumenorbit')}
            className="px-3 py-1.5 rounded-full bg-[#AF52DE]/80 text-white hover:bg-[#AF52DE]/90 transition whitespace-nowrap font-medium"
          >
            Lumen Orbit
          </button>
          <button
            onClick={() => navigate('quietjournal')}
            className="px-3 py-1.5 rounded-full bg-[#34C759]/80 text-white hover:bg-[#34C759]/90 transition whitespace-nowrap font-medium"
          >
            Quiet Journal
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
