import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/shared/Navbar';

const h2 = "text-2xl font-bold text-slate-900 mt-8 mb-4";
const ul = "list-disc pl-6 space-y-2";

export default function TermsOfService() {
  return (
    <div className="font-sans min-h-screen bg-slate-50 pt-32 pb-20">
      <Navbar />
      <div className="max-w-4xl mx-auto px-6 lg:px-8 bg-white p-10 rounded-3xl shadow-sm">
        <h1 className="text-4xl font-black text-slate-900 mb-4">Terms of Service</h1>
        <p className="text-slate-500 mb-8 italic">Last updated: 4 October 2026</p>

        <div className="prose prose-slate max-w-none text-slate-700 space-y-6">
          <p>
            CampusCart is a student marketplace built as an academic project at 42 Network. It lets students list items and services, message each other, and complete <strong>simulated</strong> purchases.
          </p>

          <h2 className={h2}>1. Acceptance of Terms</h2>
          <p>
            By accessing or using CampusCart, you agree to be bound by these Terms of Service and by our{' '}
            <Link to="/privacypolicy" className="underline">Privacy Policy</Link>. If you disagree with any part of the terms, you may not access the service.
          </p>

          <h2 className={h2}>2. Simulated Marketplace</h2>
          <p>
            Please note that CampusCart is a demonstration project. No real transactions occur on this platform, and any payment information entered should be test data only. Do not use real credit card numbers.
          </p>

          <h2 className={h2}>3. Eligibility and accounts</h2>
          <ul className={ul}>
            <li>You must be at least 16 years old to use CampusCart.</li>
            <li>You can register with an email and password, or sign in with Google.</li>
            <li>Give accurate information when you register, and keep your password secret. You are responsible for everything done through your account.</li>
            <li>One person, one account. Tell us at privacy@campuscart.local if you think your account was compromised.</li>
            <li>You can delete your account at any time from the My data page in your account settings.</li>
          </ul>

          <h2 className={h2}>4. Listings</h2>
          <p>CampusCart is a platform where students list items and services. When you publish a listing you confirm that:</p>
          <ul className={ul}>
            <li>you own the item or have the right to offer it;</li>
            <li>the title, description, price, condition and images are accurate and not misleading;</li>
            <li>it is legal to offer and does not infringe anyone&apos;s rights.</li>
          </ul>
          <p>
            We only provide the space where users meet. Because purchases here are simulated, no real sale takes place through CampusCart, and we are not a party to any exchange arranged between users. We do not guarantee the quality, safety or legality of any listing, or the behaviour of any user.
          </p>

          <h2 className={h2}>5. Messages and conduct</h2>
          <p>You agree not to use CampusCart to:</p>
          <ul className={ul}>
            <li>harass, threaten, insult or impersonate other users, or send spam;</li>
            <li>offer illegal items, weapons, drugs, stolen goods or counterfeit products;</li>
            <li>post violent, hateful or sexually explicit content;</li>
            <li>upload files other than the images the service allows, or upload malware;</li>
            <li>try to break, overload, scrape or reverse-engineer the service, bypass rate limits, or access other users&apos; accounts or data;</li>
            <li>do anything unlawful.</li>
          </ul>
          <p>
            Messages are not end-to-end encrypted, as explained in the Privacy Policy. We do not read private conversations except where strictly necessary to investigate a reported abuse.
          </p>

          <h2 className={h2}>6. Reviews</h2>
          <p>
            After a completed purchase you may rate the seller from 1 to 5 and leave a comment. Reviews must be honest, relate to the exchange, and follow the conduct rules above. Reviews are public and attributed to your username. We may remove reviews that break these terms.
          </p>

          <h2 className={h2}>7. Your content</h2>
          <p>
            You keep ownership of what you post (listings, images, messages, reviews). By posting it you allow us to store and display it only as needed to run CampusCart. You can remove your listings at any time, and deleting your account removes or anonymises your content as described in the Privacy Policy.
          </p>

          <h2 className={h2}>8. Suspension and removal</h2>
          <p>
            We may remove content, or suspend or delete accounts, that break these terms or put other users at risk, with or without prior notice.
          </p>

          <h2 className={h2}>9. Availability</h2>
          <p>
            CampusCart is coursework. We do our best to keep it running and publish its current state on our{' '}
            <Link to="/status" className="underline">status page</Link>, but we do not promise uninterrupted access, and features may change or be removed at any time. When the project is finished and evaluated, the service and all data in it will be shut down and deleted.
          </p>

          <h2 className={h2}>10. Disclaimer and limitation of liability</h2>
          <p>
            CampusCart is provided <strong>as is</strong> and <strong>as available</strong>, without warranties of any kind. To the extent allowed by law, the student team is not liable for any loss arising from your use of the service, from content posted by users, or from anything arranged between users. Nothing in these terms limits a liability that cannot legally be limited.
          </p>

          <h2 className={h2}>11. Changes to these terms</h2>
          <p>
            If we change these terms, we will update the date at the top of this page. Significant changes will be announced in the application. Continuing to use CampusCart after a change means you accept it.
          </p>

          <h2 className={h2}>12. Contact</h2>
          <p>Questions about these terms: privacy@campuscart.local.</p>
        </div>
      </div>
    </div>
  );
}