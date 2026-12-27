import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVault } from './VaultContext';
import { publishLocalFile, shareUrls } from '../lib/cloudShare';
import { useRouter } from './Router';

interface LinkItem {
  id: string;
  url: string;
  title: string;
  note: string;
}

export default function LinkGardenPage() {
  const { addFiles } = useVault();
  const { navigate } = useRouter();
  const [title, setTitle] = useState('link garden');
  const [caption, setCaption] = useState('a small collection of links');
  const [color, setColor] = useState('#0A84FF');
  const [links, setLinks] = useState<LinkItem[]>([
    { id: '1', url: '', title: '', note: '' },
  ]);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<{ url: string; warn?: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const addLink = () => {
    setLinks((prev) => [...prev, { id: Date.now().toString(), url: '', title: '', note: '' }]);
  };

  const updateLink = (id: string, field: keyof LinkItem, value: string) => {
    setLinks((prev) => prev.map((l) => (l.id === id ? { ...l, [field]: value } : l)));
  };

  const removeLink = (id: string) => {
    setLinks((prev) => (prev.length > 1 ? prev.filter((l) => l.id !== id) : prev));
  };

  const generateHtml = () => {
    const valid = links.filter((l) => l.url.trim());
    const items = valid
      .map(
        (l) => `
        <div class="item">
          <a href="${l.url.replace(/"/g, '"')}" target="_blank" rel="noopener">${(l.title || l.url).replace(/</g, '<')}</a>
          ${l.note ? `<p>${l.note.replace(/</g, '<')}</p>` : ''}
        </div>`,
      )
      .join('');
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title.replace(/</g, '<')}</title>
  <style>
    body { margin: 0; background: #050506; color: #f5f5f7; font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', system-ui, sans-serif; }
    .wrap { max-width: 640px; margin: 80px auto; padding: 0 24px; }
    h1 { font-size: 48px; font-weight: 600; letter-spacing: -0.03em; margin: 0 0 12px; }
    .cap { color: #a1a1aa; margin-bottom: 40px; font-size: 17px; }
    .item { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 20px; padding: 20px; margin-bottom: 12px; backdrop-filter: blur(20px); transition: transform 0.3s cubic-bezier(0.25, 0.1, 0.25, 1); }
    .item:hover { transform: translateY(-2px); }
    a { color: ${color}; text-decoration: none; font-weight: 500; font-size: 17px; }
    a:hover { text-decoration: underline; }
    p { margin: 8px 0 0; color: #a1a1aa; font-size: 14px; line-height: 1.4; }
  </style>
</head>
<body>
  <div class="wrap">
    <h1>${title.replace(/</g, '<')}</h1>
    <p class="cap">${caption.replace(/</g, '<')}</p>
    ${items}
  </div>
</body>
</html>`;
  };

  const publish = async () => {
    const valid = links.filter((l) => l.url.trim());
    if (valid.length === 0) {
      setError('add at least one link');
      return;
    }
    setUploading(true);
    setError(null);
    setResult(null);
    try {
      const html = generateHtml();
      const blob = new Blob([html], { type: 'text/html' });
      const file = new File([blob], `${(title || 'garden').replace(/[^a-z0-9]+/gi, '-').slice(0, 40)}.html`, { type: 'text/html' });
      await addFiles([file], 'linkgarden');
      const pub = await publishLocalFile(file, {
        caption,
        cardTitle: title,
        color,
        meta: { links: valid, source: 'linkgarden' },
      });
      if (pub.ok && pub.id) {
        const urls = shareUrls(pub.id);
        setResult({ url: urls.embed, warn: pub.warn || undefined });
      } else {
        setError(pub.error || 'publish failed');
      }
    } catch (e: any) {
      setError(e?.message || 'error');
    }
    setUploading(false);
  };

  return (
    <div className="min-h-screen bg-[#050506] text-[#f5f5f7] font-sans antialiased">
      <div className="max-w-3xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
          className="text-center mb-12"
        >
          <p className="text-[#0A84FF] text-sm tracking-wide mb-3">link garden</p>
          <h1 className="text-5xl sm:text-6xl font-semibold tracking-tight mb-5 leading-[1.02]">cultivate links.</h1>
          <p className="text-neutral-400 text-lg max-w-2xl mx-auto leading-relaxed">
            Gather links with notes under a shared title and living accent. Publish a refined HTML garden as a Discord-ready share. Soft size warnings only — no hard limits, no boosting. Apple-style springs on frosted glass.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 gap-4 mb-8">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="garden title"
            className="bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#0A84FF]/50"
          />
          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="short caption"
            className="bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#0A84FF]/50"
          />
        </div>

        <label className="flex items-center gap-3 mb-8 text-sm text-neutral-400">
          living accent
          <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-10 h-10 rounded-full border-0 cursor-pointer" />
        </label>

        <div className="space-y-4 mb-8">
          <AnimatePresence>
            {links.map((link, i) => (
              <motion.div
                key={link.id}
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 140, damping: 18, delay: i * 0.03 }}
                className="glass rounded-2xl p-5 border border-white/5"
              >
                <div className="grid sm:grid-cols-2 gap-3 mb-3">
                  <input
                    value={link.url}
                    onChange={(e) => updateLink(link.id, 'url', e.target.value)}
                    placeholder="https://"
                    className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#0A84FF]/40"
                  />
                  <input
                    value={link.title}
                    onChange={(e) => updateLink(link.id, 'title', e.target.value)}
                    placeholder="optional title"
                    className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#0A84FF]/40"
                  />
                </div>
                <input
                  value={link.note}
                  onChange={(e) => updateLink(link.id, 'note', e.target.value)}
                  placeholder="short note"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#0A84FF]/40 mb-3"
                />
                {links.length > 1 && (
                  <button onClick={() => removeLink(link.id)} className="text-xs text-neutral-500 hover:text-red-400">
                    remove
                  </button>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <button onClick={addLink} className="mb-8 px-5 py-2 rounded-full bg-white/10 text-sm hover:bg-white/15 transition">
          add another link
        </button>

        {links.filter((l) => l.url).length > 20 && (
          <p className="text-xs text-amber-400 mb-4">many links. the page may feel slow to open on some devices. no hard limit.</p>
        )}

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={publish}
          disabled={uploading}
          className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#0A84FF] text-white text-sm font-medium hover:bg-[#3A9DFF] transition disabled:opacity-50"
        >
          {uploading ? 'publishing…' : 'publish garden'}
        </motion.button>

        <AnimatePresence>
          {error && (
            <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-6 text-sm text-red-400">
              {error}
            </motion.p>
          )}
          {result && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-8 glass rounded-2xl p-6">
              <p className="text-sm text-neutral-400 mb-2">share link (Discord embed ready)</p>
              {result.warn && <p className="text-xs text-amber-400 mb-3">{result.warn}</p>}
              <div className="flex gap-3">
                <input readOnly value={result.url} className="flex-1 bg-black/30 rounded-xl px-4 py-2 text-sm" />
                <button
                  onClick={() => navigator.clipboard.writeText(result.url)}
                  className="px-4 py-2 rounded-full bg-white/10 text-sm hover:bg-white/15"
                >
                  copy
                </button>
              </div>
              <button onClick={() => navigate('')} className="mt-6 text-sm text-neutral-500 hover:text-white">
                ← back home
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
