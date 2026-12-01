import React from 'react';
import { Header } from '../../components';
import { Card } from '../../components/ui';

const h2 = "text-2xl font-bold text-slate-900 mt-8 mb-4";
const h3 = "text-xl font-semibold text-slate-800 mt-6 mb-3";
const ul = "list-disc pl-6 rtl:pl-0 rtl:pr-6 space-y-2";

export default function PrivacyPolicy() {
  return (
    <div className="font-sans min-h-screen bg-slate-50 pb-20">
      <Header />
      <Card padding="lg" className="max-w-4xl mx-auto" dir="ltr">
        <h1 className="text-4xl font-black text-slate-900 mb-4">Privacy Policy</h1>
        <p className="text-slate-500 mb-8 italic">Last updated: 1 December 2026</p>

        <div className="prose prose-slate max-w-none text-slate-700 space-y-6">
          <p>
            CampusCart is a student marketplace built as an academic project at 42 Network. It lets students publish and browse campus listings and manage friend connections. This policy explains what personal data we collect, why we collect it, how long we keep it, and how you can export or delete it.
          </p>
          <p>
            We collect only what the marketplace needs to work. We do not sell your data, we do not share it with advertisers, and we do not use third-party tracking or analytics services.
          </p>

          <h2 className={h2}>1. Who is responsible for your data</h2>
          <p>
            CampusCart is operated by a student team as part of the ft_transcendence curriculum project. It is not a commercial service. For any question about this policy or about your data, write to privacy@campuscart.local.
          </p>

          <h2 className={h2}>2. What we collect</h2>

          <h3 className={h3}>2.1 Account information</h3>
          <p>Created when you register with email and password:</p>
          <ul className={ul}>
            <li>Email address</li>
            <li>Username, first name and last name</li>
            <li>Password — stored only as a bcrypt hash with a per-user salt. We never store, log or display your password in readable form.</li>
            <li>Optional Two-Factor Authentication (2FA) TOTP secret, if you choose to enable 2FA</li>
            <li>The date and time you accepted this Privacy Policy</li>
          </ul>

          <h3 className={h3}>2.2 Profile information (optional)</h3>
          <p>Only what you choose to add:</p>
          <ul className={ul}>
            <li>Profile picture</li>
            <li>Short biography</li>
            <li>Phone number</li>
            <li>Campus (Rabat, Khouribga, Benguerir or Tetouan)</li>
          </ul>
          <p>
            Your preferred interface language is stored locally in your browser. Your username, name, profile picture, biography, campus, online status, join date and active listings are visible on your public profile. Your email address and phone number are never shown on your public profile.
          </p>

          <h3 className={h3}>2.3 Listings and uploads</h3>
          <ul className={ul}>
            <li>Title, description, price, category and campus location of each listing</li>
            <li>Up to 6 uploaded images per listing (JPEG, PNG or WebP, max 5 MB each), plus your optional profile avatar, stored on the server hosting CampusCart rather than an external image host</li>
          </ul>

          <h3 className={h3}>2.4 Friendships and online presence</h3>
          <ul className={ul}>
            <li>Friend requests you send or receive, and their status (pending or accepted)</li>
            <li>Whether you are currently online and when you were last seen</li>
          </ul>

          <h3 className={h3}>2.5 Technical data</h3>
          <p>
            Our web server and reverse proxy keep standard access logs (IP address, requested path, timestamp, browser user agent) for security and debugging. Authentication uses HttpOnly session cookies (<code>token</code> and, during 2FA sign-in, a 5-minute <code>2fa_token</code>). We do not use advertising or tracking cookies.
          </p>

          <h2 className={h2}>3. What we do not collect or run</h2>
          <ul className={ul}>
            <li>Payment card or bank account details — CampusCart does not provide online checkout, order processing or payment handling</li>
            <li>Third-party OAuth accounts (such as Google Sign-In) — only email/password registration is supported</li>
            <li>In-app chat messages, seller reviews/ratings, notification feeds or recommendation tracking profiles — these features are not implemented</li>
            <li>Government identification documents or precise GPS location</li>
            <li>Data from advertising networks or third-party trackers</li>
          </ul>

          <h2 className={h2}>4. Why we process this data</h2>
          <ul className={ul}>
            <li><strong>To provide the service</strong> — you cannot maintain an account, publish listings or manage friend connections without the data attached to them.</li>
            <li><strong>With your consent</strong> — optional profile details you add voluntarily and your acceptance of this policy at registration.</li>
            <li><strong>For security</strong> — access logs, password hashing, input validation and optional 2FA protect the service and its users.</li>
          </ul>

          <h2 className={h2}>5. How long we keep it</h2>
          <ul className={ul}>
            <li><strong>Account and profile data</strong> — until you delete your account (see section 7).</li>
            <li><strong>Listings and uploaded images</strong> — until you delete a listing or delete your account.</li>
            <li><strong>Audit records</strong> — anonymized GDPR export/deletion request records may remain after account deletion with the user reference cleared.</li>
            <li><strong>Server access logs</strong> — kept short-term for debugging and security only.</li>
            <li><strong>This whole project</strong> — CampusCart is coursework. The database and all data in it are deleted when the project is finished and evaluated.</li>
          </ul>

          <h2 className={h2}>6. Who can see your data</h2>
          <ul className={ul}>
            <li><strong>Other users</strong> — your public profile, your listings, and your friendship/online status.</li>
            <li><strong>The project team</strong> — the students building CampusCart have technical access to the database as administrators.</li>
            <li><strong>Nobody else.</strong> We do not sell, rent or share your data with advertisers, data brokers or analytics companies.</li>
          </ul>

          <h2 className={h2}>7. Your rights</h2>
          <p>
            You can exercise your GDPR rights directly from <strong>Account Settings</strong> on your profile page:
          </p>

          <h3 className={h3}>Right of access and portability</h3>
          <p>
            You can download a copy of your account data as a JSON file at any time. The export includes your profile fields and your listings with image references (excluding password hashes and 2FA secrets).
          </p>

          <h3 className={h3}>Right to rectification</h3>
          <p>You can edit your profile and manage your listings directly in the application at any time.</p>

          <h3 className={h3}>Right to erasure</h3>
          <p>You can request account deletion from Account Settings by entering your password and confirming via the time-limited email link. When confirmed:</p>
          <ul className={ul}>
            <li>Your user record, friend connections and listings are deleted from the database and you can no longer sign in</li>
            <li>Your uploaded avatar and product image files are removed from the server</li>
            <li>Your authentication session cookies are cleared</li>
            <li>Any GDPR request audit entry is kept in anonymized form without linking back to your user account</li>
          </ul>
          <p>
            If you want assistance with data removal, write to privacy@campuscart.local.
          </p>

          <h3 className={h3}>Right to withdraw consent</h3>
          <p>
            You can remove optional profile information at any time. Withdrawing consent for the data that is strictly necessary to run an account means deleting the account.
          </p>

          <h2 className={h2}>8. How we protect your data</h2>
          <ul className={ul}>
            <li>Traffic between your browser and CampusCart is encrypted over HTTPS</li>
            <li>Passwords are hashed with bcrypt and a per-user salt — never stored in readable form</li>
            <li>Sign-in uses HttpOnly signed JWT cookies and optional TOTP Two-Factor Authentication</li>
            <li>Inputs are validated in the browser and on the server</li>
            <li>Uploads are restricted to JPEG, PNG and WebP images up to 5 MB each</li>
            <li>The database is not exposed to the public internet</li>
          </ul>
          <p>
            No system is perfectly secure, and CampusCart is a student project rather than a hardened commercial platform. Please do not store sensitive personal information in listings or profile fields.
          </p>

          <h2 className={h2}>9. Children</h2>
          <p>
            CampusCart is intended for students aged 16 and over. We do not knowingly collect data from children under 16. If you believe a child has created an account, contact us and we will delete it.
          </p>

          <h2 className={h2}>10. Changes to this policy</h2>
          <p>
            If we change this policy, we will update the date at the top of this page. Continuing to use CampusCart after a change means you accept the updated policy.
          </p>

          <h2 className={h2}>11. Contact</h2>
          <p>Questions, requests or complaints about your data: privacy@campuscart.local.</p>
        </div>
      </Card>
    </div>
  );
}
