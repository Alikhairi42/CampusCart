# Privacy Policy

*Last updated: 26 September 2026*

CampusCart is a student marketplace built as an academic project at 42 Network. It lets students list items and services, message each other, and complete **simulated** purchases. This policy explains exactly what personal data we collect, why we collect it, how long we keep it, and how you can access or delete it.

We collect only what the marketplace needs to work. We do not sell your data, we do not share it with advertisers, and we do not use third-party tracking or analytics services.

## 1. Who is responsible for your data

CampusCart is operated by a student team as part of the ft_transcendence curriculum project. It is not a commercial service. For any question about this policy or about your data, write to privacy@campuscart.local.

## 2. What we collect

### 2.1 Account information

Created when you register, or when you sign in with Google:

- Email address
- Username, first name and last name
- Password — stored only as a bcrypt hash with a per-user salt. We never store, log or display your password in readable form. Accounts created through Google sign-in have no password stored at all.
- If you sign in with Google: the provider name and your Google account identifier. We do not receive or store your Google password.
- The date and time you accepted this Privacy Policy

### 2.2 Profile information (optional)

Only what you choose to add:

- Profile picture
- Short biography
- Phone number
- Campus or neighbourhood
- Preferred language

Your username, profile picture, biography, campus, listings and average rating are visible to other signed-in users. Your email address and phone number are never shown on your public profile.

### 2.3 Listings and uploads

- Title, description, price, category, condition, tags and location of each listing
- Images you upload for your listings or profile. These are stored on the server hosting CampusCart, not on an external image service.
- A view counter per listing

### 2.4 Messages and social activity

- The content of messages you send to other users, the conversation they belong to, when they were sent and when they were read
- Friend requests you send or receive, and their status
- Whether you are currently online and when you were last seen — shown to your friends so they know if you are available
- Notifications generated for you (new message, order, friend request, review)

Messages are stored in plain text in our database so conversations survive a refresh or a lost connection. They are not end-to-end encrypted. Only you, the other participant, and a database administrator on the project team can technically read them. We do not read private conversations except where strictly necessary to investigate a reported abuse.

### 2.5 Simulated transactions

**CampusCart processes no real payments.** Checkout is a simulation for demonstration purposes. We record:

- Which listing was bought, by whom, from whom, for what amount, and the order status
- The payment method label (for example `demo-card`)
- The last four digits of the fake card number entered at checkout. We never collect or store a full card number, expiry date or CVC — those are validated in the browser and discarded, never sent to our database.

Do not enter a real bank card. The checkout form is meant for obviously fake test numbers only.

### 2.6 Reviews

After a completed purchase you may leave a rating from 1 to 5 and a written comment about the seller. Reviews are public on the reviewed user's profile and are attributed to your username.

### 2.7 Activity used for recommendations

To suggest listings you may be interested in, we record which listings you view, search, start a conversation about, or buy, with a timestamp. This is used only to build your personal recommendations inside CampusCart. It is not shared with anyone and is not used for advertising. Recommendations are produced by a scoring formula we wrote ourselves, based on your category and tag interests — not by an external service.

### 2.8 Technical data

Our web server keeps standard access logs (IP address, requested page, timestamp, browser user agent) for security and debugging. We use a session token stored in your browser to keep you signed in. We do not use advertising or tracking cookies.

## 3. What we do not collect

- Real payment card or bank account details
- Government identification documents
- Precise GPS location — the campus or neighbourhood you type in is free text you choose
- Data from advertising networks or third-party trackers

## 4. Why we process this data

- **To provide the service** — you cannot have an account, publish a listing, or receive a message without the data attached to it.
- **With your consent** — profile details you add voluntarily, and the recommendation activity described in section 2.7.
- **For security** — access logs, rate limiting and password hashing protect the service and its users.

## 5. How long we keep it

- **Account and profile data** — until you delete your account (see section 7).
- **Listings** — until you delete or archive them, or until your account is deleted.
- **Messages** — kept for as long as the conversation exists, so the other participant keeps their own history. See section 7 for what happens when you delete your account.
- **Transaction and review records** — kept as a record of the exchange between two users.
- **Recommendation activity** — used on a rolling basis, with older activity progressively losing weight.
- **Server access logs** — kept short-term for debugging and security only.
- **This whole project** — CampusCart is coursework. The database and all data in it are deleted when the project is finished and evaluated.

## 6. Who can see your data

- **Other users** — your public profile, your listings, your reviews, and the messages you send them.
- **The project team** — the five students building CampusCart have technical access to the database as administrators.
- **Google** — only if you choose to sign in with Google, and only to the extent of that sign-in. Their handling of your Google account is governed by Google's own privacy policy.
- **Nobody else.** We do not sell, rent or share your data with advertisers, data brokers or analytics companies.

## 7. Your rights

You can exercise all of the following yourself from the **My data** page in your account settings.

### Right of access and portability

You can download a complete copy of your data as a JSON file at any time. The export includes your profile, your listings and image references, your messages, your transactions, your reviews, your notifications, and your recorded activity.

### Right to rectification

You can edit your profile and your listings directly in the application at any time.

### Right to erasure

You can delete your account, confirming with your password. When you do:

- Your email is replaced with an anonymised value and you can no longer sign in
- Your name, biography, phone number and profile picture are erased
- Your listings are removed from the marketplace
- Messages you sent remain in the other participant's conversation, shown as coming from a *deleted user*. We keep them because the other person has their own right to their conversation history, and deleting one side would destroy a record that is not only yours. They are no longer linked to an identifiable account.
- Transaction records are kept in anonymised form, because they record an exchange involving another user.

If you want data removed beyond what the automatic deletion covers, write to privacy@campuscart.local.

### Right to withdraw consent

You can remove optional profile information at any time. Withdrawing consent for the data that is strictly necessary to run an account means deleting the account.

## 8. How we protect your data

- All traffic between your browser and CampusCart is encrypted over HTTPS
- Passwords are hashed with bcrypt and a per-user salt — never stored in readable form
- Sign-in uses signed tokens with a limited lifetime
- All input is validated in the browser and again on the server
- Uploads are limited in size and restricted to image files, with the file type verified rather than trusted
- Sensitive endpoints are rate limited
- The database is not reachable from the public internet

No system is perfectly secure, and CampusCart is a student project rather than a hardened commercial platform. Please do not store anything in it that you would not want a classmate to read.

## 9. Children

CampusCart is intended for students aged 16 and over. We do not knowingly collect data from children under 16. If you believe a child has created an account, contact us and we will delete it.

## 10. Changes to this policy

If we change this policy, we will update the date at the top of this page. Significant changes will be announced in the application.

## 11. Contact

Questions, requests or complaints about your data: privacy@campuscart.local.