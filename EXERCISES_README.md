# 🎓 ft_transcendence — 10 Tamarin dyl Live-Coding l-Defense

> **L-Projet:** CampusCart (Backend b `Express + Prisma + PostgreSQL` w Frontend b `React + Vite`)  
> **L-Qawa3id:** Kolchi khdam b REST API normal (`fetch` m3a `credentials: "include"` + Express + Prisma). **Ma kayn la WebSocket la khra.** Kol tamrin kaybeddel ola kayzid haja f l-modules li 3ndna deja (**Auth**, **User Profile**, **Friends**, **Products/Marketplace**).

---

## 🗂️ Kifach Mretteb l-Code dylna (Reference Sghira)

- **L-bab dyl l-Backend:** `backend/src/app.js` howa li kayrbot `/api/auth`, `/api/users`, `/api/friends`, `/api/products`, `/api/gdpr`, `/api/category`
- **Triq dyl l-Request f l-Backend:** `routes/*.routes.js` → `middleware/validate.js` (Zod) → `controllers/*.controller.js` → `services/*.service.js` → `prisma/models/*.model.js`
- **L-Errors:** Dima kan-throwiw `new AppError("message", statusCode, "ERROR_CODE")` → kaychadha `middleware/errorHandler.js` → w kayrejje3 `{ success: false, error: { code, message } }`
- **L-Auth middleware:** `verifyToken` f `backend/src/middleware/auth.js` kayqra `req.cookies.token` w kay7ett `req.user.userId`
- **L-API f l-Frontend:** `frontend/src/api/client.js` (l-fonction `request()` katrejje3 dima `{ ok, status, data }`)

---

# 🟢 LEVEL 1 — Sahlin (5–15 dqiqa l kol wahed)

---

## Tamrin 1: Login b Email OLLA Username

### Chno ghadi igolik Staff (The Question)
> *"Db l-user kayqder ydkhol ghir b l-email. Beddel l-login bach l-user yqder ykteb imma l-email dyalo olla l-username dyalo f nafs l-input."*

### L-Fikra b Ikhtisar (How it works)
F l-Frontend, l-input f `SignIn` ghadi nrddoh `type="text"` f blast `email` bach yqbel hta l-username. F l-Backend, ghadi nrkhfo l-validation f `loginSchema`, w f Prisma ghadi nqelbo b `OR` wach kayn chi user 3ndo dak l-`email` olla dak l-`username`.

### Khotowat l-Backend (Step by Step)
- **`backend/src/validators/auth.validator.js`**: Sir l `loginSchema` w 7iyyed `.email()`, rdda `z.string().trim().min(3, ...)` bach Zod ma ybloqiwch l-username mli ma ykonch fih `@`:
```js
const loginSchema = z.object({
  email: z.string().trim().min(3, "Email or username is required"),
  password: z.string().min(8, "Password is required"),
});
```
- **`backend/prisma/models/user.model.js`**: Zid fonction jdida smitha `findUserByEmailOrUsername` li katqelleb b `findFirst` w `OR` f Prisma, w ma tnsach t-exportiha f `module.exports`:
```js
const findUserByEmailOrUsername = async (identifier) => {
  return await prisma.user.findFirst({
    where: {
      OR: [{ email: identifier }, { username: identifier }],
    },
  });
};
// add findUserByEmailOrUsername to module.exports
```
- **`backend/src/services/auth.service.js`**: Sir l fonction `loginUser` w beddel `findUserByEmail(email)` b `findUserByEmailOrUsername(identifier)` bach tqelleb b jouj:
```js
const loginUser = async (identifier, password) => {
  const user = await userModel.findUserByEmailOrUsername(identifier);
  if (!user) {
    throw new AppError("Invalid credentials", 401, "INVALID_CREDENTIALS");
  }
  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AppError("Invalid credentials", 401, "INVALID_CREDENTIALS");
  }
  // ...keep existing JWT sign & return { user, token, flag }
};
```

### Khotowat l-Frontend (Step by Step)
- **`frontend/src/pages/SignIn/index.jsx`**: L-state `email` w `setEmail` deja kaynin, ma tbeddelhomch. Gha sir l `<FormField>` llowel w beddel `type="email"` l `type="text"` m3a `label` w `placeholder` jdad bach l-browser ma ygolkch dakhel `@`. F `frontend/src/api/client.js`, `apiloginUser({ email, password })` deja katsifet l-valeur f `email` donc ma tqis fiha walou:
```jsx
<FormField
  type="text"
  label="Email or Username"
  placeholder="name@example.com or username"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  required
/>
```

### Kifach t-testih (How to test)
Sir l `/signin` f l-browser, kteb l-`username` dyal chi user (machi l-email) m3a l-password w wrek 3la Sign In. Ghadi ydkhol nichan l `/profile`.

---

## Tamrin 2: Qawa3id dyl l-Bio w Bouton "Clear Bio"

### Chno ghadi igolik Staff (The Question)
> *"Mne3 l-user ydir chi lien (URL) olla chi kelma khayba f l-bio dyalo w beyyen l-error dyal l-backend f l-UI, w zid bouton 'Clear Bio' f Edit Profile."*

### L-Fikra b Ikhtisar (How it works)
Mli l-user ydir Save f `EditProfileModal`, l-request katmchi l `PUT /api/users/me`. F `user.service.js`, ghadi nverifiw l-`bio` b regex: ila kan fiha lien ola kelma memnou3a, kan-throwiw `AppError`. F l-Frontend, ghadi nkhlliw l-modal ybeyyen `res.message` li ja mn l-backend w nzido bouton kaymse7 `profileForm.bio`.

### Khotowat l-Backend (Step by Step)
- **`backend/src/services/user.service.js`**: Dkhol l `updateMyProfile` w qbel ma t-updater f DB, verifi `updateData.bio`. Ila kanet fiha `http://` ola `www.` ola kelma bhal `spam`/`scam`, throwi `AppError`. W ila sift l-user bio khawya `""`, reddha `null` bach ttmse7 f DB (f `backend/src/validators/auth.validator.js`, `updatePofile` deja kayqbel `bio` hta l 250 harf):
```js
if (typeof updateData.bio === "string" && updateData.bio.trim() !== "") {
  const hasUrl = /(https?:\/\/|www\.)/i.test(updateData.bio);
  const hasForbidden = /\b(spam|scam)\b/i.test(updateData.bio);
  if (hasUrl || hasForbidden) {
    throw new AppError("Bio cannot contain links or forbidden words", 400, "INVALID_BIO");
  }
}
// Allow clearing bio by setting empty string to null
if (updateData.bio === "") {
  updateData.bio = null;
}
```

### Khotowat l-Frontend (Step by Step)
- **`frontend/src/pages/Profile/EditProfileModal.jsx`**: F `handleSubmit`, mli `res?.success === false`, bqina kanbeyyno ghir `t(res.i18nKey)`, db zedna `res.message || ...` bach yban l-message dyal l-backend nichan. W zid fonction `handleClearBio` li katkhwi `bio` f `profileForm` state, w 7ett l-bouton taht `<Textarea>` ila kanet `profileForm.bio` 3amra:
```jsx
// In handleSubmit, when res?.success === false:
if (res?.success === false) {
  setError(res.message || t(res.i18nKey || 'errors.updateProfileFailed'));
}

// Clear bio handler:
const handleClearBio = () => {
  setProfileForm((prev) => ({ ...prev, bio: '' }));
};

// Next to the Bio <Textarea> in JSX:
<div className="space-y-1">
  <Textarea
    rows={3}
    label={t('profile.bio')}
    placeholder={t('profile.bioPlaceholder')}
    value={profileForm.bio}
    onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
  />
  {profileForm.bio && (
    <Button type="button" variant="ghost" size="sm" onClick={handleClearBio}>
      Clear Bio
    </Button>
  )}
</div>
```

### Kifach t-testih (How to test)
Dkhol l `/profile` → wrek 3la Edit Profile → kteb `"Check https://evil.com"` w dir Save → ghadi yban lik `"Bio cannot contain links or forbidden words"`. Mn ba3d wrek 3la `Clear Bio` w dir Save → l-bio ghatmse7 mn DB.

---

## Tamrin 3: 3adad dyl Friends f l-Profil l-3am (Public Profile)

### Chno ghadi igolik Staff (The Question)
> *"Beyyen chhal mn friend (ACCEPTED) 3nd kol user f l-page dyal l-profile dyalo mli chi wahed kaydkhol liha."*

### L-Fikra b Ikhtisar (How it works)
Mli katfteh `/profile/:id`, l-Frontend kay3eyyet l `GET /api/users/:id`. Ghadi nzido query `prisma.friendship.count` f l-Backend bach t7seb l-friends dyal dak l-user (sawa kan howa `requesterId` ola `addresseeId`) w nrjj3o `friendsCount` f JSON, w f `UserProfile` n-affichiwha f `<Badge>`.

### Khotowat l-Backend (Step by Step)
- **`backend/prisma/models/friends.model.js`**: Zid fonction `countFriends` li kat7seb ghir rows li `status` dyalhom `"ACCEPTED"`, w exportiha:
```js
const countFriends = async (userId) => {
  return await prisma.friendship.count({
    where: {
      status: "ACCEPTED",
      OR: [{ requesterId: userId }, { addresseeId: userId }],
    },
  });
};
// add countFriends to module.exports
```
- **`backend/src/services/user.service.js`**: Importi `friends.model.js`, w f `getPublicProfile` khdem b `Promise.all` bach tjib l-`user` w `friendsCount` f daqqa wahda, w rjje3 `{ ...user, friendsCount }`:
```js
const friendModel = require("../../prisma/models/friends.model");

const getPublicProfile = async (userId) => {
  const [user, friendsCount] = await Promise.all([
    userModel.findUserById(userId),
    friendModel.countFriends(userId),
  ]);
  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }
  return { ...user, friendsCount };
};
```
- **`backend/src/controllers/user.controller.js`**: F `getPublicProfile`, zid `friendsCount` f l-object `data` li kaymchi f `res.status(200).json(...)`:
```js
data: {
  // ...existing fields (id, username, firstName, ..., products)
  friendsCount: user.friendsCount ?? 0,
}
```

### Khotowat l-Frontend (Step by Step)
- **`frontend/src/pages/UserProfile/index.jsx`**: L-data li katji mn `apiGetPublicProfile(id)` kat7ett f state `profileData`. Sir l blasa fin kayn l-online `<Badge>` w zid had l-`<Badge>` jdida hda ha bach tban `"X Friends"`:
```jsx
<Badge variant="neutral" size="sm" className="py-1 px-2.5">
  {profileData.friendsCount ?? 0} Friends
</Badge>
```

### Kifach t-testih (How to test)
Sir l `/profile/:id` dyal chi user 3ndo s7abo f DB, ghadi tchouf badge mktoub fiha `"1 Friends"` (ola l-3adad s7ih).

---

## Tamrin 4: Badge 7mar f Navbar l Pending Requests (Bla WebSocket)

### Chno ghadi igolik Staff (The Question)
> *"Beyyen wahed l-badge 7mar f navbar fih 3adad dyal friend requests li mazal ma tqebloch, w khllih ytbeddel mli t-accepti ola t-declini chi request."*

### L-Fikra b Ikhtisar (How it works)
Ma kaynch WebSocket, donc f `Header.jsx` ghadi n3eyto l `apiGetFriendRequests()` mli l-user ykon mconnecti w n7etto `res.data.data.length` f state `pendingCount`. Bach t-updatea bla refresh mli l-user y-accepti ola y-declini f `ProfileFriends.jsx`, kan-siftou custom event f `window` smito `'friendRequestsUpdated'` li kaytsennet lih `Header.jsx`.

### Khotowat l-Backend (Step by Step)
*Ma kayn ta taghyir f l-Backend!* L-endpoint `GET /api/friends/requests` (`backend/src/routes/friends.routes.js` → `friendController.allrequest`) deja kayrejje3 tableau `data: [...]` dyal ga3 les demandes `PENDING`.

### Khotowat l-Frontend (Step by Step)
- **`frontend/src/components/layout/Header.jsx`**: Importi `apiGetFriendRequests`, zid state `pendingCount`, w f `useEffect` 3eyyet l `loadCount` w dir `window.addEventListener('friendRequestsUpdated', loadCount)`. Mn ba3d f JSX dyl `<NavLink to="/profile">`, beyyen doura 7emra ila kan `pendingCount > 0`:
```jsx
import { apiGetFriendRequests } from '../../api';

// Inside Header component:
const [pendingCount, setPendingCount] = useState(0);

useEffect(() => {
  if (!user?.id) {
    setPendingCount(0);
    return;
  }
  const loadCount = () => {
    apiGetFriendRequests()
      .then((res) => {
        if (res.ok && Array.isArray(res.data?.data)) {
          setPendingCount(res.data.data.length);
        }
      })
      .catch(() => {});
  };
  loadCount();
  window.addEventListener('friendRequestsUpdated', loadCount);
  return () => window.removeEventListener('friendRequestsUpdated', loadCount);
}, [user?.id]);

// Inside <NavLink to="/profile" ...>:
<NavLink to="/profile" className={getNavTabClass}>
  <User size={18} />
  <span>{t('navbar.myProfile')}</span>
  {pendingCount > 0 && (
    <span className="ml-1 px-1.5 py-0.5 text-[10px] font-bold bg-rose-600 text-white rounded-full">
      {pendingCount}
    </span>
  )}
</NavLink>
```
- **`frontend/src/pages/Profile/ProfileFriends.jsx`**: F `handleAccept` w `handleDecline`, moura ma tsali l-API call, sifet l-event bach `Header` y3awed y7seb:
```jsx
// Inside both handleAccept and handleDecline, after await apiAcceptFriendRequest / apiRejectFriendRequest:
window.dispatchEvent(new Event('friendRequestsUpdated'));
```

### Kifach t-testih (How to test)
Connecti b User B (li wslato demande mn User A) → chouf badge `1` 7mar f navbar → sir l `/profile` → Accepti ola Declini → l-badge f navbar ghadi ytkheffa f l-hin bla refresh.

---

# 🟡 LEVEL 2 — Moyenne (15–25 dqiqa l kol wahed)

---

## Tamrin 5: Annuler Demande li Sifetti (Cancel Sent Request)

### Chno ghadi igolik Staff (The Question)
> *"Ila User A sifet demande d'ami l User B w mazal PENDING, khass User A yban lih bouton 'Cancel Request' w yqder ymese7ha mn DB."*

### L-Fikra b Ikhtisar (How it works)
F l-code dyal db, `UserProfile` ma kay3refch chno hiya l-3alaqa m3a User B mli kaytcharger hit route `/checkisfriend/:id` f `friends.routes.js` fiha bug (katvalidi `body` f blast `params`, w controller kayqra `req.body.userId` f blast `req.params.id`). Ghadi nsel7o had l-endpoint, nzido route `/requests/sent` bach njibo les demandes li sifet User A, w n-calliw `apiCheckIsFriend` f `UserProfile` bach l-bouton yban `"Cancel Request"` w ymse7 b `DELETE /api/friends/:id`.

### Khotowat l-Backend (Step by Step)
- **`backend/src/routes/friends.routes.js`**: Zid route `/requests/sent`, w beddel validation dyl `/checkisfriend/:id` mn `friendRequestActionSchema, "body"` l `verifyUuid, "params"`:
```js
router.get("/requests/sent", verifyToken, friendController.getSentRequests);
router.get("/checkisfriend/:id", verifyToken, validate(verifyUuid, "params"), friendController.checkisfrinds);
```
- **`backend/prisma/models/friends.model.js`**: Zid query `getSentPendingRequests` li katjib ghir rows li `requesterId` howa nta w `status` howa `"PENDING"`, w exportiha:
```js
const getSentPendingRequests = async (userId) => {
  return await prisma.friendship.findMany({
    where: { requesterId: userId, status: "PENDING" },
    include: {
      addressee: {
        select: { id: true, username: true, firstName: true, lastName: true, avatarUrl: true },
      },
    },
  });
};
// add getSentPendingRequests to module.exports
```
- **`backend/src/services/friend.service.js`**: Zid `getSentRequests` w exportiha f `module.exports`:
```js
const getSentRequests = async (userId) => {
  return await friendModul.getSentPendingRequests(userId);
};
// add getSentRequests to module.exports
```
- **`backend/src/controllers/friend.controller.js`**: Sela7 `checkisfrinds` bach tqra `req.params.id` (machi `req.body.userId`), w zid `getSentRequests` w exportiha:
```js
const checkisfrinds = async (req, res, next) => {
  try {
    const check = await friendService.checkfriends(req.user.userId, req.params.id);
    res.status(200).json({ success: true, data: check });
  } catch (error) {
    next(error);
  }
};

const getSentRequests = async (req, res, next) => {
  try {
    const sent = await friendService.getSentRequests(req.user.userId);
    res.status(200).json({ success: true, data: sent });
  } catch (error) {
    next(error);
  }
};
// export getSentRequests
```

### Khotowat l-Frontend (Step by Step)
- **`frontend/src/api/client.js`**: Zid `apiCheckIsFriend` w `apiGetSentRequests` (`apiCancelFriendRequest` deja kayna w katsifet `DELETE /friends/${userId}`):
```js
export const apiCheckIsFriend = (userId) => request(`/friends/checkisfriend/${userId}`);
export const apiGetSentRequests = () => request("/friends/requests/sent");
```
- **`frontend/src/pages/UserProfile/index.jsx`**: Zid `useEffect` kat-calli `apiCheckIsFriend(id)` mli tat7ell l-page bach tseti `friendStatus` (`'friend'`, `'pending'`, olla `'none'`). Haka hta ila derti refresh katbqa `"Cancel Request"` bayna, w mli katwrek 3liha `handleToggleFriend` deja kat3eyyet l `apiCancelFriendRequest(targetUserId)`:
```jsx
import { apiCheckIsFriend } from '../../api';

useEffect(() => {
  if (!id || !currentUser || currentUser.id === id) return;
  apiCheckIsFriend(id).then((res) => {
    const status = res.data?.data?.status;
    if (status === 'ACCEPTED') setFriendStatus('friend');
    else if (status === 'PENDING') setFriendStatus('pending');
    else setFriendStatus('none');
  });
}, [id, currentUser]);
```

### Kifach t-testih (How to test)
Connecti b User A → dkhol l `/profile/:id` dyal User B → wrek 3la `Add Friend` → dir refresh l-page → ghadi tlqa l-bouton mazal mktoub fih `Cancel Request` → wrek 3lih → l-demande katmse7 mn DB w l-bouton kayrje3 `Add Friend`.

---

## Tamrin 6: Limite dyl 3 Demandes Pending (Friend Request Limit)

### Chno ghadi igolik Staff (The Question)
> *"Dir qanoun f l-backend: l-user ma yqderch ykono 3ndo ktar mn 3 dyal friend requests PENDING li sifet f nafs l-weqt, throwi AppError, w beyyen l-error f React."*

### L-Fikra b Ikhtisar (How it works)
Qbel ma `sendFriendRequest` ycreyi friendship jdida, kay7seb chhal mn demande `PENDING` deja sifet dak `requesterId`. Ila lqa `>= 3`, kay-throwi `AppError` b code `TOO_MANY_PENDING_REQUESTS`. F `UserProfile/index.jsx`, f blast ma nskto 3la l-error f `catch {}`, ghan-verifiw `if (!res.ok)`, nrjj3o l-bouton l `'none'`, w nbeyyno l-message dyl l-error.

### Khotowat l-Backend (Step by Step)
- **`backend/prisma/models/friends.model.js`**: Zid fonction `countOutgoingPending` li kat7seb b `prisma.friendship.count` chhal mn demande `PENDING` sifet had l-user, w exportiha:
```js
const countOutgoingPending = async (userId) => {
  return await prisma.friendship.count({
    where: { requesterId: userId, status: "PENDING" },
  });
};
// export countOutgoingPending
```
- **`backend/src/services/friend.service.js`**: Dkhol l `sendFriendRequest` w zid had l-check qbel `createFriendship`:
```js
const pendingCount = await friendModul.countOutgoingPending(requesterId);
if (pendingCount >= 3) {
  throw new AppError(
    "You cannot have more than 3 pending friend requests",
    400,
    "TOO_MANY_PENDING_REQUESTS"
  );
}
```

### Khotowat l-Frontend (Step by Step)
- **`frontend/src/pages/UserProfile/index.jsx`**: Zid state `friendError`, w f `handleToggleFriend` mli `friendStatus === 'none'`, khbi l-result d `apiSendFriendRequest(targetUserId)` f `res`. Ila `!res.ok`, rjje3 `friendStatus` l `'none'` (rollback) w 7ett `res.data?.error?.message` f `friendError`, mn ba3d affichiha f JSX:
```jsx
const [friendError, setFriendError] = useState('');

// Inside handleToggleFriend when friendStatus === 'none':
setFriendError('');
setFriendStatus('pending');
try {
  const res = await apiSendFriendRequest(targetUserId);
  if (!res.ok) {
    setFriendStatus('none');
    setFriendError(res.data?.error?.message || 'Failed to send request');
  }
} catch {
  setFriendStatus('none');
  setFriendError('Network error');
} finally {
  setFriendLoading(false);
}

// In JSX below the action buttons:
{friendError && (
  <p className="text-xs font-semibold text-rose-600 mt-2">{friendError}</p>
)}
```

### Kifach t-testih (How to test)
Sifet 3 dyal demandes l 3 users mkhtalfin → jerrab tsifet l rabe3 → l-bouton kayrje3 l `Add Friend` w katban l-error `"You cannot have more than 3 pending friend requests"`.

---

## Tamrin 7: Filtre dyl Products ("My Products" Toggle + Max Price)

### Chno ghadi igolik Staff (The Question)
> *"F Marketplace, zid checkbox 'Show only my products' w input dyl 'Max Price', sifethom l `GET /api/products`, filtrihom f Prisma, w beddel l-list."*

### L-Fikra b Ikhtisar (How it works)
L-backend 3ndo 2 layers dyl validation 3la `GET /api/products`: `validate_products.js` (li kaybloqi ay param ma kaynch f `allowedparams`) w `product.validator.js` (li dayr `.strict()`). Khassna nzido `maxPrice` w `mine` fihom bjouj! F l-controller, ila kan `mine === "true"`, kan-qraw l-`userId` mn cookie `token` (ila kan mconnecti) w kan-zido `where.price = { lte: ... }` w `where.sellerId` f Prisma.

### Khotowat l-Backend (Step by Step)
- **`backend/src/middleware/validate_products.js`**: Zid `"maxPrice"` w `"mine"` f `allowedparams`, w dozhom f `req.validatedParams` bach ma ytkhrejch error `400 invalid parameter`:
```js
const allowedparams = ["campus", "categoryId", "sort", "search", "page", "maxPrice", "mine"];
// inside req.validatedParams:
req.validatedParams = {
  campus, categoryId, search, sort, page,
  maxPrice: req.query.maxPrice,
  mine: req.query.mine,
};
```
- **`backend/src/validators/product.validator.js`**: Zid `maxPrice` w `mine` f `getProductSchema` (hit dayrin `.strict()`):
```js
maxPrice: z.coerce.number().nonnegative().optional(),
mine: z.enum(["true", "false"]).optional(),
```
- **`backend/src/controllers/product.controller.js`**: Importi `jsonwebtoken`, w f `getProducts` ila kan `mine === "true"`, verifi cookie `token` bach tjbed `userId` (bla ma tbloqi li ma mconnectich), w dozhom l `productService.getProducts`:
```js
const jwt = require("jsonwebtoken");

// Inside getProducts:
const { campus, categoryId, search, sort, page, maxPrice, mine } = req.validatedParams;
let userId = null;
if (mine === "true" && req.cookies?.token) {
  try {
    userId = jwt.verify(req.cookies.token, process.env.JWT_SECRET).userId;
  } catch {}
}
const { products, totalProducts, totalPages } = await productService.getProducts(
  campus, categoryId, search, sort, page, maxPrice, userId
);
```
- **`backend/src/services/product.service.js`**: Zid `maxPrice` w `sellerId` f arguments d `getProducts` w 3emmer `where`:
```js
const getProducts = async (campus, categoryId, search, sort, page = 1, maxPrice, sellerId) => {
  const where = {};
  // ...existing search, campus, categoryId filters
  if (maxPrice !== undefined && maxPrice !== "") {
    where.price = { lte: Number(maxPrice) };
  }
  if (sellerId) {
    where.sellerId = sellerId;
  }
  // ...existing prisma query
};
```

### Khotowat l-Frontend (Step by Step)
- **`frontend/src/api/client.js`**: F `apiGetProducts`, zedna `maxPrice` w `mine` f `params`:
```js
export const apiGetProducts = async ({ campus = "ALL", category, categoryId, search, sort, page, maxPrice, mine } = {}) => {
  // ...existing params
  if (maxPrice) params.append("maxPrice", String(maxPrice));
  if (mine) params.append("mine", "true");
  // ...
};
```
- **`frontend/src/pages/Marketplace/index.jsx`**: Qra `maxPrice` w `mine` mn `searchParams` (URL), zidhom f `listingFilters` useMemo (bach `useListings` y3awed yjib data automatique), w zid l-checkbox w l-input foq l-grid:
```jsx
const maxPrice = searchParams.get('maxPrice') || '';
const mine = searchParams.get('mine') === 'true';

// Add maxPrice and mine to listingFilters useMemo!
// In JSX above the listings grid:
<Card rounded="2xl" padding="sm" className="mb-4 flex flex-wrap items-center gap-4">
  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
    <input
      type="checkbox"
      checked={mine}
      onChange={(e) => updateFilter({ mine: e.target.checked ? 'true' : '' })}
    />
    Show only my products
  </label>
  <input
    type="number"
    min="0"
    placeholder="Max Price (MAD)"
    value={maxPrice}
    onChange={(e) => updateFilter({ maxPrice: e.target.value })}
    className="border border-slate-200 rounded-xl px-3 py-1.5 text-sm w-40"
  />
</Card>
```

### Kifach t-testih (How to test)
Ftah `/marketplace` → kteb `500` f Max Price → kaybano ghir products li tamanhom `<= 500` → cochi `Show only my products` → kaybano ghir l-products li nta li nasherhom.

---

# 🔴 LEVEL 3 — S3ab / Kifach Kaysewwel Bocal (25–40 dqiqa l kol wahed)

---

## Tamrin 8: L-Classic dyl Bocal — Input dyl Limit `N` + Pagination

### Chno ghadi igolik Staff (The Question)
> *"F Marketplace, zid input fin l-user ykteb raqm `N` (chhal mn product yban f kol page), w khlli Prev / Next pagination tkhdem dyal bssah b Prisma `skip` w `take`."*

### L-Fikra b Ikhtisar (How it works)
F l-code dyal db, `product.service.js` w `product.controller.js` mfixyin 3adad l-items f `12` (`take: 12`, `skip: 12 * (page - 1)`). Ghadi nrddohom dinamik b query param `?limit=N`: `skip` ghadi ykon `take * (page - 1)`, w `totalPages` ghadi ykon `Math.ceil(totalProducts / take)`. F l-Frontend, `Marketplace` ghadi yzid input dyal `N` li kayseti `limit` w kayreje3 `page` l `'1'`, w `<Pagination>` ghadi ytbeddel automatique hit `useListings` kayakhod `pagination.totalPages` mn l-backend.

### Khotowat l-Backend (Step by Step)
- **`backend/src/middleware/validate_products.js`**: Zid `"limit"` f `allowedparams` w dozha f `req.validatedParams`:
```js
const allowedparams = ["campus", "categoryId", "sort", "search", "page", "limit"];
// ...
const limit = req.query.limit ?? 12;
req.validatedParams = { campus, categoryId, search, sort, page, limit };
```
- **`backend/src/validators/product.validator.js`**: Zid `limit` f `getProductSchema` (mn 1 hta l 50, w b default 12):
```js
limit: z.coerce.number().int().min(1).max(50).default(12),
```
- **`backend/src/services/product.service.js`**: Beddel `12` li kanet mfixya b `take` li kayji mn `limit`:
```js
const getProducts = async (campus, categoryId, search, sort, page = 1, limit = 12) => {
  const take = Number(limit) || 12;
  const currentPage = Number(page) || 1;
  // ...
  const { products, totalProducts } = await productModel.getProducts({
    where,
    orderBy,
    select: PRODUCT_SELECT,
    take,
    skip: take * (currentPage - 1),
  });
  const totalPages = Math.ceil(totalProducts / take) || 1;
  return { products: formattedProducts, totalPages, totalProducts, limit: take };
};
```
- **`backend/src/controllers/product.controller.js`**: Doz `limit` l service w rjje3 `limit: usedLimit` f `pagination`:
```js
const { campus, categoryId, search, sort, page, limit } = req.validatedParams;
const { products, totalProducts, totalPages, limit: usedLimit } =
  await productService.getProducts(campus, categoryId, search, sort, page, limit);

return res.status(200).json({
  success: true,
  data: products,
  pagination: { page: Number(page) || 1, limit: usedLimit, total: totalProducts, totalPages },
});
```

### Khotowat l-Frontend (Step by Step)
- **`frontend/src/api/client.js`**: F `apiGetProducts`, zid `limit` f `params` bach ytsifet f l-URL (`?limit=N`):
```js
export const apiGetProducts = async ({ campus = "ALL", category, categoryId, search, sort, page, limit } = {}) => {
  // ...
  if (limit !== undefined && limit !== null) {
    params.append("limit", String(limit));
  }
  // ...
};
```
- **`frontend/src/pages/Marketplace/index.jsx`**: Qra `limit` mn `searchParams`, zid `limit` f `listingFilters` useMemo (w f `isFilterChange` bach yrje3 l page 1), w zid had l-input f JSX:
```jsx
const limit = parseInt(searchParams.get('limit') || '12', 10) || 12;

// Include `limit` inside `listingFilters` useMemo and `isFilterChange` reset to page 1!
// In JSX:
<div className="flex items-center gap-2 mb-4">
  <label className="text-xs font-bold text-slate-600">Items per page (N):</label>
  <input
    type="number"
    min="1"
    max="50"
    value={limit}
    onChange={(e) => updateFilter({ limit: e.target.value, page: '1' })}
    className="w-20 border border-slate-200 rounded-xl px-2.5 py-1.5 text-sm bg-white"
  />
</div>
```

### Kifach t-testih (How to test)
Sir l `/marketplace` → kteb `2` f `Items per page (N)` → ghadi ybano ghir 2 products w l-boutons dyal pagination ghadi ytbadlo → wrek 3la Next → ghadi t-chargi page 2 b 2 products akhrin mn Prisma.

---

## Tamrin 9: Search Live + Sort (Newest / Oldest / Price)

### Chno ghadi igolik Staff (The Question)
> *"Zid f search w sort dropdown dyl Marketplace khiyarat jdad: `Newest`, `Oldest`, `Price: Low to High`, `Price: High to Low`, w khlli l-list t-filtra w t-tretteb b Prisma `where` w `orderBy`."*

### L-Fikra b Ikhtisar (How it works)
Db `ProductSearch.jsx` w `product.service.js` fihom ghir `Default`, `price_asc`, w `price_desc`. Ghadi nzido `newest` w `oldest` f l-validation w f `sortMap` f Prisma, w n-wess3o `search` bach yqelleb hta b `seller.username`. F l-Frontend, `ProductSearch.jsx` deja fih debounce 300ms, khassna ghir nbeddlo `defaultOptions`.

### Khotowat l-Backend (Step by Step)
- **`backend/src/middleware/validate_products.js`**: Zid `"newest"` w `"oldest"` f `sortValue`:
```js
const sortValue = ["Default", "newest", "oldest", "price_asc", "price_desc"];
```
- **`backend/src/validators/product.validator.js`**: Zidhom hta f `getProductSchema`:
```js
sort: z.enum(["Default", "newest", "oldest", "price_asc", "price_desc"]).default("Default"),
```
- **`backend/src/services/product.service.js`**: F `getProducts`, zid `{ seller: { username: ... } }` f `where.OR`, w zid `newest` w `oldest` f `sortMap`:
```js
if (search) {
  where.OR = [
    { title: { contains: search, mode: "insensitive" } },
    { description: { contains: search, mode: "insensitive" } },
    { seller: { username: { contains: search, mode: "insensitive" } } },
  ];
}

const sortMap = {
  newest: [{ createdAt: "desc" }, { id: "desc" }],
  oldest: [{ createdAt: "asc" }, { id: "asc" }],
  price_desc: [{ price: "desc" }, { id: "desc" }],
  price_asc: [{ price: "asc" }, { id: "asc" }],
  Default: [{ createdAt: "desc" }, { id: "desc" }],
};
```

### Khotowat l-Frontend (Step by Step)
- **`frontend/src/components/product/ProductSearch.jsx`**: Beddel `defaultOptions` bach ybanou l-4 options jdad f `<select>`. (`Marketplace/index.jsx` deja kaytsennet l `onSearchChange` w `onFilterChange` w kay-updatei URL + `useListings` automatiquement):
```jsx
const defaultOptions = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'price_asc', label: t('marketplace.priceLowHigh') },
  { value: 'price_desc', label: t('marketplace.priceHighLow') },
];
```

### Kifach t-testih (How to test)
Sir l `/marketplace` → kteb smiya dyl chi product olla username dyal seller f Search → beddel sort mn `Newest` l `Oldest` w l `Price: Low to High` → l-grid kaytretteb f l-hin bla refresh.

---

## Tamrin 10: Modal dyl Confirmation b Password Qbel Ma Tmse7 Product

### Chno ghadi igolik Staff (The Question)
> *"Qbel ma yqder l-user ymse7 chi product dyalo, kharej lih Modal kat-tleb mno l-password dyalo, verifih f l-backend b `bcrypt.compare`, w 3ad mse7 l-product."*

### L-Fikra b Ikhtisar (How it works)
F l-code dyal db, mli katwrek 3la Delete f `ProfileListings.jsx`, `Profile/index.jsx` kaymse7 l-product nichan bla confirmation. Ghadi nbeddloha: mli katwrek 3la Delete, kan-khbiw ID dyl l-product f state `pendingDeleteId` bach t-fteh `<Modal>`. Mli l-user kayekteb l-password w kaywrek Confirm, kan-siftou `{ password }` f body dyl `DELETE /api/products/:id`, l-backend kayverifiha b `bcrypt.compare`, w ila kanet s7iha kaymse7 w React kay7iyyedha mn `myListings`.

### Khotowat l-Backend (Step by Step)
- **`backend/src/controllers/product.controller.js`**: F `deleteProduct`, jbed `password` mn `req.body` w dozha l `productService.deleteProduct`:
```js
const deleteProduct = async (req, res, next) => {
  try {
    const productId = req.params.id;
    const sellerId = req.user.userId;
    const { password } = req.body || {};
    await productService.deleteProduct(productId, sellerId, password);
    res.status(200).json({ success: true, data: "Product deleted successfully" });
  } catch (error) {
    next(error);
  }
};
```
- **`backend/src/services/product.service.js`**: Importi `bcrypt` w `userModel`. F `deleteProduct`, verifi wach `password` kayna, jib l-user b `userModel.findUserForTwoFactorDisable(sellerId)` (hit katjib `passwordHash`), w qaren b `bcrypt.compare`. Ila ghalat, throwi `AppError` 401:
```js
const bcrypt = require("bcrypt");
const userModel = require("../../prisma/models/user.model");

const deleteProduct = async (productId, sellerId, password) => {
  if (!password) {
    throw new AppError("Password is required", 400, "MISSING_PASSWORD");
  }
  const user = await userModel.findUserForTwoFactorDisable(sellerId); // selects id & passwordHash
  const isValid = user && (await bcrypt.compare(password, user.passwordHash));
  if (!isValid) {
    throw new AppError("Invalid password", 401, "INVALID_CREDENTIALS");
  }
  // ...existing product ownership check, deleteProductById, and fs.unlink
};
```

### Khotowat l-Frontend (Step by Step)
- **`frontend/src/api/client.js`**: Beddel `apiDeleteProduct` bach tqder tsifet `{ password }` f `body`:
```js
export const apiDeleteProduct = (productId, password) =>
  request(`/products/${productId}`, {
    method: "DELETE",
    body: JSON.stringify({ password }),
  });
```
- **`frontend/src/pages/Profile/index.jsx`**: Zid 3 dyal states: `pendingDeleteId`, `confirmPassword`, w `deleteError`. Beddel `handleDeleteListing` bach ghir t7ell l-modal (tseti `pendingDeleteId`), w zid `handleConfirmDelete` li kat-calli l-API: ila `res.ok`, kat7iyyed l-product mn `myListings` w tsed l-modal; ila ghalat, katbeyyen `deleteError` wast l-`<Modal>`:
```jsx
import { Modal, FormField, FormError, Button } from '../../components/ui';

const [pendingDeleteId, setPendingDeleteId] = useState(null);
const [confirmPassword, setConfirmPassword] = useState('');
const [deleteError, setDeleteError] = useState('');

const handleDeleteListing = (itemOrId) => {
  setPendingDeleteId(itemOrId?.id || itemOrId);
  setConfirmPassword('');
  setDeleteError('');
};

const handleConfirmDelete = async (e) => {
  e.preventDefault();
  setDeleteError('');
  const res = await apiDeleteProduct(pendingDeleteId, confirmPassword);
  if (res.ok) {
    setMyListings((prev) => prev.filter((item) => item.id !== pendingDeleteId));
    setPendingDeleteId(null);
  } else {
    setDeleteError(res.data?.error?.message || 'Incorrect password');
  }
};

// Add Modal at bottom of Profile JSX:
<Modal
  isOpen={!!pendingDeleteId}
  onClose={() => setPendingDeleteId(null)}
  title="Confirm Product Deletion"
>
  <form onSubmit={handleConfirmDelete} className="space-y-4">
    <FormField
      type="password"
      label="Current Password"
      value={confirmPassword}
      onChange={(e) => setConfirmPassword(e.target.value)}
      required
    />
    <FormError message={deleteError} align="center" />
    <div className="flex justify-end gap-2">
      <Button type="button" variant="outline" onClick={() => setPendingDeleteId(null)}>
        Cancel
      </Button>
      <Button type="submit" variant="danger">Delete</Button>
    </div>
  </form>
</Modal>
```

### Kifach t-testih (How to test)
Sir l `/profile` → wrek 3la Delete f chi product dyalk → ghatkhroj Modal → dkhel password ghalat → ghatban `"Invalid password"` → dkhel l-password s7ih → l-modal kattsed w l-product kaytmse7 mn React w DB.

---

# 📋 Checklist Sghira Qbel Ma Tebda T-codi f Defense

1. **Triq dyl l-Backend:** `route` → `validator` (ma tnsach `validate_products.js` w `.strict()` f Zod!) → `controller` → `service` → `prisma/model`.
2. **L-Errors:** Dima `throw new AppError("msg", code, "KEY")` w dowwez `next(error)` f `catch`.
3. **L-Frontend:** Zid fonction f `frontend/src/api/client.js` → verifi `res.ok` → beddel `useState` olla beyyen `res.data?.error?.message`.
