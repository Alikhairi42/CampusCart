import React from 'react';
import Navbar from '../components/Navbar';

export default function TermsOfService() {
  return (
    <div className="font-sans min-h-screen bg-slate-50 pt-32 pb-20">
      <Navbar />
      <div className="max-w-4xl mx-auto px-6 lg:px-8 bg-white p-10 rounded-3xl shadow-sm">
        <h1 className="text-4xl font-black text-slate-900 mb-4">Terms of Service</h1>
        <p className="text-slate-500 mb-8 italic">Last updated: 26 September 2026</p>
        
        <div className="prose prose-slate max-w-none text-slate-700 space-y-6">
          <p>
            CampusCart is a student marketplace built as an academic project at 42 Network. It lets students list items and services, message each other, and complete <strong>simulated</strong> purchases.
          </p>

          <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">1. Acceptance of Terms</h2>
          <p>
            By accessing or using CampusCart, you agree to be bound by these Terms of Service. If you disagree with any part of the terms, you may not access the service.
          </p>

          <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">2. Simulated Marketplace</h2>
          <p>
            Please note that CampusCart is a demonstration project. No real transactions occur on this platform, and any payment information entered should be test data only. Do not use real credit card numbers.
          </p>
        </div>
      </div>
    </div>
  );
}
