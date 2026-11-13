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
      <Card padding="lg" className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-black text-slate-900 mb-4">Privacy Policy</h1>
        <p className="text-slate-500 mb-8 italic">Last updated: 26 September 2026</p>

        <div className="prose prose-slate max-w-none text-slate-700 space-y-6">
          <p>
            CampusCart is a student marketplace built as an academic project at 42 Network. It lets students list items and services, message each other, and complete <strong>simulated</strong> purchases. This policy explains exactly what personal data we collect, why we collect it, how long we keep it, and how you can access or delete it.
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
          <p>Created when you register, or when you sign in with Google:</p>
          <ul className={ul}>
            <li>Email address</li>
            <li>Username, first name and last name</li>
            <li>Password — stored only as a bcrypt hash with a per-user salt. We never store, log or display your password in readable form. Accounts created through Google sign-in have no password stored at all.</li>
            <li>If you sign in with Google: the provider name and your Google account identifier. We do not receive or store your Google password.</li>
            <li>The date and time you accepted this Privacy Policy</li>
          </ul>

          <h3 className={h3}>2.2 Profile information (optional)</h3>
          <p>Only what you choose to add:</p>
          <ul className={ul}>
            <li>Profile picture</li>
            <li>Short biography</li>
            <li>Phone number</li>
            <li>Campus or neighbourhood</li>
            <li>Preferred language</li>
          </ul>
          <p>
            Your username, profile picture, biography, campus, listings and average rating are visible to other signed-in users. Your email address and phone number are never shown on your public profile.
          </p>

          <h3 className={h3}>2.3 Listings and uploads</h3>
          <ul className={ul}>
            <li>Title, description, price, category, condition, tags and location of each listing</li>
            <li>Images you upload for your listings or profile. These are stored on the server hosting CampusCart, not on an external image service.</li>
            <li>A view counter per listing</li>
          </ul>

          <h3 className={h3}>2.4 Messages and social activity</h3>
          <ul className={ul}>
            <li>The content of messages you send to other users, the conversation they belong to, when they were sent and when they were read</li>
            <li>Friend requests you send or receive, and their status</li>
            <li>Whether you are currently online and when you were last seen — shown to your friends so they know if you are available</li>
            <li>Notifications generated for you (new message, order, friend request, review)</li>
          </ul>
          <p>
            Messages are stored in plain text in our database so conversations survive a refresh or a lost connection. They are not end-to-end encrypted. Only you, the other participant, and a database administrator on the project team can technically read them. We do not read private conversations except where strictly necessary to investigate a reported abuse.
          </p>

          <h3 className={h3}>2.5 Simulated transactions</h3>
          <p>
            <strong>CampusCart processes no real payments.</strong> Checkout is a simulation for demonstration purposes. We record:
          </p>
          <ul className={ul}>
            <li>Which listing was bought, by whom, from whom, for what amount, and the order status</li>
            <li>The payment method label (for example <code>demo-card</code>)</li>
            <li>The last four digits of the fake card number entered at checkout. We never collect or store a full card number, expiry date or CVC — those are validated in the browser and discarded, never sent to our database.</li>
          </ul>
          <p>Do not enter a real bank card. The checkout form is meant for obviously fake test numbers only.</p>

          <h3 className={h3}>2.6 Reviews</h3>
          <p>
            After a completed purchase you may leave a rating from 1 to 5 and a written comment about the seller. Reviews are public on the reviewed user&apos;s profile and are attributed to your username.
          </p>

          <h3 className={h3}>2.7 Activity used for recommendations</h3>
          <p>
            To suggest listings you may be interested in, we record which listings you view, search, start a conversation about, or buy, with a timestamp. This is used only to build your personal recommendations inside CampusCart. It is not shared with anyone and is not used for advertising. Recommendations are produced by a scoring formula we wrote ourselves, based on your category and tag interests — not by an external service.
          </p>

          <h3 className={h3}>2.8 Technical data</h3>
          <p>
            Our web server keeps standard access logs (IP address, requested page, timestamp, browser user agent) for security and debugging. We use a session token stored in your browser to keep you signed in. We do not use advertising or tracking cookies.
          </p>

          <h2 className={h2}>3. What we do not collect</h2>
          <ul className={ul}>
            <li>Real payment card or bank account details</li>
            <li>Government identification documents</li>
            <li>Precise GPS location — the campus or neighbourhood you type in is free text you choose</li>
            <li>Data from advertising networks or third-party trackers</li>
          </ul>

          <h2 className={h2}>4. Why we process this data</h2>
          <ul className={ul}>
            <li><strong>To provide the service</strong> — you cannot have an account, publish a listing, or receive a message without the data attached to it.</li>
            <li><strong>With your consent</strong> — profile details you add voluntarily, and the recommendation activity described in section 2.7.</li>
            <li><strong>For security</strong> — access logs, rate limiting and password hashing protect the service and its users.</li>
          </ul>

          <h2 className={h2}>5. How long we keep it</h2>
          <ul className={ul}>
            <li><strong>Account and profile data</strong> — until you delete your account (see section 7).</li>
            <li><strong>Listings</strong> — until you delete or archive them, or until your account is deleted.</li>
            <li><strong>Messages</strong> — kept for as long as the conversation exists, so the other participant keeps their own history. See section 7 for what happens when you delete your account.</li>
            <li><strong>Transaction and review records</strong> — kept as a record of the exchange between two users.</li>
            <li><strong>Recommendation activity</strong> — used on a rolling basis, with older activity progressively losing weight.</li>
            <li><strong>Server access logs</strong> — kept short-term for debugging and security only.</li>
            <li><strong>This whole project</strong> — CampusCart is coursework. The database and all data in it are deleted when the project is finished and evaluated.</li>
          </ul>

          <h2 className={h2}>6. Who can see your data</h2>
          <ul className={ul}>
            <li><strong>Other users</strong> — your public profile, your listings, your reviews, and the messages you send them.</li>
            <li><strong>The project team</strong> — the five students building CampusCart have technical access to the database as administrators.</li>
            <li><strong>Google</strong> — only if you choose to sign in with Google, and only to the extent of that sign-in. Their handling of your Google account is governed by Google&apos;s own privacy policy.</li>
            <li><strong>Nobody else.</strong> We do not sell, rent or share your data with advertisers, data brokers or analytics companies.</li>
          </ul>

          <h2 className={h2}>7. Your rights</h2>
          <p>
            You can exercise all of the following yourself from the <strong>My data</strong> page in your account settings.
          </p>

          <h3 className={h3}>Right of access and portability</h3>
          <p>
            You can download a complete copy of your data as a JSON file at any time. The export includes your profile, your listings and image references, your messages, your transactions, your reviews, your notifications, and your recorded activity.
          </p>

          <h3 className={h3}>Right to rectification</h3>
          <p>You can edit your profile and your listings directly in the application at any time.</p>

          <h3 className={h3}>Right to erasure</h3>
          <p>You can delete your account, confirming with your password. When you do:</p>
          <ul className={ul}>
            <li>Your email is replaced with an anonymised value and you can no longer sign in</li>
            <li>Your name, biography, phone number and profile picture are erased</li>
            <li>Your listings are removed from the marketplace</li>
            <li>Messages you sent remain in the other participant&apos;s conversation, shown as coming from a <em>deleted user</em>. We keep them because the other person has their own right to their conversation history, and deleting one side would destroy a record that is not only yours. They are no longer linked to an identifiable account.</li>
            <li>Transaction records are kept in anonymised form, because they record an exchange involving another user.</li>
          </ul>
          <p>
            If you want data removed beyond what the automatic deletion covers, write to privacy@campuscart.local.
          </p>

          <h3 className={h3}>Right to withdraw consent</h3>
          <p>
            You can remove optional profile information at any time. Withdrawing consent for the data that is strictly necessary to run an account means deleting the account.
          </p>

          <h2 className={h2}>8. How we protect your data</h2>
          <ul className={ul}>
            <li>All traffic between your browser and CampusCart is encrypted over HTTPS</li>
            <li>Passwords are hashed with bcrypt and a per-user salt — never stored in readable form</li>
            <li>Sign-in uses signed tokens with a limited lifetime</li>
            <li>All input is validated in the browser and again on the server</li>
            <li>Uploads are limited in size and restricted to image files, with the file type verified rather than trusted</li>
            <li>Sensitive endpoints are rate limited</li>
            <li>The database is not reachable from the public internet</li>
          </ul>
          <p>
            No system is perfectly secure, and CampusCart is a student project rather than a hardened commercial platform. Please do not store anything in it that you would not want a classmate to read.
          </p>

          <h2 className={h2}>9. Children</h2>
          <p>
            CampusCart is intended for students aged 16 and over. We do not knowingly collect data from children under 16. If you believe a child has created an account, contact us and we will delete it.
          </p>

          <h2 className={h2}>10. Changes to this policy</h2>
          <p>
            If we change this policy, we will update the date at the top of this page. Significant changes will be announced in the application.
          </p>

          <h2 className={h2}>11. Contact</h2>
          <p>Questions, requests or complaints about your data: privacy@campuscart.local.</p>
        </div>
      </Card>
    </div>
  );
}