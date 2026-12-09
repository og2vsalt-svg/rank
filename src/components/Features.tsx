import { motion } from 'framer-motion';
import { useRouter } from './Router';

const features = [
  { title: 'Quiet Lumen Ribbon', desc: 'Drop several local files. They settle into a living flowing ribbon of frosted glass cards with staggered Apple-style springs. Shared title, per-file quiet notes, warm accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact.', to: 'quietlumenribbon' },
  { title: 'Quiet Lumen Spectrum', desc: 'Drop several local files. They settle into a living spectrum of frosted glass cards with soft color drifts and staggered Apple-style springs. Shared title, quiet notes, cool accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact.', to: 'quietlumenspectrum' },
  { title: 'Quiet Apple Canopy', desc: 'Drop several local files. They settle into a living canopy of frosted glass leaves with staggered Apple-style springs. Shared title, quiet note, and cool accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact.', to: 'quietapplecanopy' },
  { title: 'Quiet Apple Meadow', desc: 'Drop several local files. They settle into a living meadow of frosted glass cards with staggered Apple-style springs. Shared title, quiet note, and cool accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact.', to: 'quietapplemeadow' },
  { title: 'Quiet Apple Nexus', desc: 'Drop local files into a living connected nexus of frosted glass cards. They settle with staggered Apple-style springs. Shared title, per-file quiet notes, cool accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact.', to: 'quietapplenexus' },
  { title: 'Quiet Frost Grove', desc: 'Plant local files as quiet frost-covered trees in a living grove. They sprout with staggered Apple-style springs on frosted glass. Shared title, per-tree quiet notes, cool accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact.', to: 'quietfrostgrove' },
  { title: 'Quiet Apple Cascade', desc: 'Drop local files into a living Apple-style cascade of floating prisms. They settle with staggered springs on frosted glass. Per-file quiet notes, shared title and cool accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact.', to: 'quietapplecascade' },
  { title: 'Quiet Prism Well', desc: 'Drop local files into a living prism well. They settle with concentric ripples and staggered Apple-style springs on frosted glass. Per-prism quiet notes, shared title and cool accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Different from the pure file vault. All prior features remain fully intact.', to: 'quietprismwell' },
  { title: 'Quiet Lumen Atelier', desc: 'Arrange local files as floating glass panels in a quiet atelier. Reorder with soft springs, individual quiet notes, shared title and accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Different from the pure file vault.', to: 'quietlumenatelier' },
  { title: 'Quiet Galaxy Desk', desc: 'Place local files into a living orbiting galaxy. Staggered Apple-style springs, shared title and quiet note, cool accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Different from the pure file vault.', to: 'quietgalaxydesk' },
  { title: 'Quiet Lumen Horizon', desc: 'Arrange local files along a quiet horizon. Reorder with soft springs, per-file notes, shared title and accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Different from the pure file vault.', to: 'quietlumenhorizon' },
  { title: 'Quiet Aurora Veil', desc: 'Drop local files as soft layers of a living aurora veil. Adjust opacity and depth per layer. Quiet notes, shared title and cool accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Different from the pure file vault.', to: 'quietauroraveil' },
  { title: 'Quiet Ember', desc: 'Kindle local files into a warm sequential ember. Soft springs, per-file notes, shared title and caption, amber accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Different from the pure file vault.', to: 'quietember' },
  { title: 'Quiet Storybook', desc: 'Arrange local files into sequential pages of a quiet storybook. Soft springs, gentle notes per page, warm accent. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Different from the pure file vault.', to: 'quietstorybook' },
  { title: 'Pulse Orbit', desc: 'Drop local files into a living pulsing orbit. They settle with staggered Apple-style springs. Per-file quiet notes and accent color. Soft size warnings only — never hard limits. Every resulting link ships with a polished Discord embed. Human-crafted springs on frosted glass. Different from the pure file vault.', to: 'pulseorbit' },
  { title: 'Lumen Forge', desc: 'Drop local files. Shape shared title, caption, and accent. Staggered Apple-style springs. Soft size warnings only — never hard limits. Polished Discord embeds on every link. Different from the pure file vault.', to: 'lumenforge' },
  { title: 'Lumen Frost Cascade', desc: 'Drop local files into a living frost cascade. They settle with staggered Apple-style springs and cool glows. Per-file notes. Soft size warnings only. Polished Discord embeds on every link. Different from the pure file vault.', to: 'lumenfrostcascade' },
  { title: 'Lumen Grove', desc: 'Plant local files into a living grove. They sprout with staggered Apple-style springs. Quiet notes per file. Soft size warnings only. Polished Discord embeds on every link. Different from the pure file vault.', to: 'lumengrove' },
  { title: 'Lumen Studio', desc: 'Shape Discord embed title, caption and accent with live preview, then drop local files. Soft size warnings only. Polished embeds. Different from the pure file vault.', to: 'lumenstudio' },
  { title: 'Lumen Canvas', desc: 'Drop images and files onto a living canvas. They settle with staggered Apple springs. Attach quiet notes. Soft size warnings only. Every link ships with a polished Discord embed.', to: 'lumencanvas' },
  { title: 'Lumen Quill', desc: 'Write a quiet note. It seals as a polished .txt file with Discord embeds. Soft size warnings only. Different from the pure file vault.', to: 'lumenquill' },
  { title: 'Lumen Nebula', desc: 'Drop local files into a soft nebula. They drift with staggered Apple springs and gentle glows. Per-file notes. Soft size warnings only. Polished Discord embeds.', to: 'lumenebula' },
  { title: 'Lumen Lattice', desc: 'Drop local files into a refined lattice. Soft grid, staggered Apple springs, per-file notes. Soft size warnings only. Polished Discord embeds.', to: 'lumenlattice' },
  { title: 'Lumen Compass', desc: 'Files settle around a living compass with directions and notes. Apple springs. Soft warnings only. Discord embeds.', to: 'lumencompass' },
  { title: 'Quiet Lumen Share', desc: 'Drop local files into a quiet desk. Staggered Apple springs, per-file notes, soft size warnings only. Polished Discord embeds.', to: 'quietlumenshare' },
  { title: 'Lumen Echo Horizon', desc: 'Living horizontal horizon with staggered Apple springs and per-file notes.', to: 'lumenechohorizon' },
  { title: 'Lumen Prism Fold', desc: 'Living sequential prism fold with refracting color shifts and per-file notes.', to: 'lumenprismfold' },
  { title: 'Quiet Crystal Ribbon', desc: 'Living crystal ribbon with per-file notes and soft refraction glows.', to: 'quietcrystalribbon' },
  { title: 'File Vault', desc: 'Local + cloud files. Soft warnings only. Folders, search, starring.', to: 'vault' },
  { title: 'Recent Shares', desc: 'Public shares with polished Discord embeds on every link.', to: 'share' },
  { title: 'Lumen Timeline', desc: 'Vertical timeline of files with quiet notes and Apple springs.', to: 'lumentimeline' },
  { title: 'Aether Orchard', desc: 'Plant files that grow with soft spring motion.', to: 'aetherorchard' },
];

export default function Features() {
  const { navigate } = useRouter();

  return (
    <section className="py-20 px-6 max-w-5xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        className="text-center mb-12"
      >
        <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-white">quiet tools</h2>
        <p className="text-neutral-500 mt-3">All prior features remain. Soft warnings only. No boosting.</p>
      </motion.div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {features.map((f, i) => (
          <motion.button
            key={f.to}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.04, type: 'spring', stiffness: 120, damping: 20 }}
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate(f.to)}
            className="glass rounded-2xl p-5 text-left"
          >
            <h3 className="text-white font-medium mb-1.5">{f.title}</h3>
            <p className="text-neutral-400 text-sm leading-relaxed">{f.desc}</p>
          </motion.button>
        ))}
      </div>
    </section>
  );
}
