import { useState } from 'react';
import { motion } from 'framer-motion';

export default function NotesPage() {
  const [notes, setNotes] = useState([{ id: 1, text: 'Quiet note — no files required.' }]);
  const [draft, setDraft] = useState('');

  const add = () => {
    if (!draft.trim()) return;
    setNotes(n => [...n, { id: Date.now(), text: draft }]);
    setDraft('');
  };

  return (
    <div className="min-h-screen pt-28 px-5 pb-20 max-w-2xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <h1 className="text-3xl font-semibold tracking-tight">Notes</h1>
        <p className="text-neutral-400">A quiet place for text. Separate from the vault.</p>
        <div className="space-y-3">
          {notes.map(n => (
            <motion.div key={n.id} layout className="glass rounded-2xl p-4 text-sm">
              {n.text}
            </motion.div>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={draft}
            onChange={e => setDraft(e.target.value)}
            placeholder="Write a note…"
            className="flex-1 glass rounded-full px-4 py-3 text-sm outline-none"
            onKeyDown={e => e.key === 'Enter' && add()}
          />
          <button onClick={add} className="px-5 py-3 bg-[#0A84FF] rounded-full text-sm">Add</button>
        </div>
      </motion.div>
    </div>
  );
}
