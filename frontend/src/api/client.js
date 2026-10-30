const getBaseUrl = () => {
  if (typeof window !== "undefined" && window.location?.origin && window.location.origin !== "null") {
    return window.location.origin + "/api";
  }
  return "http://localhost:3000/api";
};

// One helper that every API call goes through
async function request(path, options = {}) {
  const headers = Object.assign(
    { "Content-Type": "application/json" },
    options.headers
  );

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
export const apiregisterUser = ({ email, password, username, firstName, lastName, gdprConsent, avatarUrl, avatar }) =>
  request("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      email,
      password,
      username,
      firstName,
      lastName,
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

export const apiUpdatePassword = ({ currentPassword, newPassword }) =>
  request("/auth/password", {
    method: "PUT",
    body: JSON.stringify({
      currentPassword,
      oldPassword: currentPassword,
      newPassword,
    }),
  });

// ==================== User Profile API ====================
export const apiUpdateProfile = (profileData) =>
  request("/users/me", {
    method: "PUT",
    body: JSON.stringify(profileData),
  });

// ==================== GDPR API ====================
export const exportGdprData = () => request("/gdpr/export");
export const apideleteGdprAccount = (password) =>
  request("/gdpr/delete", {
    method: "DELETE",
    body: JSON.stringify({ password }),
  });

// ==================== Products API ====================
export const apiGetProducts = (type) => {
  let query = "";
  if (type && type !== "ALL") {
    const normalized = String(type).toUpperCase();
    if (normalized === "ITEM" || normalized === "SERVICE") {
      query = `?type=${encodeURIComponent(normalized)}`;
    }
  }
  return request(`/products${query}`);
};

export const apiCreateProduct = (productData) =>
  request("/products", {
    method: "POST",
    body: JSON.stringify(productData),
  });

export const apiDeleteProduct = (productId) =>
  request(`/products/${productId}`, {
    method: "DELETE",
  });