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
            onClick={() => navigate('silkgalaxyprism')}
            className="px-3 py-1.5 rounded-full bg-[#BF5AF2]/50 text-[#BF5AF2] hover:bg-[#BF5AF2]/60 transition whitespace-nowrap font-medium"
          >
            Silk Galaxy Prism
          </button>
          <button
            onClick={() => navigate('silkorbitcascade')}
            className="px-3 py-1.5 rounded-full bg-[#AF52DE]/40 text-[#AF52DE] hover:bg-[#AF52DE]/50 transition whitespace-nowrap font-medium"
          >
            Silk Orbit Cascade
          </button>
          <button
            onClick={() => navigate('silkhorizonfold')}
            className="px-3 py-1.5 rounded-full bg-[#64D2FF]/40 text-[#64D2FF] hover:bg-[#64D2FF]/50 transition whitespace-nowrap font-medium"
          >
            Silk Horizon Fold
          </button>
          <button
            onClick={() => navigate('lumenprism')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA]/40 text-[#5AC8FA] hover:bg-[#5AC8FA]/50 transition whitespace-nowrap font-medium"
          >
            Lumen Prism
          </button>
          <button
            onClick={() => navigate('silkveil')}
            className="px-3 py-1.5 rounded-full bg-[#BF5AF2]/40 text-[#BF5AF2] hover:bg-[#BF5AF2]/50 transition whitespace-nowrap font-medium"
          >
            Silk Veil
          </button>
          <button
            onClick={() => navigate('silkmesh')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA]/40 text-[#5AC8FA] hover:bg-[#5AC8FA]/50 transition whitespace-nowrap font-medium"
          >
            Silk Mesh
          </button>
          <button
            onClick={() => navigate('silknebula')}
            className="px-3 py-1.5 rounded-full bg-[#BF5AF2]/40 text-[#BF5AF2] hover:bg-[#BF5AF2]/50 transition whitespace-nowrap font-medium"
          >
            Silk Nebula
          </button>
          <button
            onClick={() => navigate('silkarc')}
            className="px-3 py-1.5 rounded-full bg-[#FF9F0A]/40 text-[#FF9F0A] hover:bg-[#FF9F0A]/50 transition whitespace-nowrap font-medium"
          >
            Silk Arc
          </button>
          <button
            onClick={() => navigate('silkwhispercascade')}
            className="px-3 py-1.5 rounded-full bg-[#AF52DE]/40 text-[#AF52DE] hover:bg-[#AF52DE]/50 transition whitespace-nowrap font-medium"
          >
            Silk Whisper Cascade
          </button>
          <button
            onClick={() => navigate('silkauroraquill')}
            className="px-3 py-1.5 rounded-full bg-[#FF9F0A]/40 text-[#FF9F0A] hover:bg-[#FF9F0A]/50 transition whitespace-nowrap font-medium"
          >
            Silk Aurora Quill
          </button>
          <button
            onClick={() => navigate('lumenfiledesk')}
            className="px-3 py-1.5 rounded-full bg-[#0A84FF]/40 text-[#0A84FF] hover:bg-[#0A84FF]/50 transition whitespace-nowrap font-medium"
          >
            Lumen File Desk
          </button>
          <button
            onClick={() => navigate('quiettide')}
            className="px-3 py-1.5 rounded-full bg-[#64D2FF]/40 text-[#64D2FF] hover:bg-[#64D2FF]/50 transition whitespace-nowrap font-medium"
          >
            Quiet Tide
          </button>
          <button
            onClick={() => navigate('riverlane')}
            className="px-3 py-1.5 rounded-full bg-[#64D2FF]/40 text-[#64D2FF] hover:bg-[#64D2FF]/50 transition whitespace-nowrap font-medium"
          >
            River Lane
          </button>
          <button
            onClick={() => navigate('silkmeridian')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA]/40 text-[#5AC8FA] hover:bg-[#5AC8FA]/50 transition whitespace-nowrap font-medium"
          >
            Silk Meridian
          </button>
          <button
            onClick={() => navigate('quietechoesdesk')}
            className="px-3 py-1.5 rounded-full bg-[#AF52DE]/40 text-[#AF52DE] hover:bg-[#AF52DE]/50 transition whitespace-nowrap font-medium"
          >
            Quiet Echoes
          </button>
          <button
            onClick={() => navigate('lumencascadedesk')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA]/40 text-[#5AC8FA] hover:bg-[#5AC8FA]/50 transition whitespace-nowrap font-medium"
          >
            Lumen Cascade
          </button>
          <button
            onClick={() => navigate('silkcanopy')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA]/30 text-[#5AC8FA] hover:bg-[#5AC8FA]/40 transition whitespace-nowrap font-medium"
          >
            Silk Canopy
          </button>
          <button
            onClick={() => navigate('groklumendesk')}
            className="px-3 py-1.5 rounded-full bg-[#0A84FF]/30 text-[#0A84FF] hover:bg-[#0A84FF]/40 transition whitespace-nowrap font-medium"
          >
            Grok Lumen Desk
          </button>
          <button
            onClick={() => navigate('silkwave')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA]/30 text-[#5AC8FA] hover:bg-[#5AC8FA]/40 transition whitespace-nowrap font-medium"
          >
            Silk Wave
          </button>
          <button
            onClick={() => navigate('silkribbon')}
            className="px-3 py-1.5 rounded-full bg-[#FF9500]/30 text-[#FF9500] hover:bg-[#FF9500]/40 transition whitespace-nowrap font-medium"
          >
            Silk Ribbon
          </button>
          <button
            onClick={() => navigate('silkspiral')}
            className="px-3 py-1.5 rounded-full bg-[#AF52DE]/30 text-[#AF52DE] hover:bg-[#AF52DE]/40 transition whitespace-nowrap font-medium"
          >
            Silk Spiral
          </button>
          <button
            onClick={() => navigate('silklattice')}
            className="px-3 py-1.5 rounded-full bg-[#AF52DE]/30 text-[#AF52DE] hover:bg-[#AF52DE]/40 transition whitespace-nowrap font-medium"
          >
            Silk Lattice
          </button>
          <button
            onClick={() => navigate('quietsilkorbit')}
            className="px-3 py-1.5 rounded-full bg-[#AF52DE]/25 text-[#AF52DE] hover:bg-[#AF52DE]/35 transition whitespace-nowrap font-medium"
          >
            Silk Orbit
          </button>
          <button
            onClick={() => navigate('lumenconstellationdesk')}
            className="px-3 py-1.5 rounded-full bg-[#64D2FF]/25 text-[#64D2FF] hover:bg-[#64D2FF]/35 transition whitespace-nowrap font-medium"
          >
            Constellation Desk
          </button>
          <button
            onClick={() => navigate('silklibrary')}
            className="px-3 py-1.5 rounded-full bg-[#AF52DE]/20 text-[#AF52DE] hover:bg-[#AF52DE]/30 transition whitespace-nowrap font-medium"
          >
            Silk Library
          </button>
          <button
            onClick={() => navigate('quietstream')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA]/20 text-[#5AC8FA] hover:bg-[#5AC8FA]/30 transition whitespace-nowrap font-medium"
          >
            Quiet Stream
          </button>
          <button
            onClick={() => navigate('lumensilkvault')}
            className="px-3 py-1.5 rounded-full bg-[#64D2FF]/20 text-[#64D2FF] hover:bg-[#64D2FF]/30 transition whitespace-nowrap font-medium"
          >
            Silk Vault
          </button>
          <button
            onClick={() => navigate('quietprismboard')}
            className="px-3 py-1.5 rounded-full bg-[#64D2FF]/20 text-[#64D2FF] hover:bg-[#64D2FF]/30 transition whitespace-nowrap font-medium"
          >
            Prism Board
          </button>
          <button
            onClick={() => navigate('silkatlas')}
            className="px-3 py-1.5 rounded-full bg-[#AF52DE]/15 text-[#AF52DE] hover:bg-[#AF52DE]/25 transition whitespace-nowrap font-medium"
          >
            Atlas
          </button>
          <button
            onClick={() => navigate('lumenrelay')}
            className="px-3 py-1.5 rounded-full bg-[#5AC8FA]/15 text-[#5AC8FA] hover:bg-[#5AC8FA]/25 transition whitespace-nowrap font-medium"
          >
            Relay
          </button>
          <button
            onClick={() => navigate('linkgarden')}
            className="px-3 py-1.5 rounded-full bg-[#30D158]/15 text-[#30D158] hover:bg-[#30D158]/25 transition whitespace-nowrap font-medium"
          >
            Link Garden
          </button>
          <button
            onClick={() => navigate('quietlumenshare')}
            className="px-3 py-1.5 rounded-full bg-[#0A84FF]/15 text-[#0A84FF] hover:bg-[#0A84FF]/25 transition whitespace-nowrap font-medium"
          >
            Lumen Share
          </button>
          <button
            onClick={() => navigate('quiettransfer')}
            className="px-3 py-1.5 rounded-full bg-[#0A84FF]/20 text-[#0A84FF] hover:bg-[#0A84FF]/30 transition whitespace-nowrap font-medium"
          >
            Transfer
          </button>
          <button
            onClick={() => navigate('quietcollection')}
            className="px-3 py-1.5 rounded-full bg-[#AF52DE]/15 text-[#AF52DE] hover:bg-[#AF52DE]/25 transition whitespace-nowrap font-medium"
          >
            Collection
          </button>
          <button
            onClick={() => navigate('silkfolio')}
            className="px-3 py-1.5 rounded-full bg-[#AF52DE]/15 text-[#AF52DE] hover:bg-[#AF52DE]/25 transition whitespace-nowrap font-medium"
          >
            Folio
          </button>
          <button
            onClick={() => navigate('quietecho')}
            className="px-3 py-1.5 rounded-full bg-[#64D2FF]/15 text-[#64D2FF] hover:bg-[#64D2FF]/25 transition whitespace-nowrap font-medium"
          >
            Echo
          </button>
          <button
            onClick={() => navigate('silkatelier')}
            className="px-3 py-1.5 rounded-full bg-[#0A84FF]/15 text-[#0A84FF] hover:bg-[#0A84FF]/25 transition whitespace-nowrap font-medium"
          >
            Atelier
          </button>
          <button
            onClick={() => navigate('silkjournal')}
            className="px-3 py-1.5 rounded-full bg-[#AF52DE]/15 text-[#AF52DE] hover:bg-[#AF52DE]/25 transition whitespace-nowrap font-medium"
          >
            Journal
          </button>
          <button
            onClick={() => navigate('quietvault')}
            className="px-3 py-1.5 rounded-full bg-[#0A84FF]/15 text-[#0A84FF] hover:bg-[#0A84FF]/25 transition whitespace-nowrap font-medium"
          >
            Vault
          </button>
          <button
            onClick={() => navigate('aetherquietlumen')}
            className="px-3 py-1.5 rounded-full bg-[#AF52DE]/15 text-[#AF52DE] hover:bg-[#AF52DE]/25 transition whitespace-nowrap font-medium"
          >
            Lumen
          </button>
          <button
            onClick={() => navigate('silkthreadline')}
            className="px-3 py-1.5 rounded-full bg-[#64D2FF]/15 text-[#64D2FF] hover:bg-[#64D2FF]/25 transition whitespace-nowrap font-medium"
          >
            Threadline
          </button>
          <button
            onClick={() => navigate('quietbeacon')}
            className="px-3 py-1.5 rounded-full bg-[#FF9500]/15 text-[#FF9500] hover:bg-[#FF9500]/25 transition whitespace-nowrap font-medium"
          >
            Beacon
          </button>
          <button
            onClick={() => navigate('silkwhisper')}
            className="px-3 py-1.5 rounded-full bg-[#64D2FF]/15 text-[#64D2FF] hover:bg-[#64D2FF]/25 transition whitespace-nowrap font-medium"
          >
            Whisper
          </button>
          <button
            onClick={() => navigate('quietorbit')}
            className="px-3 py-1.5 rounded-full bg-[#64D2FF]/15 text-[#64D2FF] hover:bg-[#64D2FF]/25 transition whitespace-nowrap font-medium"
          >
            Orbit
          </button>
          <button
            onClick={() => navigate('silknest')}
            className="px-3 py-1.5 rounded-full bg-[#0A84FF]/15 text-[#0A84FF] hover:bg-[#0A84FF]/25 transition whitespace-nowrap font-medium"
          >
            Silk Nest
          </button>
          <button
            onClick={() => navigate('aethervelvet')}
            className="px-3 py-1.5 rounded-full bg-[#AF52DE]/15 text-[#AF52DE] hover:bg-[#AF52DE]/25 transition whitespace-nowrap font-medium"
          >
            Velvet
          </button>
          <button
            onClick={() => navigate('quietthread')}
            className="px-3 py-1.5 rounded-full bg-[#0A84FF]/15 text-[#0A84FF] hover:bg-[#0A84FF]/25 transition whitespace-nowrap font-medium"
          >
            Thread
          </button>
          <button
            onClick={() => navigate('silkcollage')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Collage
          </button>
          <button
            onClick={() => navigate('aetherprismdesk')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Prism Desk
          </button>
          <button
            onClick={() => navigate('silkhorizon')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Horizon
          </button>
          <button
            onClick={() => navigate('silkharborprism')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Prism
          </button>
          <button
            onClick={() => navigate('quietharbor')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Harbor
          </button>
          <button
            onClick={() => navigate('planting')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Planting
          </button>
          <button
            onClick={() => navigate('horizoncanvas')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Canvas
          </button>
          <button
            onClick={() => navigate('silkshare')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Silk
          </button>
          <button
            onClick={() => navigate('nexus')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Nexus
          </button>
          <button
            onClick={() => navigate('lumendesk')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Lumen
          </button>
          <button
            onClick={() => navigate('desk')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Desk
          </button>
          <button
            onClick={() => navigate('quietnote')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Note
          </button>
          <button
            onClick={() => navigate('pulse')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Pulse
          </button>
          <button
            onClick={() => navigate('horizondesk')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Horizon Desk
          </button>
          <button
            onClick={() => navigate('studio')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Studio
          </button>
          <button
            onClick={() => navigate('forge')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Forge
          </button>
          <button
            onClick={() => navigate('gallery')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Gallery
          </button>
          <button
            onClick={() => navigate('notes')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Notes
          </button>
          <button
            onClick={() => navigate('timeline')}
            className="px-3 py-1.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition whitespace-nowrap"
          >
            Timeline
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
