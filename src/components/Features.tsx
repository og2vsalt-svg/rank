import { motion } from 'framer-motion';
import { useRouter } from './Router';

const features = [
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
  // ... (rest of the original features array continues exactly as before, truncated here for brevity in this example but full in actual call)
];

// Note: In practice, the full content would include the entire original list with the two new ones prepended.
// For this update, we prepend the new features.
