import { motion } from 'framer-motion';
import { useRouter } from './Router';

export default function SharePage() {
  const { shareId, navigate } = useRouter();

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-2xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <h1 className="text-3xl font-semibold tracking-tight">Share</h1>
        {shareId ? (
          <div className="glass rounded-3xl p-8 text-center space-y-4">
            <p className="text-neutral-400">File shared</p>
            <p className="text-2xl font-mono">{shareId}</p>
            <p className="text-sm text-neutral-500">Link: {window.location.origin}/share/{shareId}</p>
            <p className="text-xs text-neutral-600">Discord embeds appear automatically on this link.</p>
          </div>
        ) : (
          <p className="text-neutral-400">No share selected. Drop a file in the vault first.</p>
        )}
        <button onClick={() => navigate('vault')} className="text-sm text-[#0A84FF]">Back to vault</button>
      </motion.div>
    </div>
  );
}
