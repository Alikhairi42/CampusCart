import React from 'react';
import Navbar from '../components/Navbar';

export default function PrivacyPolicy() {
  return (
    <div className="font-sans min-h-screen bg-slate-50 pt-32 pb-20">
      <Navbar />
      <div className="max-w-4xl mx-auto px-6 lg:px-8 bg-white p-10 rounded-3xl shadow-sm">
        <h1 className="text-4xl font-black text-slate-900 mb-4">Privacy Policy</h1>
        <p className="text-slate-500 mb-8 italic">Last updated: 26 September 2026</p>
        
        <div className="prose prose-slate max-w-none text-slate-700 space-y-6">
          <p>
            CampusCart is a student marketplace built as an academic project at 42 Network. It lets students list items and services, message each other, and complete <strong>simulated</strong> purchases. This policy explains exactly what personal data we collect, why we collect it, how long we keep it, and how you can access or delete it.
          </p>
          <p>
            We collect only what the marketplace needs to work. We do not sell your data, we do not share it with advertisers, and we do not use third-party tracking or analytics services.
          </p>

          <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">1. Who is responsible for your data</h2>
          <p>
            CampusCart is operated by a student team as part of the ft_transcendence curriculum project. It is not a commercial service. For any question about this policy or about your data, write to privacy@campuscart.local.
          </p>

          <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">2. What we collect</h2>
          
          <h3 className="text-xl font-semibold text-slate-800 mt-6 mb-3">2.1 Account information</h3>
          <p>Created when you register, or when you sign in with Google:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Email address</li>
            <li>Username, first name and last name</li>
            <li>Password — stored only as a bcrypt hash with a per-user salt.</li>
            <li>If you sign in with Google: the provider name and your Google account identifier.</li>
            <li>The date and time you accepted this Privacy Policy</li>
          </ul>

          <h3 className="text-xl font-semibold text-slate-800 mt-6 mb-3">2.2 Profile information (optional)</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li>Profile picture</li>
            <li>Short biography</li>
            <li>Phone number</li>
            <li>Campus or neighbourhood</li>
            <li>Preferred language</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
