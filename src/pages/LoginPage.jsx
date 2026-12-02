import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import BrandLogo from '../components/BrandLogo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../services/api.js';
import { useGsapEntrance } from '../hooks/useGsapEntrance.js';

export default function LoginPage() {
  const { login, bootstrapAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const containerRef = useGsapEntrance([]);

  const [mode, setMode] = useState('login'); // 'login' | 'admin-claim'
  const [bootstrapStatus, setBootstrapStatus] = useState({
    adminClaimed: true,
    requiresPasscode: false,
  });

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminName, setAdminName] = useState('');
  const [passcode, setPasscode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/auth/bootstrap-status')
      .then((res) => {
        setBootstrapStatus(res.data.data);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (mode === 'admin-claim') {
        await bootstrapAdmin({
          name: adminName,
          email,
          password,
          passcode,
        });
      } else {
        await login(email, password);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    }
  };

  const canShowAdminClaim = !bootstrapStatus.adminClaimed || bootstrapStatus.requiresPasscode;

  return (
    <div
      ref={containerRef}
      className="min-h-screen bg-[#F9FAFB] flex flex-col items-center justify-center px-4 py-10"
    >
      <div data-animate="card" className="w-full max-w-[400px]">
        <div className="flex justify-center mb-8">
          <BrandLogo variant="teal" size="lg" />
        </div>

        {canShowAdminClaim && (
          <div className="flex items-center gap-1 p-1 bg-[#ECEEF2] rounded-lg mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-white text-[#191919] shadow-xs'
                  : 'text-[#667085] hover:text-[#191919]'
              }`}
            >
              Member Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('admin-claim');
                setError('');
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                mode === 'admin-claim'
                  ? 'bg-white text-[#191919] shadow-xs'
                  : 'text-[#667085] hover:text-[#191919]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#299D91]" />
              <span>Admin Setup</span>
            </button>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-[#ECEEF2] shadow-[0_10px_30px_rgba(16,24,40,0.04)] p-7">
          <h1 className="text-lg font-bold text-[#191919] text-center mb-1">
            {mode === 'admin-claim' ? 'Claim Admin Workspace' : 'Sign in to CampusDesk'}
          </h1>
          <p className="text-xs text-[#667085] text-center mb-6">
            {mode === 'admin-claim'
              ? 'Create the initial campus administrator account.'
              : 'Enter your campus credentials to continue.'}
          </p>

          {error && (
            <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'admin-claim' && (
              <div>
                <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
                  Administrator Full Name
                </label>
                <input
                  type="text"
                  required
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  placeholder="Dr. Tariq Mehmood"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D0D5DD] bg-white focus:outline-none focus:border-[#299D91] transition-colors"
                />
              </div>
            )}

            <div>
              <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@campus.edu"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D0D5DD] bg-white focus:outline-none focus:border-[#299D91] transition-colors"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[13px] font-medium text-[#191919]">
                  Password
                </label>
                {mode === 'login' && (
                  <Link
                    to="/forgot-password"
                    className="text-xs font-medium text-[#299D91] hover:text-[#23877D]"
                  >
                    Forgot Password?
                  </Link>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-3.5 pr-10 py-2.5 text-sm rounded-lg border border-[#D0D5DD] bg-white focus:outline-none focus:border-[#299D91] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#667085] hover:text-[#191919]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === 'admin-claim' && bootstrapStatus.requiresPasscode && (
              <div>
                <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
                  Admin Setup Passcode
                </label>
                <input
                  type="password"
                  required
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Server-configured passcode"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D0D5DD] bg-white focus:outline-none focus:border-[#299D91] transition-colors"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-lg bg-[#299D91] hover:bg-[#23877D] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {loading
                ? 'Please wait...'
                : mode === 'admin-claim'
                ? 'Create Admin Account'
                : 'Login'}
            </button>
          </form>

          <p className="text-xs text-[#667085] text-center mt-6">
            New to CampusDesk?{' '}
            <Link to="/register" className="font-semibold text-[#299D91] hover:text-[#23877D]">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
