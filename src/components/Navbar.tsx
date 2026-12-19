import { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from './Router';
import { useAuth } from './AuthContext';

export default function Navbar() {
  const { navigate, route } = useRouter();
  const { user, logout, isLoggedIn } = useAuth();
  const [open, setOpen] = useState(false);

  const links = [
    { to: 'quietvelvetcanopy', label: 'velvet canopy' },
    { to: 'quietsilkcascade', label: 'silk cascade' },
    { to: 'quietpearlmist', label: 'pearl mist' },
    { to: 'quietsilkorchard', label: 'silk orchard' },
    { to: 'quietvelvetweave', label: 'velvet weave' },
    { to: 'quietlinenfold', label: 'linen fold' },
    { to: 'quietambercascade', label: 'amber cascade' },
    { to: 'quietsilkveil', label: 'silk veil' },
    { to: 'quietfrostedprism', label: 'frosted prism' },
    { to: 'quietembercascade', label: 'ember cascade' },
    { to: 'quiethorizonveil', label: 'horizon veil' },
    { to: 'quietlumenwhisper', label: 'lumen whisper' },
    { to: 'quietcascadeprism', label: 'cascade prism' },
    { to: 'quietlumendrift', label: 'lumen drift' },
    { to: 'quietlumencascade', label: 'lumen cascade' },
    { to: 'quietechoweave', label: 'echo weave' },
    { to: 'quietaethergarden', label: 'aether garden' },
    { to: 'quietlumensilk', label: 'lumen silk' },
    { to: 'quietsilkgallery', label: 'silk gallery' },
    { to: 'quietfrostedledger', label: 'frosted ledger' },
    { to: 'quietnightsky', label: 'night sky' },
    { to: 'quietlumenshore', label: 'lumen shore' },
    { to: 'quietanchordesk', label: 'anchor desk' },
    { to: 'quietsanctumdesk', label: 'sanctum desk' },
    { to: 'quietweavedesk', label: 'weave desk' },
    { to: 'quietstudiodesk', label: 'studio desk' },
    { to: 'quietarchivedesk', label: 'archive desk' },
    { to: 'quietgallerywall', label: 'gallery wall' },
    { to: 'quietsolacedesk', label: 'solace desk' },
    { to: 'quietlibrary', label: 'library' },
    { to: 'quietemberharbor', label: 'ember harbor' },
    { to: 'quietsolsticedesk', label: 'solstice desk' },
    { to: 'quietpolaroiddesk', label: 'polaroid desk' },
    { to: 'quietemberdesk', label: 'ember desk' },
    { to: 'quietzenithdesk', label: 'zenith desk' },
    { to: 'quietauroradesk', label: 'aurora desk' },
    { to: 'quietcanvas', label: 'canvas' },
    { to: 'quiettimeline', label: 'timeline' },
    { to: 'quietprismdesk', label: 'prism desk' },
    { to: 'quietstackdesk', label: 'stack desk' },
    { to: 'quietlanterndesk', label: 'lantern desk' },
    { to: 'quietpulsedesk', label: 'pulse desk' },
    { to: 'quietobservatory', label: 'observatory' },
    { to: 'quietchronicle', label: 'chronicle' },
    { to: 'quietmeridiandesk', label: 'meridian desk' },
    { to: 'quietvoice', label: 'voice' },
    { to: 'quietnest', label: 'nest' },
    { to: 'quietsnippet', label: 'snippet' },
    { to: 'quietqr', label: 'qr' },
    { to: 'quietaethercore', label: 'core' },
    { to: 'quietaethermosaic', label: 'mosaic' },
    { to: 'quietaetherripple', label: 'ripple' },
    { to: 'quietaetherorbit', label: 'orbit' },
    { to: 'quietaetherlattice', label: 'lattice' },
    { to: 'quietaetherbreath', label: 'breath' },
    { to: 'quietaethersanctuary', label: 'sanctuary' },
    { to: 'quietillumination', label: 'illumination' },
    { to: 'quietaethernest', label: 'aether nest' },
    { to: 'quietaetherwave', label: 'aether wave' },
    { to: 'quietaetherfold', label: 'aether fold' },
    { to: 'quietaethercurrent', label: 'aether current' },
    { to: 'quietaetherecho', label: 'aether echo' },
    { to: 'quietaetherharbor', label: 'aether harbor' },
    { to: 'quietgallery', label: 'gallery' },
    { to: 'quietjournal', label: 'journal' },
    { to: 'quietcascade', label: 'cascade' },
    { to: 'quietconstellation', label: 'constellation' },
    { to: 'quietpolaroid', label: 'polaroid' },
    { to: 'quietorchard', label: 'orchard' },
    { to: 'quietlockbox', label: 'lockbox' },
    { to: 'quietdune', label: 'dune' },
    { to: 'quietlumenpulse', label: 'pulse' },
    { to: 'quietlumenmist', label: 'mist' },
    { to: 'quietmeadow', label: 'meadow' },
    { to: 'quietcanopy', label: 'canopy' },
    { to: 'quietlattice', label: 'lattice' },
    { to: 'quietbreeze', label: 'breeze' },
    { to: 'quietlumencanvas', label: 'canvas' },
    { to: 'quietlumenhorizon', label: 'horizon' },
    { to: 'quietlumenprism', label: 'prism' },
    { to: 'quietlumenanchor', label: 'anchor' },
    { to: 'quietlumenharbor', label: 'harbor' },
    { to: 'quietlumenatelier', label: 'atelier' },
    { to: 'quietnoteforge', label: 'forge' },
    { to: 'quietlumennexus', label: 'nexus' },
    { to: 'quietlumengallery', label: 'lumen gallery' },
    { to: 'quietlumenbloom', label: 'bloom' },
    { to: 'quietlumenorbit', label: 'orbit' },
    { to: 'quietlumenweave', label: 'weave' },
    { to: 'quietstudio', label: 'studio' },
    { to: 'vault', label: 'vault' },
    { to: 'share', label: 'shares' },
    { to: 'home', label: 'home' },
  ];

  return (
    <header className="fixed top-0 inset-x-0 z-50">
      <div className="max-w-5xl mx-auto px-5">
        <motion.nav
          initial={{ y: -12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 140, damping: 22 }}
          className="mt-4 glass rounded-full px-5 py-2.5 flex items-center justify-between"
        >
          <button
            onClick={() => navigate('home')}
            className="text-sm font-semibold tracking-tight text-white shrink-0"
          >
            rank<span className="text-[#0A84FF]">vault</span>
          </button>

          <div className="hidden md:flex items-center gap-1 overflow-x-auto">
            {links.map((l) => (
              <button
                key={l.to}
                onClick={() => navigate(l.to)}
                className={`px-3 py-1.5 rounded-full text-[13px] transition shrink-0 ${route === l.to || (l.to === 'home' && !route) ? 'bg-white/10 text-white' : 'text-neutral-400 hover:text-white'}`}
              >
                {l.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isLoggedIn ? (
              <>
                <span className="hidden sm:inline text-xs text-neutral-500">{user?.username}</span>
                <button onClick={logout} className="text-xs text-neutral-400 hover:text-white">out</button>
              </>
            ) : (
              <button onClick={() => navigate('login')} className="text-xs text-neutral-400 hover:text-white">in</button>
            )}
            <button onClick={() => setOpen(!open)} className="md:hidden text-neutral-400">
              {open ? 'close' : 'menu'}
            </button>
          </div>
        </motion.nav>
        {open && (
          <div className="md:hidden mt-2 glass rounded-3xl p-4 space-y-1 max-h-80 overflow-y-auto">
            {links.map((l) => (
              <button key={l.to} onClick={() => { navigate(l.to); setOpen(false); }} className="block w-full text-left px-3 py-2 text-sm text-neutral-300 hover:text-white rounded-xl">{l.label}</button>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
