import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo.jsx';
import { api } from '../services/api.js';
import { useGsapEntrance } from '../hooks/useGsapEntrance.js';

export default function ForgotPasswordPage() {
  const [searchParams] = useSearchParams();
  const tokenFromUrl = searchParams.get('token') || '';
  const containerRef = useGsapEntrance([]);

  const [email, setEmail] = useState('');
  const [token, setToken] = useState(tokenFromUrl);
  const [newPassword, setNewPassword] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setStatusMsg(res.data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    setLoading(true);
    try {
      const res = await api.post('/auth/reset-password', { token, newPassword });
      setStatusMsg(res.data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className="min-h-screen bg-[#F9FAFB] flex flex-col items-center justify-center px-4 py-10"
    >
      <div data-animate="card" className="w-full max-w-[400px]">
        <div className="flex justify-center mb-8">
          <BrandLogo variant="teal" size="lg" />
        </div>

        <div className="bg-white rounded-2xl border border-[#ECEEF2] shadow-[0_10px_30px_rgba(16,24,40,0.04)] p-7">
          <h1 className="text-lg font-bold text-[#191919] text-center mb-1">
            {tokenFromUrl ? 'Set New Password' : 'Forgot Password?'}
          </h1>
          <p className="text-xs text-[#667085] text-center mb-6">
            {tokenFromUrl
              ? 'Enter your new password below.'
              : 'Enter your email address to receive a password reset link.'}
          </p>

          {error && (
            <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {error}
            </div>
          )}
          {statusMsg && (
            <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
              {statusMsg}
            </div>
          )}

          {!tokenFromUrl ? (
            <form onSubmit={handleRequestReset} className="space-y-4">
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
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D0D5DD] bg-white focus:outline-none focus:border-[#299D91]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-lg bg-[#299D91] hover:bg-[#23877D] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {loading ? 'Sending...' : 'Password Reset'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
                  Reset Token
                </label>
                <input
                  type="text"
                  required
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D0D5DD] bg-white focus:outline-none focus:border-[#299D91]"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D0D5DD] bg-white focus:outline-none focus:border-[#299D91]"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-lg bg-[#299D91] hover:bg-[#23877D] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {loading ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          )}

          <div className="text-center mt-5">
            <Link to="/login" className="text-xs font-medium text-[#667085] hover:text-[#191919]">
              Back to login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
