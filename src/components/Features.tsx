import { motion } from 'framer-motion';
import { useRouter } from './Router';

const features = [
  {
    title: 'Lumen Horizon Silk',
    desc: 'Drop local files into a quiet horizontal silk flow. Cards drift side-by-side with staggered Apple spring lifts and soft sequential silk motion. Shared caption, living accent, per-item notes, Discord-ready links that publish to the public database. Soft size warnings only — distinct silk horizon arrangement.',
    route: 'lumenhorizonsilk',
  },
  {
    title: 'Lumen Cascade',
    desc: 'Drop local files into a soft cascading waterfall. Cards fall with staggered Apple spring lifts and gentle sequential drift. Shared caption, living accent, per-item notes, Discord-ready links that publish to the public database. Soft size warnings only — distinct cascade arrangement.',
    route: 'lumencascade',
  },
  {
    title: 'Lumen Horizon Desk',
    desc: 'Drop local files into a layered horizon. Cards settle with staggered Apple springs and gentle depth perspective. Shared caption, living accent, Discord-ready links that publish to the public database. Soft size warnings only — distinct horizon arrangement.',
    route: 'lumenhorizondesk',
  },
  {
    title: 'Lumen Breeze',
    desc: 'Drop local files into a soft horizontal breeze. Cards float with gentle sway and staggered Apple spring lifts. Shared caption, living accent, Discord-ready links that publish to the public database. Soft size warnings only — distinct breeze arrangement.',
    route: 'lumenbreeze',
  },
  {
    title: 'Lumen Ripple Desk',
    desc: 'Drop local files into a quiet desk of gentle ripples. Cards float with staggered Apple spring lifts and soft concentric motion. Shared caption, living accent, Discord-ready links that publish to the public database. Soft size warnings only — distinct ripple desk arrangement.',
    route: 'lumenrippledesk',
  },
  {
    title: 'Lumen Ember Flow',
    desc: 'Drop local files into a soft flowing ember current. Cards rise and drift with sequential Apple spring lifts and gentle warm glows. Shared caption, living accent, per-item notes, Discord-ready links that publish to the public database. Soft size warnings only — distinct ember flow arrangement.',
    route: 'lumenemberflow',
  },
  {
    title: 'Lumen Atlas',
    desc: 'Recent public shares float as soft pins across a quiet atlas. Drop local files into the living center to publish them into the map. Living accent, shared caption, per-item notes, staggered Apple springs, Discord-ready links that publish to the public database. Soft size warnings only — distinct floating atlas arrangement.',
    route: 'lumenatlas',
  },
  {
    title: 'Aether Tide',
    desc: 'Drop local files into a soft flowing aether tide with gentle wave drifts and staggered Apple springs. Living accent, shared caption, per-item notes, Discord-ready links that publish to the public database. Soft size warnings only — distinct flowing tide arrangement.',
    route: 'aethertide',
  },
  {
    title: 'Aether Journal',
    desc: 'Write journal entries with optional local file attachments. Publishes the note and attachments separately to the public database. Shared title, living accent, soft size warnings only, Discord-ready links — distinct note + attachment arrangement.',
    route: 'aetherjournal',
  },
  {
    title: 'Quiet Silk Weave',
    desc: 'Drop local files into a soft flowing weave of staggered threads with side-to-side Apple springs and gentle depth. Living accent, shared caption, per-item notes, Discord-ready links that publish to the public database. Soft size warnings only — distinct woven arrangement.',
    route: 'quietsilkweave',
  },
  {
    title: 'Quiet Prism Cascade',
    desc: 'Drop local files into a quiet vertical cascade of prism layers with staggered Apple springs and gentle rotational drift. Living accent, shared caption, per-item notes, Discord-ready links that publish to the public database. Soft size warnings only — distinct cascading prism arrangement.',
    route: 'quietprismcascade',
  },
  {
    title: 'Lumen Harbor Desk',
    desc: 'Refined central harbor for local file drops. Shared caption, living accent, staggered Apple springs, Discord-ready links that publish to the public database. Soft size warnings only — distinct quiet harbor arrangement with recent shares.',
    route: 'lumenharbordesk',
  },
  {
    title: 'Lumen Galaxy',
    desc: 'Local files drift into a quiet living constellation orbiting a central core. Living accent, shared caption, per-item notes, staggered Apple springs, Discord-ready links that publish to the public database. Soft size warnings only — distinct orbital galaxy arrangement.',
    route: 'lumengalaxy',
  },
  {
    title: 'Silk Timeline',
    desc: 'Drop local files into a living vertical timeline of recent public shares. Living accent, shared caption, per-item notes, staggered Apple springs, Discord-ready links that publish to the public database. Soft size warnings only — distinct vertical timeline flow.',
    route: 'silktimeline',
  },
  {
    title: 'Silk Horizon Fold',
    desc: 'Files settle into a soft layered horizon with perspective depth and staggered Apple springs. Living accent, shared caption, per-item notes, Discord-ready links that publish to the public database. Soft size warnings only — distinct folding arrangement.',
    route: 'silkhorizonfold',
  },
  {
    title: 'Lumen Prism',
    desc: 'Files settle into a soft overlapping prism of layers with slight rotational drift and staggered Apple springs. Living accent, shared caption, per-item notes, Discord-ready links that publish to the public database. Soft size warnings only — distinct prism arrangement.',
    route: 'lumenprism',
  },
  {
    title: 'Silk Arc',
    desc: 'Files settle along a quiet living arc with staggered Apple springs. Living accent, shared title, per-item notes, Discord-ready links that publish to the public database. Soft size warnings only — distinct gentle arc arrangement.',
    route: 'silkarc',
  },
  {
    title: 'Silk Aurora Quill',
    desc: 'Hybrid quill desk for short notes and local files on one aurora surface. Shared title, living accent, staggered Apple springs, Discord-ready links that publish to the public database. Soft size warnings only — distinct from pure file vaults.',
    route: 'silkauroraquill',
  },
  {
    title: 'Lumen File Desk',
    desc: 'Central refined desk for local file drops. Living accent, shared caption, per-item notes, staggered Apple springs, Discord-ready links that publish to the public database. Soft size warnings only.',
    route: 'lumenfiledesk',
  },
  {
    title: 'Quiet local vault',
    desc: 'Files stay in your browser until you choose to publish. Folders, notes, tags, and starring are preserved.',
  },
  {
    title: 'Soft warnings only',
    desc: 'No hard size limits. Large drops simply note that the tab may slow. Everything else remains free.',
  },
  {
    title: 'Polished Discord embeds',
    desc: 'Every share link unfurls with dynamic titles, descriptions, and images when media is present.',
  },
  {
    title: 'Apple-style motion',
    desc: 'Spring animations, frosted glass, subtle drifts. Human-crafted, never generic.',
  },
  {
    title: 'River Lane',
    desc: 'Files flow horizontally like a quiet river with staggered Apple springs. Living accent, shared title, per-item notes, Discord-ready links. Soft size warnings only.',
    route: 'riverlane',
  },
  {
    title: 'Lumen Silk Grove',
    desc: 'Gather multiple local files into a soft organic grove. Living lumen-silk accent, staggered Apple springs, shared title, per-item notes, live Discord-ready links. Soft size warnings only.',
  },
  {
    title: 'Public shares',
    desc: 'Publish any local file to the shared database. Browse recent shares. Every link is professional.',
  },
];

export default function Features() {
  const { navigate } = useRouter();

  return (
    <section className="py-20 px-6 max-w-5xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ type: 'spring', stiffness: 90, damping: 20 }}
        className="text-center mb-14"
      >
        <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-white mb-3">Quiet tools for quiet sharing</h2>
        <p className="text-neutral-400 text-lg max-w-xl mx-auto">Local-first file hosting with professional public links. Soft size warnings only.</p>
      </motion.div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 100, damping: 22, delay: i * 0.05 }}
            className={`glass rounded-3xl p-6 border border-white/5 hover:border-white/10 transition ${f.route ? 'cursor-pointer' : ''}`}
            onClick={() => f.route && navigate(f.route)}
            whileHover={f.route ? { scale: 1.02 } : {}}
          >
            <h3 className="text-lg font-medium text-white mb-2">{f.title}</h3>
            <p className="text-sm text-neutral-400 leading-relaxed">{f.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
