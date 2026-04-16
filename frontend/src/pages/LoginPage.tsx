import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button, Input } from '../components/ui';
import { getErrorMessage } from '../services/api';
import { Droplets } from 'lucide-react';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login({ username, password });
      navigate('/');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ink-950 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-accent/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Droplets className="w-8 h-8 text-accent" />
          </div>
          <h1 className="text-2xl font-bold text-ink-100 tracking-tight">InkStock</h1>
          <p className="text-sm text-ink-500 mt-1">Ink Materials Management System</p>
        </div>

        {/* Form */}
        <div className="bg-ink-900/60 border border-ink-800 rounded-xl p-6 backdrop-blur-sm">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-900/30 border border-red-700/50 rounded-lg text-sm text-red-400">
                {error}
              </div>
            )}

            <Input
              label="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              autoFocus
              required
            />

            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />

            <Button type="submit" loading={loading} className="w-full" size="lg">
              Sign In
            </Button>
          </form>

          <div className="mt-5 pt-4 border-t border-ink-800">
            <p className="text-xs text-ink-500 text-center mb-2">Demo Credentials</p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => { setUsername('admin'); setPassword('Admin@123'); }}
                className="p-2 bg-ink-800/50 rounded-lg text-ink-400 hover:text-ink-200 hover:bg-ink-800 transition-colors text-center"
              >
                <span className="font-medium">Admin</span>
                <br />
                <span className="text-ink-500">admin / Admin@123</span>
              </button>
              <button
                type="button"
                onClick={() => { setUsername('operator'); setPassword('Operator@123'); }}
                className="p-2 bg-ink-800/50 rounded-lg text-ink-400 hover:text-ink-200 hover:bg-ink-800 transition-colors text-center"
              >
                <span className="font-medium">Operator</span>
                <br />
                <span className="text-ink-500">operator / Op...@123</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
