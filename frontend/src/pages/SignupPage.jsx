import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, User, AtSign } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuthStore from '@/store/authStore';

export default function SignupPage() {
  const [form, setForm] = useState({ username: '', email: '', password: '', displayName: '' });
  const [showPassword, setShowPassword] = useState(false);
  const { signup, isLoading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    const result = await signup(form);
    if (result.success) {
      toast.success('Account created! Welcome to ThreadHub 🎉');
      navigate('/');
    } else {
      toast.error(result.error || 'Signup failed');
    }
  };

  const field = (key, placeholder, icon, type = 'text') => (
    <div>
      <label className="block text-sm font-medium text-ink-700 dark:text-ink-300 mb-1.5 capitalize">
        {key === 'displayName' ? 'Display Name' : key.charAt(0).toUpperCase() + key.slice(1)}
      </label>
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400">{icon}</span>
        <input
          type={type}
          value={form[key]}
          onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
          placeholder={placeholder}
          required={key !== 'displayName'}
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-ink-900 dark:text-white placeholder-ink-400 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent text-sm transition"
        />
      </div>
    </div>
  );

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl text-ink-900 dark:text-white mb-2">Create account</h1>
        <p className="text-ink-500">Join ThreadHub and start sharing your ideas</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {field('displayName', 'Your name', <User size={16} />)}
        {field('username', 'username', <AtSign size={16} />)}
        {field('email', 'you@example.com', <Mail size={16} />, 'email')}

        <div>
          <label className="block text-sm font-medium text-ink-700 dark:text-ink-300 mb-1.5">Password</label>
          <div className="relative">
            <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              placeholder="Min. 6 characters"
              required
              className="w-full pl-10 pr-12 py-3 rounded-xl border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-ink-900 dark:text-white placeholder-ink-400 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent text-sm transition"
            />
            <button type="button" onClick={() => setShowPassword(s => !s)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700">
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <motion.button
          type="submit"
          disabled={isLoading}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          className="w-full py-3 bg-ink-900 dark:bg-white text-white dark:text-ink-900 font-semibold rounded-xl hover:bg-ink-700 transition-colors disabled:opacity-60 text-sm mt-2"
        >
          {isLoading ? 'Creating account...' : 'Create account'}
        </motion.button>
      </form>

      <p className="text-center text-xs text-ink-400 mt-4">
        By signing up, you agree to our{' '}
        <Link to="/terms" className="underline hover:text-ink-700">Terms</Link> and{' '}
        <Link to="/privacy" className="underline hover:text-ink-700">Privacy Policy</Link>
      </p>

      <p className="text-center text-sm text-ink-500 mt-4">
        Already have an account?{' '}
        <Link to="/login" className="text-amber-600 hover:text-amber-700 font-semibold">Sign in</Link>
      </p>
    </div>
  );
}
