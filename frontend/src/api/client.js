const getBaseUrl = () => {
  if (typeof window !== "undefined" && window.location?.origin && window.location.origin !== "null") {
    return window.location.origin + "/api";
  }
  return "http://localhost:3000/api";
};

// One helper that every API call goes through
async function request(path, options = {}) {
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
  const headers = { ...options.headers };

  if (!isFormData && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(getBaseUrl() + path, {
    credentials: "include", // essential for cookies set by backend
    ...options,
    headers,
  });
  const data = await res.json().catch(() => null);
  return { ok: res.ok, status: res.status, data };
}

// ==================== Status API ====================
export const getStatus = () => request("/status");

// ==================== Auth API ====================
export const apiregisterUser = ({ email, password, username, firstName, lastName, gdprConsent, avatarUrl, avatar, phone }) =>
  request("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      email,
      password,
      username,
      firstName,
      lastName,
      phone,
      gdprConsent,
      avatarUrl: avatarUrl || avatar,
    }),
  });

export const apiloginUser = ({ email, password }) =>
  request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

export const apigetMe = () => request("/auth/me");

export const apilogoutUser = () =>
  request("/auth/logout", {
    method: "POST",
  });

// ==================== User Profile API ====================
export const apiGetPublicProfile = (userId) =>
  request(`/users/${userId}`);

export const apiUpdateProfile = (profileData) => {
  const isFormData = typeof FormData !== "undefined" && profileData instanceof FormData;
  return request("/users/me", {
    method: "PUT",
    body: isFormData ? profileData : JSON.stringify(profileData),
  });
};

// GET /api/friends → list all ACCEPTED friendships
export const apiGetMyFriends = () => request("/friends");

// GET /api/friends/requests → list pending requests received
export const apiGetFriendRequests = () => request("/friends/requests");

// POST /api/friends/requests → send friend request (userId in body per docs)
export const apiSendFriendRequest = (userId) =>
  request("/friends/requests", {
    method: "POST",
    body: JSON.stringify({ userId }),
  });

// DELETE /api/friends/:id → remove or cancel friendship (id = friend userId OR friendship UUID)
export const apiRemoveFriend = (userId) =>
  request(`/friends/${userId}`, {
    method: "DELETE",
  });

// Cancel pending outgoing request = same DELETE endpoint
export const apiCancelFriendRequest = (userId) =>
  request(`/friends/${userId}`, {
    method: "DELETE",
  });

// PUT /api/friends/requests/:id → accept (friendshipId = friendship UUID)
export const apiAcceptFriendRequest = (friendshipId) =>
  request(`/friends/requests/${friendshipId}`, {
    method: "PUT",
    body: JSON.stringify({ action: "accept" }),
  });

// PUT /api/friends/requests/:id → decline (friendshipId = friendship UUID)
export const apiRejectFriendRequest = (friendshipId) =>
  request(`/friends/requests/${friendshipId}`, {
    method: "PUT",
    body: JSON.stringify({ action: "decline" }),
  });

export const apiAddFriend = apiSendFriendRequest;
export const apiUnfriendUser = apiRemoveFriend;

// ==================== GDPR API ====================
export const exportGdprData = () =>
  request("/gdpr/export", {
    method: "GET",
  });

export const apideleteGdprAccount = (password) =>
  request("/gdpr/delete", {
    method: "DELETE",
    body: JSON.stringify({ password }),
  });

// ==================== Categories API ====================
export const apiGetCategories = () => request("/category");

// ==================== Products API ====================

export const apiGetProducts = async ({ campus = "ALL", category, categoryId, search, sort, page } = {}) => {
  const params = new URLSearchParams();

  const campusValue = (campus && campus.toUpperCase() !== "ALL") ? campus : "ALL";
  params.append("campus", campusValue);

  const selectedCat = categoryId !== undefined ? categoryId : category;
  if (selectedCat !== undefined && selectedCat !== null && String(selectedCat).toUpperCase() !== "ALL") {
    params.append("categoryId", String(selectedCat));
  } else {
    params.append("categoryId", "ALL");
  }

  // Optional search query passed to backend (e.g. ?search=laptop)
  if (search && typeof search === "string" && search.trim()) {
    params.append("search", search.trim());
  }

  // Optional sort option passed to backend (e.g. ?sort=price_asc or ?sort=price_desc)
  if (sort && typeof sort === "string" && sort !== "default") {
    params.append("sort", sort);
  }

  // Page parameter for pagination
  if (page !== undefined && page !== null) {
    params.append("page", String(page));
  }

  const query = params.toString();
  const res = await request(`/products${query ? `?${query}` : ""}`);

  // Graceful fallback: If backend returns 400 "invalid parameter" (because page is not in allowedparams yet),
  // retry without page so frontend never crashes or shows errors
  if (!res.ok && res.status === 400 && page !== undefined && res.data?.error?.message === "invalid parameter") {
    params.delete("page");
    const fallbackQuery = params.toString();
    return request(`/products${fallbackQuery ? `?${fallbackQuery}` : ""}`);
  }

  return res;
};

export const apiGetProductsByCampus = (campus = "ALL") =>
  apiGetProducts({ campus });

export const apiGetProductsByCategory = (category, campus = "ALL") =>
  apiGetProducts({ category, categoryId: category, campus });

export const apiUploadProductImage = async (file) => {
  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch(getBaseUrl() + "/products/upload", {
    method: "POST",
    credentials: "include",
    body: formData,
  });
  const data = await res.json().catch(() => null);
  return { ok: res.ok, status: res.status, data };
};

export const apiCreateProduct = (productData) => {
  const isFormData = typeof FormData !== "undefined" && productData instanceof FormData;
  return request("/products", {
    method: "POST",
    body: isFormData ? productData : JSON.stringify(productData),
  });
};

export const apiDeleteProduct = (productId) =>
  request(`/products/${productId}`, {
    method: "DELETE",
  });