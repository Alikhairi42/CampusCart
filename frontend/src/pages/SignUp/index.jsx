import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context';
import { Header } from '../../components';
import { Check } from 'lucide-react';

export const AVAILABLE_AVATARS = [
  'https://api.dicebear.com/9.x/adventurer/svg?seed=Felix&backgroundColor=b6e3f4',
  'https://api.dicebear.com/9.x/adventurer/svg?seed=Lily&backgroundColor=ffd5dc',
  'https://api.dicebear.com/9.x/adventurer/svg?seed=Marco&backgroundColor=c0aede',
  'https://api.dicebear.com/9.x/adventurer/svg?seed=Zara&backgroundColor=d1f4d1',
  'https://api.dicebear.com/9.x/adventurer/svg?seed=Omar&backgroundColor=fde68a',
  'https://api.dicebear.com/9.x/adventurer/svg?seed=Nour&backgroundColor=fed7aa',
  'https://api.dicebear.com/9.x/adventurer/svg?seed=Alex&backgroundColor=bfdbfe',
  'https://api.dicebear.com/9.x/adventurer/svg?seed=Mia&backgroundColor=fbcfe8',
  'https://api.dicebear.com/9.x/adventurer/svg?seed=Karim&backgroundColor=a7f3d0',
  'https://api.dicebear.com/9.x/adventurer/svg?seed=Sara&backgroundColor=e9d5ff',
];

export default function SignUp() {
  const { t } = useTranslation();
  const { register } = useAuth();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVAILABLE_AVATARS[0]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');

    const res = await register({
      email,
      password,
      username,
      firstName,
      lastName,
      gdprConsent: true,
      avatar: selectedAvatar,
      avatarUrl: selectedAvatar,
    });

    if (res?.success) {
      navigate('/profile');
    } else {
      setLoginError(res?.error || 'Registration failed. Check password rules (min 8 chars, 1 uppercase, 1 number).');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Header />

      <div className="flex-grow flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 p-6 sm:p-8">

          {/* Avatar preview */}
          <div className="text-center mb-6">
            <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-indigo-100 shadow-md mx-auto mb-3">
              <img src={selectedAvatar} alt="Your avatar" className="w-full h-full object-cover" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-1">
              {t('auth.createAccount')}
            </h1>
            <p className="text-sm text-gray-500">
              {t('auth.signUpToGetStarted')}
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>

            {/* Avatar Picker */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-2">
                {t('auth.chooseAvatar', 'Choose your avatar')}
              </label>
              <div className="grid grid-cols-5 gap-2">
                {AVAILABLE_AVATARS.map((url, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelectedAvatar(url)}
                    className={`relative w-full aspect-square rounded-xl overflow-hidden border-2 transition-all duration-150 ${selectedAvatar === url
                        ? 'border-indigo-500 shadow-md scale-105'
                        : 'border-slate-200 hover:border-indigo-300 hover:scale-105'
                      }`}
                  >
                    <img src={url} alt={`Avatar ${i + 1}`} className="w-full h-full object-cover" />
                    {selectedAvatar === url && (
                      <span className="absolute inset-0 bg-indigo-600/20 flex items-center justify-center">
                        <span className="w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center shadow">
                          <Check size={11} className="text-white" />
                        </span>
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* First & Last Name */}
            <div className="flex gap-4">
              <div className="w-1/2">
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  {t('auth.firstName')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="John"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition-all text-sm"
                />
              </div>
              <div className="w-1/2">
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  {t('auth.lastName')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Doe"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition-all text-sm"
                />
              </div>
            </div>

            {/* Username Input */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                {t('auth.username', 'Username')} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="johndoe123"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition-all text-sm"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                {t('auth.emailAddress')} <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className={`w-full px-4 py-3 rounded-xl border ${emailError ? 'border-red-500' : 'border-gray-200'} focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition-all text-sm`}
              />
              {emailError && <p className="text-red-500 text-xs mt-1">{emailError}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                {t('auth.password')} <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition-all text-sm"
              />
            </div>

            {loginError && <p className="text-red-500 text-xs text-center">{loginError}</p>}

            <button
              type="submit"
              className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-all shadow-lg hover:shadow-indigo-200 text-sm mt-2"
            >
              {t('auth.createAccount')}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              {t('auth.alreadyHaveAccount')}{' '}
              <Link to="/signin" className="text-indigo-600 font-semibold hover:underline">
                {t('auth.signIn')}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}