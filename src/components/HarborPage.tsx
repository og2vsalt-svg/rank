import { motion } from 'framer-motion';
import { useRouter } from './Router';
import Navbar from './Navbar';
import Footer from './Footer';

export default function HarborPage() {
  const { navigate } = useRouter();

  return (
    <div className="mesh min-h-screen">
      <Navbar />
      <main className="pt-28 pb-16 px-6 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="text-center mb-12"
        >
          <p className="text-sm tracking-widest text-[#0A84FF] uppercase">harbor</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mt-2">Quiet arrivals.</h1>
          <p className="text-neutral-400 mt-4 max-w-lg mx-auto">A calm overview of drops and shares. Files land here softly. No hard limits, just gentle notes if something is large.</p>
        </motion.div>
        <div className="grid gap-4">
          <motion.div
            whileHover={{ scale: 1.01 }}
            className="glass rounded-3xl p-8 text-center"
          >
            <h2 className="text-lg font-semibold text-white mb-2">Drop a file</h2>
            <p className="text-sm text-neutral-500 mb-6">Local files upload to the database and receive a professional Discord embed link.</p>
            <button
              onClick={() => navigate('direct')}
              className="px-6 py-3 bg-[#0A84FF] text-white rounded-full text-sm font-medium"
            >
              Open Direct
            </button>
          </motion.div>
          <motion.div
            whileHover={{ scale: 1.01 }}
            className="glass rounded-3xl p-8 text-center"
          >
            <h2 className="text-lg font-semibold text-white mb-2">View shares</h2>
            <p className="text-sm text-neutral-500 mb-6">All links carry rich embeds. Browse the public harbor.</p>
            <button
              onClick={() => navigate('share')}
              className="px-6 py-3 glass text-white rounded-full text-sm font-medium"
            >
              Open Shares
            </button>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
