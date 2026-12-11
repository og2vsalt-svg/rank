import { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from './Router';
import { useAuth } from './AuthContext';

export default function Navbar() {
  const { navigate, route } = useRouter();
  const { user, logout, isLoggedIn } = useAuth();
  const [open, setOpen] = useState(false);

  const links = [
    { to: 'quietlumencurrent', label: 'current' },
    { to: 'quietlumentidepool', label: 'tidepool' },
    { to: 'quietlumenribbondesk', label: 'ribbon desk' },
    { to: 'quietlumenpinboard', label: 'pinboard' },
    { to: 'quietlumennestdesk', label: 'nest desk' },
    { to: 'quietlumenorbitdesk', label: 'orbit desk' },
    { to: 'quietlumenechodesk', label: 'echo desk' },
    { to: 'quietlumenprismdesk', label: 'prism desk' },
    { to: 'quietapplehorizon', label: 'apple horizon' },
    { to: 'quietlumencascadedesk', label: 'cascade desk' },
    { to: 'quietlumenstack', label: 'lumen stack' },
    { to: 'quietlumenechopath', label: 'echo path' },
    { to: 'quietlumenjournal', label: 'lumen journal' },
    { to: 'quietsilktide', label: 'silk tide' },
    { to: 'quietlumenstory', label: 'lumen story' },
    { to: 'quietlumenharbor', label: 'lumen harbor' },
    { to: 'quietlumenpile', label: 'lumen pile' },
    { to: 'quietsilklattice', label: 'silk lattice' },
    { to: 'quietaurorapath', label: 'aurora path' },
    { to: 'quietlumenriver', label: 'lumen river' },
    { to: 'quietlumenorchard', label: 'lumen orchard' },
    { to: 'quietlumenspiral', label: 'lumen spiral' },
    { to: 'quietlumencanvas', label: 'lumen canvas' },
    { to: 'quietlumenhaven', label: 'lumen haven' },
    { to: 'quietlumengallery', label: 'lumen gallery' },
    { to: 'quietsilkprism', label: 'silk prism' },
    { to: 'quietlumenspectrum', label: 'lumen spectrum' },
    { to: 'quietlumengalaxy', label: 'lumen galaxy' },
    { to: 'quietlumenhorizon', label: 'lumen horizon' },
    { to: 'quietlumenaurora', label: 'lumen aurora' },
    { to: 'quietlumenmosaic', label: 'lumen mosaic' },
    { to: 'quietlumendock', label: 'lumen dock' },
    { to: 'quietfrostgrove', label: 'frost grove' },
    { to: 'quietapplehaven', label: 'apple haven' },
    { to: 'quietlumenvortex', label: 'lumen vortex' },
    { to: 'quietappleorbit', label: 'apple orbit' },
    { to: 'quietappleripple', label: 'apple ripple' },
    { to: 'quietglassshelf', label: 'glass shelf' },
    { to: 'quietapplefolio', label: 'apple folio' },
    { to: 'quietlumencascade', label: 'lumen cascade' },
    { to: 'quietapplewell', label: 'apple well' },
    { to: 'quietlumenindex', label: 'lumen index' },
    { to: 'quietechonote', label: 'echo note' },
    { to: 'quietapplecascade', label: 'apple cascade' },
    { to: 'quietprismwell', label: 'prism well' },
    { to: 'quiethorizonsilk', label: 'horizon silk' },
    { to: 'quietcrystalorbit', label: 'crystal orbit' },
    { to: 'quietlumenatelier', label: 'lumen atelier' },
    { to: 'quietgalaxydesk', label: 'galaxy desk' },
    { to: 'quietsilkecho', label: 'silk echo' },
    { to: 'quietfrostpulse', label: 'frost pulse' },
    { to: 'quietwhisperdesk', label: 'whisper desk' },
    { to: 'quietlumenforge', label: 'lumen forge' },
    { to: 'quietlumenecho', label: 'quiet lumen echo' },
    { to: 'quietdawnpath', label: 'quiet dawn path' },
    { to: 'quietnebula', label: 'quiet nebula' },
    { to: 'quietprismspiral', label: 'prism spiral' },
    { to: 'quietauroraveil', label: 'aurora veil' },
    { to: 'quietember', label: 'quiet ember' },
    { to: 'quietlumenstudio', label: 'lumen studio' },
    { to: 'quietlunar', label: 'quiet lunar' },
    { to: 'quiettidepool', label: 'quiet tidepool' },
    { to: 'quietsolstice', label: 'quiet solstice' },
    { to: 'aetherobservatory', label: 'aether observatory' },
    { to: 'echoharbor', label: 'echo harbor' },
    { to: 'quietstorybook', label: 'quiet storybook' },
    { to: 'velvetribbon', label: 'velvet ribbon' },
    { to: 'silkprism', label: 'silk prism' },
    { to: 'aetherthread', label: 'aether thread' },
    { to: 'lumenhorizoncanvas', label: 'horizon canvas' },
    { to: 'frostecho', label: 'frost echo' },
    { to: 'lumenlibrary', label: 'library' },
    { to: 'applenotedesk', label: 'note desk' },
    { to: 'lumenorbitdesk', label: 'orbit desk' },
    { to: 'quietarchive', label: 'quiet archive' },
    { to: 'pulseorbit', label: 'pulse orbit' },
    { to: 'lumenresonance', label: 'resonance' },
    { to: 'lumenfrostcascade', label: 'frost cascade' },
    { to: 'lumenfrostorbit', label: 'frost orbit' },
    { to: 'quietfrostdesk', label: 'frost desk' },
    { to: 'lumengrove', label: 'lumen grove' },
    { to: 'frostedatelier', label: 'frosted atelier' },
    { to: 'grokdesk', label: 'grok desk' },
    { to: 'lumenprismdesk', label: 'prism desk' },
    { to: 'lumenlattice', label: 'lumen lattice' },
    { to: 'lumencompass', label: 'lumen compass' },
    { to: 'pulsedesk', label: 'pulse desk' },
    { to: 'lumensilkconstellation', label: 'silk constellation' },
    { to: 'lumenfrostsilk', label: 'frost silk' },
    { to: 'lumenauroraorbit', label: 'aurora orbit' },
    { to: 'lumenquietorbit', label: 'quiet orbit' },
    { to: 'lumenfrosthorizon', label: 'frost horizon' },
    { to: 'lumenechohorizon', label: 'echo horizon' },
    { to: 'quietsequencehorizon', label: 'sequence horizon' },
    { to: 'quietcrystalribbon', label: 'crystal ribbon' },
    { to: 'quietprismfold', label: 'prism fold' },
    { to: 'silkechoweave', label: 'silk echo weave' },
    { to: 'lumenauroraweave', label: 'aurora weave' },
    { to: 'lumenauroracascade', label: 'aurora cascade' },
    { to: 'appledroph', label: 'apple drop' },
    { to: 'lumenspiral', label: 'lumen spiral' },
    { to: 'softappleorbit', label: 'apple orbit' },
    { to: 'lumentimeline', label: 'timeline' },
    { to: 'quietmosaicstudio', label: 'mosaic studio' },
    { to: 'lumenprismpath', label: 'prism path' },
    { to: 'lumenripple', label: 'lumen ripple' },
    { to: 'lumentide', label: 'lumen tide' },
    { to: 'aetherorchard', label: 'aether orchard' },
    { to: 'serenedrop', label: 'serene drop' },
    { to: 'lumenstory', label: 'lumen story' },
    { to: 'horizonstudio', label: 'horizon studio' },
    { to: 'whispercascade', label: 'whisper cascade' },
    { to: 'prismboard', label: 'prism board' },
    { to: 'lumenveil', label: 'lumen veil' },
    { to: 'aetherquietledger', label: 'quiet ledger' },
    { to: 'quietlumendrop', label: 'quiet lumen' },
    { to: 'lumenworkshop', label: 'workshop' },
    { to: 'lumensanctum', label: 'sanctum' },
    { to: 'prismatlas', label: 'prism atlas' },
    { to: 'aethergallery', label: 'aether gallery' },
    { to: 'prismloom', label: 'prism loom' },
    { to: 'quietprismvault', label: 'prism vault' },
    { to: 'aurorahorizon', label: 'aurora horizon' },
    { to: 'quietfold', label: 'quiet fold' },
    { to: 'quiettypewriter', label: 'typewriter' },
    { to: 'lumenpalette', label: 'palette' },
    { to: 'lumensilkorbit', label: 'silk orbit' },
    { to: 'aetherripple', label: 'aether ripple' },
    { to: 'quietprismcascade', label: 'prism cascade' },
    { to: 'aetherdrift', label: 'aether drift' },
    { to: 'quietseal', label: 'quiet seal' },
    { to: 'lumenribbon', label: 'lumen ribbon' },
    { to: 'lumendrop', label: 'lumen drop' },
    { to: 'silkloom', label: 'silk loom' },
    { to: 'orbitdesk', label: 'orbit desk' },
    { to: 'lumenjournal', label: 'journal+' },
    { to: 'spectrumhaven', label: 'spectrum haven' },
    { to: 'echoboard', label: 'echo board' },
    { to: 'silkhaven', label: 'silk haven' },
    { to: 'orbitloom', label: 'orbit loom' },
    { to: 'home', label: 'home' },
    { to: 'linkhaven', label: 'link haven' },
    { to: 'aetherweave', label: 'aether weave' },
    { to: 'aetherhorizon', label: 'aether horizon' },
    { to: 'prismhorizon', label: 'prism horizon' },
    { to: 'applehorizon', label: 'apple horizon' },
    { to: 'lumenfilter', label: 'lumen filter' },
    { to: 'sleekdrop', label: 'sleek drop' },
    { to: 'lumenfolio', label: 'folio' },
    { to: 'quietprism', label: 'prism' },
    { to: 'lumenconstellation', label: 'constellation' },
    { to: 'lumenorbit', label: 'orbit' },
    { to: 'prismcollage', label: 'collage' },
    { to: 'lumenstack', label: 'stack' },
    { to: 'quietcapsule', label: 'capsule' },
    { to: 'quietannotatebatch', label: 'annotate batch' },
    { to: 'voicedesk', label: 'voice' },
    { to: 'polaroidstill', label: 'polaroid' },
    { to: 'spectrumdesk', label: 'spectrum' },
    { to: 'aethermosaic', label: 'aether mosaic' },
    { to: 'quietmosaic', label: 'mosaic+' },
    { to: 'albumhaven', label: 'album' },
    { to: 'beacon', label: 'beacon' },
    { to: 'sequencedesk', label: 'sequence desk' },
    { to: 'quietcanvas', label: 'canvas' },
    { to: 'horizonstats', label: 'stats' },
    { to: 'horizonpair', label: 'pair' },
    { to: 'mediahaven', label: 'media' },
    { to: 'annotationdesk', label: 'annotate' },
    { to: 'quietboard', label: 'board' },
    { to: 'lumenplayer', label: 'player' },
    { to: 'qratlas', label: 'qr' },
    { to: 'quietgarden', label: 'garden' },
    { to: 'horizonsequence', label: 'sequence' },
    { to: 'quietthread', label: 'thread+' },
    { to: 'vaultdrop', label: 'vault drop' },
    { to: 'mosaic', label: 'mosaic' },
    { to: 'journal', label: 'journal' },
    { to: 'quietdock', label: 'dock' },
    { to: 'lumennexus', label: 'nexus+' },
    { to: 'lumenshare', label: 'lumen share' },
    { to: 'lumendrift', label: 'drift' },
    { to: 'pulsetimeline', label: 'timeline' },
    { to: 'noteloom', label: 'loom+' },
    { to: 'echoledger', label: 'echo ledger' },
    { to: 'prismstill', label: 'prism still' },
    { to: 'lumenstill', label: 'still+' },
    { to: 'pulseharbor', label: 'pulse+' },
    { to: 'stillharbor', label: 'harbor' },
    { to: 'aethercore', label: 'core+' },
    { to: 'ribbondesk', label: 'ribbon' },
    { to: 'auroraprism', label: 'prism+' },
    { to: 'vault', label: 'vault' },
    { to: 'quietcore', label: 'core' },
    { to: 'markdownforge', label: 'md' },
    { to: 'paletteforge', label: 'palette' },
    { to: 'quietloom', label: 'loom' },
    { to: 'stilldrop', label: 'still' },
    { to: 'quiethorizon', label: 'horizon' },
    { to: 'nexus', label: 'nexus' },
    { to: 'harbornexus', label: 'harbor+' },
    { to: 'cascade', label: 'cascade' },
    { to: 'direct', label: 'direct' },
    { to: 'quietweave', label: 'weave' },
    { to: 'quietpulse', label: 'pulse' },
    { to: 'echopulse', label: 'echo+' },
    { to: 'lumendesk', label: 'lumen' },
    { to: 'lumenquay', label: 'quay' },
    { to: 'lumenforge', label: 'forge' },
    { to: 'lumenprism', label: 'prism desk' },
    { to: 'lumencascade', label: 'cascade+' },
    { to: 'noteforge', label: 'noteforge' },
    { to: 'harborboard', label: 'board+' },
    { to: 'harbor', label: 'harbor' },
    { to: 'echoquay', label: 'echo' },
    { to: 'quietstill', label: 'stilldesk' },
    { to: 'horizonatlas', label: 'atlas' },
    { to: 'horizonthread', label: 'thread' },
    { to: 'share', label: 'shares' },
    { to: 'studio', label: 'studio' },
    { to: 'notes', label: 'notes' },
    { to: 'gallery', label: 'gallery' },
    { to: 'whisperforge', label: 'whisper' },
    { to: 'quietflow', label: 'flow' },
    { to: 'horizonnote', label: 'horizon+' },
    { to: 'quietlock', label: 'lock' },
    { to: 'notewall', label: 'wall' },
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

          <div className="hidden lg:flex items-center gap-1 overflow-x-auto max-w-[70%] no-scrollbar">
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
            <button onClick={() => setOpen(!open)} className="lg:hidden text-neutral-400">
              {open ? 'close' : 'menu'}
            </button>
          </div>
        </motion.nav>
        {open && (
          <div className="lg:hidden mt-2 glass rounded-3xl p-4 space-y-1 max-h-[70vh] overflow-y-auto">
            {links.map((l) => (
              <button key={l.to} onClick={() => { navigate(l.to); setOpen(false); }} className="block w-full text-left px-3 py-2 text-sm text-neutral-300 hover:text-white rounded-xl">{l.label}</button>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
