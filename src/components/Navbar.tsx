import { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from './Router';
import { useAuth } from './AuthContext';

export default function Navbar() {
  const { navigate, route } = useRouter();
  const { user, logout, isLoggedIn } = useAuth();
  const [open, setOpen] = useState(false);

  const links = [
    { to: 'quietprismdrift', label: 'prism drift' },
    { to: 'quietseahorizon', label: 'sea horizon' },
    { to: 'quietquillhorizon', label: 'quill horizon' },
    { to: 'quietinkhorizon', label: 'ink horizon' },
    { to: 'quietemberforge', label: 'ember forge' },
    { to: 'quietazurehorizon', label: 'azure horizon' },
    { to: 'quietlinenfold', label: 'linen fold' },
    { to: 'quietvelvetlattice', label: 'velvet lattice' },
    { to: 'quietobsidianhorizon', label: 'obsidian horizon' },
    { to: 'quietsilkprism', label: 'silk prism' },
    { to: 'quietglassprism', label: 'glass prism' },
    { to: 'quietnightbloom', label: 'nightbloom' },
    { to: 'quietsilkcurrent', label: 'silk current' },
    { to: 'quietvelvetripple', label: 'velvet ripple' },
    { to: 'quietemberarchive', label: 'ember archive' },
    { to: 'quietlanterngrove', label: 'lantern grove' },
    { to: 'quietlighthouse', label: 'lighthouse' },
    { to: 'quietlumenpool', label: 'lumen pool' },
    { to: 'quietamberdrop', label: 'amber drop' },
    { to: 'quietlinenribbon', label: 'linen ribbon' },
    { to: 'quietpaperfold', label: 'paper fold' },
    { to: 'quiethorizonprism', label: 'horizon prism' },
    { to: 'quietstarfield', label: 'starfield' },
    { to: 'quietsolsticecanopy', label: 'solstice canopy' },
    { to: 'quietlunarcanopy', label: 'lunar canopy' },
    { to: 'quiettideprism', label: 'tide prism' },
    { to: 'quietemberhearth', label: 'ember hearth' },
    { to: 'quietdriftlantern', label: 'drift lantern' },
    { to: 'quietmosaicdesk', label: 'mosaic desk' },
    { to: 'quietcascadestream', label: 'cascade stream' },
    { to: 'quiethorizontimeline', label: 'horizon timeline' },
    { to: 'quietatlasdesk', label: 'atlas desk' },
    { to: 'quietgallerywall', label: 'gallery wall' },
    { to: 'quietcollectiondesk', label: 'collection desk' },
    { to: 'quietwhispercascade', label: 'whisper cascade' },
    { to: 'quiettimelinearchive', label: 'timeline archive' },
    { to: 'quietaurorabloom', label: 'aurora bloom' },
    { to: 'quietauroraveil', label: 'aurora veil' },
    { to: 'quietlumencascade', label: 'lumen cascade' },
    { to: 'quietvelvetthread', label: 'velvet thread' },
    { to: 'quietorbitdesk', label: 'orbit desk' },
    { to: 'quietmasonrygallery', label: 'masonry gallery' },
    { to: 'quietechochamber', label: 'echo chamber' },
    { to: 'quietpulseboard', label: 'pulse board' },
    { to: 'quiettidepool', label: 'tide pool' },
    { to: 'quietsolsticevault', label: 'solstice vault' },
    { to: 'quietembercascade', label: 'ember cascade' },
    { to: 'quietconstellation', label: 'constellation' },
    { to: 'quietstoryline', label: 'storyline' },
    { to: 'quietauroraribbon', label: 'aurora ribbon' },
    { to: 'quietcrystalshelf', label: 'crystal shelf' },
    { to: 'quietlumenforge', label: 'lumen forge' },
    { to: 'quietprismhaven', label: 'prism haven' },
    { to: 'quietnebulashelf', label: 'nebula shelf' },
    { to: 'quietlumenorchard', label: 'lumen orchard' },
    { to: 'quietobsidianlattice', label: 'obsidian lattice' },
    { to: 'quietvelvetcanopy', label: 'velvet canopy' },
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
