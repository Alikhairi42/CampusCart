const getBaseUrl = () => {
  if (typeof window !== "undefined" && window.location?.origin && window.location.origin !== "null") {
    return window.location.origin + "/api";
  }
  return "http://localhost:3000/api";
};

// One helper that every API call goes through
export async function request(path, options = {}) {
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
  const headers = { ...options.headers };

  if (!isFormData && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(getBaseUrl() + path, {
    credentials: "include",
    ...options,
    headers,
  });

  const data = await res.json().catch(() => null);
  return { ok: res.ok, status: res.status, data };
}


// ==================== Status API ====================

export const getStatus = () => request("/status");


// ==================== Auth API ====================

export const apiregisterUser = ({ email, password, username, firstName, lastName, gdprConsent, avatarUrl, phone }) =>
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
      avatarUrl,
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


// ==================== Two-Factor Auth API ====================

export const apigenerate2FA = () => request("/auth/2fa/generate");

export const apienable2FA = (code) =>
  request("/auth/2fa/enable", {
    method: "POST",
    body: JSON.stringify({ code }),
  });

export const apiverify2FALogin = (code) =>
  request("/auth/2fa/verify-login", {
    method: "POST",
    body: JSON.stringify({ code }),
  });

export const apidisable2FA = ({ password, code }) =>
  request("/auth/2fa/disable", {
    method: "POST",
    body: JSON.stringify({ password, code }),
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


// ==================== Friends API ====================

export const apiGetMyFriends = () => request("/friends");

export const apiCheckIsFriend = (userId) => request(`/friends/checkisfriend/${userId}`);

export const apiGetFriendRequests = () => request("/friends/requests");

export const apiSendFriendRequest = (userId) =>
  request("/friends/requests", {
    method: "POST",
    body: JSON.stringify({ userId }),
  });

export const apiRemoveFriend = (userId) =>
  request(`/friends/${userId}`, {
    method: "DELETE",
  });

export const apiAcceptFriendRequest = (friendshipId) =>
  request(`/friends/requests/${friendshipId}`, {
    method: "PUT",
    body: JSON.stringify({ action: "accept" }),
  });

export const apiRejectFriendRequest = (friendshipId) =>
  request(`/friends/requests/${friendshipId}`, {
    method: "PUT",
    body: JSON.stringify({ action: "decline" }),
  });


// ==================== GDPR API ====================

export const exportGdprData = () =>
  request("/gdpr/export", {
    method: "GET",
  });

export const apideleteGdprAccount = (password) =>
  request("/gdpr", {
    method: "DELETE",
    body: JSON.stringify({ password }),
  });


// ==================== Categories & Products API ====================

export const apiGetCategories = () => request("/category");

export function apiGetProducts({ campus = "ALL", categoryId = "ALL", search, sort, page } = {}) {
  const params = new URLSearchParams({
    campus: campus || "ALL",
    categoryId: categoryId || "ALL",
  });

  if (search?.trim()) params.append("search", search.trim());
  if (sort && sort !== "default") params.append("sort", sort);
  if (page) params.append("page", page);

  return request(`/products?${params}`);
}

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
