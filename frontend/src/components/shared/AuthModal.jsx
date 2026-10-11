import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const AuthModal = ({ isOpen, onClose, initialMode = 'signin' }) => {
  const { t } = useTranslation();
  // هاد الـ State كتحكم واش غنبينو Sign In ولا Sign Up
  const [isLogin, setIsLogin] = useState(initialMode === 'signin');

  const { login } = useAuth();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const validateEmail = (val, isSubmit = false) => {
    if (!val) {
      if (isSubmit) {
        setEmailError(t('auth.emailRequired'));
      } else {
        setEmailError('');
      }
      return false;
    }
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regex.test(val)) {
      setEmailError(t('auth.invalidEmail'));
      return false;
    }
    setEmailError('');
    return true;
  };

  useEffect(() => {
    setIsLogin(initialMode === 'signin');
  }, [initialMode, isOpen]);

  // Prevent background scrolling when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoginError('');
    if (!validateEmail(email, true)) return;
    const name = isLogin ? (email.split('@')[0] || 'User') : `${firstName} ${lastName}`;
    
    login({
      name,
      email,
      phone: ''
    });
    
    onClose();
    navigate('/profile');
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm transition-opacity">
      {/* Modal Container */}
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-black hover:bg-gray-100 rounded-full transition-colors z-10"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              {isLogin ? t('auth.welcomeBack') : t('auth.createAccount')}
            </h2>
            <p className="text-sm text-gray-500">
              {isLogin 
                ? t('auth.enterDetails')
                : t('auth.signUpToGetStarted')}
            </p>
          </div>

          {/* Form */}
          <form className="space-y-4" onSubmit={handleSubmit}>
            
            {/* Conditional fields for Sign Up (First & Last Name) */}
            <div 
              className={`transition-all duration-500 ease-in-out overflow-hidden ${
                isLogin ? 'max-h-0 opacity-0' : 'max-h-40 opacity-100'
              }`}
            >
              <div className="flex gap-4 pb-1">
                <div className="w-1/2">
                  <label className="block text-xs font-medium text-gray-700 mb-1">{t('auth.firstName')} <span className="text-red-500">*</span></label>
                  <input 
                    type="text" 
                    placeholder="John" 
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required={!isLogin}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all text-sm" 
                  />
                </div>
                <div className="w-1/2">
                  <label className="block text-xs font-medium text-gray-700 mb-1">{t('auth.lastName')} <span className="text-red-500">*</span></label>
                  <input 
                    type="text" 
                    placeholder="Doe" 
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required={!isLogin}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all text-sm" 
                  />
                </div>
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">{t('auth.emailAddress')} <span className="text-red-500">*</span></label>
              <input 
                type="email" 
                placeholder="you@example.com" 
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) validateEmail(e.target.value, false);
                }}
                onBlur={() => validateEmail(email, false)}
                required
                className={`w-full px-4 py-3 rounded-xl border ${emailError ? 'border-red-400 focus:ring-red-500' : 'border-gray-200 focus:ring-black'} focus:ring-2 focus:border-transparent outline-none transition-all text-sm`}
              />
              {emailError && <p className="text-red-500 text-xs font-bold mt-1.5 animate-pulse">{emailError}</p>}
            </div>

            {/* Password */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-medium text-gray-700">{t('auth.password')} <span className="text-red-500">*</span></label>
                {isLogin && (
                  <a href="#" className="text-xs font-medium text-black hover:underline">
                    {t('auth.forgotPassword')}
                  </a>
                )}
              </div>
              <input 
                type="password" 
                placeholder="••••••••" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all text-sm" 
              />
              {loginError && <p className="text-red-500 text-xs font-bold mt-1.5 animate-pulse">{loginError}</p>}
            </div>

            {/* Submit Button */}
            <button 
              type="submit"
              className="w-full bg-black text-white font-semibold py-3 rounded-xl mt-6 hover:bg-gray-800 active:scale-[0.98] transition-all"
            >
              {isLogin ? t('auth.signIn') : t('auth.createAccount')}
            </button>
          </form>

          {/* Toggle State Button */}
          <div className="mt-8 text-center text-sm text-gray-600">
            {isLogin ? t('auth.dontHaveAccount') : t('auth.alreadyHaveAccount')}
            <button 
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="font-semibold text-black hover:underline transition-colors"
            >
              {isLogin ? t('auth.signUpNow') : t('auth.signIn')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
