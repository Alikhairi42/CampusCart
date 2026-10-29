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
export const registerUser = ({ email, password, username, firstName, lastName, gdprConsent }) =>
  request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password, username, firstName, lastName, gdprConsent }),
  });

export const loginUser = ({ email, password }) =>
  request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

export const getMe = () => request("/auth/me");

// ==================== User Profile API ====================
export const updateMyProfile = (profileData) =>
  request("/users/me", {
    method: "PUT",
    body: JSON.stringify(profileData),
  });

// ==================== GDPR API ====================
export const exportGdprData = () => request("/gdpr/export");
export const deleteGdprAccount = (password) =>
  request("/gdpr/delete", {
    method: "DELETE",
    body: JSON.stringify({ password }),
  });