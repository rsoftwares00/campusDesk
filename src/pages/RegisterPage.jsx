import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import BrandLogo from '../components/BrandLogo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useGsapEntrance } from '../hooks/useGsapEntrance.js';

export default function RegisterPage() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const containerRef = useGsapEntrance([]);

  const [form, setForm] = useState({
    name: '',
    email: '',
    department: 'Web & Mobile Engineering',
    role: 'student',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div
      ref={containerRef}
      className="min-h-screen bg-[#F9FAFB] flex flex-col items-center justify-center px-4 py-10"
    >
      <div data-animate="card" className="w-full max-w-[420px]">
        <div className="flex justify-center mb-8">
          <BrandLogo variant="teal" size="lg" />
        </div>

        <div className="bg-white rounded-2xl border border-[#ECEEF2] shadow-[0_10px_30px_rgba(16,24,40,0.04)] p-7">
          <h1 className="text-lg font-bold text-[#191919] text-center mb-1">
            Create an account
          </h1>
          <p className="text-xs text-[#667085] text-center mb-6">
            Join CampusDesk as a student or campus staff member.
          </p>

          {error && (
            <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
                Name
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Zainab Raza"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D0D5DD] bg-white focus:outline-none focus:border-[#299D91] transition-colors"
              />
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="zainab@campus.edu"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D0D5DD] bg-white focus:outline-none focus:border-[#299D91] transition-colors"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
                  Campus Role
                </label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#D0D5DD] bg-white focus:outline-none focus:border-[#299D91]"
                >
                  <option value="student">Student</option>
                  <option value="staff">Staff</option>
                </select>
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
                  Department
                </label>
                <input
                  type="text"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#D0D5DD] bg-white focus:outline-none focus:border-[#299D91]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Min 6 characters"
                  className="w-full pl-3.5 pr-10 py-2.5 text-sm rounded-lg border border-[#D0D5DD] bg-white focus:outline-none focus:border-[#299D91]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#667085] hover:text-[#191919]"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-lg bg-[#299D91] hover:bg-[#23877D] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {loading ? 'Creating account...' : 'Sign up'}
            </button>
          </form>

          <p className="text-xs text-[#667085] text-center mt-6">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#299D91] hover:text-[#23877D]">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
