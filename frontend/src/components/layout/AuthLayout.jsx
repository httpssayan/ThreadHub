import { Outlet, Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-ink-50 dark:bg-ink-950 flex font-body">
      {/* Left brand panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-ink-900 dark:bg-ink-950 p-12 border-r border-ink-800">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-9 h-9 bg-amber-500 rounded-lg flex items-center justify-center">
            <span className="text-white font-display font-bold">T</span>
          </div>
          <span className="font-display font-bold text-2xl text-white tracking-tight">ThreadHub</span>
        </Link>

        <div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-5xl font-bold text-white leading-tight mb-6"
          >
            Ideas worth
            <br />
            <span className="text-amber-400">threading.</span>
          </motion.h1>
          <p className="text-ink-400 text-lg leading-relaxed max-w-sm">
            Create long-form threads, spark meaningful discussions, and build an audience around your ideas.
          </p>
        </div>

        <div className="flex items-center gap-4 text-ink-500 text-sm">
          <span>© 2025 ThreadHub</span>
          <span>·</span>
          <Link to="/privacy" className="hover:text-ink-300 transition-colors">Privacy</Link>
          <span>·</span>
          <Link to="/terms" className="hover:text-ink-300 transition-colors">Terms</Link>
        </div>
      </div>

      {/* Right auth form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          <Outlet />
        </motion.div>
      </div>
    </div>
  );
}
