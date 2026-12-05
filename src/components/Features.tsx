import { motion } from 'react';
import { useRouter } from './Router';

const features = [
  { title: 'Lumen Aurora Cascade', desc: 'Drop local files into a living sequential cascade. Each settles with a soft delayed spring and shifting aurora glow. Shared title and accent. Soft size warnings only. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass. Different from the pure file vault. All prior desks remain fully intact.', to: 'lumenauroracascade', icon: '≈' },
  { title: 'Silk Drift', desc: 'Drop local files into a living sequential silk path. Each drifts in with a soft delayed spring and carries its own quiet note. Shared title and accent. Soft size warnings only. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass. Different from the pure file vault. All prior desks remain fully intact.', to: 'silkdrift', icon: '≈' },
  { title: 'Quiet Echo Path', desc: 'Drop local files into a living sequential echo path. Each arrives with a soft delayed spring, carrying its quiet note. Shared title and accent. Soft size warnings only. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass. Different from the pure file vault. All prior desks remain fully intact.', to: 'quietechopath', icon: '≈' },
  { title: 'Lumen Spiral', desc: 'Drop local files into a living spiral path. They settle with staggered Apple-style springs along the curve. Attach a quiet note to each. Soft size warnings only. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass. Different from the pure file vault. All prior desks remain fully intact.', to: 'lumenspiral', icon: '◎' },
  { title: 'Lumen Harbor Fold', desc: 'Drop local files into a living sequential fold. Each step settles with a soft page-turn spring. Attach a quiet note. Shared title and cyan accent. Soft size warnings only. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass. Different from the pure file vault. All prior desks remain fully intact.', to: 'lumenharborfold', icon: '→' },
  { title: 'Soft Apple Orbit', desc: 'Drop local files into a living orbital ring. They settle with staggered Apple-style springs around a shared title and accent. Attach a quiet note to each. Soft size warnings only. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass. Different from the pure file vault. All prior desks remain fully intact.', to: 'softappleorbit', icon: '◎' },
  { title: 'Lumen Timeline', desc: 'Drop local files into a living vertical timeline. Attach a quiet note to each step. Shared title and accent. Soft size warnings only. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass. Different from the pure file vault.', to: 'lumentimeline', icon: '↓' },
  { title: 'Quiet Mosaic Studio', desc: 'Drop local files into a living mosaic. Give each tile its own note and accent. Soft size warnings only. Every tile becomes a polished Discord embed link. Apple-style springs on frosted glass. Different from the pure file vault.', to: 'quietmosaicstudio', icon: '▦' },
  { title: 'Lumen Ripple', desc: 'Drop local files. They expand outward in soft concentric ripples under one shared title, caption, and cyan accent. Attach a quiet note to each. Every resulting link ships with a polished Discord embed. Soft size warnings only. All prior desks remain fully intact.', to: 'lumenripple', icon: '≈' },
  { title: 'Lumen Tide', desc: 'Drop local files. They wash in with staggered wave springs under one shared title, caption, and soft blue accent. Attach a quiet note to each. Every resulting link ships with a polished Discord embed. Soft size warnings only. All prior desks remain fully intact.', to: 'lumentide', icon: '≈' },
  { title: 'Aether Orchard', desc: 'Plant local files into a living orchard. They grow with soft spring motion under one shared title, caption, and green accent. Attach a quiet note to each tree. Every resulting link ships with a polished Discord embed. Soft size warnings only. All prior desks remain fully intact.', to: 'aetherorchard', icon: '🌳' },
  { title: 'Quiet Silk Path', desc: 'Drop local files into a living sequential silk path. Attach a quiet note to each step. Shared title and soft accent. Soft size warnings only. Every step becomes a polished Discord embed link. Apple-style springs on frosted glass. Different from the pure file vault. All prior desks remain fully intact.', to: 'quietsilkpath', icon: '≈' },
  { title: 'Aether Halo', desc: 'Drop several local files into an orbital aether halo with staggered Apple-style springs. Shared caption. Soft size warnings only. Every resulting link ships with a polished Discord embed. Different from the pure file vault.', to: 'aetherhalo', icon: '◎' },
  { title: 'Quiet Halo', desc: 'Drop local files. They settle into a soft orbiting halo of glass. Give each a quiet note. Soft size warnings only. Every link unfurls a polished Discord card. Apple-style spring motion.', to: 'quiethalo', icon: '◎' },
  { title: 'Pulse Drop', desc: 'Drop several local files into a living grid. Live image previews, quiet note on each. Publish the batch as polished shares. Soft size warnings only. Every link ships with a Discord embed. Apple-style springs on frosted glass. Different from the pure file vault.', to: 'pulsedrop', icon: '↓' },
  { title: 'Lumen Story', desc: 'Write a living multi-chapter story. Each chapter seals as its own polished .txt share with Discord embeds. Shared title and accent. Soft size warnings only — never hard limits. Apple-style springs on frosted glass. Different from the pure file vault. All prior desks remain fully intact.', to: 'lumenstory', icon: '✎' },
  { title: 'Whisper Cascade', desc: 'Drop several local files into a living cascade. Attach a quiet note to each step. Shared caption and accent. Soft size warnings only — never hard limits. Every step becomes a polished Discord embed link. Apple-style springs on frosted glass. Different from the pure file vault. All prior desks remain fully intact.', to: 'whispercascade', icon: '↓' },
  { title: 'Quiet Path', desc: 'Drop local files into a living sequential path. Attach a quiet note to each step. Shared title and accent. Soft size warnings only — never hard limits. Every step becomes a polished Discord embed link. Apple-style springs on frosted glass. Different from the pure file vault. All prior desks remain fully intact.', to: 'quietpath', icon: '→' },
  { title: 'Aether Frame', desc: 'Drop local files into a living frame with soft spring borders. Shared caption and accent. Soft size warnings only. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass. Different from the pure file vault.', to: 'aetherframe', icon: '▢' },
  { title: 'Quiet Sequence', desc: 'Drop local files into a living numbered sequence. Attach a quiet note to each step. Soft size warnings only. Every step becomes a polished Discord embed link. Apple-style springs on frosted glass. Different from the pure file vault.', to: 'quietsequence', icon: '∴' },
  { title: 'Lumen Nest', desc: 'Drop several local files into a living nest. They settle in soft concentric rings with Apple-style springs. Shared caption. Soft size warnings only. Every resulting link ships with a polished Discord embed. Different from the pure file vault.', to: 'lumennest', icon: '◎' },
  { title: 'Lumen Veil', desc: 'Drop several local files. Each reveals itself with a gentle spring veil. Shared caption optional. Soft size warnings only. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass. Different from the pure file vault.', to: 'lumenveil', icon: '✧' },
  { title: 'Aether Quiet Ledger', desc: 'Drop local files into a living ledger. Numbered entries, per-file notes, shared caption. Soft size warnings only. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass. Different from the pure file vault.', to: 'aetherquietledger', icon: '◎' },
  { title: 'Lumen Workshop', desc: 'Interactive multi-file workshop. Drop several local files, attach a quiet note to each, reorder freely, set a shared title and accent, then publish the collection. Every piece becomes its own polished share with a professional Discord embed. Soft size warnings only. Apple-style springs on frosted glass. Different from the pure file vault.', to: 'lumenworkshop', icon: '⚒' },
  { title: 'Lumen Sanctum', desc: 'Drop several local files into a living sanctum. They float with soft spring orbits. Shared title and quiet vow. Soft size warnings only. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass. Different from the pure file vault.', to: 'lumensanctum', icon: '✧' },
  { title: 'Lumen Codex', desc: 'Living sequential pages of files and notes with page-turn springs. Shared title. Soft size warnings only. Every page becomes a polished Discord embed link. Apple-style springs on frosted glass. Different from the file vault.', to: 'lumencodex', icon: '📖' },
  { title: 'Aether Atlas', desc: 'Spatial floating constellation of recent shares. Drop new files into the center. Soft size warnings only. Polished Discord embeds on every link. Apple-style springs on frosted glass.', to: 'aetheratlas', icon: '✧' },
  { title: 'Orbit Still', desc: 'One quiet file in a living orbit with soft spring motion. Optional caption. Soft size warnings only. Polished Discord embeds on the link. Apple-style springs on frosted glass.', to: 'orbitstill', icon: '◎' },
  { title: 'Prism Whisper', desc: 'Drop one local file. Shape its prism accent and attach a soft whisper. Soft size warnings only. Polished Discord embeds on every link. Apple-style springs on frosted glass.', to: 'prismwhisper', icon: '◇' },
  { title: 'Aurora Horizon', desc: 'Drop local files that settle on a living horizon with aurora glows and Apple-style springs. Shared caption. Soft size warnings only. Polished Discord embeds on every link. A different desk.', to: 'aurorahorizon', icon: '≈' },
  { title: 'Quiet Fold', desc: 'Drop local files that fold into a quiet volume with page-turn springs. Shared note. Soft size warnings only. Polished Discord embeds on every link. Different from the file vault.', to: 'quietfold', icon: '✎' },
  { title: 'Lumen Echo', desc: 'Drop several local files that echo into place with staggered spring arrivals. Shared caption and living accent. Soft size warnings only. Every resulting link ships with a polished Discord embed. Apple-style springs on frosted glass. Different from the file vault.', to: 'lumenecho', icon: '≈' },
  { title: 'Quiet Typewriter', desc: 'Write a long-form note on a quiet typewriter desk. Soft length warnings only. Seals as a polished .txt share with Discord embeds. Apple-style springs on frosted glass. Different from the file vault.', to: 'quiettypewriter', icon: '✎' },
  { title: 'Lumen Palette', desc: 'Shape a small living color palette and seal it as a polished JSON share. Soft notes only. Discord embeds on every link. Apple springs. A different desk.', to: 'lumenpalette', icon: '◇' },
  { title: 'Lumen Silk Orbit', desc: 'Drop several local files into a living silk orbit. Staggered spring arrivals, shared caption, living accent. Soft size warnings only. Polished Discord embeds on every link. Apple-style springs on frosted glass.', to: 'lumensilkorbit', icon: '≈' },
  { title: 'Aether Drift', desc: 'Drop several local files that drift into place with staggered spring animations. Shared caption and living accent. Soft size warnings only. Polished Discord embeds on every link. Apple-style springs on frosted glass.', to: 'aetherdrift', icon: '≈' },
  { title: 'Quiet Seal', desc: 'Drop one local file. Attach a seal note and optional password. Soft size warnings only. Polished Discord embeds on every link. Apple-style springs on frosted glass.', to: 'quietseal', icon: '◇' },
  { title: 'Lumen Ribbon', desc: 'Drop several local files into a living flowing ribbon. Shared note and accent. Soft size warnings only. Polished Discord embeds on every link. Apple-style springs on frosted glass.', to: 'lumenribbon', icon: '≈' },
  { title: 'Lumen Harbor', desc: 'Drop several local files into one quiet harbor. Shared note and living accent. Soft size warnings only. Polished Discord embeds on every link. Apple-style springs on frosted glass.', to: 'lumenharbor', icon: '⌂' },
  { title: 'Aether Weave', desc: 'Drop local files into a living woven ribbon. Staggered springs, shared caption, accent glow. Soft size warnings only. Polished Discord embeds on every link. Apple-style springs on frosted glass.', to: 'aetherweave', icon: '≈' },
  { title: 'Quiet Prism', desc: 'Drop one local file into a living prism. Shape the accent color live. Soft size warnings only. Polished Discord embeds on every link. Apple-style springs on frosted glass.', to: 'quietprism', icon: '◇' },
  { title: 'Lumen Constellation', desc: 'Drop local files into a living star field. Each settles as its own polished share with a Discord embed on every link. Soft size warnings only. Apple-style springs on frosted glass.', to: 'lumenconstellation', icon: '★' },
  { title: 'Prism Collage', desc: 'Drop local images into a living collage with soft rotations. Publish each as a polished share. Soft size warnings only. Polished Discord embeds on every link. Apple-style springs on frosted glass.', to: 'prismcollage', icon: '▦' },
  { title: 'Lumen Stack', desc: 'Drop local images into a physical photo stack with soft offsets and rotations. Publish the whole stack. Soft size warnings only. Polished Discord embeds on every link. Apple-style springs on frosted glass.', to: 'lumenstack', icon: '▣' },
  { title: 'Quiet Annotate Batch', desc: 'Drop several local files, attach a quiet note and accent to each one. Shared caption optional. Soft size warnings only. Polished Discord embeds on every link. Apple-style springs on frosted glass.', to: 'quietannotatebatch', icon: '✎' },
  { title: 'Voice Desk', desc: 'Record a quiet voice note from your microphone and publish it as a polished share. Soft size notes only. Discord embeds on every link. Apple springs.', to: 'voicedesk', icon: '●' },
  { title: 'Polaroid Still', desc: 'Turn any local image into a quiet polaroid with caption. Publish as a polished image share. Soft size warnings only. Discord embeds ready.', to: 'polaroidstill', icon: '□' },
  { title: 'Quiet Compare', desc: 'Two local files side by side. Inspect sizes, then publish both as polished shares. Soft size warnings only. Discord embeds on every link. Apple springs.', to: 'quietcompare', icon: '↔' },
  { title: 'Media Haven', desc: 'Quiet drops for audio, video, and images with native players. Soft size notes only. Polished Discord embeds on every link. Apple springs.', to: 'mediahaven', icon: '▶' },
  { title: 'Annotation Desk', desc: 'Drop one file and attach quiet annotations. Soft size warnings only. Polished Discord embeds. Apple-style springs.', to: 'annotationdesk', icon: '✎' },
  { title: 'Quiet Board', desc: 'Living public board for notes and files. Soft size warnings only. Every post ships with polished Discord embeds.', to: 'quietboard', icon: '▢' },
  { title: 'Lumen Sketch', desc: 'Quiet canvas for drawing moments. Publish as polished image shares. Soft size notes only. Discord embeds ready. Apple springs.', to: 'lumensketch', icon: '✎' },
  { title: 'Still Haven', desc: 'Refined multi-file drop into a still haven. Shared note and accent. Soft size warnings only. Polished Discord embeds on every link. Apple springs.', to: 'stillhaven', icon: '⌂' },
  { title: 'Quiet Garden', desc: 'Plant local files into a living garden. Shared note and accent. Soft size warnings only. Polished Discord embeds on every link. Apple springs.', to: 'quietgarden', icon: '⚘' },
  { title: 'Horizon Sequence', desc: 'Numbered sequence of local files and short notes under a shared title. Soft size warnings only. Polished Discord embeds on every link. Apple springs.', to: 'horizonsequence', icon: '∴' },
  { title: 'Mosaic', desc: 'Compose a living grid of images or files. Per-tile notes, shared title and accent. Soft size warnings only. Polished Discord embeds on every link. Apple springs.', to: 'mosaic', icon: '▦' },
  { title: 'Journal', desc: 'Sequential quiet notes under one title. Each becomes a polished .txt share. Soft length notes only. Discord embeds ready.', to: 'journal', icon: '✎' },
  { title: 'Lumen Nexus', desc: 'Quiet central drop for files and short notes. Soft size warnings only. Polished Discord embeds on every link. Apple springs.', to: 'lumennexus', icon: '◇' },
  { title: 'Lumen Share', desc: 'One file, live Discord card preview, accent and caption. Soft size warnings only. Polished embeds. Apple springs.', to: 'lumenshare', icon: '◇' },
  { title: 'Echo Ledger', desc: 'Multi-file quiet ledger with shared note and accent. Soft size warnings only. Polished Discord embeds on every link. Apple springs.', to: 'echoledger', icon: '◎' },
  { title: 'Lumen Still', desc: 'Refined single-file drop with optional lock and accent. Soft size warnings only. Polished Discord embeds on every link.', to: 'lumenstill', icon: '○' },
  { title: 'Pulse Harbor', desc: 'Living visual board of recent public shares with search. Apple springs. Discord embeds on every link.', to: 'pulseharbor', icon: '∿' },
  { title: 'Aurora Prism', desc: 'Multi-file drop with per-file accent colors and shared caption. Soft size warnings only. Polished Discord embeds on every link.', to: 'auroraprism', icon: '◇' },
  { title: 'Quiet Core', desc: 'Central file hosting. Multi-file drops with shared caption and accent. Soft size warnings only. Polished Discord embeds on every link.', to: 'quietcore', icon: '◆' },
  { title: 'Vault', desc: 'Local file management. Search, folders, star, publish to Discord-ready links. Soft warnings only.', to: 'vault', icon: '▣' },
  { title: 'Quiet Loom', desc: 'Weave several local files under one shared note and accent. Soft size warnings only. Discord embeds on every link.', to: 'quietloom', icon: '◇' },
  { title: 'Stillwater', desc: 'A single quiet surface. Drop one file. Soft size warnings only. Polished Discord embeds.', to: 'stillwater', icon: '○' },
  { title: 'Wave Drop', desc: 'Files arrive in sequence. Multi-file drops with live progress. Discord embeds on every link.', to: 'wavedrop', icon: '≈' },
  { title: 'Still Drop', desc: 'Focused single-file share with live caption and accent. Instant polished embed link.', to: 'stilldrop', icon: '→' },
  { title: 'Nexus', desc: 'Central overview of recent public shares plus quick drop. Everything stays.', to: 'nexus', icon: '◆' },
  { title: 'Cascade', desc: 'Elegant multi-file batch drops. Publish a whole cascade with polished Discord embeds.', to: 'cascade', icon: '↓' },
  { title: 'Direct Share', desc: 'Upload a local file straight to the database and get a polished Discord embed link instantly.', to: 'direct', icon: '→' },
  { title: 'Horizon Thread', desc: 'Spin a numbered sequence of local files with a shared title. Soft size warnings only. Discord embeds on every link.', to: 'horizonthread', icon: '∴' },
  { title: 'Lumen Prism', desc: 'Craft the accent and caption of a share before you drop. Quiet color studies with live preview.', to: 'lumenprism', icon: '◇' },
  { title: 'Embed Studio', desc: 'Preview and craft rich Discord cards before sharing. Every link looks professional.', to: 'studio', icon: '✦' },
  { title: 'Notes Desk', desc: 'Quick text notes that become shareable file links with embeds.', to: 'notes', icon: '✎' },
  { title: 'Gallery', desc: 'Visual cards and image previews. Soft size warnings only. Discord embeds on every link.', to: 'gallery', icon: '▦' }
];

export default function Features() {
  const { navigate } = useRouter();

  return (
    <section className="py-20 px-6 max-w-6xl mx-auto">
      <div className="text-center mb-12">
        <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-white">Desks</h2>
        <p className="text-neutral-400 mt-2 text-sm">Many ways to share. All prior features remain fully intact.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {features.map((f, i) => (
          <motion.button
            key={f.to}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 90, damping: 18, delay: i * 0.015 }}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.985 }}
            onClick={() => navigate(f.to)}
            className="glass rounded-3xl p-6 text-left border border-white/5 hover:border-white/15 transition group"
          >
            <div className="text-2xl mb-3 opacity-80">{f.icon}</div>
            <h3 className="text-[17px] font-medium text-white mb-1.5 group-hover:text-[#0A84FF] transition">{f.title}</h3>
            <p className="text-[13.5px] text-neutral-400 leading-relaxed line-clamp-4">{f.desc}</p>
          </motion.button>
        ))}
      </div>
    </section>
  );
}
