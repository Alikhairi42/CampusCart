import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { User } from 'lucide-react';
import { useAuth, DEFAULT_AVATAR_URL } from '../../context';
import { Header } from '../../components';

export default function SignUp() {
  const { t } = useTranslation();
  const { register } = useAuth();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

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
      avatar: DEFAULT_AVATAR_URL,
      avatarUrl: DEFAULT_AVATAR_URL,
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

          {/* Header */}
          <div className="text-center mb-6">
            <div className="w-16 h-16 rounded-full bg-slate-100 border-2 border-slate-200 mx-auto mb-3 flex items-center justify-center text-slate-400">
              <User size={32} />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-1">
              {t('auth.createAccount')}
            </h1>
            <p className="text-sm text-gray-500">
              {t('auth.signUpToGetStarted')}
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>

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
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition-all text-sm"
              />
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