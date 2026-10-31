import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { User } from 'lucide-react';
import { useAuth, DEFAULT_AVATAR_URL } from '../../context';
import { Header } from '../../components';

function SignUpInput({ label, type = 'text', value, onChange, placeholder }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-700 mb-1">
        {label} <span className="text-red-500">*</span>
      </label>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required
        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition-all text-sm"
      />
    </div>
  );
}

export default function SignUp() {
  const { t } = useTranslation();
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    password: '',
  });
  const [errorMessage, setErrorMessage] = useState('');

  const updateField = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    const res = await register({
      ...formData,
      gdprConsent: true,
      avatar: DEFAULT_AVATAR_URL,
      avatarUrl: DEFAULT_AVATAR_URL,
    });

    if (res?.success) {
      navigate('/profile');
    } else {
      setErrorMessage(
        res?.error || 'Registration failed. Check password rules (min 8 chars, 1 uppercase, 1 number).'
      );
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
                <SignUpInput
                  label={t('auth.firstName')}
                  placeholder="John"
                  value={formData.firstName}
                  onChange={updateField('firstName')}
                />
              </div>
              <div className="w-1/2">
                <SignUpInput
                  label={t('auth.lastName')}
                  placeholder="Doe"
                  value={formData.lastName}
                  onChange={updateField('lastName')}
                />
              </div>
            </div>

            <SignUpInput
              label={t('auth.username', 'Username')}
              placeholder="johndoe123"
              value={formData.username}
              onChange={updateField('username')}
            />

            <SignUpInput
              type="email"
              label={t('auth.emailAddress')}
              placeholder="name@example.com"
              value={formData.email}
              onChange={updateField('email')}
            />

            <SignUpInput
              type="password"
              label={t('auth.password')}
              placeholder="••••••••"
              value={formData.password}
              onChange={updateField('password')}
            />

            {errorMessage && <p className="text-red-500 text-xs text-center">{errorMessage}</p>}

            <button
              type="submit"
              className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-all shadow-lg hover:shadow-indigo-200 text-sm mt-2 cursor-pointer"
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