import { useRef, useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useGsapEntrance } from '../hooks/useGsapEntrance.js';
import { isSafeUrl } from '../utils/formatters.js';

export default function SettingsPage() {
  const { user, updateUserState } = useAuth();
  const containerRef = useGsapEntrance([]);
  const avatarInputRef = useRef(null);

  const [tab, setTab] = useState('account'); // 'account' | 'security'
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    username: user?.username || '',
    department: user?.department || '',
    phone: user?.phone || '',
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(
    user?.avatar?.url && isSafeUrl(user.avatar.url) ? user.avatar.url : ''
  );

  const [passwordForm, setPasswordForm] = useState({
    oldPassword: '',
    newPassword: '',
    retypePassword: '',
  });

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const handleAvatarChange = (e) => {
    const picked = e.target.files?.[0];
    if (!picked) return;
    setAvatarFile(picked);
    setAvatarPreview(URL.createObjectURL(picked));
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      const fd = new FormData();
      fd.append('name', profileForm.name);
      fd.append('username', profileForm.username);
      fd.append('department', profileForm.department);
      fd.append('phone', profileForm.phone);
      if (avatarFile) fd.append('avatar', avatarFile);

      const res = await api.put('/auth/profile', fd);
      updateUserState(res.data.data.user);
      setAvatarFile(null);
      setFeedback({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    if (passwordForm.newPassword !== passwordForm.retypePassword) {
      setFeedback({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    setSaving(true);
    try {
      await api.put('/auth/password', {
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ oldPassword: '', newPassword: '', retypePassword: '' });
      setFeedback({ type: 'success', text: 'Password updated successfully.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div ref={containerRef} className="space-y-6">
      <div
        data-animate="section"
        className="bg-white rounded-xl border border-[#ECEEF2] p-6 sm:p-8 max-w-4xl"
      >
        {/* Underlined Tabs matching Figma 111 & 112 Settings */}
        <div className="flex items-center gap-6 border-b border-[#F0F1F4] mb-7">
          {[
            { id: 'account', label: 'Account' },
            { id: 'security', label: 'Security' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setFeedback({ type: '', text: '' });
              }}
              className={`pb-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                tab === t.id
                  ? 'border-[#299D91] text-[#299D91]'
                  : 'border-transparent text-[#667085] hover:text-[#191919]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {feedback.text && (
          <div
            className={`mb-6 px-4 py-2.5 rounded-lg text-xs font-medium border ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-700'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {tab === 'account' ? (
          <form onSubmit={handleProfileSave} className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-7 space-y-4">
              <div>
                <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
                  Full name
                </label>
                <input
                  type="text"
                  required
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8EAEE] bg-white focus:outline-none focus:border-[#299D91]"
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#F0F1F4] bg-[#F9FAFB] text-[#667085]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
                    Username
                  </label>
                  <input
                    type="text"
                    value={profileForm.username}
                    onChange={(e) => setProfileForm({ ...profileForm, username: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8EAEE] focus:outline-none focus:border-[#299D91]"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
                    Department
                  </label>
                  <input
                    type="text"
                    value={profileForm.department}
                    onChange={(e) => setProfileForm({ ...profileForm, department: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8EAEE] focus:outline-none focus:border-[#299D91]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  placeholder="+92 300 0000000"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8EAEE] focus:outline-none focus:border-[#299D91]"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-lg bg-[#299D91] hover:bg-[#23877D] disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  {saving ? 'Updating...' : 'Update Profile'}
                </button>
              </div>
            </div>

            {/* Dashed Square Photo Uploader matching Figma 111. Settings */}
            <div className="md:col-span-5 flex flex-col items-start md:items-center pt-1">
              <p className="text-[13px] font-medium text-[#191919] mb-3">
                Your Profile Picture
              </p>
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="w-36 h-36 rounded-xl border border-dashed border-[#D0D5DD] hover:border-[#299D91] bg-[#FAFAFB] flex flex-col items-center justify-center gap-2 overflow-hidden transition-colors cursor-pointer"
              >
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt="Profile preview"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <>
                    <ImagePlus className="w-6 h-6 text-[#667085]" />
                    <span className="text-[11px] text-[#667085] px-4 text-center">
                      Upload your photo
                    </span>
                  </>
                )}
              </button>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleAvatarChange}
              />
            </div>
          </form>
        ) : (
          <form onSubmit={handlePasswordSave} className="max-w-md space-y-4">
            <div>
              <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
                Old Password
              </label>
              <input
                type="password"
                required
                value={passwordForm.oldPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })}
                placeholder="••••••••••••"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8EAEE] focus:outline-none focus:border-[#299D91]"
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
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                placeholder="••••••••••••"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8EAEE] focus:outline-none focus:border-[#299D91]"
              />
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
                Retype Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={passwordForm.retypePassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, retypePassword: e.target.value })}
                placeholder="••••••••••••"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8EAEE] focus:outline-none focus:border-[#299D91]"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-lg bg-[#299D91] hover:bg-[#23877D] disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                {saving ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
