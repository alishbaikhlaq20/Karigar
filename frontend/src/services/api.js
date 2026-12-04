
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000";

// ===============================
// TOKEN MANAGEMENT
// ===============================

export function getToken() {
  return localStorage.getItem("taxready_token");
}

export function saveToken(token) {
  localStorage.setItem("taxready_token", token);
}

export function clearToken() {
  localStorage.removeItem("taxready_token");
}

// ===============================
// COMMON API REQUEST
// ===============================

async function request(endpoint, options = {}) {
  const token = getToken();

  const headers = {
    ...options.headers,
  };

  if (options.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error("NETWORK_ERROR");
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      typeof data.detail === "string"
        ? data.detail
        : Array.isArray(data.detail)
          ? data.detail.map((item) => item.msg).join(", ")
          : "Something went wrong.";

    const error = new Error(message);
    error.status = response.status;

    throw error;
  }

  return data;
}

// ===============================
// AUTHENTICATION
// ===============================

export async function registerUser(userData) {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });
}

export async function loginUser(credentials) {
  const data = await request("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });

  saveToken(data.access_token);

  return data;
}

export async function getCurrentUser() {
  return request("/auth/me");
}

export function logoutUser() {
  clearToken();
}

// ===============================
// WORKER PROFILE
// ===============================

export async function getWorkerProfile() {
  return request("/profile/me");
}

export async function createWorkerProfile(profileData) {
  return request("/profile/onboarding", {
    method: "POST",
    body: JSON.stringify(profileData),
  });
}

export async function updateWorkerProfile(profileData) {
  return request("/profile/me", {
    method: "PUT",
    body: JSON.stringify(profileData),
  });
}

// ===============================
// FINANCIAL TRANSACTIONS
// ===============================

export async function getTransactions(transactionType = "") {
  const query = transactionType
    ? `?transaction_type=${encodeURIComponent(transactionType)}`
    : "";

  return request(`/transactions/${query}`);
}

export async function createTransaction(transactionData) {
  return request("/transactions/", {
    method: "POST",
    body: JSON.stringify(transactionData),
  });
}

export async function updateTransaction(transactionId, transactionData) {
  return request(`/transactions/${transactionId}`, {
    method: "PUT",
    body: JSON.stringify(transactionData),
  });
}

export async function deleteTransaction(transactionId) {
  return request(`/transactions/${transactionId}`, {
    method: "DELETE",
  });
}

export async function getFinancialSummary() {
  return request("/transactions/summary");
}

// ===============================
// UDHAAR MANAGEMENT
// ===============================

export async function getUdhaarRecords(status = "") {
  const query = status
    ? `?status=${encodeURIComponent(status)}`
    : "";

  return request(`/udhaar/${query}`);
}

export async function getUdhaarSummary() {
  return request("/udhaar/summary");
}

export async function createUdhaar(data) {
  return request("/udhaar/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateUdhaar(recordId, data) {
  return request(`/udhaar/${recordId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function addUdhaarPayment(recordId, data) {
  return request(`/udhaar/${recordId}/payments`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function getUdhaarPayments(recordId) {
  return request(`/udhaar/${recordId}/payments`);
}

export async function deleteUdhaar(recordId) {
  return request(`/udhaar/${recordId}`, {
    method: "DELETE",
  });
}

// ===============================
// TAX READINESS
// ===============================

export async function getTaxReadiness() {
  return request("/tax-readiness/");
}
